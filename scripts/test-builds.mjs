// Checks saved Free Builds on the local server: save, open, the owner's number, the unfinished board, stars and comments.
// Run: npm run dev:server (in one window), then: npm run test:builds
import { EMPTY_SKETCH } from '../src/arduino/empty.ts'
import { joinDraft, markOf } from '../src/buildRules.ts'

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

// two schools, each with a teacher and a class; one student in each
async function makeSchool(tag) {
  const s = await admin('POST', 'school', { name: `${tag} School ${stamp}`, contactName: 'Head', email: `${tag}${stamp}@example.com` })
  const school = person()
  await school('POST', 'school/login', { email: `${tag}${stamp}@example.com`, password: s.data.password })
  const email = `${tag}t${stamp}@example.com`
  const t = await school('POST', 'school/add-teacher', { name: `Ms ${tag}`, email, className: 'Class 7' })
  const teacher = person()
  await teacher('POST', 'teacher/login', { email, password: t.data.password })
  const kid = person()
  const reg = await kid('POST', 'register', { username: `${tag}${stamp}`, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 7', consent: true, classCode: t.data.code } })
  const id = (await admin('GET', 'schools')).data.schools.find((x) => x.name.startsWith(`${tag} School ${stamp}`)).id
  return { school, teacher, kid, code: t.data.code, kidId: reg.data.player.id, id }
}
const a = await makeSchool('Sun')
const b = await makeSchool('Moon')

const board = (n = 1) => JSON.stringify({ p: Array.from({ length: n }, (_, i) => ['battery', 10 + i, 20]), w: [], own: [[], []], l: 'code' })
const withUno = JSON.stringify({ p: [['arduino', 1, 2]], w: [], own: [[], []], l: 'code' })
const save = (who, body) => who('POST', 'builds/save', body)

// saving and opening
check((await person()('GET', 'builds')).status === 401, 'a login is needed')
check((await save(a.kid, { name: 'Empty', board: '', code: '' })).status === 400 && (await save(a.kid, { name: 'Odd', board: '{"p":5}', code: '' })).status === 400, 'an empty or strange board is refused')
check((await save(a.kid, { name: '  ', board: board(), code: '' })).status === 400, 'a name is needed')
const lamp = (await save(a.kid, { name: 'My night lamp', board: board(), code: '' })).data
check(!!lamp.id, 'a student saves a build')
await save(a.kid, { id: lamp.id, board: withUno, code: 'void setup() { pinMode(13, OUTPUT); }' })
let mine = (await a.kid('GET', 'builds')).data
check(mine.builds.length === 1 && mine.builds[0].has_code === 1 && mine.builds[0].name === 'My night lamp', 'saving again changes the same build')
check((await a.kid('POST', 'builds/open', { id: lamp.id })).data.code.includes('pinMode'), 'opening gives the code back')
check((await a.kid('POST', 'builds/rename', { id: lamp.id, name: 'Lamp 2' })).data.name === 'Lamp 2', 'rename')
const copy = (await a.kid('POST', 'builds/copy', { id: lamp.id })).data
check(copy.name === 'Lamp 2 copy' && copy.id !== lamp.id, 'copy')

// another student
check((await b.kid('POST', 'builds/open', { id: lamp.id })).status === 404 && (await save(b.kid, { id: lamp.id, board: board(), code: '' })).status === 404 && (await b.kid('POST', 'builds/rename', { id: lamp.id, name: 'x' })).status === 404, "another student cannot open or change it")
await b.kid('POST', 'builds/delete', { id: lamp.id })
check((await a.kid('GET', 'builds')).data.builds.length === 2, 'or delete it')

// the owner's number
const first = (await admin('GET', 'builds')).data.max
check((await owner('POST', 'admin/builds', { max: 5 })).status === 401 && (await a.teacher('POST', 'admin/builds', { max: 5 })).status === 401, 'only the owner changes the number')
check((await admin('POST', 'builds', { max: 0 })).status === 400 && (await admin('POST', 'builds', { max: '' })).status === 400, 'a strange number is refused')
await admin('POST', 'builds', { max: 7 })
check((await b.kid('GET', 'builds')).data.max === 7, 'the number for everybody')
await admin('POST', 'builds', { max: 3, school: a.id })
check((await a.kid('GET', 'builds')).data.max === 3 && (await b.kid('GET', 'builds')).data.max === 7, 'a school can have its own number')
const rush = await Promise.all([1, 2, 3].map((n) => save(a.kid, { name: `Rush ${n}`, board: board(n), code: '' })))
check(rush.filter((r) => r.status === 200).length === 1 && rush.some((r) => r.data.code === 'full'), 'three saves at once do not go over the number')
check((await save(a.kid, { id: lamp.id, board: withUno, code: 'void loop() { delay(5); }' })).status === 200, 'a full student can still save over a build')
await admin('POST', 'builds', { max: '', school: a.id })
check((await a.kid('GET', 'builds')).data.max === 7, 'empty for a school = the number for everybody')
await admin('POST', 'builds', { max: first })

// the teacher and the school
const list = (await a.teacher('POST', 'teacher/builds', { code: a.code })).data
check(list.builds.length === 3 && list.builds[0].username === `Sun${stamp}` && list.drafts.length === 0, 'the teacher sees the builds of the class')
check((await a.teacher('POST', 'teacher/builds', { student: a.kidId })).data.builds.length === 3, 'and of one student')
check((await a.teacher('POST', 'teacher/build', { id: lamp.id })).data.code.includes('delay(5)'), 'the teacher opens a build with its code')
check((await a.school('POST', 'school/builds', { student: a.kidId })).data.builds.length === 3 && (await a.school('POST', 'school/build', { id: lamp.id })).status === 200, 'the school sees them too')
check((await b.teacher('POST', 'teacher/builds', { code: a.code })).data.builds.length === 0 && (await b.teacher('POST', 'teacher/build', { id: lamp.id })).status === 404 && (await b.school('POST', 'school/build', { id: lamp.id })).status === 404, 'another teacher or school does not')
check((await a.kid('POST', 'teacher/builds', { code: a.code })).status === 401, 'a student cannot use the teacher page')

// a saved build still on the board, the code never touched (so there is no code in the progress): not "unfinished"
const linked = (mark) => a.kid('PUT', 'progress', { progress: { completed: [], codes: {}, boards: { free: joinDraft(board(2), { id: 'x', name: 'Saved', mark }) } }, titles: {}, total: 1 })
await linked(markOf(board(2), EMPTY_SKETCH))
check((await a.teacher('POST', 'teacher/builds', { code: a.code })).data.drafts.length === 0, 'a saved board without code is not shown as unfinished')
await linked(markOf(board(1), EMPTY_SKETCH))
check((await a.teacher('POST', 'teacher/builds', { code: a.code })).data.drafts[0]?.name === 'Saved', 'after a change it is')

// the unfinished board
const progress = (free, code = '') => a.kid('PUT', 'progress', { progress: { completed: [], codes: { free: code }, boards: { free } }, titles: {}, total: 10 })
await progress(board(2))
const draft = (await a.teacher('POST', 'teacher/builds', { code: a.code })).data.drafts
check(draft.length === 1 && draft[0].player_id === a.kidId && draft[0].name === '', 'the teacher sees the unfinished board')
check((await a.teacher('POST', 'teacher/build', { draft: a.kidId })).data.board === board(2), 'and opens it')
check((await b.teacher('POST', 'teacher/build', { draft: a.kidId })).status === 404, 'another teacher cannot')
await progress('')
check((await a.teacher('POST', 'teacher/builds', { code: a.code })).data.drafts.length === 0, 'an empty board is not shown')

// stars and comments
const say = (who, body) => who('POST', 'teacher/build-feedback', { id: lamp.id, ...body })
check((await say(b.teacher, { stars: 1, comment: 'x' })).status === 404 && (await say(a.kid, { stars: 3, comment: 'x' })).status === 401 && (await say(a.school, { stars: 3, comment: 'x' })).status === 401, "only the student's own teacher gives stars")
check((await say(a.teacher, { stars: 4, comment: '' })).status === 400, 'four stars are refused')
check((await say(a.teacher, { stars: 3, comment: 'Great lamp!' })).data.comment === 'Great lamp!', 'the teacher gives 3 stars and a comment')
check((await a.kid('GET', 'me')).data.account.buildNews === 1, 'the student gets news')
mine = (await a.kid('GET', 'builds')).data.builds.find((x) => x.id === lamp.id)
check(mine.stars === 3 && mine.comment_by === 'Ms Sun' && mine.seen === 0, 'and sees the stars, the comment and who wrote it')
await a.kid('POST', 'builds/seen', {})
check((await a.kid('GET', 'me')).data.account.buildNews === 0, 'looked at: no news any more')
await save(a.kid, { id: lamp.id, board: board(), code: '' })
check((await a.kid('GET', 'builds')).data.builds.find((x) => x.id === lamp.id).stars === 3, 'the stars stay when the build is changed')
await say(a.teacher, { stars: 0, comment: '' })
check((await a.kid('GET', 'me')).data.account.buildNews === 0 && (await a.kid('GET', 'builds')).data.builds.find((x) => x.id === lamp.id).feedback_at === null, 'the teacher can take them away')

// leaving the class, deleting
await a.teacher('POST', 'teacher/remove-student', { id: a.kidId })
check((await a.teacher('POST', 'teacher/build', { id: lamp.id })).status === 404 && (await a.kid('GET', 'builds')).data.builds.length === 3, 'out of the class: the teacher sees nothing, the student keeps the builds')
await a.kid('POST', 'builds/delete', { id: lamp.id })
check((await a.kid('POST', 'builds/open', { id: lamp.id })).status === 404, 'delete')
check((await a.kid('POST', 'account/delete', { password: 'secret1' })).status === 200, 'an account with builds can be deleted')

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
