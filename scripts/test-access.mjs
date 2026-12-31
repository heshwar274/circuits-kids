// End-to-end check of 🔑 access: codes, the "No code" list and schools, against a local server.
// Run: npm run dev:server (in one window), then: npm run test:access
// (it changes the "No code" list of that server, and puts it back at the end)
const U = process.env.API ?? 'http://127.0.0.1:8787/api/'
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const stamp = Date.now() % 1_000_000

let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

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
let n = 0
const signUp = async (classCode) => {
  const p = person()
  const r = await p('POST', 'register', { username: `acc${stamp}_${++n}`, avatar: '🦊', password: 'secret1', details: { email: 'a@example.com', age: 11, consent: true, grade: 'Class 7', classCode } })
  return { p, r, me: async () => (await p('GET', 'me')).data.account }
}
const board = JSON.stringify({ p: [], w: [] })
const saveFree = (s) => s.p('POST', 'builds/save', { name: 'x', board, code: '' })
const upload = (s) => s.p('POST', 'build', { code: '' }) // (empty code: allowed people get 400, the others 403)

const before = await admin('GET', 'access')
check(before.status === 200, 'the owner can open the access page')
check((await owner('GET', 'admin/access')).status === 401, 'nobody else can (no admin password)')
check((await owner('POST', 'admin/access-code', { name: 'x', access: null })).status === 401, 'nobody else can make a code')

// "No code"
await admin('POST', 'access-nocode', { access: ['glow'] })
check(same((await person()('GET', 'access')).data.access, ['glow']), 'a guest gets the "No code" list')
const alone = await signUp()
check(alone.r.status === 200 && same(alone.r.data.account.access, ['glow']), 'an account without a code gets the "No code" list')
check((await saveFree(alone)).data?.code === 'denied', 'the server refuses to save a Free Build that is locked')
const up = await upload(alone)
check(up.status === 403 && up.data.error === 'Access denied. Please contact the admin.', 'the server refuses the upload, with the right words')
check((await admin('POST', 'access-nocode', { access: 'all' })).status === 400, 'a wrong list is refused')

// a code
check((await admin('POST', 'access-code', { name: '', access: [] })).status === 400, 'a code needs a name')
const made = await admin('POST', 'access-code', { name: 'Camp', access: ['free', 'uno', 'book:7:3'], max: '2' })
const code = made.data.code
check(/^[A-Z2-9]{3}-[A-Z2-9]{3}$/.test(code), `the owner makes a code (${code})`)
check((await person()('GET', `class?code=${code}`)).data.access?.name === 'Camp', 'the sign-up page knows the code')
const kid = await signUp(code.toLowerCase().replace('-', ''))
check(same(kid.r.data?.account?.access, ['free', 'uno', 'book:7:3']) && kid.r.data.account.code.code === code, 'signing up with the code opens exactly its list')
check((await saveFree(kid)).data?.code !== 'denied', 'Free Build is open for them')
check((await upload(kid)).status === 400, 'the upload is open for them')
const joined = await alone.p('POST', 'account/class', { code })
check(joined.data.account?.code?.code === code, 'a student can type the code later')
check((await signUp(code)).r.status === 409, 'the third student does not fit (at most 2)')
check((await alone.p('POST', 'account/class', { code })).status === 200, 'typing the same code again is fine when it is full')

await admin('POST', 'access-code', { code, name: 'Camp', access: ['blink'], max: '' })
check(same((await kid.me()).access, ['blink']), 'a change by the owner reaches the student')
check((await admin('GET', 'access')).data.codes.find((c) => c.code === code)?.students === 2, 'the owner sees 2 students')
await admin('POST', 'access-code', { code, name: 'Camp', access: ['blink'], endsOn: '2020-01-01' })
check(same((await kid.me()).access, ['glow']) && !(await kid.me()).code.works, 'after the end date: the "No code" list')
check((await signUp(code)).r.status === 404, 'nobody can join after the end date')
await admin('POST', 'access-code', { code, name: 'Camp', access: ['blink'], endsOn: '' })
await admin('POST', 'access-on', { code, on: false })
check(same((await kid.me()).access, ['glow']), 'switched off: the "No code" list')
await admin('POST', 'access-on', { code, on: true })
await admin('POST', 'access-out', { id: kid.r.data.player.id })
check((await kid.me()).code === null, 'the owner takes a student out')

