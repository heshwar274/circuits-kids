// ======================================================================
// 🔔 Notifications for the owner (Web Push), with the same keys as the daily message (remind.ts). The message itself
// is empty: no student data leaves our server. The device then asks us for the words (GET /api/remind, offline/sw.js).
// ======================================================================

import type { Env } from './env'
import { Problem } from './http'
import { SERVICES, keys, vapid } from './remind'

export async function pushOn(env: Env, b: { endpoint?: unknown; on?: unknown }) {
  const endpoint = String(b.endpoint ?? '')
  if (endpoint.length > 1000 || !SERVICES.test(endpoint)) throw new Problem('This browser cannot get notifications.')
  if (b.on) await env.DB.prepare('INSERT OR REPLACE INTO owner_push (endpoint, at) VALUES (?, 0)').bind(endpoint).run()
  else await env.DB.prepare('DELETE FROM owner_push WHERE endpoint = ?').bind(endpoint).run()
  return { ok: true }
}

export async function tellOwner(env: Env): Promise<{ sent: number }> {
  const { results } = await env.DB.prepare('SELECT endpoint FROM owner_push LIMIT 10').all<{ endpoint: string }>()
  if (!results.length) return { sent: 0 }
  const k = await keys(env)
  const site = env.SITE_URL?.startsWith('https:') ? env.SITE_URL : 'https://circuits-kids.heshwarece.workers.dev'
  const answers = await Promise.all(
    results.map(async ({ endpoint }) => {
      try {
        // at = when it was sent: the device asks for the words a moment later
        await env.DB.prepare('UPDATE owner_push SET at = ? WHERE endpoint = ?').bind(Date.now(), endpoint).run()
        const res = await fetch(endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', Authorization: await vapid(k, new URL(endpoint).origin, site) }, signal: AbortSignal.timeout(4000) })
        await res.body?.cancel()
        if (res.status === 404 || res.status === 410) await env.DB.prepare('DELETE FROM owner_push WHERE endpoint = ?').bind(endpoint).run() // switched off on that device
        return res.ok
      } catch {
        return false
      }
    }),
  )
  return { sent: answers.filter(Boolean).length }
}

// the words, when this device belongs to the owner and a message for the owner is waiting. Otherwise null: the daily message
export async function ownerNews(req: Request, env: Env) {
  const endpoint = req.headers.get('X-Push')
  if (!endpoint) return null
  const got = await env.DB.prepare('UPDATE owner_push SET at = 0 WHERE endpoint = ? AND at > ? RETURNING endpoint').bind(endpoint, Date.now() - 24 * 3600_000).first()
  return got && { title: '🧪 New sensor!', body: 'A student just built a new sensor. Tap to see it.', url: '/admin#sensors' }
}
