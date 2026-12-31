// ======================================================================
// The Circuit Kids server (a Cloudflare Worker).
// It answers /api/... (accounts, saved progress, admin) and hands every other address
// to the website files. Once a week (see "crons" in wrangler.jsonc) it sends the progress emails.
// ======================================================================

import { AVATARS, COUNTRIES, EXPERIENCE, GRADES, LANGUAGES, MAX_BOARD, ageGroupOf, ageProblem, consentProblem, emailProblem, gradeProblem, passwordProblem, usernameProblem } from '../src/rules'
import type { Progress, SignUpDetails } from '../src/rules'
import { allowTry, triesUsedUp, clearTries, ensureSchema } from './db'
import { checkPassword, hashPassword, randomId, randomToken, sameText, sha256, sign } from './crypto'
import type { Env } from './env'
import { buildNews, copyBuild, deleteBuild, myBuild, myBuilds, renameBuild, saveBuild, seenBuilds } from './builds'
import { FREE, LAB } from '../src/access'
import { deleteSensor, mySensors, newSensors, ownerSaw, ownerSensors, saveSensor } from './sensors'
import { ownerNews, pushOn, tellOwner } from './push'
import { allOpinions, myGames, myOpinions, saveGame, saveOpinion } from './games'
import { ADMIN_ACCESS_ROUTES, accessOf, codeFull, guestAccess, hasSpot, lookUpCode, mustHave, typedCode } from './access'
import { DAY, MAX_PROGRESS_BYTES, Problem, SESSION_DAYS, today, cookieToken, friendlyPassword, ip, json, oneOf, readBody, sessionCookie, str } from './http'
import { buildForUno, canBuild } from './build'
import { esc, layout, mailReady, sendMail } from './mail'
import { sendWeeklyReports } from './weekly'
import { pushKey, remindWords, sendReminders, setRemind, stopRemind } from './remind'
import { cleanHow, sumHow } from '../src/howText'
import { ADMIN_TEACHER_ROUTES, TEACHER_ROUTES, classFull, findClass, hasRoom, serveLogo } from './teachers'
import type { ClassInfo } from './teachers'
import { phoneLink } from './phoneRoom'

export { Compiler } from './compiler'
export { PhoneRoom } from './phoneRoom'

const COOKIE = 'ck_session'

type PlayerRow = {
  id: string
  username: string
  avatar: string
  email: string | null
  password: string
  weekly_email: number
  class_code: string | null
  access_code: string | null
  grade: string | null
}

const publicPlayer = (p: PlayerRow) => ({ id: p.id, username: p.username, avatar: p.avatar })
// what ⚙️ My account shows: the grown-up's email, the weekly email choice, the teacher's class (if any) and the class they study in
async function accountInfo(env: Env, p: Pick<PlayerRow, 'id' | 'email' | 'weekly_email' | 'class_code' | 'access_code' | 'grade'>) {
  const cls: ClassInfo | null = p.class_code ? await findClass(env, p.class_code, true) : null
  return { email: p.email ?? '', weeklyEmail: !!p.weekly_email, class: cls, grade: p.grade ?? '', buildNews: await buildNews(env, p.id), ...(await accessOf(env, p)) }
}

// One device at a time: a new login ends the student's other logins (they see why on that device).
// Each time that happens it is counted per day, so a teacher can spot a password shared by friends.
async function newSession(env: Env, playerId: string): Promise<string> {
  const token = randomToken()
  const now = Date.now()
  const day = today(now)
  const [ended] = await env.DB.batch([
    env.DB.prepare('UPDATE sessions SET ended = ? WHERE player_id = ? AND ended IS NULL AND expires_at > ?').bind(now, playerId, now),
    env.DB.prepare('INSERT INTO sessions (token_hash, player_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), playerId, now + SESSION_DAYS * DAY),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ? OR ended < ?').bind(now, now - 7 * DAY),
    // 🔔 the old device gets no more messages; the app on this one switches them on again if the student chose that here
    env.DB.prepare('DELETE FROM student_push WHERE player_id = ?').bind(playerId),
  ])
  if (ended.meta.changes)
    await env.DB.prepare('UPDATE players SET switches = CASE WHEN switch_day = ?1 THEN switches + 1 ELSE 1 END, switch_day = ?1 WHERE id = ?2').bind(day, playerId).run()
  return token
}

