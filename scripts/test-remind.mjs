// 🔔 Checks the daily message with a real (hidden) Chrome and a real push through Google: needs the internet.
// Run: npm run build, npm run dev:server (in one window), then: npm run test:remind
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const SITE = (process.env.SITE ?? 'http://127.0.0.1:8787').replace('127.0.0.1', 'localhost')
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p))
let failures = 0
const check = (ok, what, more = '') => {
  console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : `  ${more}`}`)
  if (!ok) failures++
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------- the server alone ----------
const name = `Bell${Date.now() % 10_000_000}`
function person() {
  let cookie = ''
  return async (method, path, body) => {
    const res = await fetch(`${SITE}/api/${path}`, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: body && JSON.stringify(body) })
    for (const c of res.headers.getSetCookie()) cookie = c.split(';')[0]
    return { status: res.status, data: await res.json().catch(() => null) }
  }
}
const cron = async (words) => (await fetch(`${SITE}/cdn-cgi/local/scheduled?cron=${encodeURIComponent(words)}`)).status
const student = person()
const made = await student('POST', 'register', { username: name, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 7', consent: true } })
check(made.status === 200, 'a test student', JSON.stringify(made.data))
check((await person()('GET', 'remind')).status === 401, 'without a login: no words')
check((await person()('POST', 'remind', { on: true, endpoint: 'https://fcm.googleapis.com/x' })).status === 401, 'without a login: it cannot be switched on')
for (const bad of ['http://fcm.googleapis.com/x', 'https://evil.example/x', 'https://googleapis.com.evil.example/x', 'https://evil.example/googleapis.com/', ''])
  check((await student('POST', 'remind', { on: true, endpoint: bad })).status === 400, `not a push service: "${bad}"`)
const words = (await student('GET', 'remind')).data
check(words?.title && words?.body, 'the words of today', JSON.stringify(words))
await student('PUT', 'progress', { progress: { completed: ['learn-wires'], codes: {}, libraries: [], badgesSeen: [] }, titles: { 'learn-wires': 'Wires' }, total: 10 })
const after = (await student('GET', 'remind')).data
check(after?.body.includes('1 step today'), 'after a finished step the words praise it', JSON.stringify(after))

// ---------- Chrome ----------
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ck-remind-'))}`, '--no-first-run', '--mute-audio', '--window-size=420,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const wsUrl = await new Promise((ok) => {
  let text = ''
  chrome.stderr.on('data', (d) => {
    const m = /ws:\/\/\S+/.exec((text += d))
    if (m) ok(m[0])
  })
})
const ws = new WebSocket(wsUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const waiting = new Map()
let seen = [] // the notifications shown (a hidden Chrome keeps no list itself, but its developer tools note them)
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.method === 'BackgroundService.backgroundServiceEventReceived') {
    const e = d.params.backgroundServiceEvent
    if (/displayed/i.test(e.eventName)) seen.push(Object.values(Object.fromEntries(e.eventMetadata.map((x) => [x.key, x.value]))).join(' | '))
  }
  waiting.get(d.id)?.(d.result ?? d)
  waiting.delete(d.id)
}
const send = (method, params = {}, sessionId) => new Promise((ok) => (waiting.set(++id, ok), ws.send(JSON.stringify({ id, method, params, sessionId }))))
try {
  await send('Browser.grantPermissions', { origin: SITE, permissions: ['notifications'] })
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const cdp = (method, params) => send(method, params, sessionId)
  await cdp('Page.enable')
  await cdp('BackgroundService.startObserving', { service: 'notifications' })
  await cdp('BackgroundService.setRecording', { service: 'notifications', shouldRecord: true })
  const run = async (code) => {
    const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true, userGesture: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result?.value
  }
  const until = async (code, ms = 15_000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(250)) if (await run(`return !!(${code})`).catch(() => false)) return true
    return false
  }
  const go = async () => (await cdp('Page.navigate', { url: SITE }), await sleep(1200))
  const click = (t) => run(`const b = [...document.querySelectorAll('button')].find((x) => x.innerText.includes(${JSON.stringify(t)})); b?.scrollIntoView({ block: 'center' }); b?.click(); return !!b`)
  const clear = () => (seen = [])
  const comes = async (ms = 45_000) => {
    for (const end = Date.now() + ms; Date.now() < end && !seen.length; await sleep(300));
    await sleep(500)
    return seen
  }
  const login = () => run(`const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: '${name}', password: 'secret1' }) }); const d = await r.json(); if (!r.ok) throw new Error(JSON.stringify(d)); localStorage.setItem('ck-cloud-session', JSON.stringify(d.player)); localStorage.setItem('ck-cloud-account', JSON.stringify(d.account))`)

  await go()
  await until('navigator.serviceWorker.controller')
  await login()
  await go()
  check(await until(`document.body.innerText.includes('One message a day?')`), 'Home asks: one message a day?')
  if (process.env.SHOTS) {
    await run(`[...document.querySelectorAll('p')].find((p) => p.innerText.includes('One message a day?'))?.scrollIntoView({ block: 'center' })`)
    writeFileSync(join(process.env.SHOTS, 'remind-card.png'), Buffer.from((await cdp('Page.captureScreenshot')).data, 'base64'))
  }
  await click('My grown-up says yes')
  const from = Date.now() // (a new Chrome needs a while to register with Google the first time)
  check(await until(`document.body.innerText.includes('Look at your messages')`, 60_000), 'switched on', (await run('return document.body.innerText'))?.slice(0, 600))
  console.log(`  ${((Date.now() - from) / 1000).toFixed(0)} s to register`)
  let got = await comes()
  check(got[0]?.includes('It works!'), 'the first message comes at once', JSON.stringify(got))

  // the same student logs in again here: it goes on by itself
  clear()
  await login()
  await go()
  await sleep(4000)
  check((await cron('30 12 * * *')) === 200, 'the evening run')
  got = await comes()
  check(got.length === 1 && got[0].includes('Great work today'), 'the daily message comes, with words about today', JSON.stringify(got))
  clear()
  await cron('30 13 * * *')
  await sleep(6000)
  check(seen.length === 0, 'the second run sends nothing to a device that has it already')

  // off in My account, then a run for everybody
  await run(`document.querySelector('[aria-label="My account"]').click()`)
  check(await until(`document.body.innerText.includes('every evening at 6')`), 'the switch is in My account')
  check(await run(`const box = [...document.querySelectorAll('label')].find((l) => l.innerText.includes('every evening at 6')).querySelector('input'); const was = box.checked; box.click(); return was`), 'it says on')
  check(await until(`!localStorage.getItem('ck-remind')`), 'switched off')

  // a new student, with the sign-up form: the grown-up's tick switches it on, and Home does not ask again
  await run(`await fetch('/api/logout', { method: 'POST' }); localStorage.clear()`)
  await go()
  await click('New player')
  clear()
  await run(`
    const form = [...document.querySelectorAll('form')].at(-1)
    const set = (el, v) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) }
    const field = (t) => [...form.querySelectorAll('label')].find((l) => l.innerText.toLowerCase().includes(t))?.querySelector('input, select')
    for (const s of form.querySelectorAll('select')) if (/how old|which class/i.test(s.closest('label')?.innerText.split('\\n')[0] ?? '')) set(s, [...s.options].find((o) => !o.disabled)?.value)
    set(field('name'), '${name}b')
    set(form.querySelector('input[type=email]'), 'a@example.com')
    for (const p of form.querySelectorAll('input[autocomplete="new-password"]')) set(p, 'secret1')
    form.querySelector('input[type=checkbox]').click()`)
  await sleep(300)
  check(await run(`return [...document.querySelectorAll('label')].some((l) => l.innerText.includes('For a grown-up') && l.innerText.includes('every evening at 6'))`), 'sign-up: the grown-up’s box tells about the daily message')
  if (process.env.SHOTS) {
    await run(`[...document.querySelectorAll('label')].find((l) => l.innerText.includes('For a grown-up')).scrollIntoView({ block: 'center' })`)
    writeFileSync(join(process.env.SHOTS, 'remind-signup.png'), Buffer.from((await cdp('Page.captureScreenshot')).data, 'base64'))
  }
  await click('Create my account')
  check(await until(`document.body.innerText.includes('Hi ${name}b')`), 'sign-up: the account is made', (await run('return document.body.innerText'))?.slice(-700))
  got = await comes()
  check(got[0]?.includes('It works!'), 'sign-up: the first message comes at once', JSON.stringify(got))
  check(await run(`return !!localStorage.getItem('ck-remind') && !document.body.innerText.includes('One message a day?')`), 'sign-up: Home does not ask again')
  check(await run(`return (await fetch('/api/account/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'secret1' }) })).ok`), 'the second test student is deleted')
} catch (e) {
  check(false, 'the test ran to its end', e.stack)
} finally {
  await student('POST', 'login', { username: name, password: 'secret1' })
  check((await student('POST', 'account/delete', { password: 'secret1' })).status === 200, 'the test student is deleted')
  chrome.kill()
}
console.log(failures ? `\n${failures} failed` : '\nAll good')
process.exit(failures ? 1 : 0)
