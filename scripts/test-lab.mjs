// Checks the sensor lab on the local server: who may save, bad sensors, the owner's list and notifications.
// Run: npm run dev:server (in one window), then: npm run test:lab
import { CHAPTER_5 } from '../src/mySensors.ts'

const U = process.env.API ?? 'http://127.0.0.1:8787/api/'
const ADMIN = process.env.ADMIN_PASSWORD ?? 'test-admin'
const stamp = Date.now() % 1_000_000
let failures = 0
const check = (ok, what) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
async function call(cookie, method, path, body, headers = {}) {
  const res = await fetch(U + path, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) })
  return { status: res.status, data: await res.json().catch(() => null), cookie: (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ') }
}
const admin = (method, path, body, key = ADMIN) => call('', method, `admin/${path}`, body, { 'X-Admin-Key': key })
// 🔑 the lab is only for people where the owner ticked it
const ticked = (await admin('POST', 'access-code', { name: 'test lab', access: ['learn-wires', 'free', 'new:lab'] })).data.code
async function kid(tag, done, classCode = ticked) {
  const username = `${tag}${stamp}`
  const progress = { completed: done, stars: {}, quiz: {}, installed: [], stats: {}, badges: [] }
  const r = await call('', 'POST', 'register', { username, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 7', consent: true, classCode } })
  const put = await call(r.cookie, 'PUT', 'progress', { progress, titles: {}, total: 100 })
  if (r.status !== 200 || put.status !== 200) console.log(r.data, put.data)
  return { username, id: r.data.player.id, do: (...a) => call(r.cookie, ...a) }
}
const early = await kid('Early', CHAPTER_5.slice(0, 9))
const ready = await kid('Ready', CHAPTER_5.slice(0, 10))
const locked = await kid('Locked', CHAPTER_5, '')
const everything = (await admin('POST', 'access-code', { name: 'test all', access: null })).data.code
const all = await kid('All', CHAPTER_5, everything)
const design = { k: 'touch', m: 'foil', p: 0, r: 1_000_000, t: 300 }
const body = { name: 'Cookie guard', emoji: '🔔', design }

check((await call('', 'GET', 'sensors')).status === 401, 'a login is needed')
check((await locked.do('POST', 'sensors/save', body)).status === 403, 'without the tick nothing is saved')
check((await all.do('POST', 'sensors/save', body)).status === 403, '“Everything” does not open the lab either')
check((await early.do('POST', 'sensors/save', body)).status === 403, 'before half of Chapter 5 nothing is saved')
check((await ready.do('POST', 'sensors/save', { ...body, name: ' ' })).status === 400, 'a name is needed')
check((await ready.do('POST', 'sensors/save', { ...body, design: { ...design, r: 100 } })).status === 400, 'a sensor that does not work is refused')
check((await ready.do('POST', 'sensors/save', { ...body, design: { ...design, t: 5 } })).status === 400, 'a line in the wrong place is refused')
const before = (await admin('GET', 'news')).data.fresh
const saved = await ready.do('POST', 'sensors/save', body)
check(saved.status === 200 && saved.data.sensor.name === 'Cookie guard', 'after half of Chapter 5 a sensor is saved')
check((await ready.do('GET', 'sensors')).data.sensors.length === 1 && (await early.do('GET', 'sensors')).data.sensors.length === 0, 'everybody sees only their own')
check((await admin('GET', 'news')).data.fresh === before + 1, 'the owner hears about it at once')
const list = (await admin('GET', 'sensors')).data.sensors
check(list[0].username === ready.username && list[0].grade === 'Class 7' && !list[0].seen, "the owner's list shows who made it")
await admin('POST', 'sensors-seen', { upTo: list[0].at - 1 })
check((await admin('GET', 'news')).data.fresh >= 1, 'a newer sensor stays new')
await admin('POST', 'sensors-seen', { upTo: list[0].at })
check((await admin('GET', 'news')).data.fresh === 0, 'after looking nothing is new')

const key = (await admin('GET', 'push-key')).data.key
check(key.length === 87 && (await admin('GET', 'push-key')).data.key === key, 'one key for notifications, and it stays the same')
check((await admin('POST', 'push', { endpoint: 'https://evil.example.com/x', on: true })).status === 400 && (await admin('POST', 'push', { endpoint: 'https://evil.com/googleapis.com/', on: true })).status === 400, 'only real push services')
check((await admin('GET', 'sensors', undefined, 'wrong')).status === 401 && (await ready.do('GET', 'admin/sensors')).status === 401, 'students cannot open the list of the owner')

await early.do('POST', 'sensors/delete', { id: saved.data.sensor.id })
check((await ready.do('GET', 'sensors')).data.sensors.length === 1, 'nobody deletes the sensor of somebody else')
await ready.do('POST', 'sensors/delete', { id: saved.data.sensor.id })
check((await ready.do('GET', 'sensors')).data.sensors.length === 0, 'my own sensor can be deleted')
await ready.do('POST', 'sensors/save', body)
for (const k of [early, ready]) await k.do('POST', 'account/delete', { password: 'secret1' })
check(!(await admin('GET', 'sensors')).data.sensors.some((s) => s.username === ready.username), 'a deleted account takes its sensors along')
console.log(failures ? `\n${failures} problem(s)` : '\nAll good!')
process.exit(failures ? 1 : 0)