async function currentPlayer(req: Request, env: Env): Promise<PlayerRow> {
  const token = cookieToken(req, COOKIE)
  if (!token) throw new Problem('Please log in again.', 401)
  const row = await env.DB.prepare(
    `SELECT p.*, s.ended FROM sessions s JOIN players p ON p.id = s.player_id WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(await sha256(token), Date.now())
    .first<PlayerRow & { ended: number | null }>()
  if (!row) throw new Problem('Please log in again.', 401)
  if (row.ended) throw new Problem('Your account was opened on another device, so you were logged out here.', 401, 'other-device')
  return row
}

// ---------- saved progress ----------

function cleanProgress(raw: unknown): Progress {
  const p = (raw ?? {}) as Partial<Progress>
  const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length <= 80))] : [])
  const codes: Record<string, string> = {}
  if (p.codes && typeof p.codes === 'object')
    for (const [k, v] of Object.entries(p.codes)) if (typeof v === 'string' && k.length <= 80) codes[k] = v.slice(0, 60_000)
  const boards: Record<string, string> = {}
  if (p.boards && typeof p.boards === 'object')
    for (const [k, v] of Object.entries(p.boards)) if (typeof v === 'string' && k.length <= 80 && v.length <= MAX_BOARD) boards[k] = v
  return { completed: ids(p.completed), codes, boards, libraries: ids(p.libraries), badgesSeen: ids(p.badgesSeen), marks: ids(p.marks).slice(0, 1000), ...(typeof p.goal === 'string' && p.goal.length <= 20 ? { goal: p.goal } : {}) }
}

const emptyProgress = (): Progress => ({ completed: [], codes: {}, boards: {}, libraries: [], badgesSeen: [], marks: [] })

async function loadProgress(env: Env, playerId: string): Promise<Progress> {
  const row = await env.DB.prepare('SELECT data FROM progress WHERE player_id = ?').bind(playerId).first<{ data: string }>()
  if (!row) return emptyProgress()
  try {
    return cleanProgress(JSON.parse(row.data))
  } catch {
    return emptyProgress()
  }
}

// Stars are never lost: finished steps and celebrated badges are joined with what is already saved,
// and code typed on another device is kept unless this device has its own code for that mission.
async function saveProgress(env: Env, playerId: string, incoming: Progress, titles: Record<string, string>, total: number, finishedAt: number) {
  const old = await loadProgress(env, playerId)
  const merged: Progress = {
    completed: [...new Set([...old.completed, ...incoming.completed])],
    codes: { ...old.codes, ...incoming.codes },
    boards: { ...old.boards, ...incoming.boards },
    libraries: incoming.libraries,
    badgesSeen: [...new Set([...(old.badgesSeen ?? []), ...(incoming.badgesSeen ?? [])])],
    marks: [...new Set([...(old.marks ?? []), ...(incoming.marks ?? [])])].slice(0, 1000),
    goal: incoming.goal ?? old.goal,
  }
  // no room left? the stars and the code matter most: leave the circuits out
  if (JSON.stringify(merged).length > MAX_PROGRESS_BYTES) merged.boards = {}
  const data = JSON.stringify(merged)
  if (data.length > MAX_PROGRESS_BYTES) throw new Problem('Your saved code is too big. Delete some old code first.', 413)
  const fresh = merged.completed.filter((id) => !old.completed.includes(id))
  const now = Date.now()
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO progress (player_id, data, done_count, total_steps, updated_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(player_id) DO UPDATE SET data = excluded.data, done_count = excluded.done_count,
       total_steps = CASE WHEN excluded.total_steps > 0 THEN excluded.total_steps ELSE progress.total_steps END, updated_at = excluded.updated_at`,
    ).bind(playerId, data, merged.completed.length, total > 0 ? Math.min(total, 10_000) : 0, now),
    ...fresh.map((id) =>
      env.DB.prepare('INSERT OR IGNORE INTO finished (player_id, step_id, title, at) VALUES (?, ?, ?, ?)').bind(playerId, id, str(titles[id], 80) || id, finishedAt),
    ),
    env.DB.prepare('UPDATE players SET last_seen_at = ? WHERE id = ?').bind(now, playerId),
  ])
  return merged
}

// ---------- accounts ----------

type RegisterBody = {
  username: string
  avatar: string
  password: string
  details: Partial<SignUpDetails>
  // moving an account that was saved only on one device: details may be missing, progress comes along
  moved?: boolean
  progress?: Progress
  titles?: Record<string, string>
  total?: number
}

