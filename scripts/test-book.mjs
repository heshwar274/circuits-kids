// End-to-end check of 📖 My school book for testers only: who may open it, saving, and 💬 opinions, against a local server.
// Run: npm run dev:server (in one window), then: npm run test:book
const U = process.env.API ?? 'http://127.0.0.1:8787/api/'
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const stamp = Date.now() % 1_000_000
let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
function person() {
  let cookie = ''
  return async (method, path, body, headers = {}) => {
    const res = await fetch(U + path, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) })
    const set = res.headers.getSetCookie?.()[0]
    if (set) cookie = set.split(';')[0]
    return { status: res.status, data: await res.json().catch(() => null) }
  }
}
const owner = person()
const admin = (method, path, body) => owner(method, `admin/${path}`, body, { 'X-Admin-Key': ADMIN })
const signUp = async (name, classCode) => {
  const p = person()
  const r = await p('POST', 'register', { username: `${name}${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'a@example.com', age: 11, consent: true, grade: 'Class 9', classCode } })
  if (r.status !== 200) console.log(r)
  return { p, account: r.data?.account }
}
const WORK = { guesses: {}, goals: {}, rules: {}, checks: {}, mission: [0], stars: { 0: 3 }, at: Date.now() }
const kept = (await admin('GET', 'access')).data.noCode
await admin('POST', 'access-nocode', { access: null })

const { code } = (await admin('POST', 'access-code', { name: 'Book test', access: ['free', 'glow', 'book:9:6'] })).data
const plain = await signUp('plain')
const tester = await signUp('tester', code)
check(plain.account.access === null, 'without a code: everything as before')
check((await plain.p('PUT', 'games', { id: 'c9-ch6', work: WORK })).status === 403, '"Everything" does not open the school book')
check((await person()('PUT', 'games', { id: 'c9-ch6', work: WORK })).status === 401, 'a guest cannot save a chapter')
check((await tester.p('PUT', 'games', { id: 'c9-ch6', work: WORK })).status === 200, 'the tester can save a chapter that is ticked')
check((await tester.p('PUT', 'games', { id: 'c9-ch7', work: WORK })).status === 403, 'but not a chapter that is not ticked')
check((await tester.p('GET', 'games')).data.games[0]?.work.stars[0] === 3, 'the stars are there again')

check((await plain.p('POST', 'opinion', { id: 'c9-ch6', face: 3, level: 2, text: 'x' })).status === 403, 'without the book: no opinion')
check((await tester.p('POST', 'opinion', { id: 'c9-ch6', face: 7, level: 2, text: 'x' })).status === 400, 'a wrong face is refused')
check((await tester.p('POST', 'opinion', { id: 'c9-ch6', face: 1, level: 3, text: 'old' })).status === 200, 'the tester sends an opinion')
await tester.p('POST', 'opinion', { id: 'c9-ch6', face: 3, level: 2, text: '<b>Good!</b>'.padEnd(900, '!') })
const mine = (await tester.p('GET', 'opinion')).data.opinions
check(mine.length === 1 && mine[0].face === 3 && mine[0].text.length === 500, 'a new opinion takes the place of the old one, at most 500 letters')
check((await person()('GET', 'admin/opinions')).status === 401, 'nobody else can read the opinions')
const row = (await admin('GET', 'opinions')).data.opinions.find((o) => o.username === `tester${stamp}`)
check(row?.id === 'c9-ch6' && row.code === code && row.levels === 1, 'the owner reads it, with the code and the levels done')

await admin('POST', 'access-on', { code, on: false })
check((await tester.p('GET', 'me')).data.account.access === null && (await tester.p('PUT', 'games', { id: 'c9-ch6', work: WORK })).status === 403, 'code switched off: the book is gone')
check((await tester.p('POST', 'account/delete', { password: 'secret1' })).status === 200, 'the tester deletes the account')
check(!(await admin('GET', 'opinions')).data.opinions.some((o) => o.username === `tester${stamp}`), 'and the opinion is gone too')
// ---------- teachers and schools ----------
async function makeSchool(tag, access) {
  const email = `b${tag}${stamp}@example.com`
  const made = await admin('POST', 'school', { name: `${tag} Book ${stamp}`, contactName: 'Head', email, access })
  const school = person()
  await school('POST', 'school/login', { email, password: made.data.password })
  const t = await school('POST', 'school/add-teacher', { name: `Ms ${tag}`, email: `t${email}`, className: 'Class 9' })
  const teacher = person()
  await teacher('POST', 'teacher/login', { email: `t${email}`, password: t.data.password })
  const kid = await signUp(`${tag}kid`, t.data.code)
  return { school, teacher, kid: kid.p, code: t.data.code, id: (await teacher('GET', 'teacher/me')).data.students[0].id }
}
const a = await makeSchool('sun', ['free', 'glow', 'book:9:6', 'book:10:1'])
const b = await makeSchool('moon', null)
const why = { 0: [{ kind: 'miss', text: 'The rope moved.' }] }
check((await b.kid('PUT', 'games', { id: 'c9-ch6', work: WORK })).status === 403, 'a school with "Everything" has no school book')
check((await a.kid('PUT', 'games', { id: 'c9-ch6', work: { ...WORK, stars: { 0: 2 }, why, best: 9, weak: { 2: 3 } } })).status === 200, 'a student of a school with the book can save')
await a.kid('PUT', 'games', { id: 'c10-ch1', work: WORK })
const list = async (who, side, body) => (await who('POST', `${side}/games`, body)).data?.games ?? []
const whole = await list(a.teacher, 'teacher', { code: a.code, grade: 9 })
check(whole.length === 1 && whole[0].stars[0] === 2 && !('why' in whole[0]), 'the teacher sees the whole book of the class in short')
const one = await list(a.teacher, 'teacher', { code: a.code, id: 'c9-ch6' })
check(one[0]?.why[0][0].text === 'The rope moved.' && one[0].best === 9, 'one chapter comes with the reasons and the test')
check((await list(a.teacher, 'teacher', { student: a.id })).length === 2 && (await list(a.school, 'school', { student: a.id })).length === 2 && (await list(a.school, 'school', { code: a.code, grade: 9 })).length === 1, 'the school sees the same')
check((await list(a.teacher, 'teacher', { code: a.code, grade: 1 })).length === 0, 'Class 10 does not mix with another class')
const strangers = await Promise.all([list(b.teacher, 'teacher', { student: a.id }), list(b.teacher, 'teacher', { code: a.code, grade: 9 }), list(b.school, 'school', { student: a.id }), list(b.school, 'school', { code: a.code, id: 'c9-ch6' })])
check(strangers.every((g) => g.length === 0), 'another school and its teacher see nothing')
check((await a.kid('POST', 'teacher/games', { student: a.id })).status === 401 && (await a.teacher('POST', 'school/games', { student: a.id })).status === 401 && (await person()('POST', 'teacher/games', { student: a.id })).status === 401, 'students, guests and the wrong login are refused')
check((await a.teacher('GET', 'teacher/me')).data.students[0].game_stars === 5 && (await a.school('GET', 'school/me')).data.students[0].game_stars === 5, 'the list of students shows the stars of the book')
await a.teacher('POST', 'teacher/remove-student', { id: a.id })
check((await list(a.teacher, 'teacher', { student: a.id })).length === 0, 'a student who left the class is not shown any more')


await plain.p('POST', 'account/delete', { password: 'secret1' })
await admin('POST', 'access-delete', { code })
await admin('POST', 'access-nocode', { access: kept })
console.log(failures ? `\n${failures} failed` : '\nAll good')
process.exit(failures ? 1 : 0)
