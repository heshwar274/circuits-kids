// ======================================================================
// Schools, teachers and classes: three levels.
//  · The OWNER (/admin, admin password) makes one account per SCHOOL: a password + a school code.
//  · A TEACHER asks for an account on /teacher by typing the school code → waits as 'pending'.
//  · The SCHOOL (/school) approves its own teachers: that makes the teacher's password + first class code.
//    It can also give new passwords, add classes and switch teachers off. The owner can do all of this too.
//  · STUDENTS type a class code at sign-up or later in ⚙️ My account.
//  · A teacher sees only the students in their own classes; a school sees its whole school.
//    Nobody here sees a parent's email.
// ======================================================================

import { buildsFor, giveFeedback, openBuildFor, ownerBuilds, ownerSetBuilds } from './builds'
import { checkPassword, hashPassword, randomId, randomToken, sha256 } from './crypto'
import { allowTry, clearTries, triesUsedUp } from './db'
import type { Env } from './env'
import { DAY, Problem, SESSION_DAYS, cookieToken, friendlyPassword, today, ip, json, readBody, sessionCookie, str } from './http'
import { TEACHER_PARTS, readAccess, teacherSees } from '../src/access'
import { accessOf } from './access'
import { accessFrom } from './access'
import { gamesFor } from './games'
import { CHAPTER_1, emailProblem, gradeProblem } from '../src/rules'

const TEACHER_COOKIE = 'ck_teacher'
const SCHOOL_COOKIE = 'ck_school'
type Route = (req: Request, env: Env) => Promise<Response>

// ---------- codes (class codes and school codes) ----------

// 6 letters/numbers without look-alikes (no 0 O 1 I L), shown as ABC-123: hard to guess, easy to type
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function newCode(): string {
  const r = crypto.getRandomValues(new Uint8Array(6))
  const c = [...r].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
  return `${c.slice(0, 3)}-${c.slice(3)}`
}
// what someone types → the stored form ("abc123", "ABC 123" → "ABC-123")
export function tidyCode(v: unknown): string {
  const c = String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return c.length === 6 ? `${c.slice(0, 3)}-${c.slice(3)}` : ''
}

async function makeClass(env: Env, teacherId: string, name: string): Promise<string> {
  // a new class starts with Chapter 1, or with nothing when the teacher teaches first; the teacher opens more
  const school = await env.DB.prepare('SELECT s.teach_mode FROM teachers t JOIN schools s ON s.id = t.school_id WHERE t.id = ?').bind(teacherId).first<{ teach_mode: string }>()
  const first = school?.teach_mode === 'teacher' ? [] : [CHAPTER_1]
  for (let i = 0; i < 5; i++) {
    const code = newCode()
    const res = await env.DB.prepare('INSERT OR IGNORE INTO classes (code, teacher_id, name, active, created_at, visible) VALUES (?, ?, ?, 1, ?, ?)')
      .bind(code, teacherId, name, Date.now(), JSON.stringify(first))
      .run()
    if (res.meta.changes) return code
  }
  throw new Problem('Could not make a class code. Try again.', 500)
}

// logo: the address of the school's logo picture, or null
// visible: the steps the teacher opened for this class, or null = all of them
// books: school books opened besides the student's own class ([8] = also the Class 8 book)
export type ClassInfo = { code: string; name: string; school: string; teacher: string; logo: string | null; visible: string[] | null; books: number[]; book: boolean; course: number; quick: boolean }

function readVisible(raw: string | null): string[] | null {
  if (raw === null) return null
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function readBooks(raw: string | null): number[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)) : []
  } catch {
    return []
  }
}

const logoUrl = (schoolId: string, version: number) => `/api/logo/${schoolId}?v=${version}`

// a class to join: it must be open, with its teacher and school switched on.
// member = true: the class a student is already in. A closed class keeps its students and its list of open lessons.
export async function findClass(env: Env, code: string, member = false): Promise<ClassInfo | null> {
  if (!code) return null
  const row = await env.DB.prepare(
    `SELECT c.code, c.name, s.name AS school, t.name AS teacher, s.id AS school_id, s.logo_version, s.logo IS NOT NULL AS has_logo, c.visible, c.books, c.show_book, c.course_week, c.quick_start
     FROM classes c JOIN teachers t ON t.id = c.teacher_id JOIN schools s ON s.id = t.school_id
     WHERE c.code = ? ${member ? '' : `AND c.active = 1 AND t.status = 'active' AND s.status = 'active'`}`,
  )
    .bind(code)
    .first<{ code: string; name: string; school: string; teacher: string; school_id: string; logo_version: number; has_logo: number; visible: string | null; books: string | null; show_book: number; course_week: number; quick_start: number }>()
  if (!row) return null
  return { code: row.code, name: row.name, school: row.school, teacher: row.teacher, logo: row.has_logo ? logoUrl(row.school_id, row.logo_version) : null, visible: readVisible(row.visible), books: readBooks(row.books), book: !!row.show_book, course: row.course_week, quick: !!row.quick_start }
}

// the class for a code a student typed. Only wrong codes are counted, per internet connection: a whole school
// behind one Wi-Fi can join in the same hour, and nobody can keep guessing codes.
export async function classFromCode(req: Request, env: Env, typed: string): Promise<ClassInfo | null> {
  const key = `classcode:${ip(req)}`
  const HOUR = 60 * 60 * 1000
  if (await triesUsedUp(env.DB, key, 60, HOUR)) throw new Problem('Too many wrong class codes. Please wait an hour.', 429)
  const cls = await findClass(env, tidyCode(typed))
  if (cls) return cls
  await allowTry(env.DB, key, 60, HOUR)
  if (await env.DB.prepare('SELECT 1 FROM schools WHERE join_code = ?').bind(tidyCode(typed)).first())
    throw new Problem('That is the school code: it is only for teachers. Ask your teacher for the class code.', 404, 'school-code')
  if (await findClass(env, tidyCode(typed), true)) throw new Problem('This class is closed for new students right now. Ask your teacher.', 404, 'closed')
  return null
}

// ---------- student logins ("seats"): one seat = one student in a class ----------

const STUDENTS_OF = `SELECT COUNT(*) FROM players q JOIN classes qc ON qc.code = q.class_code JOIN teachers qt ON qt.id = qc.teacher_id`

// SQL, true when one more student fits in the class. Used inside the INSERT/UPDATE that adds the student,
// so two students joining at the same moment can never share the last seat.
//  · the teacher's own share must not be full, and neither must the whole school
//  · a teacher without a share uses only what the school has not given to other teachers
export const hasRoom = (code: string) => `EXISTS (
  SELECT 1 FROM classes rc JOIN teachers rt ON rt.id = rc.teacher_id JOIN schools rs ON rs.id = rt.school_id
  WHERE rc.code = ${code}
    AND (rt.seats IS NULL OR (${STUDENTS_OF} WHERE qt.id = rt.id) < rt.seats)
    AND (rs.seats IS NULL OR (${STUDENTS_OF} WHERE qt.school_id = rs.id) < rs.seats)
    AND (rs.seats IS NULL OR rt.seats IS NOT NULL OR
      (${STUDENTS_OF} WHERE qt.school_id = rs.id AND qt.seats IS NULL) < rs.seats - (SELECT COALESCE(SUM(o.seats), 0) FROM teachers o WHERE o.school_id = rs.id)))`

