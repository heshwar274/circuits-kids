// Checks the chapter games on the local server: a student's work is saved, joined between devices, and seen by the right teacher and school only.
// Run: npm run dev:server (in one window), then: npm run test:games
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
    const res = await fetch(U + path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [k, v] = c.split(';')[0].split('=')
      cookies[k] = v
    }
    return { status: res.status, data: await res.json().catch(() => null) }
  }
}
const owner = person()
const admin = (method, path, body) => owner(method, `admin/${path}`, body, { 'X-Admin-Key': ADMIN })
async function makeSchool(tag) {
  const mail = `g${tag}${stamp}@example.com`
  const s = await admin('POST', 'school', { name: `${tag} Games ${stamp}`, contactName: 'Head', email: mail })
  const school = person()
  await school('POST', 'school/login', { email: mail, password: s.data.password })
  const email = `g${tag}t${stamp}@example.com`
  const t = await school('POST', 'school/add-teacher', { name: `Ms ${tag}`, email, className: 'Class 8' })
  const teacher = person()
  await teacher('POST', 'teacher/login', { email, password: t.data.password })
  const kid = person()
  const reg = await kid('POST', 'register', { username: `${tag}G${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 8', consent: true, classCode: t.data.code } })
  return { school, teacher, kid, code: t.data.code, kidId: reg.data.player.id }
}
const a = await makeSchool('Sun')
const b = await makeSchool('Moon')
const save = (who, id, work) => who('PUT', 'games', { id, work })
const empty = { guesses: {}, goals: {}, rules: {}, checks: {} }
const now = Date.now()

check((await person()('GET', 'games')).status === 401 && (await save(person(), 'c8-ch1', empty)).status === 401, 'a login is needed')
check((await save(a.kid, 'c5-ch1', empty)).status === 400 && (await save(a.kid, "c8-ch1' OR 1", empty)).status === 400 && (await save(a.kid, 'c8-ch1', 'x')).status === 400, 'a strange chapter or strange work is refused')

const why = { 0: [{ kind: 'miss', text: 'The oil was too cold.' }, { kind: 'help', text: 'You needed the hint for the test.' }] }
const one = (await save(a.kid, 'c8-ch1', { ...empty, mission: [0], stars: { 0: 1 }, why, seen: [0], at: now - 5000, secret: 'x', best: 99999 })).data.work
check(one.stars[0] === 1 && one.why[0].length === 2 && !('secret' in one) && !('best' in one), 'the work is saved, only its known fields')
const two = (await save(a.kid, 'c8-ch1', { ...empty, mission: [1], stars: { 1: 3 }, why: { 1: [] }, best: 12, weak: { 2: 3 }, at: now - 3000 })).data.work
check(two.mission.join() === '0,1' && two.stars[0] === 1 && two.stars[1] === 3 && two.best === 12, 'a second device adds its levels, nothing is lost')
const redo = (await save(a.kid, 'c8-ch1', { ...empty, mission: [0, 1], stars: { 0: 3, 1: 3 }, why: { 0: [], 1: [] }, best: 9, weak: { 4: 6 }, at: now - 1000 })).data.work
check(redo.stars[0] === 3 && redo.why[0].length === 0 && redo.best === 9 && redo.weak[4] === 6 && !redo.weak[2], 'doing it again replaces the old result')
const late = (await save(a.kid, 'c8-ch1', { ...empty, mission: [0], stars: { 0: 1 }, at: now - 9000 })).data.work
check(late.stars[0] === 3 && late.best === 9, 'old work that arrives late changes nothing')
const future = (await save(a.kid, 'c8-ch2', { ...empty, mission: [0], stars: { 0: 2 }, at: now + 9e9 })).data.work
check(future.at <= Date.now() + 1000, 'a clock that is wrong does not win for ever')
check((await a.kid('GET', 'games')).data.games.length === 2 && (await b.kid('GET', 'games')).data.games.length === 0, 'a student gets their own work back, and only their own')
check((await save(a.kid, 'c8-ch3', { ...empty, why: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [i, Array.from({ length: 30 }, () => ({ kind: 'miss', text: 'a'.repeat(300) }))])) })).status === 413, 'too much is refused')

const list = (who, side, body) => who('POST', `${side}/games`, body)
const book = (await list(a.teacher, 'teacher', { code: a.code, grade: 8 })).data.games
check(book.length === 2 && book[0].player_id === a.kidId && !('why' in book[0]), 'the teacher sees the whole book of the class in short')
check((await list(a.teacher, 'teacher', { code: a.code, grade: 7 })).data.games.length === 0, 'another book is empty')
const chapter = (await list(a.teacher, 'teacher', { code: a.code, id: 'c8-ch1' })).data.games
check(chapter.length === 1 && chapter[0].stars[0] === 3 && chapter[0].best === 9 && Array.isArray(chapter[0].why[0]), 'one chapter comes with the reasons for the stars')
check((await list(a.teacher, 'teacher', { student: a.kidId })).data.games.length === 2 && (await list(a.school, 'school', { student: a.kidId })).data.games.length === 2 && (await list(a.school, 'school', { code: a.code, grade: 8 })).data.games.length === 2, 'the teacher and the school open one student')
check((await list(b.teacher, 'teacher', { student: a.kidId })).data.games.length === 0 && (await list(b.teacher, 'teacher', { code: a.code, grade: 8 })).data.games.length === 0 && (await list(b.school, 'school', { student: a.kidId })).data.games.length === 0, 'another teacher or school sees nothing')
check((await list(a.kid, 'teacher', { student: a.kidId })).status === 401 && (await list(a.teacher, 'school', { student: a.kidId })).status === 401, 'a login of the right kind is needed')
const c10 = (await save(a.kid, 'c10-ch1', { ...empty, mission: [0], stars: { 0: 3 }, at: now })).status === 200
check(c10 && (await list(a.teacher, 'teacher', { code: a.code, grade: 1 })).data.games.length === 0 && (await list(a.teacher, 'teacher', { code: a.code, grade: 10 })).data.games.length === 1, 'Class 10 does not mix with another class')
const me = (await a.teacher('GET', 'teacher/me')).data
check(me.students[0].game_stars === 11 && (await a.school('GET', 'school/me')).data.students[0].game_stars === 11, 'the list of students shows all game stars')
await a.teacher('POST', 'teacher/remove-student', { id: a.kidId })
check((await list(a.teacher, 'teacher', { student: a.kidId })).data.games.length === 0, 'a student who left the class is not shown any more')
await a.kid('POST', 'account/delete', { password: 'secret1' })
const again = person()
await again('POST', 'register', { username: `SunG${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 8', consent: true } })
check((await again('GET', 'games')).data.games.length === 0, 'a deleted account leaves no games behind')

console.log(failures ? `\n${failures} problem(s)` : '\nAll good.')
process.exit(failures ? 1 : 0)
