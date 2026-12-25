// ======================================================================
// 🔑 Access codes: the owner decides what everybody can open (/admin → 🔑 Access). Nobody else can make or change them.
//  · a student in a school's class: what the owner opened for that school (the teacher chooses inside it)
//  · a student with an access code: what the owner opened for that code
//  · everybody else, and guests: the "No code" list
// ======================================================================

import { DENIED, canUse, cleanAccess, readAccess } from '../src/access'
import type { Access } from '../src/access'
import { allowTry, triesUsedUp } from './db'
import type { Env } from './env'
import { Problem, ip, json, readBody, str, today } from './http'
import { classFromCode, classFull, hasRoom, newCode, tidyCode } from './teachers'
import type { ClassInfo } from './teachers'

type Route = (req: Request, env: Env) => Promise<Response>
type CodeRow = { code: string; name: string; access: string | null; active: number; max_students: number | null; ends_on: string | null }
export type MyCode = { code: string; name: string; works: boolean } // works = false: switched off, or its end date is over

const HOUR = 60 * 60 * 1000
// the date in India, like 2026-12-23
const dateNow = () => new Date(today() * 86_400_000).toISOString().slice(0, 10)
const works = (c: CodeRow) => !!c.active && (!c.ends_on || c.ends_on >= dateNow())

// ---------- what may this person open? ----------

const noCode = async (env: Env): Promise<Access> => readAccess((await env.DB.prepare("SELECT value FROM settings WHERE key = 'nocode'").first<{ value: string }>())?.value)

const getCode = (env: Env, code: string) => env.DB.prepare('SELECT * FROM access_codes WHERE code = ?').bind(code).first<CodeRow>()

export async function accessOf(env: Env, p: { class_code: string | null; access_code: string | null }): Promise<{ access: Access; code: MyCode | null }> {
  if (p.class_code) {
    const s = await env.DB.prepare('SELECT s.access FROM classes c JOIN teachers t ON t.id = c.teacher_id JOIN schools s ON s.id = t.school_id WHERE c.code = ?').bind(p.class_code).first<{ access: string | null }>()
    if (s) return { access: readAccess(s.access), code: null }
  }
  const row = p.access_code ? await getCode(env, p.access_code) : null
  if (!row) return { access: await noCode(env), code: null }
  const ok = works(row)
  return { access: ok ? readAccess(row.access) : await noCode(env), code: { code: row.code, name: row.name, works: ok } }
}

export async function mustHave(env: Env, p: { class_code: string | null; access_code: string | null }, key: string) {
  if (!canUse((await accessOf(env, p)).access, key)) throw new Problem(DENIED, 403, 'denied')
}

// ---------- a student types a code: an access code from the owner, or a class code from a teacher ----------

// SQL, true when one more student fits. Used inside the INSERT/UPDATE that adds the student.
export const hasSpot = (code: string) =>
  `EXISTS (SELECT 1 FROM access_codes ac WHERE ac.code = ${code} AND (ac.max_students IS NULL OR (SELECT COUNT(*) FROM players ap WHERE ap.access_code = ac.code) < ac.max_students))`

export const codeFull = () => new Problem('This code is full. Please contact the admin.', 409, 'full')

export type Typed = { cls: ClassInfo; access: null } | { cls: null; access: { code: string; name: string } }

// Only wrong codes are counted (per internet connection), so nobody can keep guessing
export async function typedCode(req: Request, env: Env, typed: string): Promise<Typed | null> {
  const key = `classcode:${ip(req)}`
  const code = tidyCode(typed)
  const row = code && !(await triesUsedUp(env.DB, key, 60, HOUR)) ? await getCode(env, code) : null
  if (row && !works(row)) {
    await allowTry(env.DB, key, 60, HOUR)
    throw new Problem('This code does not work any more. Please contact the admin.', 404, 'closed')
  }
  if (row) return { cls: null, access: { code: row.code, name: row.name } }
  const cls = await classFromCode(req, env, typed)
  return cls && { cls, access: null }
}

// for a student's screen: is the code right, and is there room?
export async function lookUpCode(req: Request, env: Env): Promise<Response> {
  const found = await typedCode(req, env, new URL(req.url).searchParams.get('code') ?? '')
  if (!found) throw new Problem("That code doesn't work. Check it with the person who gave it to you.", 404, 'no-class')
  if (found.cls) {
    if (!(await env.DB.prepare(`SELECT 1 WHERE ${hasRoom('?1')}`).bind(found.cls.code).first())) throw classFull()
    return json({ class: found.cls })
  }
  if (!(await env.DB.prepare(`SELECT 1 WHERE ${hasSpot('?1')}`).bind(found.access.code).first())) throw codeFull()
  return json({ access: found.access })
}