async function register(req: Request, env: Env): Promise<Response> {
  const b = await readBody<RegisterBody>(req)
  const username = str(b.username, 20)
  const d = b.details ?? {}
  const email = str(d.email, 80).toLowerCase()
  const moved = b.moved === true
  const age = moved ? (ageGroupOf(Number(d.age)) ?? 0) : Number(d.age)
  const consent = d.consent === true
  const password = typeof b.password === 'string' ? b.password : ''

  const problem =
    usernameProblem(username) ??
    passwordProblem(password) ??
    (moved ? (email ? emailProblem(email) : null) : (emailProblem(email) ?? ageProblem(age) ?? gradeProblem(str(d.grade, 20)) ?? consentProblem(consent)))
  if (problem) throw new Problem(problem)
  if (password.length > 200) throw new Problem('That password is too long.')
  const taken = await env.DB.prepare('SELECT 1 FROM players WHERE username_key = ?').bind(username.toLowerCase()).first()
  if (taken) throw new Problem(`Someone is already called ${username}. Try another name!`, 409, 'taken')

  // optional code: a class code from a teacher (fills in the school and teacher), or an access code from the owner
  const typed = str(d.classCode, 12)
  const found = typed ? await typedCode(req, env, typed) : null
  if (typed && !found) throw new Problem("That code doesn't work. Check it, or leave it empty.", 400, 'no-class')
  const cls: ClassInfo | null = found?.cls ?? null
  const accessCode = found?.access?.code ?? null

  // slow down fake accounts: 30 an hour from one internet connection. Students with a class code are counted
  // per class instead, so a whole school on one Wi-Fi can sign up together.
  const allowed = cls ? await allowTry(env.DB, `signup-class:${cls.code}`, 300, 60 * 60 * 1000) : await allowTry(env.DB, `signup:${ip(req)}`, 30, 60 * 60 * 1000)
  if (!allowed && !moved) throw new Problem('Lots of new accounts were made from here just now. Please wait an hour and try again.', 429)

  const id = randomId()
  const now = Date.now()
  try {
    // with a class code: added only if the class still has a free student login
    const added = await env.DB.prepare(
      `INSERT INTO players (id, username, username_key, avatar, email, age, consent_at, grade, experience, language, country, school, trainer,
        password, weekly_email, created_at, last_seen_at, moved_from_device, class_code, access_code)
       SELECT ${Array.from({ length: 20 }, (_, i) => `?${i + 1}`).join(', ')} WHERE (?19 IS NULL OR ${hasRoom('?19')}) AND (?20 IS NULL OR ${hasSpot('?20')})`,
    )
      .bind(
        id,
        username,
        username.toLowerCase(),
        AVATARS.includes(b.avatar) ? b.avatar : AVATARS[0],
        email || null,
        ageGroupOf(age),
        consent ? now : null,
        oneOf(d.grade, GRADES) || null,
        oneOf(d.experience, EXPERIENCE.map((x) => x.id)) || null,
        oneOf(d.language, LANGUAGES) || null,
        oneOf(d.country, COUNTRIES) || null,
        cls?.school ?? (str(d.school) || null),
        cls?.teacher ?? (str(d.trainer) || null),
        await hashPassword(password),
        moved && email && consent ? 1 : 0,
        now,
        now,
        moved ? 1 : 0,
        cls?.code ?? null,
        accessCode,
      )
      .run()
    if (!added.meta.changes) throw accessCode ? codeFull() : classFull()
  } catch (e) {
    if (String(e).includes('UNIQUE')) throw new Problem(`Someone is already called ${username}. Try another name!`, 409, 'taken')
    throw e
  }

  // a moved account brings its stars (finished before today: not counted in this week's report)
  const progress = b.progress ? await saveProgress(env, id, cleanProgress(b.progress), b.titles ?? {}, Number(b.total) || 0, 0) : emptyProgress()
  const token = await newSession(env, id)
  const player = { id, username, avatar: AVATARS.includes(b.avatar) ? b.avatar : AVATARS[0] }
  return json({ player, progress, account: await accountInfo(env, { id, email: email || null, weekly_email: moved && email && consent ? 1 : 0, class_code: cls?.code ?? null, access_code: accessCode, grade: oneOf(d.grade, GRADES) || null }) }, 200, { 'Set-Cookie': sessionCookie(req, COOKIE, token) })
}