export const classFull = () => new Problem('This class is full. Ask your teacher to make room for you.', 409, 'full')

// what was typed → a number of logins, or null for "no limit"
function seatsFrom(v: unknown): number | null {
  if (v === null || v === undefined || String(v).trim() === '') return null
  const n = Number(v)
  if (!Number.isInteger(n) || n < 0 || n > 100_000) throw new Problem('Type how many student logins, like 40. Leave it empty for no limit.')
  return n
}

// ---------- school logos (kept small in the database, sent with a long cache) ----------

const MAX_LOGO = 200_000 // characters of the data: URL (the app shrinks pictures to ~256 px first)

function cleanLogo(v: unknown): string | null {
  if (v === null || v === '') return null
  const s = String(v ?? '')
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) throw new Problem('That picture did not work. Use a PNG or JPG logo.')
  if (s.length > MAX_LOGO) throw new Problem('That logo is too big. Try a smaller picture.')
  return s
}

async function saveLogo(env: Env, schoolId: string, raw: unknown) {
  const logo = cleanLogo(raw)
  const res = await env.DB.prepare('UPDATE schools SET logo = ?, logo_version = logo_version + 1 WHERE id = ?').bind(logo, schoolId).run()
  if (!res.meta.changes) throw new Problem('No such school.', 404)
  const row = await env.DB.prepare('SELECT logo_version FROM schools WHERE id = ?').bind(schoolId).first<{ logo_version: number }>()
  return { logo: logo ? logoUrl(schoolId, row?.logo_version ?? 0) : null }
}

// GET /api/logo/<school id>?v=<version>
export async function serveLogo(env: Env, schoolId: string): Promise<Response> {
  const row = await env.DB.prepare('SELECT logo FROM schools WHERE id = ?').bind(schoolId).first<{ logo: string | null }>()
  const m = row?.logo?.match(/^data:(image\/[a-z]+);base64,(.+)$/)
  if (!m) return new Response('no logo', { status: 404 })
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))
  // the address changes with every new logo (?v=), so browsers may keep it for a year
  return new Response(bytes, { headers: { 'Content-Type': m[1], 'Cache-Control': 'public, max-age=31536000, immutable' } })
}

// ---------- logins (teacher and school work the same way) ----------

type Kind = 'teacher' | 'school'
const T = {
  teacher: { table: 'teachers', sessions: 'teacher_sessions', idCol: 'teacher_id', cookie: TEACHER_COOKIE },
  school: { table: 'schools', sessions: 'school_sessions', idCol: 'school_id', cookie: SCHOOL_COOKIE },
} as const

type TeacherRow = { id: string; school_id: string; name: string; email: string; school: string; status: string; password: string | null; weekly_email: number; seats: number | null; sees?: string | null }
type SchoolRow = { id: string; name: string; contact_name: string; email: string; join_code: string; status: string; password: string; seats: number | null; teach_mode: string; access: string | null }

// how a school's students learn: 'teacher' = "Teach by teacher", 'own' = "Own teach"
const teachModeFrom = (v: unknown) => (v === 'teacher' ? 'teacher' : 'own')

async function current<R>(req: Request, env: Env, kind: Kind): Promise<R> {
  const t = T[kind]
  const token = cookieToken(req, t.cookie)
  if (!token) throw new Problem('Please log in again.', 401)
  const row = await env.DB.prepare(
    `SELECT x.* FROM ${t.sessions} s JOIN ${t.table} x ON x.id = s.${t.idCol} WHERE s.token_hash = ? AND s.expires_at > ? AND x.status = 'active'`,
  )
    .bind(await sha256(token), Date.now())
    .first<R>()
  if (!row) throw new Problem('Please log in again.', 401)
  return row
}

async function startSession(req: Request, env: Env, kind: Kind, id: string): Promise<Response> {
  const t = T[kind]
  const token = randomToken()
  const now = Date.now()
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO ${t.sessions} (token_hash, ${t.idCol}, expires_at) VALUES (?, ?, ?)`).bind(await sha256(token), id, now + SESSION_DAYS * DAY),
    env.DB.prepare(`DELETE FROM ${t.sessions} WHERE expires_at < ?`).bind(now),
    env.DB.prepare(`UPDATE ${t.table} SET last_seen_at = ? WHERE id = ?`).bind(now, id),
  ])
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(req, t.cookie, token) })
}

function loginRoute(kind: Kind): Route {
  return async (req, env) => {
    const b = await readBody<{ email: string; password: string }>(req)
    const email = str(b.email, 80).toLowerCase()
    const key = `${kind}-login:${email}`
    if (!(await allowTry(env.DB, key, 8, 15 * 60 * 1000))) throw new Problem('Too many wrong tries. Please wait 15 minutes.', 429)
    const row = await env.DB.prepare(`SELECT id, status, password FROM ${T[kind].table} WHERE email_key = ?`).bind(email).first<{ id: string; status: string; password: string | null }>()
    if (row?.status === 'pending')
      throw new Problem('Your request is waiting for your school to approve it. The school will give you your password.', 403, 'pending')
    if (row?.status === 'off') throw new Problem('This account is switched off. Please contact your school or the Circuit Kids team.', 403, 'off')
    if (!row?.password || !(await checkPassword(String(b.password ?? ''), row.password))) throw new Problem('That email or password is not right.', 401)
    await clearTries(env.DB, key)
    return startSession(req, env, kind, row.id)
  }
}

function logoutRoute(kind: Kind): Route {
  return async (req, env) => {
    const t = T[kind]
    const token = cookieToken(req, t.cookie)
    if (token) await env.DB.prepare(`DELETE FROM ${t.sessions} WHERE token_hash = ?`).bind(await sha256(token)).run()
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(req, t.cookie, null) })
  }
}

function passwordRoute(kind: Kind): Route {
  return async (req, env) => {
    const t = T[kind]
    const me = await current<{ id: string; password: string | null }>(req, env, kind)
    const b = await readBody<{ old: string; password: string }>(req)
    if (!me.password || !(await checkPassword(String(b.old ?? ''), me.password))) throw new Problem('Your old password is not right.', 401)
    if (String(b.password ?? '').length < 8) throw new Problem('The new password needs at least 8 characters.')
    await env.DB.batch([
      env.DB.prepare(`UPDATE ${t.table} SET password = ? WHERE id = ?`).bind(await hashPassword(b.password), me.id),
      env.DB.prepare(`DELETE FROM ${t.sessions} WHERE ${t.idCol} = ? AND token_hash != ?`).bind(me.id, await sha256(cookieToken(req, t.cookie) ?? '')),
    ])
    return json({ ok: true })
  }
}

// ---------- progress lists ----------

const studentColumns = () => `p.id, p.username, p.avatar, p.age, p.grade, p.class_code, p.created_at, p.last_seen_at,
  COALESCE(g.done_count, 0) AS done, COALESCE(g.total_steps, 0) AS total,
  (SELECT COUNT(*) FROM finished f WHERE f.player_id = p.id AND f.at >= ?1) AS done_this_week,
  (SELECT COALESCE(SUM(w.stars), 0) FROM game_work w WHERE w.player_id = p.id) AS game_stars,
  CASE WHEN p.switch_day = ${today()} THEN p.switches ELSE 0 END AS switches_today`

// ======================================================================
// Teachers
// ======================================================================

// 1) ask for an account with the school code (anyone; the school decides)
async function teacherRequest(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ name: string; email: string; schoolCode: string; phone?: string; message?: string }>(req)
  const name = str(b.name, 60)
  const email = str(b.email, 80).toLowerCase()
  if (name.length < 2) throw new Problem('Please type your name.')
  if (emailProblem(email)) throw new Problem('Please type your email, like name@school.com')
  if (!(await allowTry(env.DB, `teacher-request:${ip(req)}`, 10, DAY))) throw new Problem('Too many requests from here today. Please try again tomorrow.', 429)
  const school = await env.DB.prepare(`SELECT id, name FROM schools WHERE join_code = ? AND status = 'active'`).bind(tidyCode(b.schoolCode)).first<{ id: string; name: string }>()
  if (!school) throw new Problem("That school code doesn't work. Ask your school for the Circuit Kids school code.", 404, 'no-school')
  const existing = await env.DB.prepare('SELECT status FROM teachers WHERE email_key = ?').bind(email).first<{ status: string }>()
  if (existing) {
    if (existing.status === 'pending') return json({ ok: true, school: school.name, already: true })
    throw new Problem('There is already a teacher account with this email. Log in, or ask your school for a new password.', 409)
  }
  await env.DB.prepare(
    `INSERT INTO teachers (id, school_id, name, email, email_key, school, phone, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
  )
    .bind(randomId(), school.id, name, email, email, school.name, str(b.phone, 30) || null, str(b.message, 500) || null, Date.now())
    .run()
  return json({ ok: true, school: school.name })
}

