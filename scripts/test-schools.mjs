// End-to-end check of schools → teachers → classes → students, against the local server.
// Run: npm run dev:server (in one window), then: node scripts/test-schools.mjs
const U = process.env.API ?? 'http://127.0.0.1:8787/api/'
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const stamp = Date.now() % 1_000_000

let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}

// a tiny client that keeps its own cookies (one per person)
function person() {
  let cookies = {}
  return async (method, path, body, headers = {}) => {
    const res = await fetch(U + path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [kv] = c.split(';')
      const [k, v] = kv.split('=')
      cookies[k] = v
    }
    return { status: res.status, data: await res.json().catch(() => null) }
  }
}

const owner = person()
const admin = (method, path, body) => owner(method, `admin/${path}`, body, { 'X-Admin-Key': ADMIN })

// 1) owner makes two schools
const a = await admin('POST', 'school', { name: `Sun School ${stamp}`, contactName: 'Mr Head', email: `sun${stamp}@example.com` })
check(a.status === 200 && a.data.joinCode && a.data.password, 'owner makes school A (password + school code)')
const b = await admin('POST', 'school', { name: `Moon School ${stamp}`, contactName: 'Ms Head', email: `moon${stamp}@example.com` })
check(b.status === 200, 'owner makes school B')
const noKey = await owner('POST', 'admin/school', { name: 'X', contactName: 'Y', email: 'x@example.com' })
check(noKey.status === 401, 'making a school without the admin password is refused')

// 2) a teacher asks with school A's code; a wrong code is refused
const teacher = person()
const bad = await teacher('POST', 'teacher/request', { name: 'Ms Rao', email: `rao${stamp}@example.com`, schoolCode: 'ZZZ-999' })
check(bad.status === 404, 'teacher request with a wrong school code is refused')
const req = await teacher('POST', 'teacher/request', { name: 'Ms Rao', email: `rao${stamp}@example.com`, schoolCode: a.data.joinCode.toLowerCase().replace('-', ''), message: 'Class 4' })
check(req.status === 200 && req.data.school.startsWith('Sun School'), 'teacher request with school A code (typed in lower case, no dash) is sent')
const early = await teacher('POST', 'teacher/login', { email: `rao${stamp}@example.com`, password: 'anything' })
check(early.status === 403 && early.data.code === 'pending', 'teacher cannot log in before approval')

// 3) school A logs in, sees the request, approves it
const schoolA = person()
const sl = await schoolA('POST', 'school/login', { email: `sun${stamp}@example.com`, password: a.data.password })
check(sl.status === 200, 'school A logs in')
let home = await schoolA('GET', 'school/me')
const pending = home.data.teachers.find((t) => t.status === 'pending')
check(home.data.school.joinCode === a.data.joinCode && pending?.name === 'Ms Rao', 'school A sees its code and the waiting request')
const ok = await schoolA('POST', 'school/approve', { id: pending.id, className: 'Class 4B' })
check(ok.status === 200 && ok.data.password && ok.data.code, 'school A approves: teacher password + class code')

// 4) school B cannot touch school A's teacher
const schoolB = person()
await schoolB('POST', 'school/login', { email: `moon${stamp}@example.com`, password: b.data.password })
const sneaky = await schoolB('POST', 'school/teacher-password', { id: pending.id })
check(sneaky.status === 404, "school B cannot reset school A's teacher")
const bHome = await schoolB('GET', 'school/me')
check(bHome.data.teachers.length === 0, "school B does not see school A's teachers")

// 5) teacher logs in and sees the class
const tl = await teacher('POST', 'teacher/login', { email: `rao${stamp}@example.com`, password: ok.data.password })
check(tl.status === 200, 'teacher logs in with the password from the school')
let th = await teacher('GET', 'teacher/me')
check(th.data.classes.length === 1 && th.data.classes[0].code === ok.data.code, 'teacher sees the class code')