async function login(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ username: string; password: string }>(req)
  const username = str(b.username, 20)
  const key = `login:${username.toLowerCase()}`
  if (!(await allowTry(env.DB, key, 8, 15 * 60 * 1000)))
    throw new Problem('Too many wrong tries. Take a break and try again in 15 minutes.', 429)
  const p = await env.DB.prepare('SELECT * FROM players WHERE username_key = ?').bind(username.toLowerCase()).first<PlayerRow>()
  if (!p) throw new Problem(`There is no player called ${username || '…'} yet. Make a new account!`, 404, 'no-player')
  if (!(await checkPassword(String(b.password ?? ''), p.password))) throw new Problem('That password is not right. Try again!', 401, 'wrong-password')
  await clearTries(env.DB, key)
  const token = await newSession(env, p.id)
  await env.DB.prepare('UPDATE players SET last_seen_at = ? WHERE id = ?').bind(Date.now(), p.id).run()
  return json({ player: publicPlayer(p), progress: await loadProgress(env, p.id), account: await accountInfo(env, p) }, 200, { 'Set-Cookie': sessionCookie(req, COOKIE, token) })
}

async function logout(req: Request, env: Env): Promise<Response> {
  const token = cookieToken(req, COOKIE)
  if (token) {
    const hash = await sha256(token)
    const s = await env.DB.prepare('SELECT player_id FROM sessions WHERE token_hash = ? AND ended IS NULL').bind(hash).first<{ player_id: string }>()
    if (s) await stopRemind(env, s.player_id) // 🔔 no messages on a device where nobody is logged in
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run()
  }
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(req, COOKIE, null) })
}

async function me(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  await env.DB.prepare('UPDATE players SET last_seen_at = ? WHERE id = ?').bind(Date.now(), p.id).run()
  return json({ player: publicPlayer(p), progress: await loadProgress(env, p.id), account: await accountInfo(env, p) })
}

async function putProgress(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const b = await readBody<{ progress: Progress; titles?: Record<string, string>; total?: number }>(req)
  const merged = await saveProgress(env, p.id, cleanProgress(b.progress), b.titles ?? {}, Number(b.total) || 0, Date.now())
  return json({ progress: merged })
}

// ✍️ how the code of one mission was written (kept apart from the stars, so those stay small to save)
const MAX_HOW_ROWS = 500 // missions per student
const stepId = (v: unknown) => {
  const id = String(v ?? '')
  if (!/^[\w-]{1,80}$/.test(id)) throw new Problem('No such mission.')
  return id
}
async function getHow(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const row = await env.DB.prepare('SELECT data FROM how_written WHERE player_id = ? AND step_id = ?').bind(p.id, stepId(new URL(req.url).searchParams.get('step'))).first<{ data: string }>()
  return json({ how: row ? JSON.parse(row.data) : null })
}
async function putHow(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const b = await readBody<{ step: string; how: unknown }>(req)
  const how = cleanHow(b.how)
  if (!how) throw new Problem('That could not be saved.')
  // the record of a finished mission stays: only another finished one may take its place
  await env.DB.prepare(
    `INSERT INTO how_written (player_id, step_id, data, summary, done, at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE (SELECT COUNT(*) FROM how_written WHERE player_id = ?1) < ?7
       OR EXISTS (SELECT 1 FROM how_written WHERE player_id = ?1 AND step_id = ?2)
     ON CONFLICT(player_id, step_id) DO UPDATE SET data = excluded.data, summary = excluded.summary, done = excluded.done, at = excluded.at
     WHERE excluded.done >= how_written.done`,
  )
    .bind(p.id, stepId(b.step), JSON.stringify(how), JSON.stringify(sumHow(how)), how.done ? 1 : 0, Date.now(), MAX_HOW_ROWS)
    .run()
  return json({ ok: true })
}

async function changePassword(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const b = await readBody<{ old: string; password: string }>(req)
  if (!(await checkPassword(String(b.old ?? ''), p.password))) throw new Problem('Your old password is not right.', 401)
  const problem = passwordProblem(String(b.password ?? ''))
  if (problem) throw new Problem(problem)
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET password = ? WHERE id = ?').bind(await hashPassword(b.password), p.id),
    // log out every other device
    env.DB.prepare('DELETE FROM sessions WHERE player_id = ? AND token_hash != ?').bind(p.id, await sha256(cookieToken(req, COOKIE) ?? '')),
  ])
  return json({ ok: true })
}

async function setEmail(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const b = await readBody<{ email?: string; weeklyEmail?: boolean }>(req)
  const email = b.email === undefined ? (p.email ?? '') : str(b.email, 80).toLowerCase()
  if (email) {
    const problem = emailProblem(email)
    if (problem) throw new Problem(problem)
  }
  const weekly = b.weeklyEmail === undefined ? !!p.weekly_email : b.weeklyEmail === true
  await env.DB.prepare('UPDATE players SET email = ?, weekly_email = ? WHERE id = ?').bind(email || null, weekly && email ? 1 : 0, p.id).run()
  return json({ account: await accountInfo(env, { id: p.id, email, weekly_email: weekly && email ? 1 : 0, class_code: p.class_code, access_code: p.access_code, grade: p.grade }) })
}