function readTaught(raw: string | null): Record<string, number> {
  try {
    const v: unknown = JSON.parse(raw ?? '{}')
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, number>) : {}
  } catch {
    return {}
  }
}
const withLists = (classes: unknown[]) =>
  (classes as { visible: string | null; taught: string | null; books: string | null }[]).map((c) => ({ ...c, visible: readVisible(c.visible), taught: readTaught(c.taught), books: readBooks(c.books) }))

// the teacher's page: their classes and the students in them
async function teacherDashboard(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const [{ results: classes }, { results: students }] = await env.DB.batch([
    env.DB.prepare(
      `SELECT c.code, c.name, c.active, c.created_at, c.visible, c.taught, c.books, c.show_book, c.course_week, c.quick_start, (SELECT COUNT(*) FROM players p WHERE p.class_code = c.code) AS students
       FROM classes c WHERE c.teacher_id = ? ORDER BY c.created_at`,
    ).bind(t.id),
    env.DB.prepare(
      `SELECT ${studentColumns()} FROM players p JOIN classes c ON c.code = p.class_code LEFT JOIN progress g ON g.player_id = p.id
       WHERE c.teacher_id = ?2 ORDER BY p.username COLLATE NOCASE`,
    ).bind(Date.now() - 7 * DAY, t.id),
  ])
  const school = await env.DB.prepare('SELECT teach_mode, access FROM schools WHERE id = ?').bind(t.school_id).first<{ teach_mode: string; access: string | null }>()
  const own = await env.DB.prepare('SELECT sees FROM teachers WHERE id = ?').bind(t.id).first<{ sees: string | null }>()
  const teachMode = teachModeFrom(school?.teach_mode)
  // how many students of each class finished each step (shown next to the sessions)
  const counts =
    teachMode === 'teacher'
      ? (
          await env.DB.prepare(
            `SELECT p.class_code AS code, f.step_id AS id, COUNT(*) AS n FROM finished f JOIN players p ON p.id = f.player_id JOIN classes c ON c.code = p.class_code
             WHERE c.teacher_id = ? GROUP BY p.class_code, f.step_id`,
          )
            .bind(t.id)
            .all()
        ).results
      : []
  return json({
    teacher: { name: t.name, email: t.email, school: t.school, weeklyEmail: !!t.weekly_email, seats: t.seats, teachMode, access: readAccess(school?.access), sees: teacherSees(readAccess(own?.sees), readAccess(school?.access)) },
    classes: withLists(classes),
    students,
    counts,
    now: Date.now(),
  })
}

async function teacherAddClass(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  return json({ code: await addClassFor(env, t.id, (await readBody<{ name: string }>(req)).name) })
}

async function addClassFor(env: Env, teacherId: string, rawName: unknown): Promise<string> {
  const name = str(rawName, 40)
  if (name.length < 1) throw new Problem('Give the class a name, like "Class 4B".')
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM classes WHERE teacher_id = ?').bind(teacherId).first<{ n: number }>()
  if ((count?.n ?? 0) >= 30) throw new Problem('That is a lot of classes! Ask the Circuit Kids team if you need more.')
  return makeClass(env, teacherId, name)
}

async function teacherClassActive(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ code: string; active: boolean }>(req)
  await env.DB.prepare('UPDATE classes SET active = ? WHERE code = ? AND teacher_id = ?').bind(b.active ? 1 : 0, tidyCode(b.code), t.id).run()
  return json({ ok: true })
}

// which missions and lessons the students of one class see (null = all of them)
async function teacherClassVisible(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ code: string; visible: unknown }>(req)
  const ok = b.visible === null || (Array.isArray(b.visible) && b.visible.length <= 1000 && b.visible.every((x) => typeof x === 'string' && x.length <= 80))
  if (!ok) throw new Problem('That list of lessons did not work. Please try again.')
  const list = b.visible === null ? null : JSON.stringify([...new Set(b.visible as string[])])
  const res = await env.DB.prepare('UPDATE classes SET visible = ? WHERE code = ? AND teacher_id = ?').bind(list, tidyCode(b.code), t.id).run()
  if (!res.meta.changes) throw new Problem('No such class.', 404)
  return json({ ok: true })
}

// school books opened for the class besides each student's own; steps: the missions that open with them
async function teacherClassBooks(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ code: string; books: unknown; steps: unknown }>(req)
  const okBooks = Array.isArray(b.books) && b.books.length <= 12 && b.books.every((x) => Number.isInteger(x) && x >= 1 && x <= 12)
  const okSteps = Array.isArray(b.steps) && b.steps.length <= 1000 && b.steps.every((x) => typeof x === 'string' && x.length <= 80)
  if (!okBooks || !okSteps) throw new Problem('That list of books did not work. Please try again.')
  const code = tidyCode(b.code)
  const c = await env.DB.prepare('SELECT visible FROM classes WHERE code = ? AND teacher_id = ?').bind(code, t.id).first<{ visible: string | null }>()
  if (!c) throw new Problem('No such class.', 404)
  const open = readVisible(c.visible) // null = everything is open already
  const visible = open && JSON.stringify([...new Set([...open, ...(b.steps as string[])])])
  await env.DB.prepare('UPDATE classes SET visible = ?, books = ? WHERE code = ?').bind(visible, JSON.stringify([...new Set(b.books as number[])]), code).run()
  return json({ ok: true })
}