// schools
const school = await admin('POST', 'school', { name: `Acc School ${stamp}`, contactName: 'Head', email: `acc${stamp}@example.com`, access: ['glow', 'free'] })
const id = (await admin('GET', 'schools')).data.schools.find((s) => s.join_code === school.data.joinCode)
check(same(id?.access, ['glow', 'free']), 'a new school gets the access chosen in the form')
const t = await admin('POST', 'add-teacher', { name: 'Teach Er', email: `t${stamp}@example.com`, className: '7A', schoolId: id.id })
const pupil = await signUp(t.data.code)
check(same(pupil.r.data?.account?.access, ['glow', 'free']), 'its students get the access of the school')
check((await pupil.p('POST', 'account/class', { code })).status === 409, 'a student in a class cannot get around it with a code')
const teacher = person()
await teacher('POST', 'teacher/login', { email: t.data.email, password: t.data.password })
check(same((await teacher('GET', 'teacher/me')).data.teacher.access, ['glow', 'free']), 'the teacher sees what is open for the school')
check((await teacher('POST', 'build', { code: '' })).status === 403, 'the teacher cannot upload when the school has no upload')
await admin('POST', 'school-access', { id: id.id, access: null })
check((await pupil.me()).access === null, 'the owner can change it any time (now: everything)')
const plain = await admin('POST', 'school', { name: `Open School ${stamp}`, contactName: 'Head', email: `open${stamp}@example.com` })
const open = (await admin('GET', 'schools')).data.schools.find((s) => s.join_code === plain.data.joinCode)
check(open.access === null, 'a school without a choice opens everything')
await alone.p('POST', 'account/class', { code: t.data.code })
check((await alone.me()).class?.code === t.data.code && (await alone.me()).code === null, 'joining a class takes the place of the access code')

// 👁️ what each teacher sees
{
  const made = await admin('POST', 'school', { name: `Sees ${stamp}`, contactName: 'Head', email: `sees${stamp}@example.com` })
  const sid = (await admin('GET', 'schools')).data.schools.find((s) => s.join_code === made.data.joinCode).id
  const ms = []
  for (const x of ['a', 'b']) {
    const email = `sees${x}${stamp}@example.com`
    const a = await admin('POST', 'add-teacher', { schoolId: sid, name: `Ms ${x}`, email, className: 'Class 7' })
    const p = person()
    await p('POST', 'teacher/login', { email, password: a.data.password })
    const tid = (await admin('GET', 'teachers')).data.teachers.find((t) => t.email === email)?.id
    ms.push({ p, tid, sees: async () => (await p('GET', 'teacher/me')).data.teacher.sees })
  }
  const usual = ['see:demo', 'see:sessions', 'see:builds', 'see:book', 'see:course']
  check(same(await ms[0].sees(), usual), 'a teacher without a choice sees the usual page, without new things', JSON.stringify(await ms[0].sees()))
  await admin('POST', 'teacher-sees', { id: ms[0].tid, sees: ['new:films', 'see:demo', 'book:7:1', 'nonsense'] })
  check(same(await ms[0].sees(), ['see:demo', 'new:films']), 'the ticks are for this teacher, and only real parts count')
  check(same(await ms[1].sees(), usual), 'the other teacher of the school keeps the usual page')
  check((await ms[0].p('POST', 'admin/teacher-sees', { id: ms[0].tid, sees: usual })).status === 401, 'a teacher cannot tick for themselves')
  check((await admin('POST', 'teacher-sees', { id: ms[0].tid, sees: null })).status === 400, 'no list: nothing changes')
  await admin('POST', 'teacher-sees', { id: ms[0].tid, sees: [], all: true })
  check(same(await ms[0].sees(), []) && same(await ms[1].sees(), []), 'the same for all teachers of the school')
  await admin('POST', 'school-delete', { id: sid })
}

// clean up
await admin('POST', 'access-delete', { code })
check(!(await admin('GET', 'access')).data.codes.some((c) => c.code === code), 'the code is deleted')
for (const s of [id, open]) await admin('POST', 'school-delete', { id: s.id })
for (const s of [alone, kid, pupil]) await s.p('POST', 'account/delete', { password: 'secret1' })
await admin('POST', 'access-nocode', { access: before.data.noCode })
check(same((await admin('GET', 'access')).data.noCode, before.data.noCode), 'the "No code" list is back as it was')

console.log(failures ? `\n${failures} FAILED` : '\nAll good')
process.exit(failures ? 1 : 0)
