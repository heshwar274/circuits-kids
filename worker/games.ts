// ======================================================================
// 🎮 Chapter games of My school book: what each student has done, so it is there on every device.
// A student sends only their own work, and only for chapters the owner opened for them.
// ======================================================================

import { cleanWork, isGameId, joinWork, sumStars } from '../src/modules/work'
import type { ModuleWork } from '../src/modules/work'
import { chapterKey } from '../src/access'
import { mustHave } from './access'
import type { Env } from './env'
import { Problem } from './http'

type Row = { module_id: string; data: string; updated_at: number }

const MAX_WORK = 60_000 // letters for one chapter

// ---------- the student ----------

export async function myGames(env: Env, playerId: string) {
  const { results } = await env.DB.prepare('SELECT module_id, data FROM game_work WHERE player_id = ?').bind(playerId).all<Row>()
  return { games: results.map((r) => ({ id: r.module_id, work: JSON.parse(r.data) as ModuleWork })) }
}

// joined with what is there already, so a second device never takes a finished level away
type Player = { id: string; class_code: string | null; access_code: string | null }

export async function saveGame(env: Env, p: Player, b: { id: unknown; work: unknown }) {
  const work = cleanWork(b.work)
  if (!isGameId(b.id) || !work) throw new Problem('This chapter could not be saved.')
  await mustHave(env, p, chapterKey(b.id))
  const playerId = p.id
  work.at = Math.min(work.at ?? Date.now(), Date.now()) // (a clock that is wrong must not win for ever)
  const kept = await env.DB.prepare('SELECT data FROM game_work WHERE player_id = ? AND module_id = ?').bind(playerId, b.id).first<Row>()
  const all = kept ? joinWork(JSON.parse(kept.data) as ModuleWork, work) : work
  const data = JSON.stringify(all)
  if (data.length > MAX_WORK) throw new Problem('This chapter is too big to save.', 413)
  await env.DB.prepare('INSERT OR REPLACE INTO game_work (player_id, module_id, data, levels, stars, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(playerId, b.id, data, all.mission?.length ?? 0, sumStars(all.stars), all.at ?? Date.now())
    .run()
  return { work: all }
}

// ---------- 💬 opinions: one for each student and chapter, a new one takes the place of the old one ----------

export async function myOpinions(env: Env, playerId: string) {
  const { results } = await env.DB.prepare('SELECT module_id AS id, face, level, text FROM opinions WHERE player_id = ?').bind(playerId).all()
  return { opinions: results }
}

export async function saveOpinion(env: Env, p: Player, b: { id: unknown; face: unknown; level: unknown; text: unknown }) {
  const oneToThree = (v: unknown) => (v === 1 || v === 2 || v === 3 ? v : null)
  const face = oneToThree(b.face)
  if (!isGameId(b.id) || !face) throw new Problem('Tap one of the three faces first.')
  await mustHave(env, p, chapterKey(b.id))
  await env.DB.prepare('INSERT OR REPLACE INTO opinions (player_id, module_id, face, level, text, at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(p.id, b.id, face, oneToThree(b.level), String(b.text ?? '').trim().slice(0, 500), Date.now())
    .run()
  return { ok: true }
}

// for the owner
export async function allOpinions(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT o.module_id AS id, o.face, o.level, o.text, o.at, p.username, p.avatar, p.grade, p.access_code AS code, COALESCE(w.levels, 0) AS levels
     FROM opinions o JOIN players p ON p.id = o.player_id LEFT JOIN game_work w ON w.player_id = o.player_id AND w.module_id = o.module_id
     ORDER BY o.at DESC LIMIT 1000`,
  ).all()
  return { opinions: results }
}