// the class a student studies in: set by their teacher (a wrong pick at sign-up, or a new school year)
async function teacherStudentGrade(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ id: string; grade: string }>(req)
  const grade = str(b.grade, 20)
  const problem = gradeProblem(grade)
  if (problem) throw new Problem(problem)
  const res = await env.DB.prepare('UPDATE players SET grade = ? WHERE id = ? AND class_code IN (SELECT code FROM classes WHERE teacher_id = ?)').bind(grade, String(b.id), t.id).run()
  if (!res.meta.changes) throw new Problem('No such student.', 404)
  return json({ ok: true })
}

// 🤖 My Arduino course is open up to this week: 0 (hidden) to 32
function weekFrom(raw: unknown): number {
  if (!Number.isInteger(raw) || (raw as number) < 0 || (raw as number) > 32) throw new Problem('That week did not work. Please try again.')
  return raw as number
}

// a teaching session: open its lessons and missions for the class, and (taught) remember when it was taught
async function teacherSession(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ code: string; session: unknown; steps: unknown; taught: boolean; week?: unknown }>(req)
  const code = tidyCode(b.code)
  const okId = (x: unknown): x is string => typeof x === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(x)
  if (!okId(b.session) || !Array.isArray(b.steps) || !b.steps.length || b.steps.length > 50 || !b.steps.every(okId)) throw new Problem('That session did not work. Please try again.')
  const c = await env.DB.prepare('SELECT visible, taught FROM classes WHERE code = ? AND teacher_id = ?').bind(code, t.id).first<{ visible: string | null; taught: string | null }>()
  if (!c) throw new Problem('No such class.', 404)
  const week = b.week === undefined ? 0 : weekFrom(b.week) // 🤖 a session of the Arduino course opens its week, not single missions
  const quick = /^q[a-g]-1$/.test(b.session) ? 1 : 0 // 🚀 a Quick start session shows the Quick start
  const open = readVisible(c.visible) // null = everything is open already
  const visible = open && JSON.stringify([...new Set([...open, ...(week || quick ? [] : b.steps)])])
  const taught = readTaught(c.taught)
  if (b.taught === true) taught[b.session] = Date.now()
  await env.DB.prepare('UPDATE classes SET visible = ?, taught = ?, course_week = MAX(course_week, ?), quick_start = MAX(quick_start, ?) WHERE code = ?').bind(visible, JSON.stringify(taught), week, quick, code).run()
  return json({ ok: true })
}

