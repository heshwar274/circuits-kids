// ======================================================================
// 🧪 Sensors invented by students. Only a sensor that really works is saved, and the owner hears about it at once:
// on /admin, and as a notification on every phone or computer where the owner switched that on.
// ======================================================================

import { MAX_SENSORS, MAX_SENSOR_NAME, SENSOR_EMOJIS, cleanDesign, mayInvent, works } from '../src/mySensors'
import type { Env } from './env'
import { Problem, str } from './http'
import { tellOwner } from './push'

export async function mySensors(env: Env, playerId: string) {
  const { results } = await env.DB.prepare('SELECT id, name, emoji, design, at FROM my_sensors WHERE player_id = ? ORDER BY at DESC').bind(playerId).all<{ id: string; name: string; emoji: string; design: string; at: number }>()
  return { sensors: results.map((r) => ({ ...r, design: JSON.parse(r.design) })) }
}

export async function saveSensor(env: Env, playerId: string, completed: string[], b: { name?: unknown; emoji?: unknown; design?: unknown }) {
  if (!mayInvent(completed)) throw new Problem('Finish half of Chapter 5 first. Then you can invent sensors.', 403, 'not-yet')
  const name = str(b.name, MAX_SENSOR_NAME)
  if (!name) throw new Problem('Give your sensor a name.')
  const design = cleanDesign(b.design)
  if (!design || !works(design)) throw new Problem('This sensor does not work yet. Test it again.')
  const s = { id: crypto.randomUUID(), name, emoji: SENSOR_EMOJIS.includes(b.emoji as string) ? (b.emoji as string) : SENSOR_EMOJIS[0], design, at: Date.now() }
  const res = await env.DB.prepare('INSERT INTO my_sensors (id, player_id, name, emoji, design, at, seen) SELECT ?1, ?2, ?3, ?4, ?5, ?6, 0 WHERE (SELECT COUNT(*) FROM my_sensors WHERE player_id = ?2) < ?7')
    .bind(s.id, playerId, s.name, s.emoji, JSON.stringify(design), s.at, MAX_SENSORS)
    .run()
  if (!res.meta.changes) throw new Problem(`You have ${MAX_SENSORS} sensors, and that is the most you can keep. Delete one first.`, 409, 'full')
  await tellOwner(env).catch((e) => console.error('push', e)) // (the sensor is saved, whatever happens to the message)
  return { sensor: s }
}

export async function deleteSensor(env: Env, playerId: string, id: unknown) {
  await env.DB.prepare('DELETE FROM my_sensors WHERE id = ? AND player_id = ?').bind(String(id ?? ''), playerId).run()
  return { ok: true }
}

// ---------- the owner ----------

export async function ownerSensors(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.name, s.emoji, s.design, s.at, s.seen, p.username, p.avatar, p.grade, c.name AS class_name, sc.name AS school
     FROM my_sensors s JOIN players p ON p.id = s.player_id LEFT JOIN classes c ON c.code = p.class_code LEFT JOIN teachers t ON t.id = c.teacher_id LEFT JOIN schools sc ON sc.id = t.school_id
     ORDER BY s.at DESC LIMIT 300`,
  ).all<{ design: string }>()
  return { sensors: results.map((r) => ({ ...r, design: JSON.parse(r.design) })) }
}
export const newSensors = async (env: Env) => ({ fresh: (await env.DB.prepare('SELECT COUNT(*) AS n FROM my_sensors WHERE seen = 0').first<{ n: number }>())?.n ?? 0 })
// (up to the newest one on the owner's screen: one that came in later stays new)
export async function ownerSaw(env: Env, b: { upTo: unknown }) {
  await env.DB.prepare('UPDATE my_sensors SET seen = 1 WHERE seen = 0 AND at <= ?').bind(Number(b.upTo) || 0).run()
  return { ok: true }
}
