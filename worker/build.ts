// ======================================================================
// ⬆ Upload to a real Arduino: gets the code ready for the Uno (compiler/server.mjs does the work).
// Finished results are kept, so a class sending the same code waits only once.
// ======================================================================

import { allowTry } from './db'
import { sha256 } from './crypto'
import type { Env } from './env'
import { DENIED, UNO, canUse, readAccess } from '../src/access'
import { mustHave } from './access'
import { DAY, Problem, cookieToken, json, readBody } from './http'

type Built = { ok: true; hex: string; flash: number; ram: number } | { ok: false; line: number; msg: string; retry?: boolean }

const VERSION = 'uno-1' // change it when the board files or libraries change: everything is prepared afresh
const KEEP = 60 * DAY
const MAX_CODE = 60_000

const PER_DAY = 2000 // new programs a day for everyone together, so the bill stays small

// can this server prepare code for a real Arduino?
export const canBuild = (env: Env) => !env.UPLOADS_OFF && !!(env.COMPILER_URL || env.COMPILER)

function askCompiler(env: Env, code: string): Promise<Response> {
  const ask = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }), signal: AbortSignal.timeout(90_000) }
  if (env.COMPILER_URL) return fetch(`${env.COMPILER_URL}/compile`, ask)
  return env.COMPILER!.get(env.COMPILER!.idFromName('uno')).fetch('http://compiler/compile', ask)
}

// a student or a teacher who is logged in
// key: what the owner must have opened for them (src/access.ts)
export async function whoAsks(req: Request, env: Env, key: string): Promise<string | null> {
  for (const [cookie, table, col] of [
    ['ck_session', 'sessions', 'player_id'],
    ['ck_teacher', 'teacher_sessions', 'teacher_id'],
  ]) {
    const token = cookieToken(req, cookie)
    if (!token) continue
    const row = await env.DB.prepare(`SELECT ${col} AS id FROM ${table} WHERE token_hash = ? AND expires_at > ?`)
      .bind(await sha256(token), Date.now())
      .first<{ id: string }>()
    if (!row) continue
    if (col === 'player_id') {
      const p = await env.DB.prepare('SELECT class_code, access_code FROM players WHERE id = ?').bind(row.id).first<{ class_code: string | null; access_code: string | null }>()
      if (p) await mustHave(env, p, key)
    } else {
      const s = await env.DB.prepare('SELECT s.access FROM teachers t JOIN schools s ON s.id = t.school_id WHERE t.id = ?').bind(row.id).first<{ access: string | null }>()
      if (!canUse(readAccess(s?.access), key)) throw new Problem(DENIED, 403, 'denied')
    }
    return row.id
  }
  return null
}

export async function buildForUno(req: Request, env: Env): Promise<Response> {
  const who = await whoAsks(req, env, UNO) // 🔑 the owner decides who may upload to a real Arduino
  if (!who) throw new Problem('Please log in first, then press ⬆ Upload again.', 401)
  const { code } = await readBody<{ code?: unknown }>(req)
  if (typeof code !== 'string' || !code.trim()) throw new Problem('There is no code to send yet.')
  if (code.length > MAX_CODE) throw new Problem('This code is too long for an Arduino Uno.', 413)

  const src = code.replace(/\r\n?/g, '\n')
  const key = await sha256(`${VERSION}\n${src}`)
  const now = Date.now()
  const kept = await env.DB.prepare('SELECT result FROM builds WHERE key = ?').bind(key).first<{ result: string }>()
  if (kept) return json(JSON.parse(kept.result))

  if (!canBuild(env)) throw new Problem('Sending code to a real Arduino is not switched on yet.', 503, 'no-compiler')
  if (!(await allowTry(env.DB, `build:${who}`, 60, 10 * 60 * 1000))) throw new Problem('That is a lot of uploads! Wait a few minutes, then try again.', 429)
  if (!(await allowTry(env.DB, 'build:everyone', PER_DAY, DAY))) throw new Problem('Very many programs were uploaded today. Please try again tomorrow.', 429)

  let built: Built
  try {
    const res = await askCompiler(env, src)
    built = await res.json<Built>()
    if (typeof built?.ok !== 'boolean') throw new Error(`compiler answered ${res.status}`)
  } catch (e) {
    console.error('compiler', e)
    throw new Problem('The code could not be prepared right now. Try again in a minute.', 503)
  }
  if (built.ok || !built.retry)
    await env.DB.batch([
      env.DB.prepare('INSERT OR REPLACE INTO builds (key, result, at) VALUES (?, ?, ?)').bind(key, JSON.stringify(built), now),
      env.DB.prepare('DELETE FROM builds WHERE at < ?').bind(now - KEEP),
    ])
  return json(built)
}