// 🚀 the Quick start of a class: what each student finished, showed in a test, or got wrong
async function quickResults(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const code = tidyCode((await readBody<{ code: string }>(req)).code)
  if (!(await env.DB.prepare('SELECT 1 FROM classes WHERE code = ? AND teacher_id = ?').bind(code, t.id).first())) throw new Problem('No such class.', 404)
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.username, p.avatar, p.grade, json_extract(g.data, '$.completed') AS completed, json_extract(g.data, '$.marks') AS marks
     FROM players p LEFT JOIN progress g ON g.player_id = p.id WHERE p.class_code = ? ORDER BY p.username COLLATE NOCASE`,
  )
    .bind(code)
    .all<{ id: string; username: string; avatar: string; grade: string | null; completed: string | null; marks: string | null }>()
  const students = results.map((r) => ({
    ...r,
    grade: r.grade ?? '',
    completed: (readVisible(r.completed ?? '[]') ?? []).filter((id) => /^(q|learn-|first-)/.test(id)),
    marks: readVisible(r.marks ?? '[]') ?? [],
  }))
  return json({ students })
}

// 🚀 the teacher lets one student skip a Quick start week without the test.
// (changed inside the database in one go, so nothing else in the student's progress is touched)
async function quickSkip(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const b = await readBody<{ id: string; unit: unknown }>(req)
  const unit = String(b.unit ?? '')
  if (!/^q[0a-g]$/.test(unit)) throw new Problem('That week did not work. Please try again.')
  const id = await myStudent(env, b.id, 't.id', t.id)
  await env.DB.batch([
    env.DB.prepare(`INSERT OR IGNORE INTO progress (player_id, data, done_count, total_steps, updated_at) VALUES (?, '{"completed":[],"codes":{}}', 0, 0, ?)`).bind(id, Date.now()),
    env.DB.prepare(
      `UPDATE progress SET data = json_set(data, '$.marks', json((SELECT json_group_array(value) FROM
         (SELECT value FROM json_each(COALESCE(json_extract(progress.data, '$.marks'), '[]')) UNION SELECT ?1)))) WHERE player_id = ?2`,
    ).bind(`${unit}-skip`, id),
  ])
  return json({ ok: true })
}

// a student may be seen by their own teacher or school only
async function myStudent(env: Env, studentId: unknown, where: 't.id' | 't.school_id', staffId: string): Promise<string> {
  const id = String(studentId ?? '')
  const mine = await env.DB.prepare(`SELECT 1 FROM players p JOIN classes c ON c.code = p.class_code JOIN teachers t ON t.id = c.teacher_id WHERE p.id = ?1 AND ${where} = ?2`)
    .bind(id, staffId)
    .first()
  if (!mine) throw new Problem('No such student.', 404)
  return id
}

// what one student finished, and in short how they wrote the code of each mission
async function finishedBy(env: Env, studentId: unknown, where: 't.id' | 't.school_id', staffId: string) {
  return workOf(env, await myStudent(env, studentId, where, staffId))
}
async function workOf(env: Env, id: string) {
  const [steps, how] = await env.DB.batch([
    env.DB.prepare('SELECT step_id AS id, at FROM finished WHERE player_id = ?').bind(id),
    env.DB.prepare('SELECT step_id AS id, summary FROM how_written WHERE player_id = ?').bind(id),
  ])
  return { steps: steps.results, how: (how.results as { id: string; summary: string }[]).map((r) => ({ id: r.id, sum: JSON.parse(r.summary) })) }
}

// every edit of one mission, for the replay
async function codeBy(env: Env, b: { id: string; step: string }, where: 't.id' | 't.school_id', staffId: string) {
  return codeOf(env, await myStudent(env, b.id, where, staffId), b.step)
}
async function codeOf(env: Env, id: string, step: unknown) {
  const row = await env.DB.prepare('SELECT data FROM how_written WHERE player_id = ? AND step_id = ?').bind(id, String(step ?? '')).first<{ data: string }>()
  if (!row) throw new Problem('There is no code for this mission yet.', 404)
  return { how: JSON.parse(row.data) }
}

// 🔐 for the owner: any student, also without a class
async function studentForOwner(env: Env, studentId: unknown) {
  const p = await env.DB.prepare(
    `SELECT p.id, p.class_code, p.access_code, c.name AS class_name, c.visible, c.course_week, t.name AS teacher, s.name AS school FROM players p
     LEFT JOIN classes c ON c.code = p.class_code LEFT JOIN teachers t ON t.id = c.teacher_id LEFT JOIN schools s ON s.id = t.school_id WHERE p.id = ?`,
  )
    .bind(String(studentId ?? ''))
    .first<{ id: string; class_code: string | null; access_code: string | null; class_name: string | null; visible: string | null; course_week: number | null; teacher: string | null; school: string | null }>()
  if (!p) throw new Problem('No such student.', 404)
  const [work, { access }] = await Promise.all([workOf(env, p.id), accessOf(env, p)])
  return { ...work, access, visible: readVisible(p.visible), week: p.course_week, place: [p.class_name, p.teacher, p.school].filter(Boolean).join(' · ') }
}
const OWNER = { where: "'owner'", id: 'owner' } as const

// a new password for one of my students (a shared or forgotten password): every device is logged out
async function newStudentPassword(env: Env, studentId: unknown, where: 't.id' | 't.school_id', staffId: string) {
  const id = await myStudent(env, studentId, where, staffId)
  const password = friendlyPassword()
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET password = ?, switches = 0 WHERE id = ?').bind(await hashPassword(password), id),
    env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(id),
  ])
  const p = await env.DB.prepare('SELECT username FROM players WHERE id = ?').bind(id).first<{ username: string }>()
  await clearTries(env.DB, `login:${p?.username.toLowerCase()}`)
  return { password }
}

async function teacherRemoveStudent(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const { id } = await readBody<{ id: string }>(req)
  await env.DB.prepare('UPDATE players SET class_code = NULL WHERE id = ? AND class_code IN (SELECT code FROM classes WHERE teacher_id = ?)').bind(String(id), t.id).run()
  return json({ ok: true })
}

async function teacherWeekly(req: Request, env: Env): Promise<Response> {
  const t = await current<TeacherRow>(req, env, 'teacher')
  const { weeklyEmail } = await readBody<{ weeklyEmail: boolean }>(req)
  await env.DB.prepare('UPDATE teachers SET weekly_email = ? WHERE id = ?').bind(weeklyEmail ? 1 : 0, t.id).run()
  return json({ ok: true })
}

// ======================================================================
// Managing teachers: the school (only its own teachers) or the owner (every school)
// ======================================================================

type Scope = { schoolId: string | null } // null = the owner

// the teacher must belong to this school (the owner may touch any teacher)
async function teacherIn(env: Env, scope: Scope, id: unknown) {
  const t = await env.DB.prepare('SELECT id, school_id, email, status FROM teachers WHERE id = ?').bind(String(id ?? '')).first<{ id: string; school_id: string; email: string; status: string }>()
  if (!t || (scope.schoolId && t.school_id !== scope.schoolId)) throw new Problem('No such teacher.', 404)
  return t
}

// lists for the school page / the owner page
async function manageList(env: Env, scope: Scope) {
  const where = scope.schoolId ? 'WHERE t.school_id = ?1' : ''
  const bind = (s: D1PreparedStatement) => (scope.schoolId ? s.bind(scope.schoolId) : s)
  const [{ results: teachers }, { results: classes }] = await env.DB.batch([
    bind(
      env.DB.prepare(
        `SELECT t.id, t.school_id, t.name, t.email, t.school, t.phone, t.message, t.status, t.created_at, t.approved_at, t.last_seen_at, t.seats, t.sees
         FROM teachers t ${where} ORDER BY t.status = 'pending' DESC, t.created_at DESC`,
      ),
    ),
    bind(
      env.DB.prepare(
        `SELECT c.code, c.teacher_id, c.name, c.active, c.visible, c.taught, c.books, c.show_book, c.course_week, c.quick_start, (SELECT COUNT(*) FROM players p WHERE p.class_code = c.code) AS students
         FROM classes c JOIN teachers t ON t.id = c.teacher_id ${where} ORDER BY c.created_at`,
      ),
    ),
  ])
  return { teachers: (teachers as { sees: string | null }[]).map((t) => ({ ...t, sees: readAccess(t.sees) })), classes: withLists(classes) }
}

// switch a teacher on: a password + a first class (the school passes the password on to the teacher)
async function approve(env: Env, scope: Scope, b: { id?: string; className?: string }) {
  const t = await teacherIn(env, scope, b.id)
  const password = friendlyPassword()
  await env.DB.prepare(`UPDATE teachers SET status = 'active', password = ?, approved_at = COALESCE(approved_at, ?) WHERE id = ?`).bind(await hashPassword(password), Date.now(), t.id).run()
  const has = await env.DB.prepare('SELECT code FROM classes WHERE teacher_id = ? LIMIT 1').bind(t.id).first<{ code: string }>()
  const code = has?.code ?? (await makeClass(env, t.id, str(b.className, 40) || 'My class'))
  return { email: t.email, password, code }
}

// the school (or owner) adds a teacher directly, without a request
async function addTeacher(env: Env, scope: Scope, b: { schoolId?: string; name?: string; email?: string; className?: string }) {
  const schoolId = scope.schoolId ?? str(b.schoolId, 40)
  const school = await env.DB.prepare('SELECT id, name FROM schools WHERE id = ?').bind(schoolId).first<{ id: string; name: string }>()
  if (!school) throw new Problem('Pick the school first.')
  const name = str(b.name, 60)
  const email = str(b.email, 80).toLowerCase()
  if (name.length < 2 || emailProblem(email)) throw new Problem("Fill in the teacher's name and a real email.")
  if (await env.DB.prepare('SELECT 1 FROM teachers WHERE email_key = ?').bind(email).first()) throw new Problem('A teacher with this email is already in the list.')
  const id = randomId()
  await env.DB.prepare(`INSERT INTO teachers (id, school_id, name, email, email_key, school, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`)
    .bind(id, school.id, name, email, email, school.name, Date.now())
    .run()
  return approve(env, scope, { id, className: b.className })
}

async function newTeacherPassword(env: Env, scope: Scope, b: { id?: string }) {
  const t = await teacherIn(env, scope, b.id)
  if (t.status === 'pending') throw new Problem('Approve the teacher first.')
  const password = friendlyPassword()
  await env.DB.batch([
    env.DB.prepare('UPDATE teachers SET password = ? WHERE id = ?').bind(await hashPassword(password), t.id),
    env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id = ?').bind(t.id),
  ])
  return { email: t.email, password }
}

async function setTeacherOn(env: Env, scope: Scope, b: { id?: string; on?: boolean }) {
  const t = await teacherIn(env, scope, b.id)
  if (t.status === 'pending') throw new Problem('Approve the teacher first.')
  await env.DB.prepare('UPDATE teachers SET status = ? WHERE id = ?').bind(b.on ? 'active' : 'off', t.id).run()
  if (!b.on) await env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id = ?').bind(t.id).run()
  return { ok: true }
}

// delete a teacher, or say no to a request: their classes go, the students keep playing without a class
async function deleteTeacher(env: Env, scope: Scope, b: { id?: string }) {
  const t = await teacherIn(env, scope, b.id)
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET class_code = NULL WHERE class_code IN (SELECT code FROM classes WHERE teacher_id = ?)').bind(t.id),
    env.DB.prepare('DELETE FROM classes WHERE teacher_id = ?').bind(t.id),
    env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id = ?').bind(t.id),
    env.DB.prepare('DELETE FROM teachers WHERE id = ?').bind(t.id),
  ])
  return { ok: true }
}

async function addClassForTeacher(env: Env, scope: Scope, b: { id?: string; name?: string }) {
  const t = await teacherIn(env, scope, b.id)
  if (t.status === 'pending') throw new Problem('Approve the teacher first.')
  return { code: await addClassFor(env, t.id, b.name || 'New class') }
}

async function setClassOn(env: Env, scope: Scope, b: { code?: string; active?: boolean }) {
  const code = tidyCode(b.code)
  const c = await env.DB.prepare('SELECT t.school_id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE c.code = ?').bind(code).first<{ school_id: string }>()
  if (!c || (scope.schoolId && c.school_id !== scope.schoolId)) throw new Problem('No such class.', 404)
  await env.DB.prepare('UPDATE classes SET active = ? WHERE code = ?').bind(b.active ? 1 : 0, code).run()
  return { ok: true }
}

// 📖 show or hide My school book for a class's students (a school: any class of the school)
async function setClassBook(env: Env, scope: Scope, b: { code?: string; show?: boolean }) {
  const code = tidyCode(b.code)
  const c = await env.DB.prepare('SELECT t.school_id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE c.code = ?').bind(code).first<{ school_id: string }>()
  if (!c || (scope.schoolId && c.school_id !== scope.schoolId)) throw new Problem('No such class.', 404)
  await env.DB.prepare('UPDATE classes SET show_book = ? WHERE code = ?').bind(b.show ? 1 : 0, code).run()
  return { ok: true }
}

// 🤖 up to which week My Arduino course is open for a class
async function setClassCourse(env: Env, scope: Scope, b: { code?: string; week?: unknown }) {
  const code = tidyCode(b.code)
  const week = weekFrom(b.week)
  const c = await env.DB.prepare('SELECT t.school_id FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE c.code = ?').bind(code).first<{ school_id: string }>()
  if (!c || (scope.schoolId && c.school_id !== scope.schoolId)) throw new Problem('No such class.', 404)
  await env.DB.prepare('UPDATE classes SET course_week = ? WHERE code = ?').bind(week, code).run()
  return { ok: true }
}

// how many student logins a teacher may use, over all their classes.
// The shares of one school never add up to more than the school's own number (checked in the same UPDATE).
async function setTeacherSeats(env: Env, scope: Scope, b: { id?: string; seats?: unknown }) {
  const t = await teacherIn(env, scope, b.id)
  if (t.status === 'pending') throw new Problem('Approve the teacher first.')
  const seats = seatsFrom(b.seats)
  const others = `(SELECT COALESCE(SUM(o.seats), 0) FROM teachers o WHERE o.school_id = teachers.school_id AND o.id != teachers.id)`
  const total = `(SELECT s.seats FROM schools s WHERE s.id = teachers.school_id)`
  const res = await env.DB.prepare(`UPDATE teachers SET seats = ?1 WHERE id = ?2 AND (?1 IS NULL OR ${total} IS NULL OR ?1 + ${others} <= ${total})`).bind(seats, t.id).run()
  if (!res.meta.changes) {
    const room = await env.DB.prepare(`SELECT ${total} AS total, ${total} - ${others} AS free FROM teachers WHERE id = ?`).bind(t.id).first<{ total: number; free: number }>()
    throw new Problem(`The school has ${room?.total ?? 0} student logins. You can give this teacher ${Math.max(0, room?.free ?? 0)} at most: the rest is given to other teachers.`, 409, 'no-seats')
  }
  return { ok: true }
}

// the same actions, for both the school page and the owner page
const MANAGE = {
  approve,
  'add-teacher': addTeacher,
  'teacher-password': newTeacherPassword,
  'teacher-on': setTeacherOn,
  'teacher-delete': deleteTeacher,
  'teacher-class': addClassForTeacher,
  'class-on': setClassOn,
  'class-book': setClassBook,
  'class-course': setClassCourse,
  'teacher-seats': setTeacherSeats,
} as const

function manageRoutes(prefix: string, scopeOf: (req: Request, env: Env) => Promise<Scope>): Record<string, Route> {
  const routes: Record<string, Route> = {
    [`GET ${prefix}/teachers`]: async (req, env) => json(await manageList(env, await scopeOf(req, env))),
  }
  for (const [name, fn] of Object.entries(MANAGE))
    routes[`POST ${prefix}/${name}`] = async (req, env) => {
      const scope = await scopeOf(req, env)
      return json(await (fn as (env: Env, scope: Scope, b: Record<string, unknown>) => Promise<unknown>)(env, scope, await readBody(req)))
    }
  return routes
}

// ======================================================================
// Schools
// ======================================================================

async function schoolDashboard(req: Request, env: Env): Promise<Response> {
  const s = await current<SchoolRow>(req, env, 'school')
  const lists = await manageList(env, { schoolId: s.id })
  const { results: students } = await env.DB.prepare(
    `SELECT ${studentColumns()}, t.name AS teacher FROM players p JOIN classes c ON c.code = p.class_code JOIN teachers t ON t.id = c.teacher_id
     LEFT JOIN progress g ON g.player_id = p.id WHERE t.school_id = ?2 ORDER BY p.username COLLATE NOCASE`,
  )
    .bind(Date.now() - 7 * DAY, s.id)
    .all()
  const logo = await env.DB.prepare('SELECT logo_version, logo IS NOT NULL AS has_logo FROM schools WHERE id = ?').bind(s.id).first<{ logo_version: number; has_logo: number }>()
  return json({
    school: { name: s.name, contactName: s.contact_name, email: s.email, joinCode: s.join_code, seats: s.seats, teachMode: teachModeFrom(s.teach_mode), access: readAccess(s.access), logo: logo?.has_logo ? logoUrl(s.id, logo.logo_version) : null },
    ...lists,
    students,
    now: Date.now(),
  })
}

async function schoolRemoveStudent(req: Request, env: Env): Promise<Response> {
  const s = await current<SchoolRow>(req, env, 'school')
  const { id } = await readBody<{ id: string }>(req)
  await env.DB.prepare('UPDATE players SET class_code = NULL WHERE id = ? AND class_code IN (SELECT c.code FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE t.school_id = ?)')
    .bind(String(id), s.id)
    .run()
  return json({ ok: true })
}

// owner only: how many student logins a school has (null = no limit). Students already in stay in.
async function ownerSchoolSeats(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ id: string; seats: unknown }>(req)
  const seats = seatsFrom(b.seats)
  const given = '(SELECT COALESCE(SUM(t.seats), 0) FROM teachers t WHERE t.school_id = ?2)'
  const res = await env.DB.prepare(`UPDATE schools SET seats = ?1 WHERE id = ?2 AND (?1 IS NULL OR ?1 >= ${given})`).bind(seats, String(b.id)).run()
  if (!res.meta.changes) {
    const row = await env.DB.prepare('SELECT COALESCE(SUM(seats), 0) AS given FROM teachers WHERE school_id = ?').bind(String(b.id)).first<{ given: number }>()
    throw new Problem(row?.given ? `This school already gave ${row.given} logins to its teachers. Lower the teachers' numbers first.` : 'No such school.', 409)
  }
  return json({ ok: true })
}

