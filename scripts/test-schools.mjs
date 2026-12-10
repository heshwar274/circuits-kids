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
  details: { email: 'parent@example.com', age: 8, consent: true, classCode: ok.data.code },
})
check(reg.status === 200 && reg.data.account.class?.code === ok.data.code, 'student signs up with the class code')
const badReg = await person()('POST', 'register', { username: `Bad${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 8, consent: true, classCode: 'ZZZ-999' } })
check(badReg.status === 400 && badReg.data.code === 'no-class', 'sign-up with a wrong class code is refused')
await kid('PUT', 'progress', { progress: { completed: ['glow', 'switch'], codes: {} }, titles: { glow: 'Make it glow', switch: 'Switch' }, total: 120 })

const kid2 = person()
await kid2('POST', 'register', { username: `Late${stamp}`, avatar: '🦊', password: 'secret1', details: { email: 'p2@example.com', age: 11, consent: true } })
const join = await kid2('POST', 'account/class', { code: ok.data.code })
check(join.status === 200 && join.data.account.class?.name === 'Class 4B', 'second student joins later in My account')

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

// 9) owner sees everything
const list = await admin('GET', 'schools')
const sa = list.data.schools.find((s) => s.id && s.join_code === a.data.joinCode)
check(sa?.teachers === 1 && sa?.students === 2, 'owner sees school A: 1 teacher, 2 students')
const owned = await admin('POST', 'add-teacher', { schoolId: sa.id, name: 'Mr Owner', email: `own${stamp}@example.com`, className: 'Robotics' })
check(owned.status === 200 && owned.data.code, 'owner adds a teacher to school A directly')

// 10) student leaves the class
const leave = await kid2('POST', 'account/class', { code: '' })
check(leave.status === 200 && leave.data.account.class === null, 'student leaves the class')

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

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