// the class they study in ("Class 7"): My school book opens there
async function setGrade(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const grade = str((await readBody<{ grade: string }>(req)).grade, 20)
  const problem = gradeProblem(grade)
  if (problem) throw new Problem(problem)
  // in a teacher's class the teacher changes it (or a student could open any book)
  if (p.class_code && p.grade) throw new Problem('Ask your teacher to change the class you study in.', 403, 'in-class')
  await env.DB.prepare('UPDATE players SET grade = ? WHERE id = ?').bind(grade, p.id).run()
  return json({ account: await accountInfo(env, { ...p, grade }) })
}

// join a class with a code from the teacher. Only the teacher or the school can take a student out again
// (a student who could leave would see every mission, whatever the teacher chose).
async function setClass(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const typed = str((await readBody<{ code: string }>(req)).code, 12)
  if (p.class_code) throw new Problem('You are already in a class. Ask your teacher to take you out of it first.', 409, 'in-class')
  if (!typed) throw new Problem('Type your code first.')
  const found = await typedCode(req, env, typed)
  if (!found) throw new Problem("That code doesn't work. Check it with the person who gave it to you.", 404, 'no-class')
  if (found.access) {
    // 🔑 an access code from the owner (a new one takes the place of the old one)
    const { code } = found.access
    const added = await env.DB.prepare(`UPDATE players SET access_code = ?1 WHERE id = ?2 AND class_code IS NULL AND (access_code = ?1 OR ${hasSpot('?1')})`).bind(code, p.id).run()
    if (!added.meta.changes) throw codeFull()
    return json({ account: await accountInfo(env, { ...p, access_code: code }) })
  }
  const cls = found.cls
  const joined = await env.DB.prepare(`UPDATE players SET class_code = ?1, access_code = NULL, school = ?2, trainer = ?3 WHERE id = ?4 AND class_code IS NULL AND ${hasRoom('?1')}`)
    .bind(cls.code, cls.school, cls.teacher, p.id)
    .run()
  if (!joined.meta.changes) throw classFull()
  return json({ account: await accountInfo(env, { ...p, class_code: cls.code, access_code: null }) })
}

async function deleteAccount(req: Request, env: Env): Promise<Response> {
  const p = await currentPlayer(req, env)
  const b = await readBody<{ password: string }>(req)
  if (!(await checkPassword(String(b.password ?? ''), p.password))) throw new Problem('That password is not right.', 401)
  await removePlayer(env, p.id)
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(req, COOKIE, null) })
}

async function removePlayer(env: Env, id: string) {
  await env.DB.batch(
    ['sessions', 'progress', 'finished', 'how_written', 'free_builds', 'my_sensors', 'game_work', 'opinions', 'reset_codes', 'student_push'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE player_id = ?`).bind(id)).concat(env.DB.prepare('DELETE FROM players WHERE id = ?').bind(id)),
  )
}

// ---------- forgot password (needs email) ----------

async function forgot(req: Request, env: Env): Promise<Response> {
  if (!mailReady(env)) return json({ mail: false })
  const b = await readBody<{ username: string }>(req)
  const username = str(b.username, 20)
  if (!(await allowTry(env.DB, `forgot:${ip(req)}`, 10, 60 * 60 * 1000))) throw new Problem('Too many tries. Please wait an hour.', 429)
  const p = await env.DB.prepare('SELECT * FROM players WHERE username_key = ?').bind(username.toLowerCase()).first<PlayerRow>()
  // the answer is the same whether the name exists or not, so nobody can find out who plays
  if (p?.email) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
    await env.DB.prepare('INSERT OR REPLACE INTO reset_codes (player_id, code_hash, expires_at, tries) VALUES (?, ?, ?, 0)')
      .bind(p.id, await sha256(`${p.id}:${code}`), Date.now() + 30 * 60 * 1000)
      .run()
    await sendMail(env, {
      to: p.email,
      subject: `Circuit Kids: code to change ${p.username}'s password`,
      text: `Someone asked to change the password for ${p.username} on Circuit Kids.\n\nThe code is: ${code}\n\nIt works for 30 minutes. If you did not ask for this, you can ignore this email.`,
      html: layout(
        `A new password for ${esc(p.username)} ${esc(p.avatar)}`,
        `<p>Someone asked to change the password for <b>${esc(p.username)}</b>. Type this code in Circuit Kids:</p>
         <p style="font-size:34px;font-weight:bold;letter-spacing:6px;color:#16a34a;margin:16px 0">${code}</p>
         <p>It works for 30 minutes. If you did not ask for this, you can ignore this email.</p>`,
      ),
    })
  }
  return json({ mail: true })
}