// owner only: change how the students learn. Classes that exist keep the lessons they have open now.
async function ownerSchoolTeachMode(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ id: string; teachMode: string }>(req)
  const res = await env.DB.prepare('UPDATE schools SET teach_mode = ? WHERE id = ?').bind(teachModeFrom(b.teachMode), String(b.id)).run()
  if (!res.meta.changes) throw new Problem('No such school.', 404)
  return json({ ok: true })
}

// owner only: make, list and look after school accounts
// 👁️ what one teacher sees on the teacher page, or all teachers of that school. Only the owner
async function ownerTeacherSees(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ id: string; sees: unknown; all?: unknown }>(req)
  if (!Array.isArray(b.sees)) throw new Problem('Choose what is open first.')
  const chosen = b.sees
  const sees = JSON.stringify(TEACHER_PARTS.map((x) => x.key).filter((k) => chosen.includes(k)))
  const res = await env.DB.prepare(b.all === true ? 'UPDATE teachers SET sees = ? WHERE school_id = (SELECT school_id FROM teachers WHERE id = ?)' : 'UPDATE teachers SET sees = ? WHERE id = ?')
    .bind(sees, String(b.id))
    .run()
  if (!res.meta.changes) throw new Problem('No such teacher.', 404)
  return json({ ok: true })
}

