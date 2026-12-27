// ======================================================================
// 🎨 Saved Free Builds: students keep their own circuits; their teacher looks, gives stars and a comment.
// The owner gives the number of builds per student: one for everybody, and (if wanted) another for a school.
// ======================================================================

import { EMPTY_SKETCH } from '../src/arduino/empty'
import { BUILD_STARS, DEFAULT_BUILDS, MAX_BUILD_CODE, MAX_BUILD_NAME, MAX_COMMENT, MOST_BUILDS, hasCode, isBoardText, markOf, splitDraft } from '../src/buildRules'
import { MAX_BOARD } from '../src/rules'
import type { Env } from './env'
import { Problem, str } from './http'

type Who = { where: 't.id' | 't.school_id' | "'owner'"; id: string } // the teacher, the school, or the owner (sees everybody) that is looking

const LIST = 'b.id, b.name, b.board, b.has_code, b.updated_at, b.stars, b.comment, b.comment_by, b.feedback_at'
const GONE = new Problem('This build is not there any more.', 404, 'gone')

// ---------- how many builds a student may save ----------

const defaultMax = async (env: Env) => Number((await env.DB.prepare("SELECT value FROM settings WHERE key = 'builds'").first<{ value: string }>())?.value) || DEFAULT_BUILDS

async function maxFor(env: Env, playerId: string): Promise<number> {
  const row = await env.DB.prepare('SELECT s.builds_max FROM players p JOIN classes c ON c.code = p.class_code JOIN teachers t ON t.id = c.teacher_id JOIN schools s ON s.id = t.school_id WHERE p.id = ?')
    .bind(playerId)
    .first<{ builds_max: number | null }>()
  return row?.builds_max ?? (await defaultMax(env))
}

// '' for a school = the number for everybody
function maxFrom(v: unknown): number | null {
  const text = String(v ?? '').trim()
  if (!text) return null
  const n = Number(text)
  if (!Number.isInteger(n) || n < 1 || n > MOST_BUILDS) throw new Problem(`Type a whole number from 1 to ${MOST_BUILDS}.`)
  return n
}

export async function ownerSetBuilds(env: Env, b: { school?: string; max: unknown }) {
  const max = maxFrom(b.max)
  if (b.school) {
    const res = await env.DB.prepare('UPDATE schools SET builds_max = ? WHERE id = ?').bind(max, String(b.school)).run()
    if (!res.meta.changes) throw new Problem('No such school.', 404)
  } else {
    if (max === null) throw new Problem(`Type a whole number from 1 to ${MOST_BUILDS}.`)
    await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('builds', ?)").bind(String(max)).run()
  }
  return { ok: true }
}
export const ownerBuilds = async (env: Env) => ({ max: await defaultMax(env) })

// ---------- the student ----------

export async function myBuilds(env: Env, playerId: string) {
  const { results } = await env.DB.prepare(`SELECT ${LIST}, b.seen FROM free_builds b WHERE b.player_id = ? ORDER BY b.updated_at DESC`).bind(playerId).all()
  return { builds: results, max: await maxFor(env, playerId) }
}

export async function myBuild(env: Env, playerId: string, id: unknown) {
  const row = await env.DB.prepare('SELECT name, board, code FROM free_builds WHERE id = ? AND player_id = ?').bind(String(id ?? ''), playerId).first()
  if (!row) throw GONE
  return row
}

const nameFrom = (v: unknown) => {
  const name = str(v, MAX_BUILD_NAME)
  if (!name) throw new Problem('Give your build a name.')
  return name
}

// (counted inside the INSERT, so two saves at the same time cannot go over the number)
async function add(env: Env, playerId: string, name: string, board: string, code: string) {
  const id = crypto.randomUUID()
  const now = Date.now()
  const max = await maxFor(env, playerId)
  const res = await env.DB.prepare(
    `INSERT INTO free_builds (id, player_id, name, board, code, has_code, created_at, updated_at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7 WHERE (SELECT COUNT(*) FROM free_builds WHERE player_id = ?2) < ?8`,
  )
    .bind(id, playerId, name, board, code, hasCode(board, code) ? 1 : 0, now, max)
    .run()
  if (!res.meta.changes) throw new Problem(`You have ${max} saved builds, and that is the most you can keep. Delete one in 📂 My builds first.`, 409, 'full')
  return { id, name }
}

// with an id: save over that build; without: a new one
export async function saveBuild(env: Env, playerId: string, b: { id?: string; name?: string; board: unknown; code: unknown }) {
  const code = typeof b.code === 'string' ? b.code : ''
  if (!isBoardText(b.board)) throw new Problem('Put a part on the board first.')
  if (b.board.length > MAX_BOARD || code.length > MAX_BUILD_CODE) throw new Problem('This build is too big to save. Take some parts or code away.', 413)
  if (!b.id) return add(env, playerId, nameFrom(b.name), b.board, code)
  const row = await env.DB.prepare('UPDATE free_builds SET board = ?, code = ?, has_code = ?, updated_at = ? WHERE id = ? AND player_id = ? RETURNING id, name')
    .bind(b.board, code, hasCode(b.board, code) ? 1 : 0, Date.now(), String(b.id), playerId)
    .first()
  if (!row) throw GONE
  return row
}

export async function renameBuild(env: Env, playerId: string, b: { id: string; name: string }) {
  const name = nameFrom(b.name)
  const res = await env.DB.prepare('UPDATE free_builds SET name = ? WHERE id = ? AND player_id = ?').bind(name, String(b.id), playerId).run()
  if (!res.meta.changes) throw GONE
  return { name }
}