async function resetWithCode(req: Request, env: Env): Promise<Response> {
  const b = await readBody<{ username: string; code: string; password: string }>(req)
  const wrong = new Problem('That code is not right, or it is too old. Ask for a new code.', 400)
  const p = await env.DB.prepare('SELECT * FROM players WHERE username_key = ?').bind(str(b.username, 20).toLowerCase()).first<PlayerRow>()
  if (!p) throw wrong
  const row = await env.DB.prepare('SELECT code_hash, expires_at, tries FROM reset_codes WHERE player_id = ?').bind(p.id).first<{ code_hash: string; expires_at: number; tries: number }>()
  if (!row || row.expires_at < Date.now() || row.tries >= 5) throw wrong
  if (!sameText(await sha256(`${p.id}:${str(b.code, 10)}`), row.code_hash)) {
    await env.DB.prepare('UPDATE reset_codes SET tries = tries + 1 WHERE player_id = ?').bind(p.id).run()
    throw wrong
  }
  const problem = passwordProblem(String(b.password ?? ''))
  if (problem) throw new Problem(problem)
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET password = ? WHERE id = ?').bind(await hashPassword(b.password), p.id),
    env.DB.prepare('DELETE FROM reset_codes WHERE player_id = ?').bind(p.id),
    env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id),
  ])
  await clearTries(env.DB, `login:${p.username.toLowerCase()}`)
  const token = await newSession(env, p.id)
  return json({ player: publicPlayer(p), progress: await loadProgress(env, p.id), account: await accountInfo(env, p) }, 200, { 'Set-Cookie': sessionCookie(req, COOKIE, token) })
}

// ---------- "stop the weekly email" link ----------