// 6) a student joins with the class code at sign-up; another joins later in My account
const kid = person()
const look = await kid('GET', `class?code=${ok.data.code}`)
check(look.status === 200 && look.data.class.teacher === 'Ms Rao', 'class code check shows the teacher')
const reg = await kid('POST', 'register', {
  username: `Kid${stamp}`,
  avatar: '🐼',
  password: 'secret1',
  details: { email: 'parent@example.com', age: 8, grade: 'Class 7', consent: true, classCode: ok.data.code },
})
check(reg.status === 200 && reg.data.account.class?.code === ok.data.code, 'student signs up with the class code')
const badReg = await person()('POST', 'register', { username: `Bad${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 8, grade: 'Class 7', consent: true, classCode: 'ZZZ-999' } })
check(badReg.status === 400 && badReg.data.code === 'no-class', 'sign-up with a wrong class code is refused')
await kid('PUT', 'progress', { progress: { completed: ['glow', 'switch'], codes: {} }, titles: { glow: 'Make it glow', switch: 'Switch' }, total: 120 })

// 6b) ✍️ how the code of a mission was written
const how = (edits, done) => ({ v: 1, at: Date.now(), lang: 'code', ghost: false, secs: 40, base: 'void loop() {}', baseWho: 's14', edits, events: [[5, 'hint', '3'], [9, 'typed', 'delay(5);']], done })
check((await person()('PUT', 'how', { step: 'code-blink', how: how([], false) })).status === 401, 'how code was written: a login is needed to save')
check((await kid('PUT', 'how', { step: 'code-blink', how: how([[3, 13, 0, 'delay(5);', 'v']], true) })).status === 200, 'a student saves how the code was written')
await kid('PUT', 'how', { step: 'code-blink', how: how([], false) })
check((await kid('GET', 'how?step=code-blink')).data.how.edits.length === 1, 'a finished record is not replaced by an unfinished one')
check((await kid('PUT', 'how', { step: 'code-blink', how: { v: 1, base: 5 } })).status === 400 && (await kid('PUT', 'how', { step: '<b>', how: how([], true) })).status === 400, 'strange records are refused')
const kidId = reg.data.player.id
const kidCode = (await kid('GET', 'me')).data.account.class?.code
check(!!kidCode, 'the student is in a class')
const work = (await schoolA('POST', 'school/student', { id: kidId })).data
check(work.how?.length === 1 && work.how[0].sum.letters.v === 9 && work.how[0].sum.answer && work.how[0].sum.typed === 1, 'the school sees the short story')
check((await teacher('POST', 'teacher/student-code', { id: kidId, step: 'code-blink' })).data.how?.edits?.[0][3] === 'delay(5);', "the student's teacher sees every edit")
check((await schoolB('POST', 'school/student-code', { id: kidId, step: 'code-blink' })).status === 404, 'another school does not')

// 6d) 📖 My school book: hidden until the teacher shows it
const bookOf = async () => (await kid('GET', 'me')).data.account.class.book
check((await bookOf()) === false, 'a class starts with My school book hidden')
check((await teacher('POST', 'teacher/class-book', { code: ok.data.code, show: true })).status === 200 && (await bookOf()) === true, 'the teacher shows it')
check((await teacher('GET', 'teacher/me')).data.classes.find((c) => c.code === ok.data.code).show_book === 1, 'the teacher page says it is shown')
check((await schoolA('POST', 'school/class-book', { code: ok.data.code, show: false })).status === 200 && (await bookOf()) === false, 'the school hides it again')
check((await schoolB('POST', 'school/class-book', { code: ok.data.code, show: true })).status === 404 && (await bookOf()) === false, "another school cannot change it")
check((await person()('POST', 'teacher/class-book', { code: ok.data.code, show: true })).status === 401, 'a login is needed')
// 6e) 🤖 My Arduino course: hidden until the teacher opens weeks
const courseOf = async () => (await kid('GET', 'me')).data.account.class.course
check((await courseOf()) === 0, 'a class starts with My Arduino course hidden')
check((await teacher('POST', 'teacher/class-course', { code: ok.data.code, week: 3 })).status === 200 && (await courseOf()) === 3, 'the teacher opens weeks 1 to 3')
check((await teacher('GET', 'teacher/me')).data.classes.find((c) => c.code === ok.data.code).course_week === 3, 'the teacher page says so')
const beforeSession = JSON.stringify((await kid('GET', 'me')).data.account.class.visible)
await teacher('POST', 'teacher/session', { code: ok.data.code, session: 'a7-5a', steps: ['a7-5a', 'a7-5b'], taught: true, week: 5 })
check((await courseOf()) === 5 && JSON.stringify((await kid('GET', 'me')).data.account.class.visible) === beforeSession, 'teaching week 5 opens the course up to week 5, and nothing else')
await teacher('POST', 'teacher/session', { code: ok.data.code, session: 'a7-2a', steps: ['a7-2a', 'a7-2b'], taught: true, week: 2 })
check((await courseOf()) === 5, 'teaching an earlier week closes nothing')
for (const week of [-1, 33, 2.5, '4', null]) check((await teacher('POST', 'teacher/class-course', { code: ok.data.code, week })).status === 400, `week ${week} is refused`)
check((await schoolB('POST', 'school/class-course', { code: ok.data.code, week: 9 })).status === 404 && (await courseOf()) === 5, 'another school cannot open weeks')
check((await person()('POST', 'teacher/class-course', { code: ok.data.code, week: 9 })).status === 401, 'a login is needed to open weeks')
check((await kid('POST', 'teacher/class-course', { code: ok.data.code, week: 9 })).status === 401, 'a student cannot open weeks')
check((await schoolA('POST', 'school/class-course', { code: ok.data.code, week: 0 })).status === 200 && (await courseOf()) === 0, 'the school hides the course again')
// 6f) 🚀 Quick start: shown by the teacher, skipped with a test or by the teacher
const kidClass = async () => (await kid('GET', 'me')).data.account.class
check((await kidClass()).quick === false, 'a class starts without the Quick start')
check((await teacher('POST', 'teacher/class-quick', { code: ok.data.code, on: true })).status === 200 && (await kidClass()).quick === true, 'the teacher shows the Quick start')
check((await schoolB('POST', 'teacher/class-quick', { code: ok.data.code, on: false })).status === 401 && (await kid('POST', 'teacher/class-quick', { code: ok.data.code, on: false })).status === 401, 'only a teacher can change it')
await teacher('POST', 'teacher/class-quick', { code: ok.data.code, on: false })
const seenBefore = JSON.stringify((await kidClass()).visible)
await teacher('POST', 'teacher/session', { code: ok.data.code, session: 'qa-1', steps: ['qa-1', 'qa-2', 'qa-3'], taught: true })
check((await kidClass()).quick === true && JSON.stringify((await kidClass()).visible) === seenBefore && (await kidClass()).course === 0, 'teaching a Quick start session shows the Quick start, and nothing else')
const before = (await kid('GET', 'me')).data.progress
await kid('PUT', 'progress', { progress: { ...before, marks: ['qa-quiz', 'qa-miss3'] }, titles: {}, total: 120 })
check((await teacher('POST', 'teacher/quick-skip', { id: kidId, unit: 'qb' })).status === 200, 'the teacher lets a student skip a week')
const after = (await kid('GET', 'me')).data.progress
check([...after.marks].sort().join() === 'qa-miss3,qa-quiz,qb-skip' && after.completed.join() === before.completed.join() && JSON.stringify(after.codes) === JSON.stringify(before.codes), 'the skip is added, and nothing is lost')
await kid('PUT', 'progress', { progress: { ...before, marks: ['qa-quiz'] }, titles: {}, total: 120 })
check((await kid('GET', 'me')).data.progress.marks.length === 3, 'a save from an older device does not lose a mark')
const quick = await teacher('POST', 'teacher/quick-results', { code: ok.data.code })
check(quick.status === 200 && quick.data.students.find((s) => s.id === kidId).marks.includes('qa-miss3') && !JSON.stringify(quick.data).includes('@'), 'the teacher sees the results, without email addresses')
check((await teacher('POST', 'teacher/quick-skip', { id: kidId, unit: 'zz' })).status === 400, 'a strange week is refused')
check((await kid('POST', 'teacher/quick-skip', { id: kidId, unit: 'qa' })).status === 401 && (await kid('POST', 'teacher/quick-results', { code: ok.data.code })).status === 401, 'a student cannot let anybody skip')
check((await teacher('POST', 'teacher/quick-skip', { id: 'nobody', unit: 'qa' })).status === 404 && (await teacher('POST', 'teacher/quick-results', { code: 'ZZZ-999' })).status === 404, 'only for their own students and classes')
// 6c) 📱 one device at a time
const phone = person()
check((await kid('GET', 'alive')).status === 200, 'the student is logged in on device 1')
check((await phone('POST', 'login', { username: `Kid${stamp}`, password: 'secret1' })).status === 200, 'the same student logs in on device 2')
const out = await kid('GET', 'alive')
check(out.status === 401 && out.data.code === 'other-device', 'device 1 is logged out, and told why')
check((await kid('PUT', 'progress', { progress: { completed: ['glow'], codes: {} }, total: 120 })).status === 401 && (await phone('GET', 'alive')).status === 200, 'device 1 cannot save any more; device 2 can')
for (let i = 0; i < 4; i++) await (i % 2 ? phone : kid)('POST', 'login', { username: `Kid${stamp}`, password: 'secret1' })
let row = (await teacher('GET', 'teacher/me')).data.students.find((x) => x.username === `Kid${stamp}`)
check(row.switches_today === 5, `the teacher sees how often the login moved today (${row.switches_today})`)
const newPw = await teacher('POST', 'teacher/student-password', { id: reg.data.player.id })
check(newPw.status === 200 && newPw.data.password.length >= 6, 'the teacher gives a new password')
check((await phone('GET', 'alive')).status === 401 && (await kid('POST', 'login', { username: `Kid${stamp}`, password: 'secret1' })).status === 401, 'every device is out, and the old password stops working')
check((await kid('POST', 'login', { username: `Kid${stamp}`, password: newPw.data.password })).status === 200, 'the new password works')
row = (await teacher('GET', 'teacher/me')).data.students.find((x) => x.username === `Kid${stamp}`)
check(row.switches_today === 0, 'and the warning is gone')
check((await schoolB('POST', 'school/student-password', { id: reg.data.player.id })).status === 404, "another school cannot change this student's password")
const kid2 = person()
await kid2('POST', 'register', { username: `Late${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'p2@example.com', age: 11, grade: 'Class 7', consent: true } })
const join = await kid2('POST', 'account/class', { code: ok.data.code })
check(join.status === 200 && join.data.account.class?.name === 'Class 4B', 'second student joins later in My account')

