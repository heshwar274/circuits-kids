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
await plain.p('POST', 'account/delete', { password: 'secret1' })
await admin('POST', 'access-delete', { code })
await admin('POST', 'access-nocode', { access: kept })
console.log(failures ? `\n${failures} failed` : '\nAll good')
process.exit(failures ? 1 : 0)