async function unsubscribe(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url)
  const id = url.searchParams.get('p') ?? ''
  const ok = !!env.APP_SECRET && sameText(url.searchParams.get('s') ?? '', await sign(env.APP_SECRET, `unsub:${id}`))
  if (ok) await env.DB.prepare('UPDATE players SET weekly_email = 0 WHERE id = ?').bind(id).run()
  // one-click unsubscribe from the mail app (POST) needs no page
  if (req.method === 'POST') return new Response(ok ? 'ok' : 'bad link', { status: ok ? 200 : 400 })
  const html = ok
    ? layout('Done: no more weekly emails', '<p>We will not send the weekly progress email any more. You can switch it back on in Circuit Kids under ⚙️ My account.</p>')
    : layout('That link did not work', '<p>Please log in to Circuit Kids and switch off the weekly email under ⚙️ My account.</p>')
  return new Response(html, { status: ok ? 200 : 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

// ---------- admin (for the owner) ----------

async function requireAdmin(req: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) throw new Problem('The admin page is switched off. Set ADMIN_PASSWORD first.', 403, 'admin-off')
  // only wrong passwords count (looking at many students is many calls)
  const tries = [`admin-wrong:${ip(req)}`, 30, 15 * 60 * 1000] as const
  if (await triesUsedUp(env.DB, ...tries)) throw new Problem('Too many tries. Wait 15 minutes.', 429)
  const given = req.headers.get('X-Admin-Key') ?? ''
  if (!sameText(await sha256(given), await sha256(env.ADMIN_PASSWORD))) {
    await allowTry(env.DB, ...tries)
    throw new Problem('That admin password is not right.', 401, 'admin-wrong')
  }
}

async function adminPlayers(env: Env): Promise<Response> {
  const weekAgo = Date.now() - 7 * DAY
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.username, p.avatar, p.email, p.age, p.grade, p.experience, p.language, p.country, p.school, p.trainer,
       p.weekly_email, p.created_at, p.last_seen_at, p.moved_from_device, p.consent_at, p.class_code, p.access_code,
       COALESCE(g.done_count, 0) AS done, COALESCE(g.total_steps, 0) AS total,
       (SELECT COUNT(*) FROM finished f WHERE f.player_id = p.id AND f.at >= ?) AS done_this_week,
       (SELECT COUNT(*) FROM game_work w WHERE w.player_id = p.id) AS chapters,
       (SELECT COALESCE(SUM(w.stars), 0) FROM game_work w WHERE w.player_id = p.id) AS game_stars,
       (SELECT COUNT(*) FROM free_builds b WHERE b.player_id = p.id) AS builds,
       COALESCE(json_extract(g.data, '$.boards.free'), '') != '' AS on_board
     FROM players p LEFT JOIN progress g ON g.player_id = p.id ORDER BY p.created_at DESC`,
  )
    .bind(weekAgo)
    .all()
  return json({ players: results, mail: mailReady(env), now: Date.now() })
}

async function adminResetPassword(req: Request, env: Env): Promise<Response> {
  const { id } = await readBody<{ id: string }>(req)
  const p = await env.DB.prepare('SELECT id, username FROM players WHERE id = ?').bind(String(id)).first<{ id: string; username: string }>()
  if (!p) throw new Problem('No such player.', 404)
  const temp = friendlyPassword()
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET password = ? WHERE id = ?').bind(await hashPassword(temp), p.id),
    env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id),
  ])
  await clearTries(env.DB, `login:${p.username.toLowerCase()}`)
  return json({ password: temp })
}

async function adminDelete(req: Request, env: Env): Promise<Response> {
  const { id } = await readBody<{ id: string }>(req)
  await removePlayer(env, String(id))
  return json({ ok: true })
}

async function adminSendWeekly(env: Env): Promise<Response> {
  if (!mailReady(env)) throw new Problem('Email is not set up yet (RESEND_API_KEY and MAIL_FROM).')
  return json(await sendWeeklyReports(env))
}

// ---------- the front door ----------

// the student, when the owner opened 🎨 Free Build for them
async function freeBuilder(req: Request, env: Env): Promise<string> {
  const p = await currentPlayer(req, env)
  await mustHave(env, p, FREE)
  return p.id
}
// 🧪 the sensor lab: only where the owner ticked it
async function inventor(req: Request, env: Env): Promise<string> {
  const p = await currentPlayer(req, env)
  await mustHave(env, p, FREE)
  await mustHave(env, p, LAB)
  return p.id
}

type Route = (req: Request, env: Env) => Promise<Response>
const ROUTES: Record<string, Route> = {
  'POST /api/register': register,
  'POST /api/login': login,
  'POST /api/logout': logout,
  'GET /api/me': me,
  // still logged in on this device? (asked every 30 seconds while a student plays)
  'GET /api/alive': async (req, env) => (await currentPlayer(req, env), json({ ok: true })),
  'PUT /api/progress': putProgress,
  'GET /api/how': getHow,
  'PUT /api/how': putHow,
  // 🎨 saved Free Builds
  // 🎮 chapter games of My school book, and 💬 opinions about them
  'GET /api/games': async (req, env) => json(await myGames(env, (await currentPlayer(req, env)).id)),
  'PUT /api/games': async (req, env) => json(await saveGame(env, await currentPlayer(req, env), await readBody(req))),
  'GET /api/opinion': async (req, env) => json(await myOpinions(env, (await currentPlayer(req, env)).id)),
  'POST /api/opinion': async (req, env) => json(await saveOpinion(env, await currentPlayer(req, env), await readBody(req))),
  'GET /api/admin/opinions': async (req, env) => (await requireAdmin(req, env), json(await allOpinions(env))),
  'GET /api/builds': async (req, env) => json(await myBuilds(env, (await currentPlayer(req, env)).id)),
  'POST /api/builds/open': async (req, env) => json(await myBuild(env, (await currentPlayer(req, env)).id, (await readBody<{ id: string }>(req)).id)),
  'POST /api/builds/save': async (req, env) => json(await saveBuild(env, await freeBuilder(req, env), await readBody(req))),
  'POST /api/builds/rename': async (req, env) => json(await renameBuild(env, (await currentPlayer(req, env)).id, await readBody(req))),
  'POST /api/builds/copy': async (req, env) => json(await copyBuild(env, await freeBuilder(req, env), (await readBody<{ id: string }>(req)).id)),
  'POST /api/builds/delete': async (req, env) => json(await deleteBuild(env, (await currentPlayer(req, env)).id, (await readBody<{ id: string }>(req)).id)),
  'POST /api/builds/seen': async (req, env) => json(await seenBuilds(env, (await currentPlayer(req, env)).id)),
  // 🧪 sensors a student invents
  'GET /api/sensors': async (req, env) => json(await mySensors(env, (await currentPlayer(req, env)).id)),
  'POST /api/sensors/save': async (req, env) => {
    const id = await inventor(req, env)
    return json(await saveSensor(env, id, (await loadProgress(env, id)).completed, await readBody(req)))
  },
  'POST /api/sensors/delete': async (req, env) => json(await deleteSensor(env, (await currentPlayer(req, env)).id, (await readBody<{ id: string }>(req)).id)),
  'GET /api/admin/sensors': async (req, env) => (await requireAdmin(req, env), json(await ownerSensors(env))),
  'POST /api/admin/sensors-seen': async (req, env) => (await requireAdmin(req, env), json(await ownerSaw(env, await readBody(req)))),
  'GET /api/admin/push-key': async (req, env) => (await requireAdmin(req, env), json(await pushKey(env))),
  'POST /api/admin/push': async (req, env) => (await requireAdmin(req, env), json(await pushOn(env, await readBody(req)))),
  'POST /api/admin/push-test': async (req, env) => (await requireAdmin(req, env), json(await tellOwner(env))),
  'GET /api/admin/news': async (req, env) => (await requireAdmin(req, env), json(await newSensors(env))),
  'POST /api/account/password': changePassword,
  'POST /api/account/email': setEmail,
  'POST /api/account/delete': deleteAccount,
  'POST /api/account/class': setClass,
  'POST /api/account/grade': setGrade,
  // 🔔 one message a day
  'GET /api/remind/key': async (_req, env) => json(await pushKey(env)),
  'GET /api/remind': async (req, env) => json((await ownerNews(req, env)) ?? (await remindWords(env, (await currentPlayer(req, env)).id))),
  'POST /api/remind': async (req, env) => json(await setRemind(env, (await currentPlayer(req, env)).id, await readBody(req))),
  'POST /api/build': buildForUno,
  // 🔑 what is open without a code (guests); is this code right?
  'GET /api/access': (_req, env) => guestAccess(env),
  'GET /api/class': lookUpCode,
  'POST /api/forgot': forgot,
  'POST /api/reset': resetWithCode,
  'GET /api/unsubscribe': unsubscribe,
  'POST /api/unsubscribe': unsubscribe,
  'GET /api/health': async (_req, env) => json({ ok: true, mail: mailReady(env), uno: canBuild(env) }),
  'GET /api/admin/players': async (req, env) => (await requireAdmin(req, env), adminPlayers(env)),
  'POST /api/admin/reset-password': async (req, env) => (await requireAdmin(req, env), adminResetPassword(req, env)),
  'POST /api/admin/delete': async (req, env) => (await requireAdmin(req, env), adminDelete(req, env)),
  'POST /api/admin/send-weekly': async (req, env) => (await requireAdmin(req, env), adminSendWeekly(env)),
  ...TEACHER_ROUTES,
  ...Object.fromEntries(Object.entries({ ...ADMIN_TEACHER_ROUTES, ...ADMIN_ACCESS_ROUTES }).map(([k, fn]) => [k, async (req: Request, env: Env) => (await requireAdmin(req, env), fn(req, env))])),
}

const WEEKLY = '30 3 * * 1' // the same words as in wrangler.jsonc

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req)

    // only our own pages may call the server (stops other websites using a logged-in kid's cookie)
    const origin = req.headers.get('Origin')
    if (req.method !== 'GET' && origin && origin !== url.origin && url.pathname !== '/api/unsubscribe') return json({ error: 'Not allowed.' }, 403)

    const logo = req.method === 'GET' && url.pathname.match(/^\/api\/logo\/([a-f0-9]{1,40})$/)
    if (logo) {
      await ensureSchema(env.DB)
      return serveLogo(env, logo[1])
    }
    const route = url.pathname.startsWith('/api/phone/') ? phoneLink : ROUTES[`${req.method} ${url.pathname}`]
    if (!route) return json({ error: 'Not found.' }, 404)
    try {
      await ensureSchema(env.DB)
      return await route(req, env)
    } catch (e) {
      if (e instanceof Problem) return json({ error: e.message, code: e.code }, e.status)
      console.error(e)
      return json({ error: 'Oops, the server had a problem. Try again in a minute.' }, 500)
    }
  },

  // every Monday morning (India time): the weekly progress emails. Every evening: 🔔 the daily message
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext) {
    if (event.cron !== WEEKLY) return ctx.waitUntil(ensureSchema(env.DB).then(() => sendReminders(env)).then((r) => console.log('daily message', r)))
    ctx.waitUntil(ensureSchema(env.DB).then(() => sendWeeklyReports(env)).then((r) => console.log('weekly report', r)))
  },
} satisfies ExportedHandler<Env>