export const guestAccess = async (env: Env) => json({ access: await noCode(env) })

// ---------- the owner (the admin password is checked in index.ts) ----------

async function list(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    'SELECT c.*, (SELECT COUNT(*) FROM players p WHERE p.access_code = c.code) AS students FROM access_codes c ORDER BY c.created_at DESC',
  ).all<CodeRow & { students: number }>()
  return json({ noCode: await noCode(env), codes: results.map((c) => ({ ...c, access: readAccess(c.access), works: works(c) })) })
}

// (the app always sends a list or null: something else is a mistake, and must not open or close everything)
export function accessFrom(v: unknown): string | null {
  if (v !== null && !Array.isArray(v)) throw new Problem('Choose what is open first.')
  const access = cleanAccess(v)
  return access && JSON.stringify(access)
}

function limitsFrom(b: { max?: unknown; endsOn?: unknown }) {
  const text = String(b.max ?? '').trim()
  const max = text ? Number(text) : null
  if (max !== null && (!Number.isInteger(max) || max < 1 || max > 100_000)) throw new Problem('Type how many students may use the code, like 40. Leave it empty for no limit.')
  const ends = String(b.endsOn ?? '').trim() || null
  if (ends && (!/^\d{4}-\d{2}-\d{2}$/.test(ends) || Number.isNaN(Date.parse(ends)))) throw new Problem('Pick a real end date, or leave it empty.')
  return { max, ends }
}

// with a code: change it; without: make a new one
async function save(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ code?: string; name: string; access: unknown; max?: unknown; endsOn?: unknown }>(req)
  const name = str(b.name, 60)
  if (!name) throw new Problem('Give the code a name, like "Summer camp".')
  const access = accessFrom(b.access)
  const { max, ends } = limitsFrom(b)
  if (b.code) {
    const code = tidyCode(b.code)
    const res = await env.DB.prepare('UPDATE access_codes SET name = ?, access = ?, max_students = ?, ends_on = ? WHERE code = ?').bind(name, access, max, ends, code).run()
    if (!res.meta.changes) throw new Problem('No such code.', 404)
    return json({ code })
  }
  for (let i = 0; i < 5; i++) {
    const code = newCode()
    // never the same as a class code or a school code: all are typed in the same box
    const res = await env.DB.prepare(
      `INSERT OR IGNORE INTO access_codes (code, name, access, active, max_students, ends_on, created_at)
       SELECT ?1, ?2, ?3, 1, ?4, ?5, ?6 WHERE NOT EXISTS (SELECT 1 FROM classes WHERE code = ?1) AND NOT EXISTS (SELECT 1 FROM schools WHERE join_code = ?1)`,
    )
      .bind(code, name, access, max, ends, Date.now())
      .run()
    if (res.meta.changes) return json({ code })
  }
  throw new Problem('Could not make a code. Try again.', 500)
}

export const ADMIN_ACCESS_ROUTES: Record<string, Route> = {
  'GET /api/admin/access': (_req, env) => list(env),
  'POST /api/admin/access-code': save,
  'POST /api/admin/access-nocode': async (req, env) => {
    const access = accessFrom((await readBody<{ access: unknown }>(req)).access)
    await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('nocode', ?)").bind(access ?? 'null').run()
    return json({ ok: true })
  },
  'POST /api/admin/access-on': async (req, env) => {
    const b = await readBody<{ code: string; on: boolean }>(req)
    const res = await env.DB.prepare('UPDATE access_codes SET active = ? WHERE code = ?').bind(b.on === true ? 1 : 0, tidyCode(b.code)).run()
    if (!res.meta.changes) throw new Problem('No such code.', 404)
    return json({ ok: true })
  },
  // its students keep their accounts and stars, and fall back to the "No code" list
  'POST /api/admin/access-delete': async (req, env) => {
    const code = tidyCode((await readBody<{ code: string }>(req)).code)
    await env.DB.batch([env.DB.prepare('UPDATE players SET access_code = NULL WHERE access_code = ?').bind(code), env.DB.prepare('DELETE FROM access_codes WHERE code = ?').bind(code)])
    return json({ ok: true })
  },
  'POST /api/admin/access-out': async (req, env) => {
    await env.DB.prepare('UPDATE players SET access_code = NULL WHERE id = ?').bind(String((await readBody<{ id: string }>(req)).id)).run()
    return json({ ok: true })
  },
  'POST /api/admin/school-access': async (req, env) => {
    const b = await readBody<{ id: string; access: unknown }>(req)
    const res = await env.DB.prepare('UPDATE schools SET access = ? WHERE id = ?').bind(accessFrom(b.access), String(b.id)).run()
    if (!res.meta.changes) throw new Problem('No such school.', 404)
    return json({ ok: true })
  },
}