check(join.data.account.grade === 'Class 7', 'the class picked at sign-up is saved')
check((await kid2('POST', 'account/grade', { grade: 'Class 8' })).status === 403, 'a student in a class cannot change the class they study in')
const joined = (await teacher('GET', 'teacher/me')).data.students.find((s) => s.username === `Late${stamp}`)
check((await teacher('POST', 'teacher/student-grade', { id: joined.id, grade: 'Class 8' })).status === 200 && (await kid2('GET', 'me')).data.account.grade === 'Class 8', 'the teacher can change it')
check((await kid2('POST', 'teacher/student-grade', { id: joined.id, grade: 'Class 9' })).status === 401, 'a student cannot use the teacher way to change it')
const alone = person()
await alone('POST', 'register', { username: `Alone${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'p4@example.com', age: 11, grade: 'Class 7', consent: true } })
check((await alone('POST', 'account/grade', { grade: 'Class 8' })).data.account?.grade === 'Class 8', 'a player without a teacher can change it')
check((await teacher('POST', 'teacher/student-grade', { id: (await alone('GET', 'me')).data.player.id, grade: 'Class 9' })).status === 404, 'a teacher cannot change a player outside their classes')
check((await kid2('GET', 'me')).data.account.class.books.length === 0, 'no extra school books at first')
await teacher('POST', 'teacher/class-visible', { code: ok.data.code, visible: ['glow'] })
const opened = await teacher('POST', 'teacher/class-books', { code: ok.data.code, books: [8], steps: ['ohm'] })
const withBook = (await kid2('GET', 'me')).data.account.class
check(opened.status === 200 && withBook.books.join() === '8' && withBook.visible.join() === 'glow,ohm', 'teacher opens the Class 8 book with its missions')
check((await teacher('GET', 'teacher/me')).data.classes.find((c) => c.code === ok.data.code).books.join() === '8', 'teacher sees which books are open')
check((await kid2('POST', 'teacher/class-books', { code: ok.data.code, books: [9], steps: [] })).status === 401, 'a student cannot open a book')
check((await teacher('POST', 'teacher/class-books', { code: ok.data.code, books: ['x'], steps: [] })).status === 400, 'a strange book is refused')
await teacher('POST', 'teacher/class-books', { code: ok.data.code, books: [], steps: [] })
await teacher('POST', 'teacher/class-visible', { code: ok.data.code, visible: ['@chapter1'] })
check((await kid2('GET', 'me')).data.account.class.books.length === 0, 'teacher closes the book again')
check((await kid2('POST', 'account/grade', { grade: 'Class 99' })).status === 400, 'a class that does not exist is refused')
const noGrade = await person()('POST', 'register', { username: `NoCls${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'p3@example.com', age: 11, consent: true } })
check(noGrade.status === 400, 'sign-up without a class is refused')

