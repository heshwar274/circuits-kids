// End-to-end check of /admin → a student: NCERT chapters, free builds and missions of everybody, only for the owner.
// Run: npm run dev:server (in one window), then: npm run test:admin
const U = process.env.API ?? 'http://127.0.0.1:8787/api/'
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const stamp = Date.now() % 1_000_000
let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
function person() {
  const cookies = {}
  return async (method, path, body, headers = {}) => {
    const res = await fetch(U + path, { method, headers: { 'Content-Type': 'application/json', Cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) })
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [k, v] = c.split(';')[0].split('=')
      cookies[k] = v
    }
    return { status: res.status, data: await res.json().catch(() => null) }
  }
}
const owner = person()
const admin = (method, path, body) => owner(method, `admin/${path}`, body, { 'X-Admin-Key': ADMIN })
const board = JSON.stringify({ p: [['battery', 10, 20]], w: [], own: [[], []], l: 'code' })
const signUp = async (name, classCode) => {
  const p = person()
  const r = await p('POST', 'register', { username: `${name}${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'a@example.com', age: 11, consent: true, grade: 'Class 7', classCode } })
  return { p, id: r.data?.player?.id }
}
const work = async (s, name) => {
  await s.p('PUT', 'progress', { progress: { completed: ['glow'], codes: {}, boards: { free: board.replace('10', '99') } }, titles: { glow: 'Glow' }, total: 100 })
  await s.p('PUT', 'games', { id: 'c7-ch3', work: { guesses: {}, goals: {}, rules: {}, checks: {}, mission: [0], stars: { 0: 2 }, why: { 0: [{ kind: 'help', text: 'The switch' }] }, best: 9 } })
  return (await s.p('POST', 'builds/save', { name, board, code: 'void setup() {}' })).data
}

const code = (await admin('POST', 'access-code', { name: 'Two chapters', access: ['glow', 'free', 'book:7:3'] })).data.code
const alone = await signUp('alone', code) // no school
const build = await work(alone, 'Alone lamp')
const school = await admin('POST', 'school', { name: `Look School ${stamp}`, contactName: 'Head', email: `look${stamp}@example.com`, access: ['glow', 'free', 'book:7:3'] })
const schoolId = (await admin('GET', 'schools')).data.schools.find((s) => s.join_code === school.data.joinCode).id
const t = await admin('POST', 'add-teacher', { name: 'Teach Er', email: `lt${stamp}@example.com`, className: '7A', schoolId })
const pupil = await signUp('pupil', t.data.code)
await work(pupil, 'Pupil lamp')
const empty = await signUp('empty')

const list = (await admin('GET', 'players')).data.players
const row = (s) => list.find((p) => p.id === s.id)
check(row(alone).chapters === 1 && row(alone).game_stars === 2 && row(alone).builds === 1 && row(alone).on_board === 1, 'the list shows chapters, stars and builds')
check(row(empty).chapters === 0 && row(empty).builds === 0 && row(empty).on_board === 0, 'and nothing for a new student')
for (const [s, name] of [[alone, 'Alone lamp'], [pupil, 'Pupil lamp']]) {
  const me = await admin('POST', 'student', { id: s.id })
  check(me.data.steps[0]?.id === 'glow' && me.data.access.includes('book:7:3'), `${name}: the missions, and what is open`)
  const games = (await admin('POST', 'student-games', { student: s.id })).data.games
  check(games.length === 1 && games[0].player_id === s.id && games[0].why[0][0].text === 'The switch' && games[0].best === 9, `${name}: the chapter with stars, reasons and test, and nobody else's`)
  const made = (await admin('POST', 'student-builds', { student: s.id })).data
  check(made.builds.length === 1 && made.builds[0].name === name && made.drafts.length === 1, `${name}: the saved build and the board now, and nobody else's`)
  check((await admin('POST', 'student-build', { id: made.builds[0].id })).data.code === 'void setup() {}' && !!(await admin('POST', 'student-build', { draft: s.id })).data.board, `${name}: both open`)
}
check((await admin('POST', 'student', { id: pupil.id })).data.place.startsWith('7A · Teach Er · Look School'), 'class, teacher and school are shown')
check((await admin('POST', 'student', { id: 'nobody' })).status === 404, 'an unknown student: 404')
check((await admin('POST', 'student-games', {})).data.games.length === 0 && (await admin('POST', 'student-builds', {})).data.builds.length === 0, 'without a student nothing is sent')

const teacher = person()
await teacher('POST', 'teacher/login', { email: t.data.email, password: t.data.password })
for (const path of ['student', 'student-code', 'student-games', 'student-builds', 'student-build'])
  check((await teacher('POST', `admin/${path}`, { id: alone.id, student: alone.id })).status === 401 && (await alone.p('POST', `admin/${path}`, { id: pupil.id, student: pupil.id })).status === 401, `${path}: only with the admin password`)
check((await teacher('POST', 'teacher/games', { student: alone.id })).data.games.length === 0 && (await teacher('POST', 'teacher/builds', { student: alone.id })).data.builds.length === 0 && (await teacher('POST', 'teacher/build', { id: build.id })).status === 404 && (await teacher('POST', 'teacher/build', { draft: alone.id })).status === 404, 'a teacher still sees nothing of a student who is not in their class')
check((await teacher('POST', 'teacher/builds', { student: pupil.id })).data.builds.length === 1, 'and everything of their own student')
let ok = true
for (let i = 0; i < 70; i++) ok &&= (await admin('POST', 'student-games', { student: alone.id })).status === 200
check(ok, 'the owner can look at many students, one after the other')

for (const s of [alone, pupil, empty]) await s.p('POST', 'account/delete', { password: 'secret1' })
await admin('POST', 'school-delete', { id: schoolId })
await admin('POST', 'access-delete', { code })
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
