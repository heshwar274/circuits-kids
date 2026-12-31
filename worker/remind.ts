// ======================================================================
// 🔔 One message a day for students who switched it on (Web Push), at 18:00 in India (cron in wrangler.jsonc).
// A second run at 19:00 only reaches devices where the first try failed.
// The push itself is empty: no student data goes through Google, Apple or Mozilla. The device then asks us
// for the words (GET /api/remind, see offline/sw.js). One device per student, like the login.
// ======================================================================

import type { Env } from './env'
import { Problem, today } from './http'

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const EC = { name: 'ECDSA', namedCurve: 'P-256' }

// ---------- the key pair: made once, by itself, and kept in the settings table ----------

type Jwk = { x: string; y: string; d: string }
export async function keys(env: Env): Promise<Jwk> {
  const read = () => env.DB.prepare("SELECT value FROM settings WHERE key = 'push-keys'").first<{ value: string }>()
  let row = await read()
  if (!row) {
    const pair = (await crypto.subtle.generateKey(EC, true, ['sign', 'verify'])) as CryptoKeyPair
    const { x, y, d } = (await crypto.subtle.exportKey('jwk', pair.privateKey)) as Jwk
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('push-keys', ?)").bind(JSON.stringify({ x, y, d })).run()
    row = await read()
  }
  return JSON.parse(row!.value) as Jwk
}
const publicKey = (k: Jwk) => b64(new Uint8Array([4, ...bytes(k.x), ...bytes(k.y)]))
export const pushKey = async (env: Env) => ({ key: publicKey(await keys(env)) })

// the proof for the push service that the message comes from this website
export async function vapid(k: Jwk, origin: string, site: string) {
  const text = (o: object) => b64(new TextEncoder().encode(JSON.stringify(o)))
  const head = `${text({ typ: 'JWT', alg: 'ES256' })}.${text({ aud: origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site })}`
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...k }, EC, false, ['sign'])
  const sign = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head))
  return `vapid t=${head}.${b64(sign)}, k=${publicKey(k)}`
}

// ---------- on and off ----------

// the push services of Chrome and Android, Firefox, Edge and Apple: nothing else gets a message
export const SERVICES = /^https:\/\/([\w-]+\.)*(googleapis\.com|mozilla\.com|windows\.com|push\.apple\.com)\//

// hello: the student just switched it on, so one message comes at once and they see that it works
export async function setRemind(env: Env, playerId: string, b: { endpoint?: unknown; on?: unknown; hello?: unknown }) {
  const off = env.DB.prepare('DELETE FROM student_push WHERE player_id = ?').bind(playerId)
  if (b.on !== true) {
    await off.run()
    return { ok: true }
  }
  const endpoint = typeof b.endpoint === 'string' ? b.endpoint : ''
  if (endpoint.length > 1000 || !SERVICES.test(endpoint)) throw new Problem('This browser cannot get messages. Try Chrome.')
  const now = Date.now()
  // the same device again (each time the app opens): keep its row, so nobody gets two messages a day
  await env.DB.batch([
    env.DB.prepare('DELETE FROM student_push WHERE player_id = ? AND endpoint != ?').bind(playerId, endpoint),
    env.DB.prepare(
      `INSERT INTO student_push (endpoint, player_id, hello_at) VALUES (?1, ?2, ?3)
       ON CONFLICT(endpoint) DO UPDATE SET last_day = CASE WHEN player_id = ?2 THEN last_day ELSE NULL END, player_id = ?2, hello_at = COALESCE(?3, hello_at)`,
    ).bind(endpoint, playerId, b.hello === true ? now : null),
  ])
  if (b.hello === true) await send(env, [endpoint])
  return { ok: true }
}
export const stopRemind = (env: Env, playerId: string) => env.DB.prepare('DELETE FROM student_push WHERE player_id = ?').bind(playerId).run()

// ---------- the words ----------

// a new one each day, in turn. Short, true, and something they can do today
const DAILY = [
  ['💡 Can you light a bulb?', 'All it needs is a battery and two wires. Try it now!'],
  ['🎨 Free Build is waiting', 'Make any circuit you like today.'],
  ['⭐ One more star today?', 'One short lesson is enough.'],
  ['🔋 Battery question', 'What happens if you turn the LED around? Build it and see!'],
  ['🤖 Robots start small', 'Every robot begins with one blinking light. Build yours!'],
  ['🧠 5 minutes with Volt', 'Open your next lesson and learn one new thing.'],
  ['🔔 Make some noise!', 'A buzzer, a battery, a switch. Can you build a doorbell?'],
  ['🏅 Look at your badges', 'Which one can you win next?'],
  ['🔧 Your tools are ready', 'Your next mission is waiting for you.'],
  ['🌈 Two lights, one battery', 'Can you make both of them shine?'],
] as const