// 7) teacher and school see the students, never the email
th = await teacher('GET', 'teacher/me')
const k = th.data.students.find((s) => s.username === `Kid${stamp}`)
check(th.data.students.length === 2 && k?.done === 2 && k?.done_this_week === 2, 'teacher sees both students and this week\'s progress')
check(!JSON.stringify(th.data.students).includes('@'), "teacher's list has no email addresses")
home = await schoolA('GET', 'school/me')
check(home.data.students.length === 2 && home.data.students[0].teacher === 'Ms Rao', 'school sees all its students with their teacher')

// 8) switching the teacher off stops their login and the class code
await schoolA('POST', 'school/teacher-on', { id: pending.id, on: false })
check((await teacher('GET', 'teacher/me')).status === 401, 'switched-off teacher is logged out')
check((await person()('GET', `class?code=${ok.data.code}`)).status === 404, "switched-off teacher's class code stops working")
await schoolA('POST', 'school/teacher-on', { id: pending.id, on: true })
await teacher('POST', 'teacher/login', { email: `rao${stamp}@example.com`, password: ok.data.password }) // switched on again: log in again

// 9) owner sees everything
const list = await admin('GET', 'schools')
const sa = list.data.schools.find((s) => s.id && s.join_code === a.data.joinCode)
check(sa?.teachers === 1 && sa?.students === 2, 'owner sees school A: 1 teacher, 2 students')
const owned = await admin('POST', 'add-teacher', { schoolId: sa.id, name: 'Mr Owner', email: `own${stamp}@example.com`, className: 'Robotics' })
check(owned.status === 200 && owned.data.code, 'owner adds a teacher to school A directly')