async function ownerSchools(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.name, s.contact_name, s.email, s.join_code, s.status, s.created_at, s.last_seen_at, s.seats, s.builds_max, s.teach_mode, s.access, s.logo_version, s.logo IS NOT NULL AS has_logo,
       (SELECT COUNT(*) FROM teachers t WHERE t.school_id = s.id AND t.status = 'active') AS teachers,
       (SELECT COUNT(*) FROM teachers t WHERE t.school_id = s.id AND t.status = 'pending') AS waiting,
       (SELECT COUNT(*) FROM players p JOIN classes c ON c.code = p.class_code JOIN teachers t ON t.id = c.teacher_id WHERE t.school_id = s.id) AS students
     FROM schools s ORDER BY s.created_at DESC`,
  ).all<Record<string, unknown> & { id: string; logo_version: number; has_logo: number; access: string | null }>()
  return json({ schools: results.map(({ has_logo, logo_version, ...s }) => ({ ...s, access: readAccess(s.access), logo: has_logo ? logoUrl(s.id, logo_version) : null })) })
}

async function ownerAddSchool(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ name: string; contactName: string; email: string; logo?: string; seats?: unknown; teachMode?: string; access?: unknown }>(req)
  const seats = seatsFrom(b.seats)
  const logo = b.logo ? cleanLogo(b.logo) : null
  const access = accessFrom(b.access ?? null) // 🔑 not chosen = everything
  const name = str(b.name, 80)
  const contact = str(b.contactName, 60)
  const email = str(b.email, 80).toLowerCase()
  if (name.length < 2 || contact.length < 2 || emailProblem(email)) throw new Problem('Fill in the school name, the contact person and a real email.')
  if (await env.DB.prepare('SELECT 1 FROM schools WHERE email_key = ?').bind(email).first()) throw new Problem('A school with this email already has an account.')
  const password = friendlyPassword()
  for (let i = 0; i < 5; i++) {
    const joinCode = newCode()
    const res = await env.DB.prepare(
      `INSERT OR IGNORE INTO schools (id, name, contact_name, email, email_key, join_code, password, status, created_at, logo, logo_version, seats, teach_mode, access)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, 1, ?, ?, ?)`,
    )
      .bind(randomId(), name, contact, email, email, joinCode, await hashPassword(password), Date.now(), logo, seats, teachModeFrom(b.teachMode), access)
      .run()
    if (res.meta.changes) return json({ email, password, joinCode })
  }
  throw new Problem('Could not make a school code. Try again.', 500)
}

async function ownerSchoolPassword(req: Request, env: Env): Promise<Response> {
  const { id } = await readBody<{ id: string }>(req)
  const password = friendlyPassword()
  const res = await env.DB.prepare('UPDATE schools SET password = ? WHERE id = ?').bind(await hashPassword(password), String(id)).run()
  if (!res.meta.changes) throw new Problem('No such school.', 404)
  await env.DB.prepare('DELETE FROM school_sessions WHERE school_id = ?').bind(String(id)).run()
  return json({ password })
}

// a new school code (if the old one was shared too widely); teachers already in keep working
async function ownerSchoolCode(req: Request, env: Env): Promise<Response> {
  const { id } = await readBody<{ id: string }>(req)
  const joinCode = newCode()
  await env.DB.prepare('UPDATE schools SET join_code = ? WHERE id = ?').bind(joinCode, String(id)).run()
  return json({ joinCode })
}

// switched off: the school, its teachers and its class codes stop working (students keep playing)
async function ownerSchoolOn(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ id: string; on: boolean }>(req)
  await env.DB.prepare('UPDATE schools SET status = ? WHERE id = ?').bind(b.on ? 'active' : 'off', String(b.id)).run()
  if (!b.on) await env.DB.prepare('DELETE FROM school_sessions WHERE school_id = ?').bind(String(b.id)).run()
  return json({ ok: true })
}

async function ownerDeleteSchool(req: Request, env: Env): Promise<Response> {
  const id = String((await readBody<{ id: string }>(req)).id)
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET class_code = NULL WHERE class_code IN (SELECT c.code FROM classes c JOIN teachers t ON t.id = c.teacher_id WHERE t.school_id = ?)').bind(id),
    env.DB.prepare('DELETE FROM classes WHERE teacher_id IN (SELECT id FROM teachers WHERE school_id = ?)').bind(id),
    env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id IN (SELECT id FROM teachers WHERE school_id = ?)').bind(id),
    env.DB.prepare('DELETE FROM teachers WHERE school_id = ?').bind(id),
    env.DB.prepare('DELETE FROM school_sessions WHERE school_id = ?').bind(id),
    env.DB.prepare('DELETE FROM schools WHERE id = ?').bind(id),
  ])
  return json({ ok: true })
}

// ======================================================================
// Routes
// ======================================================================

const schoolScope = async (req: Request, env: Env): Promise<Scope> => ({ schoolId: (await current<SchoolRow>(req, env, 'school')).id })

export const TEACHER_ROUTES: Record<string, Route> = {
  // teachers
  'POST /api/teacher/request': teacherRequest,
  'POST /api/teacher/login': loginRoute('teacher'),
  'POST /api/teacher/logout': logoutRoute('teacher'),
  'POST /api/teacher/password': passwordRoute('teacher'),
  'GET /api/teacher/me': teacherDashboard,
  'POST /api/teacher/class': teacherAddClass,
  'POST /api/teacher/class-active': teacherClassActive,
  'POST /api/teacher/class-visible': teacherClassVisible,
  'POST /api/teacher/class-books': teacherClassBooks,
  'POST /api/teacher/class-book': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    const b = await readBody<{ code: string; show: boolean }>(req)
    const res = await env.DB.prepare('UPDATE classes SET show_book = ? WHERE code = ? AND teacher_id = ?').bind(b.show ? 1 : 0, tidyCode(b.code), t.id).run()
    if (!res.meta.changes) throw new Problem('No such class.', 404)
    return json({ ok: true })
  },
  'POST /api/teacher/class-course': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    const b = await readBody<{ code: string; week: unknown }>(req)
    const res = await env.DB.prepare('UPDATE classes SET course_week = ? WHERE code = ? AND teacher_id = ?').bind(weekFrom(b.week), tidyCode(b.code), t.id).run()
    if (!res.meta.changes) throw new Problem('No such class.', 404)
    return json({ ok: true })
  },
  'POST /api/teacher/class-quick': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    const b = await readBody<{ code: string; on: boolean }>(req)
    const res = await env.DB.prepare('UPDATE classes SET quick_start = ? WHERE code = ? AND teacher_id = ?').bind(b.on === true ? 1 : 0, tidyCode(b.code), t.id).run()
    if (!res.meta.changes) throw new Problem('No such class.', 404)
    return json({ ok: true })
  },
  'POST /api/teacher/quick-results': quickResults,
  'POST /api/teacher/quick-skip': quickSkip,
  'POST /api/teacher/student-grade': teacherStudentGrade,
  'POST /api/teacher/session': teacherSession,
  'POST /api/teacher/student': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    return json(await finishedBy(env, (await readBody<{ id: string }>(req)).id, 't.id', t.id))
  },
  'POST /api/teacher/student-code': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    return json(await codeBy(env, await readBody<{ id: string; step: string }>(req), 't.id', t.id))
  },
  // 🎨 the Free Builds of one student or a class; open one; ⭐ stars and a comment (teachers only)
  // 🎮 chapter results of one student, or of a class
  'POST /api/teacher/games': async (req, env) => json(await gamesFor(env, { where: 't.id', id: (await current<TeacherRow>(req, env, 'teacher')).id }, await readBody(req))),
  'POST /api/teacher/builds': async (req, env) => json(await buildsFor(env, { where: 't.id', id: (await current<TeacherRow>(req, env, 'teacher')).id }, await readBody(req))),
  'POST /api/teacher/build': async (req, env) => json(await openBuildFor(env, { where: 't.id', id: (await current<TeacherRow>(req, env, 'teacher')).id }, await readBody(req))),
  'POST /api/teacher/build-feedback': async (req, env) => json(await giveFeedback(env, await current<TeacherRow>(req, env, 'teacher'), await readBody(req))),
  'POST /api/teacher/student-password': async (req, env) => {
    const t = await current<TeacherRow>(req, env, 'teacher')
    return json(await newStudentPassword(env, (await readBody<{ id: string }>(req)).id, 't.id', t.id))
  },
  'POST /api/teacher/remove-student': teacherRemoveStudent,
  'POST /api/teacher/weekly': teacherWeekly,
  // schools
  'POST /api/school/login': loginRoute('school'),
  'POST /api/school/logout': logoutRoute('school'),
  'POST /api/school/password': passwordRoute('school'),
  'GET /api/school/me': schoolDashboard,
  'POST /api/school/student': async (req, env) => {
    const s = await current<SchoolRow>(req, env, 'school')
    return json(await finishedBy(env, (await readBody<{ id: string }>(req)).id, 't.school_id', s.id))
  },
  'POST /api/school/student-code': async (req, env) => {
    const s = await current<SchoolRow>(req, env, 'school')
    return json(await codeBy(env, await readBody<{ id: string; step: string }>(req), 't.school_id', s.id))
  },
  'POST /api/school/games': async (req, env) => json(await gamesFor(env, { where: 't.school_id', id: (await current<SchoolRow>(req, env, 'school')).id }, await readBody(req))),
  'POST /api/school/builds': async (req, env) => json(await buildsFor(env, { where: 't.school_id', id: (await current<SchoolRow>(req, env, 'school')).id }, await readBody(req))),
  'POST /api/school/build': async (req, env) => json(await openBuildFor(env, { where: 't.school_id', id: (await current<SchoolRow>(req, env, 'school')).id }, await readBody(req))),
  'POST /api/school/student-password': async (req, env) => {
    const s = await current<SchoolRow>(req, env, 'school')
    return json(await newStudentPassword(env, (await readBody<{ id: string }>(req)).id, 't.school_id', s.id))
  },
  'POST /api/school/remove-student': schoolRemoveStudent,
  'POST /api/school/logo': async (req, env) => json(await saveLogo(env, (await current<SchoolRow>(req, env, 'school')).id, (await readBody<{ logo: string | null }>(req)).logo)),
  ...manageRoutes('/api/school', schoolScope),
}

// these need the admin password (checked in index.ts)
export const ADMIN_TEACHER_ROUTES: Record<string, Route> = {
  'GET /api/admin/schools': (_req, env) => ownerSchools(env),
  'POST /api/admin/school': ownerAddSchool,
  'POST /api/admin/school-password': ownerSchoolPassword,
  'POST /api/admin/school-code': ownerSchoolCode,
  'POST /api/admin/school-seats': ownerSchoolSeats,
  'POST /api/admin/school-teach-mode': ownerSchoolTeachMode,
  'GET /api/admin/builds': async (_req, env) => json(await ownerBuilds(env)),
  'POST /api/admin/builds': async (req, env) => json(await ownerSetBuilds(env, await readBody(req))),
  'POST /api/admin/student': async (req, env) => json(await studentForOwner(env, (await readBody<{ id: string }>(req)).id)),
  'POST /api/admin/student-code': async (req, env) => {
    const b = await readBody<{ id: string; step: string }>(req)
    return json(await codeOf(env, String(b.id ?? ''), b.step))
  },
  'POST /api/admin/student-games': async (req, env) => json(await gamesFor(env, OWNER, { student: String((await readBody<{ student: string }>(req)).student ?? '') })),
  'POST /api/admin/student-builds': async (req, env) => json(await buildsFor(env, OWNER, { student: String((await readBody<{ student: string }>(req)).student ?? '') })),
  'POST /api/admin/student-build': async (req, env) => json(await openBuildFor(env, OWNER, await readBody(req))),
  'POST /api/admin/teacher-sees': ownerTeacherSees,
  'POST /api/admin/school-on': ownerSchoolOn,
  'POST /api/admin/school-delete': ownerDeleteSchool,
  'POST /api/admin/school-logo': async (req, env) => {
    const b = await readBody<{ id: string; logo: string | null }>(req)
    return json(await saveLogo(env, String(b.id), b.logo))
  },
  ...manageRoutes('/api/admin', async () => ({ schoolId: null })),
}
