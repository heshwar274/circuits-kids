// Checks the link between a real phone and the ESP32 on the screen (worker/phoneRoom.ts), on the local server.
// Run: npm run dev:server (in one window), then: npm run test:phone-link
import WebSocket from 'ws'
import { CLOSED, goodTouch } from '../src/phoneRules.ts'

const S = process.env.SERVER ?? 'http://127.0.0.1:8787'
let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
const nap = (ms) => new Promise((r) => setTimeout(r, ms))
const keyOf = (c) => c.repeat(32)

// 🔑 a student whose code opens the real phone, and one who has "Everything"
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const post = (path, body, headers = {}) => fetch(`${S}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) })
const admin = async (path, body) => (await post(`admin/${path}`, body, { 'X-Admin-Key': ADMIN })).json()
const signUp = async (name, classCode) => {
  const res = await post('register', { username: `${name}${Date.now() % 1_000_000}`, avatar: '🦊', password: 'secret1', details: { email: 'a@example.com', age: 11, consent: true, grade: 'Class 7', classCode } })
  return res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
}
const made = await admin('access-code', { name: 'Phone test', access: ['phone'] })
const all = await admin('access-code', { name: 'Everything test', access: null })
const allowed = await signUp('ph', made.code)
const everything = await signUp('ev', all.code)

function open(path, origin = S, cookie = path.startsWith('laptop') ? allowed : '') {
  const ws = new WebSocket(`${S.replace('http', 'ws')}/api/phone/${path}`, { origin, headers: cookie ? { Cookie: cookie } : {} })
  const me = { ws, got: [], closed: 0, refused: 0 }
  ws.on('message', (d) => me.got.push(String(d)))
  ws.on('close', (c) => (me.closed = c))
  ws.on('unexpected-response', (_, res) => (me.refused = res.statusCode))
  ws.on('error', () => {})
  me.json = () => me.got.filter((x) => x !== 'pong').map((x) => JSON.parse(x))
  me.last = (t) => me.json().findLast((m) => m.t === t)
  me.until = async (f) => {
    for (let i = 0; i < 100 && !f(me); i++) await nap(50)
    return !!f(me)
  }
  return me
}
const join = (code, key) => open(`join?code=${code}&key=${key}`)

const guest = open('laptop', S, '')
check((await guest.until((m) => m.closed === CLOSED.locked)) && !guest.last('code'), 'a guest gets no code: it is not opened for them')
const noTick = open('laptop', S, everything)
check((await noTick.until((m) => m.closed === CLOSED.locked)) && !noTick.last('code'), '"Everything" does not open the real phone')
const laptop = open('laptop')
check(await laptop.until((m) => m.last('code')), 'the laptop gets a code')
const { code, key } = laptop.last('code')
check(/^\d{6}$/.test(code), 'the code has 6 numbers')
check(laptop.last('phone')?.on === false, 'no phone yet')

const foreign = open('laptop', 'https://evil.example')
check(await foreign.until((m) => m.refused === 403), 'another website is refused')
check((await fetch(`${S}/api/phone/laptop`)).status === 404, 'a plain request is refused')

const other = String(((Number(code) - 100_000 + 1) % 900_000) + 100_000)
const lost = join(other, keyOf('a'))
check(await lost.until((m) => m.closed === CLOSED.noRoom), 'a wrong code is refused, and says so')
const thief = open(`laptop?code=${code}&key=${keyOf('0')}`)
check(await thief.until((m) => m.closed === CLOSED.noRoom), 'nobody else can be the laptop of this code')
check(laptop.ws.readyState === WebSocket.OPEN, 'the laptop stays connected')

const phone = join(code, keyOf('a'))
check(await phone.until((m) => m.last('laptop')?.on), 'the phone comes in')
check(await laptop.until((m) => m.last('phone').on), 'the laptop hears it')
check(!phone.got.some((x) => x.includes(key)), 'the phone never gets the laptop’s secret')

const second = join(code, keyOf('b'))
check(await second.until((m) => m.closed === CLOSED.busy), 'a second phone is refused')

phone.ws.send(JSON.stringify({ t: 'in', kind: 'switches', name: 'Light', value: true }))
check(await laptop.until((m) => m.last('in')?.name === 'Light'), 'a touch reaches the laptop')
laptop.ws.send(JSON.stringify({ t: 'screen', running: true }))
check(await phone.until((m) => m.last('screen')?.running), 'the screen reaches the phone')
phone.ws.send('ping')
check(await phone.until((m) => m.got.includes('pong')) && !laptop.got.includes('ping'), 'ping is answered by the room')
laptop.ws.send('who')
await nap(200)
check(laptop.last('phone').on && !phone.got.includes('who'), 'a phone that answers stays in')
phone.ws.send(JSON.stringify({ t: 'in', name: 'x'.repeat(9000) }))
for (let i = 0; i < 300; i++) phone.ws.send(JSON.stringify({ t: 'in', n: i }))
await nap(700)
const flood = laptop.json().filter((m) => 'n' in m).length
check(!laptop.json().some((m) => m.name?.length > 100), 'a too long message is dropped')
check(flood > 0 && flood <= 125, `a flood is slowed down (${flood} of 300)`)

const back = join(code, keyOf('a'))
check((await back.until((m) => m.last('laptop')?.on)) && (await phone.until((m) => m.closed === CLOSED.replaced)), 'the same phone may come back')
await nap(200)
check(laptop.last('phone').on, 'the laptop still sees the phone')

laptop.ws.terminate()
check(await back.until((m) => m.last('laptop')?.on === false), 'the phone hears that the laptop left')
const again = open(`laptop?code=${code}&key=${key}`)
check((await again.until((m) => m.last('code')?.code === code)) && (await again.until((m) => m.last('phone')?.on)), 'a reloaded laptop keeps its code and its phone')
back.ws.close()
check(await again.until((m) => m.last('phone')?.on === false), 'the laptop hears that the phone left')
const next = join(code, keyOf('b'))
check(await next.until((m) => m.last('laptop')?.on), 'now another phone may come in')
again.ws.send('end')
check(await next.until((m) => m.last('ended')), 'Disconnect ends it for the phone too')
const late = join(code, keyOf('b'))
check(await late.until((m) => m.closed === CLOSED.noRoom), 'the old code works no more')

// what the laptop accepts from a phone
const has = { switches: ['Light'], holds: ['Forward'], sliders: ['Speed'] }
const t = (kind, name, value) => goodTouch({ t: 'in', kind, name, value }, has)
check(t('switches', 'Light', true)?.value === true && t('sliders', 'Speed', 250)?.value === 100, 'good touches pass, sliders stay 0 to 100')
check(![t('switches', 'Door', true), t('switches', 'Light', 1), t('sliders', 'Speed', null), t('__proto__', 'Light', true), goodTouch(null, has)].some(Boolean), 'strange touches are ignored')

for (const cookie of [allowed, everything]) await post('account/delete', { password: 'secret1' }, { Cookie: cookie })
for (const c of [made, all]) await admin('access-delete', { code: c.code })

console.log(failures ? `\n${failures} FAILED` : '\nAll good')
process.exit(failures ? 1 : 0)