// 10) a student cannot leave or swap classes alone; their teacher takes them out
const leave = await kid2('POST', 'account/class', { code: '' })
check(leave.status === 409, 'student cannot leave the class alone')
const swap = await kid2('POST', 'account/class', { code: owned.data.code })
check(swap.status === 409, 'student cannot swap to another class alone')
const late = th.data.students.find((s) => s.username === `Late${stamp}`)
await schoolB('POST', 'school/remove-student', { id: late.id })
check((await kid2('GET', 'me')).data.account.class !== null, "school B cannot take out school A's student")
await teacher('POST', 'teacher/remove-student', { id: late.id })
check((await kid2('GET', 'me')).data.account.class === null, 'teacher takes the student out of the class')

// 11) school logos: owner adds one, the student sees it, the school changes it
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const lg = await admin('POST', 'school-logo', { id: sa.id, logo: PNG })
check(lg.status === 200 && lg.data.logo?.startsWith('/api/logo/'), 'owner adds a school logo')
const me1 = await kid('GET', 'me')
check(me1.data.account.class?.logo === lg.data.logo, "student's account has the school logo")
const img = await fetch(U.replace(/api\/$/, '') + lg.data.logo)
check(img.status === 200 && img.headers.get('content-type') === 'image/png' && (await img.arrayBuffer()).byteLength > 50, 'the logo picture is served')
const lg2 = await schoolA('POST', 'school/logo', { logo: PNG })
check(lg2.status === 200 && lg2.data.logo !== lg.data.logo, 'school changes its logo (new address, so phones update)')
const badLogo = await schoolA('POST', 'school/logo', { logo: 'data:text/html;base64,PHNjcmlwdD4=' })
check(badLogo.status === 400, 'a non-picture "logo" is refused')
const noLogo = await schoolB('POST', 'school/logo', { logo: null })
check(noLogo.status === 200 && noLogo.data.logo === null, 'school B removes its logo')