export async function copyBuild(env: Env, playerId: string, id: unknown) {
  const b = (await myBuild(env, playerId, id)) as { name: string; board: string; code: string }
  return add(env, playerId, `${b.name.slice(0, MAX_BUILD_NAME - 5)} copy`, b.board, b.code)
}

export async function deleteBuild(env: Env, playerId: string, id: unknown) {
  await env.DB.prepare('DELETE FROM free_builds WHERE id = ? AND player_id = ?').bind(String(id ?? ''), playerId).run()
  return { ok: true }
}

export async function seenBuilds(env: Env, playerId: string) {
  await env.DB.prepare('UPDATE free_builds SET seen = 1 WHERE player_id = ? AND seen = 0').bind(playerId).run()
  return { ok: true }
}

// stars or a comment the student has not looked at yet
export const buildNews = async (env: Env, playerId: string) =>
  (await env.DB.prepare('SELECT COUNT(*) AS n FROM free_builds WHERE player_id = ? AND seen = 0').bind(playerId).first<{ n: number }>())?.n ?? 0

// ---------- the teacher and the school: only students in their own classes ----------

const MINE = 'LEFT JOIN classes c ON c.code = p.class_code LEFT JOIN teachers t ON t.id = c.teacher_id'

// the board a student is working on: shown only while it is not the same as a saved build
function draftOf(r: { player_id: string; username: string; avatar: string; board: string | null; code: string | null }) {
  const { board, link } = splitDraft(r.board)
  const code = r.code ?? EMPTY_SKETCH // (kept only once the student types in it)
  if (!isBoardText(board) || link?.mark === markOf(board, code)) return []
  return [{ player_id: r.player_id, username: r.username, avatar: r.avatar, name: link?.name ?? '', board, has_code: hasCode(board, code) ? 1 : 0 }]
}

// the builds of one student, or of a whole class (of a class the newest 100)
export async function buildsFor(env: Env, who: Who, b: { student?: string; code?: string }) {
  const pick = b.student ? 'p.id = ?2' : 'p.class_code = ?2'
  const id = String(b.student ?? b.code ?? '')
  const [saved, boards] = await env.DB.batch([
    env.DB.prepare(`SELECT ${LIST}, p.id AS player_id, p.username, p.avatar FROM free_builds b JOIN players p ON p.id = b.player_id ${MINE} WHERE ${who.where} = ?1 AND ${pick} ORDER BY b.updated_at DESC LIMIT ${b.student ? MOST_BUILDS : 100}`).bind(who.id, id),
    env.DB.prepare(
      `SELECT p.id AS player_id, p.username, p.avatar, json_extract(g.data, '$.boards.free') AS board, json_extract(g.data, '$.codes.free') AS code
       FROM progress g JOIN players p ON p.id = g.player_id ${MINE} WHERE ${who.where} = ?1 AND ${pick} AND json_extract(g.data, '$.boards.free') != '' ORDER BY p.username`,
    ).bind(who.id, id),
  ])
  return { builds: saved.results, drafts: (boards.results as Parameters<typeof draftOf>[0][]).flatMap(draftOf) }
}

// one build with its code, to open it on the board: a saved one (id), or the board the student is working on (draft = the student)
export async function openBuildFor(env: Env, who: Who, b: { id?: string; draft?: string }) {
  if (b.draft) {
    const row = await env.DB.prepare(`SELECT json_extract(g.data, '$.boards.free') AS board, json_extract(g.data, '$.codes.free') AS code FROM progress g JOIN players p ON p.id = g.player_id ${MINE} WHERE ${who.where} = ?1 AND p.id = ?2`)
      .bind(who.id, String(b.draft))
      .first<{ board: string | null; code: string | null }>()
    const { board } = splitDraft(row?.board)
    if (!board) throw new Problem('This board is empty now.', 404)
    return { board, code: row?.code ?? '' }
  }
  const row = await env.DB.prepare(`SELECT b.board, b.code FROM free_builds b JOIN players p ON p.id = b.player_id ${MINE} WHERE ${who.where} = ?1 AND b.id = ?2`).bind(who.id, String(b.id ?? '')).first()
  if (!row) throw GONE
  return row
}

// ⭐ 1 to 3 stars and a comment; no stars and no comment = take them away
export async function giveFeedback(env: Env, teacher: { id: string; name: string }, b: { id: string; stars: unknown; comment: unknown }) {
  const stars = Number(b.stars) || 0
  if (!Number.isInteger(stars) || stars < 0 || stars > BUILD_STARS) throw new Problem(`Give 1 to ${BUILD_STARS} stars.`)
  const comment = str(b.comment, MAX_COMMENT)
  const any = stars > 0 || comment !== ''
  const row = await env.DB.prepare(
    `UPDATE free_builds SET stars = ?1, comment = ?2, comment_by = ?3, feedback_at = ?4, seen = ?5
     WHERE id = ?6 AND player_id IN (SELECT p.id FROM players p ${MINE} WHERE t.id = ?7)
     RETURNING stars, comment, comment_by, feedback_at`,
  )
    .bind(stars, comment, any ? teacher.name : '', any ? Date.now() : null, any ? 0 : 1, String(b.id ?? ''), teacher.id)
    .first()
  if (!row) throw GONE
  return row
}