export const dailyWords = (day: number) => DAILY[day % DAILY.length]

export async function remindWords(env: Env, playerId: string) {
  const day = today()
  const start = day * 86_400_000 - 5.5 * 3600_000 // midnight in India
  const row = await env.DB.prepare(
    `SELECT (SELECT MAX(hello_at) FROM student_push WHERE player_id = ?1) AS hello,
            (SELECT COUNT(*) FROM finished WHERE player_id = ?1 AND at >= ?2) AS done,
            (SELECT COUNT(*) FROM free_builds WHERE player_id = ?1 AND seen = 0) AS news`,
  )
    .bind(playerId, start)
    .first<{ hello: number | null; done: number; news: number }>()
  const say = (title: string, body: string) => ({ title, body })
  if (row?.hello && Date.now() - row.hello < 2 * 60_000) return say('🔔 It works!', 'One message comes every day at 6 in the evening.')
  if (row?.news) return say('💬 News from your teacher', 'Your teacher looked at your Free Build. Tap to see it!')
  if (row?.done) return say('🎉 Great work today!', `You finished ${row.done} ${row.done === 1 ? 'step' : 'steps'} today. See you tomorrow!`)
  const [title, body] = dailyWords(day)
  return say(title, body)
}

// ---------- sending ----------

const AT_ONCE = 6 // a Worker opens six connections at the same time
const MAX_PER_RUN = 5000

async function send(env: Env, endpoints: string[]): Promise<{ sent: string[]; gone: string[] }> {
  const k = await keys(env)
  const site = env.SITE_URL?.startsWith('https:') ? env.SITE_URL : 'https://circuits-kids.heshwarece.workers.dev'
  const proofs = new Map<string, Promise<string>>() // one for each push service
  const sent: string[] = []
  const gone: string[] = []
  let next = 0
  const worker = async () => {
    while (next < endpoints.length) {
      const endpoint = endpoints[next++]
      try {
        const { origin } = new URL(endpoint)
        if (!proofs.has(origin)) proofs.set(origin, vapid(k, origin, site))
        // TTL: a phone that is off gets it until 22:00, not in the night
        const res = await fetch(endpoint, { method: 'POST', headers: { TTL: '10800', Urgency: 'high', Authorization: await proofs.get(origin)! }, signal: AbortSignal.timeout(8000) })
        if (res.ok) sent.push(endpoint)
        else if (res.status === 404 || res.status === 410) gone.push(endpoint) // switched off on that device
        else console.log('push refused', origin, res.status)
        await res.body?.cancel()
      } catch (e) {
        console.log('push failed', String(e))
      }
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
  for (let i = 0; i < gone.length; i += 90) {
    const part = gone.slice(i, i + 90)
    await env.DB.prepare(`DELETE FROM student_push WHERE endpoint IN (${part.map(() => '?').join(',')})`).bind(...part).run()
  }
  return { sent, gone }
}

// everybody who has not had today's message yet
export async function sendReminders(env: Env): Promise<{ devices: number; sent: number; gone: number }> {
  const day = today()
  const { results } = await env.DB.prepare('SELECT endpoint FROM student_push WHERE last_day IS NULL OR last_day != ? LIMIT ?').bind(day, MAX_PER_RUN).all<{ endpoint: string }>()
  let sent = 0
  let gone = 0
  // noted after every 300, so a run that breaks off does not send the same ones again
  for (let i = 0; i < results.length; i += 300) {
    const r = await send(env, results.slice(i, i + 300).map((x) => x.endpoint))
    for (let j = 0; j < r.sent.length; j += 90) {
      const part = r.sent.slice(j, j + 90)
      await env.DB.prepare(`UPDATE student_push SET last_day = ? WHERE endpoint IN (${part.map(() => '?').join(',')})`).bind(day, ...part).run()
    }
    sent += r.sent.length
    gone += r.gone.length
  }
  return { devices: results.length, sent, gone }
}