// 12) the teacher chooses which missions and lessons a class sees
const visibleOf = async (p) => (await p('GET', 'me')).data.account.class?.visible
check(JSON.stringify(await visibleOf(kid)) === '["@chapter1"]', 'a new class starts with Chapter 1')
await teacher('POST', 'teacher/class-visible', { code: ok.data.code, visible: ['glow', 'switch'] })
check(JSON.stringify(await visibleOf(kid)) === '["glow","switch"]', 'student gets the list the teacher chose')
await teacher('POST', 'teacher/class-active', { code: ok.data.code, active: false })
check(JSON.stringify(await visibleOf(kid)) === '["glow","switch"]', 'closing the class does not open every lesson')
await teacher('POST', 'teacher/class-active', { code: ok.data.code, active: true })
const notMine = await teacher('POST', 'teacher/class-visible', { code: owned.data.code, visible: null })
check(notMine.status === 404, "a teacher cannot change another teacher's class")
check((await kid('POST', 'teacher/class-visible', { code: ok.data.code, visible: null })).status === 401, 'a student cannot change the list')
await teacher('POST', 'teacher/class-visible', { code: ok.data.code, visible: null })
check((await visibleOf(kid)) === null, 'the teacher can open everything')

// 13) the school and the teacher see what a student finished; another school does not
const sid = k.id
const seen = await schoolA('POST', 'school/student', { id: sid })
check(seen.status === 200 && seen.data.steps.length === 2 && seen.data.steps.some((s) => s.id === 'glow'), 'school sees what its student finished')
check((await teacher('POST', 'teacher/student', { id: sid })).data.steps?.length === 2, 'teacher sees what the student finished')
check((await schoolB('POST', 'school/student', { id: sid })).status === 404, "school B cannot see school A's student")

// 14) student logins: the owner's number per school, the school's share per teacher
const newKid = async (name, code) => {
  const p = person()
  const r = await p('POST', 'register', { username: `${name}${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 8, grade: 'Class 7', consent: true, ...(code ? { classCode: code } : {}) } })
  return { p, status: r.status, code: r.data.code }
}
await admin('POST', 'school-seats', { id: sa.id, seats: 3 })
home = await schoolA('GET', 'school/me')
check(home.data.school.seats === 3 && home.data.students.length === 1, 'school sees its number: 1 of 3 used')
check((await schoolA('POST', 'school/teacher-seats', { id: pending.id, seats: 4 })).status === 409, 'a share bigger than the school is refused')
check((await schoolA('POST', 'school/teacher-seats', { id: pending.id, seats: 2 })).status === 200, 'school gives the teacher 2 logins')
const ownT = home.data.teachers.find((t) => t.name === 'Mr Owner')
check((await schoolA('POST', 'school/teacher-seats', { id: ownT.id, seats: 2 })).status === 409, 'shares cannot add up to more than the school has')
check((await schoolB('POST', 'school/teacher-seats', { id: pending.id, seats: 1 })).status === 404, "school B cannot set school A's teacher")
check((await schoolA('POST', 'school/teacher-seats', { id: pending.id, seats: 'lots' })).status === 400, 'a number that is not a number is refused')
check((await admin('POST', 'school-seats', { id: sa.id, seats: 1 })).status === 409, 'owner cannot go below what the school gave to teachers')
check((await newKid('Un', owned.data.code)).status === 200, 'teacher without a share: the last free login works')
check((await newKid('Deux', owned.data.code)).code === 'full', "teacher without a share cannot use another teacher's logins")
// many classes of one teacher share that teacher's logins; two students race for the last one
const second = await teacher('POST', 'teacher/class', { name: 'Class 5A' })
const race = await Promise.all([newKid('RaceA', second.data.code), newKid('RaceB', second.data.code)])
check(race.filter((r) => r.status === 200).length === 1 && race.filter((r) => r.code === 'full').length === 1, 'two students race for the last login: only one gets in')
check((await person()('GET', `class?code=${ok.data.code}`)).data.code === 'full', 'a full class says so while typing the code')
const solo = await newKid('Solo')
check(solo.status === 200 && (await solo.p('POST', 'account/class', { code: ok.data.code })).data.code === 'full', 'joining a full class later is refused too')
await teacher('POST', 'teacher/remove-student', { id: sid })
check((await solo.p('POST', 'account/class', { code: ok.data.code })).status === 200, 'taking a student out frees a login')
await admin('POST', 'school-seats', { id: sa.id, seats: '' })
check((await newKid('Free', owned.data.code)).status === 200, 'no number = no limit')

// 15) "Teach by teacher": teach a session, then it opens for that class only
await admin('POST', 'school-teach-mode', { id: sa.id, teachMode: 'teacher' })
th = await teacher('GET', 'teacher/me')
check(th.data.teacher.teachMode === 'teacher' && th.data.classes.find((c) => c.code === ok.data.code).visible === null, 'changing a school to teach by teacher keeps open lessons open')
const fresh = await teacher('POST', 'teacher/class', { name: 'Class 6A' })
const other = await teacher('POST', 'teacher/class', { name: 'Class 6B' })
await schoolA('POST', 'school/teacher-seats', { id: pending.id, seats: '' })
const pupil = await newKid('Pupil', fresh.data.code)
check(JSON.stringify(await visibleOf(pupil.p)) === '[]', 'teach by teacher: a new class starts with nothing open')
const lesson = { code: fresh.data.code, session: 'learn-delay', steps: ['learn-delay', 'code-blink'] }
check((await teacher('POST', 'teacher/session', { ...lesson, taught: true })).status === 200, 'teacher marks a session as taught')
check(JSON.stringify(await visibleOf(pupil.p)) === '["learn-delay","code-blink"]', 'its lessons and missions open for the students')
await teacher('POST', 'teacher/session', { code: fresh.data.code, session: 'learn-vars-code', steps: ['learn-vars-code'], taught: false })
await pupil.p('PUT', 'progress', { progress: { completed: ['learn-delay'], codes: {} }, titles: {}, total: 120 })
th = await teacher('GET', 'teacher/me')
const c6 = th.data.classes.find((c) => c.code === fresh.data.code)
check(c6.taught['learn-delay'] > 0 && !c6.taught['learn-vars-code'] && c6.visible.length === 3, 'a session can be opened without being taught')
check(th.data.counts.some((c) => c.code === fresh.data.code && c.id === 'learn-delay' && c.n === 1), 'teacher sees how many finished')
check(th.data.classes.find((c) => c.code === other.data.code).visible.length === 0, 'another class of the same teacher stays closed')
check((await teacher('POST', 'teacher/session', { ...lesson, code: owned.data.code, taught: true })).status === 404, "a teacher cannot open a session in another teacher's class")
check((await teacher('POST', 'teacher/session', { ...lesson, steps: ['<script>'], taught: true })).status === 400, 'a strange step is refused')
const tSchool = await admin('POST', 'school', { name: `Star School ${stamp}`, contactName: 'Head', email: `star${stamp}@example.com`, teachMode: 'teacher' })
const starSchool = person()
await starSchool('POST', 'school/login', { email: `star${stamp}@example.com`, password: tSchool.data.password })
check((await starSchool('GET', 'school/me')).data.school.teachMode === 'teacher', 'owner can choose teach by teacher when making a school')
check((await schoolB('GET', 'school/me')).data.school.teachMode === 'own', 'other schools stay on own teach')

// 16) a whole school on one Wi-Fi: more than 30 students check the code, sign up and join in the same hour
const lab = await teacher('POST', 'teacher/class', { name: 'Computer lab' })
let checkedCode = 0
let signedUp = 0
for (let i = 0; i < 40; i++) {
  if ((await person()('GET', `class?code=${lab.data.code}`)).status === 200) checkedCode++
  if ((await newKid(`Lab${i}x`, lab.data.code)).status === 200) signedUp++
}
check(checkedCode === 40 && signedUp === 40, `40 students sign up together with a class code (${signedUp} of 40)`)
// without a code the limit stays, and wrong codes are still counted (keep these last: they use up this address's tries)
let fake = 0
for (let i = 0; i < 31; i++) if ((await newKid(`Fake${i}x`)).status === 200) fake++
check(fake < 31, 'without a class code, sign-ups from one address are still limited')
let wrong
for (let i = 0; i < 61; i++) wrong = await person()('GET', 'class?code=ZZZ-999')
check(wrong.status === 429 && (await person()('GET', `class?code=${lab.data.code}`)).status === 429, 'guessing class codes is stopped')

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
