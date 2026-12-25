// 📲 Checks the installable app in a real (hidden) Chrome: install, no internet, saving, one device, new versions.
// Run: npm run build, npm run dev:server (in one window), then: npm run test:offline
// Chrome talks to a small go-between here, so "no internet" and "a new version" can be played without touching dist.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const TARGET = new URL(process.env.SITE ?? 'http://127.0.0.1:8787')
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome not found: set CHROME to its path')

let failures = 0
const check = (ok, what, more = '') => {
  console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : `  ${more}`}`)
  if (!ok) failures++
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------- the go-between ----------
const net = { on: true, version: 1, gone: null, off: false }
const proxy = http.createServer((req, res) => {
  if (!net.on) return req.socket.destroy()
  const path = net.gone && req.url.includes(net.gone) ? '/gone-from-the-server' : req.url
  const headers = { ...req.headers, host: TARGET.host, 'accept-encoding': 'identity' }
  if (headers.origin) headers.origin = TARGET.origin
  if (net.version > 1) delete headers['if-none-match'] // (or the server says: nothing new)
  const up = http.request({ host: TARGET.hostname, port: TARGET.port, path, method: req.method, headers }, (r) => {
    const chunks = []
    r.on('data', (c) => chunks.push(c))
    r.on('end', () => {
      let body = Buffer.concat(chunks)
      const h = { ...r.headers }
      delete h['transfer-encoding']
      if (net.version > 1) {
        delete h.etag
        if (req.url === '/sw.js') body = Buffer.from(body.toString().replace(/const VERSION = "\w+"/, `const VERSION = "test${net.version}"`))
        if (req.url === '/sw.js' && net.off) body = readFileSync(new URL('../offline/sw-off.js', import.meta.url))
        if (req.url === '/') body = Buffer.from(body.toString().replace('<body>', `<body data-v="${net.version}">`))
      }
      if (r.statusCode !== 304) h['content-length'] = body.length
      res.writeHead(r.statusCode, h).end(body)
    })
  })
  up.on('error', () => req.socket.destroy())
  req.pipe(up)
})
await new Promise((r) => proxy.listen(0, '127.0.0.1', r))
const SITE = `http://localhost:${proxy.address().port}`

// ---------- Chrome ----------
const profile = mkdtempSync(join(tmpdir(), 'ck-offline-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--window-size=1200,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const wsUrl = await new Promise((ok, no) => {
  let text = ''
  chrome.stderr.on('data', (d) => {
    text += d
    const m = /ws:\/\/\S+/.exec(text)
    if (m) ok(m[0])
  })
  setTimeout(() => no(new Error('Chrome did not start')), 20_000).unref()
})
const ws = new WebSocket(wsUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const waiting = new Map()
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (!d.id) return
  const w = waiting.get(d.id)
  waiting.delete(d.id)
  if (d.error) w.no(new Error(d.error.message))
  else w.ok(d.result)
}
const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
  waiting.set(++id, { ok, no })
  ws.send(JSON.stringify({ id, method, params, sessionId }))
})
async function openTab() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const cdp = (method, params) => send(method, params, sessionId)
  await Promise.all([cdp('Page.enable'), cdp('Runtime.enable'), cdp('Network.enable')])
  const run = async (code) => {
    const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  const text = () => run('return document.body?.innerText ?? ""').catch(() => '')
  const until = async (code, ms = 12_000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) if (await run(`return !!(${code})`).catch(() => false)) return true
    return false
  }
  return {
    cdp, run, text, until,
    go: async (path) => { await cdp('Page.navigate', { url: SITE + path }); await sleep(150) },
    sees: (words, ms) => until(`document.body.innerText.includes(${JSON.stringify(words)})`, ms),
    click: (words) => run(`const b = [...document.querySelectorAll('button')].filter((x) => x.innerText.includes(${JSON.stringify(words)})); if (!b.length) throw new Error('no button: ' + ${JSON.stringify(words)} + ' in: ' + document.body.innerText.slice(0, 300)); b[0].click()`),
    shot: async (file) => writeFileSync(file, Buffer.from((await cdp('Page.captureScreenshot')).data, 'base64')),
  }
}

// ---------- a student, made and looked at from outside the browser ----------
const name = `App${Date.now() % 10_000_000}`
let cookie = ''
const api = async (method, path, body) => {
  const res = await fetch(new URL(`/api/${path}`, TARGET), { method, headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: body && JSON.stringify(body) })
  for (const c of res.headers.getSetCookie()) cookie = c.split(';')[0]
  return { status: res.status, data: await res.json().catch(() => null) }
}
const loginInPage = (t) => t.run(`const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: '${name}', password: 'secret1' }) }); const d = await r.json(); if (!r.ok) throw new Error(JSON.stringify(d)); localStorage.setItem('ck-cloud-session', JSON.stringify(d.player)); localStorage.setItem('ck-cloud-account', JSON.stringify(d.account))`)
// opens a lesson on the Lessons page and calls what the lesson itself calls at its end
const finishLesson = (t, word) => t.run(`
  const open = [...document.querySelectorAll('button:not(:disabled)')]
  const lesson = open.find((b) => new RegExp('${word}', 'i').test(b.innerText))
  if (!lesson) return 'no such lesson in ' + open.map((b) => b.innerText.slice(0, 40)).join(' | ')
  lesson.click()
  await new Promise((r) => setTimeout(r, 400))
  for (const el of document.querySelectorAll('button, div'))
    for (let f = el[Object.keys(el).find((k) => k.startsWith('__reactFiber'))]; f; f = f.return)
      if (f.memoizedProps?.lesson && f.memoizedProps?.onFinish) { f.memoizedProps.onFinish(); return 'ok' }
  return 'the lesson did not open: ' + lesson.innerText`)
const shots = process.env.SHOTS

try {
  check((await api('POST', 'register', { username: name, avatar: '🐼', password: 'secret1', details: { email: 'p@example.com', age: 11, grade: 'Class 7', consent: true } })).status === 200, 'a test student is made')

  const t = await openTab()
  // Chrome's own install question comes at any moment: only the pretend one below counts here
  await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.addEventListener('beforeinstallprompt', (e) => e.isTrusted && e.stopImmediatePropagation())` })
  await t.go('/')
  check(await t.sees('Just play as a guest'), 'the website opens')
  check(await t.until('navigator.serviceWorker.controller'), 'the offline files are kept on the first visit')
  const manifest = await t.cdp('Page.getAppManifest')
  check(manifest.url && !manifest.errors.length, 'the manifest has no errors', JSON.stringify(manifest.errors))
  const why = (await t.cdp('Page.getInstallabilityErrors')).installabilityErrors.filter((e) => e.errorId !== 'in-incognito')
  check(!why.length, 'Chrome says it can be installed', JSON.stringify(why))

  await loginInPage(t)
  await t.go('/')
  check(await t.sees(`Hi ${name}!`), 'the student is logged in')
  await t.run(`const e = new Event('beforeinstallprompt'); e.prompt = async () => { window.asked = true }; window.dispatchEvent(e)`)
  check(await t.sees('Install app'), 'Home shows 📲 Install app')
  if (shots) await t.shot(join(shots, 'home.png'))
  await t.click('Install app')
  check(await t.run('return window.asked === true'), 'tapping it asks the browser to install')
  await t.run(`window.dispatchEvent(new Event('appinstalled'))`)
  check(!(await t.text()).includes('Install app'), 'the button is gone once installed')

  // ---------- no internet ----------
  net.on = false
  await t.go('/')
  check(await t.sees(`Hi ${name}!`), 'no internet: the app opens and the student is still logged in', (await t.text()).slice(0, 200))
  check(await t.run(`await document.fonts.load('800 20px Nunito'); return document.fonts.check('800 20px Nunito') && [...document.fonts].some((f) => f.status === 'loaded')`), 'no internet: the font is there')
  await t.click('Free Build')
  check(await t.until(`document.body.innerText.includes('make any circuit you like!') && document.body.innerText.includes('Exit')`), 'no internet: Free Build opens', (await t.text()).slice(0, 400))
  if (shots) await t.shot(join(shots, 'free.png'))
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  await t.click('Lessons')
  check(await t.until(`document.body.innerText.includes('1') && !document.body.innerText.includes('Hi ${name}!')`), 'no internet: Lessons opens')
  const opened = await finishLesson(t, 'wire')
  check(opened === 'ok', 'no internet: a lesson opens and is finished', opened)
  await sleep(2000)
  check((await t.run(`return Object.keys(localStorage).some((k) => k.startsWith('ck-cloud-unsent-') && localStorage[k] === 'true')`)), 'no internet: the star waits on this device')
  await t.go('/privacy')
  check(await t.until('document.body.innerText.length > 300'), 'no internet: /privacy opens though never opened before')
  await t.go('/teacher')
  check(await t.until('document.body.innerText.length > 20'), 'no internet: /teacher opens', await t.text())

  await t.go('/')
  check(await t.sees('1 star is waiting on this device'), 'no internet: Home says 1 star is waiting (also after opening again)', (await t.text()).slice(0, 300))
  if (shots) await t.shot(join(shots, 'waiting.png'))
  await t.click('Log out')
  check(await t.sees('Wait! Not sent yet'), 'log out without internet: a warning first')
  if (shots) await t.shot(join(shots, 'logout.png'))
  await t.click('Stay logged in')
  check((await t.sees(`Hi ${name}!`)) && !(await t.text()).includes('Not sent yet'), 'Stay logged in: still here')

  // ---------- back online ----------
  net.on = true
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  check(await t.until(`!Object.keys(localStorage).some((k) => k.startsWith('ck-cloud-unsent-') && localStorage[k] === 'true')`, 15_000), 'back online: the star is sent')
  check(await t.until(`!document.body.innerText.includes('waiting on this device')`), 'back online: the message is gone')

  // logging out anyway: the work waits here for the same student
  net.on = false
  await t.click('Lessons')
  await sleep(300)
  const second = await finishLesson(t, process.env.LESSON2 ?? 'plus')
  check(second === 'ok', 'no internet: a second lesson is finished', second)
  await sleep(300)
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  await t.click('Log out')
  await t.sees('Log out anyway')
  await t.click('Log out anyway')
  check(await t.sees('Just play as a guest'), 'Log out anyway: logged out')
  net.on = true
  await t.click(name)
  await t.until(`document.querySelector('input[type=password]')`)
  await t.run(`document.querySelector('input[type=password]').focus()`)
  await t.cdp('Input.insertText', { text: 'secret1' })
  await t.run(`document.querySelector('input[type=password]').form.requestSubmit()`)
  check(await t.sees(`Hi ${name}!`), 'the same student logs in again', (await t.text()).slice(0, 300))
  await t.until(`!Object.keys(localStorage).some((k) => k.startsWith('ck-cloud-unsent-') && localStorage[k] === 'true')`)
  await t.click('Log out')
  check(await t.sees('Just play as a guest'), 'with internet and all sent: log out without a question')
  await loginInPage(t)
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  const other = await api('POST', 'login', { username: name, password: 'secret1' }) // (also: a second device logs in)
  check(other.data?.progress?.completed?.length === 2, 'both stars are on the server', JSON.stringify(other.data).slice(0, 200))
  await t.run(`document.dispatchEvent(new Event('visibilitychange'))`)
  check(await t.sees('Just play as a guest', 35_000), 'one device: the second login logs this one out')

  for (const p of ['/teacher', '/school', '/admin', '/privacy']) {
    await t.go(p)
    check(await t.until('document.body.innerText.length > 40 && !document.body.innerText.includes("Open again")'), `${p} opens`)
  }
  const kept = await t.run(`const all = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) all.push(new URL(r.url).pathname); return all`)
  check(kept.length > 10 && !kept.some((p) => p.startsWith('/api')), `nothing from /api/ is kept (${kept.length} files)`)

  // ---------- 📖 My school book: only on devices of students who have it ----------
  check(!kept.some((p) => p.startsWith('/book/')), 'without a code: nothing of the school book is kept')
  const admin = async (path, body) => (await fetch(new URL(`/api/admin/${path}`, TARGET), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Key': process.env.ADMIN_PASSWORD ?? 'test-admin' }, body: JSON.stringify(body) })).json()
  const { code } = await admin('access-code', { name: 'Offline test', access: ['free', 'uno', 'book:9:6'] })
  await loginInPage(t)
  await t.run(`await fetch('/api/account/class', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: '${code}' }) })`)
  await t.go('/')
  check(await t.sees('My school book'), 'with the code: My school book is there')
  const bookFiles = `(await Promise.all((await caches.keys()).map(async (n) => (await (await caches.open(n)).keys()).filter((r) => new URL(r.url).pathname.startsWith('/book/')).length))).reduce((a, b) => a + b, 0)`
  const all = JSON.parse(/const BOOK = (\[.*?\])/.exec(await (await fetch(SITE + '/sw.js')).text())[1]).length
  check(all > 50 && (await t.until(`${bookFiles} === ${all}`)), `the whole book is kept on the device (${all} files)`, String(await t.run(`return ${bookFiles}`)))
  net.on = false
  await t.cdp('Network.setCacheDisabled', { cacheDisabled: true }) // (only the kept files count, not the browser's own memory)
  await t.go('/')
  check(await t.sees('My school book'), 'no internet: the app still shows My school book')
  await t.click('My school book')
  check(await t.sees('works without internet'), 'no internet: the book opens and says so')
  if (shots) await t.shot(join(shots, 'book.png'))
  await t.click('How Forces Affect')
  check(await t.sees('Start the story'), 'no internet: a chapter opens')
  await t.click('Start the story')
  check(await t.sees('brakes hard', 1) || await t.sees('Kabir'), 'no internet: the story plays')
  if (shots) await t.shot(join(shots, 'chapter.png'))
  // a level done without internet, the app closed and opened again: it is sent from Home, the book stays closed
  await t.run(`const id = JSON.parse(localStorage.getItem('ck-cloud-session')).id; localStorage.setItem('module2:c9-ch6:' + id, JSON.stringify({ guesses: {}, goals: {}, rules: {}, checks: {}, mission: [0], stars: { 0: 3 }, at: Date.now() })); localStorage.setItem('module2-unsent:' + id, '["c9-ch6"]')`)
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  await t.click('Log out')
  check(await t.sees('Wait! Not sent yet'), 'log out with book results waiting: a warning first')
  await t.click('Stay logged in')
  net.on = true
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  check(await t.until(`(await (await fetch('/api/games')).json()).games?.[0]?.work.stars[0] === 3`), 'back online: the book result is sent without opening the book')
  await t.cdp('Network.setCacheDisabled', { cacheDisabled: false })

  // ---------- a new version ----------
  await t.go('/')
  await t.sees(`Hi ${name}!`)
  await t.click('Free Build')
  await t.run('window.same = true')
  net.version = 2
  await t.run('await (await navigator.serviceWorker.getRegistration()).update()')
  check(await t.until('(await navigator.serviceWorker.getRegistration()).waiting'), 'a new version is downloaded and waits')
  await sleep(500)
  check((await t.run('return window.same === true')) && !(await t.text()).includes('New version'), 'while building: no reload and no button')
  await t.go('/')
  check(await t.sees('New version ready'), 'on Home: the ✨ Update button')
  check(!(await t.run('return document.body.dataset.v')), 'still the old version until the tap')
  if (shots) await t.shot(join(shots, 'update.png'))
  await t.run('window.same = true')
  await t.click('New version ready')
  check(await t.until('document.body.dataset.v === "2" && !window.same'), 'after the tap: the new version is open')
  check(await t.sees(`Hi ${name}!`), 'the student is still logged in')
  await sleep(500)
  check(!(await t.text()).includes('New version'), 'the button is gone')
  check((await t.run('return (await caches.keys()).join()')) === 'circuit-kids-test2', 'the old files are removed')

  check(await t.until(`${bookFiles} === ${all}`), 'the new version kept the school book too')
  await admin('access-delete', { code })

  // ---------- 🛑 the emergency off switch ----------
  net.off = true
  await t.run(`localStorage.setItem('ck-test', 'stays'); await (await navigator.serviceWorker.getRegistration()).update()`)
  check(await t.until('!(await caches.keys()).length && !(await navigator.serviceWorker.getRegistration())'), 'off switch: the offline files are removed')
  check(await t.run(`return localStorage.getItem('ck-test') === 'stays' && !!localStorage.getItem('ck-cloud-session')`), 'off switch: the work on this device stays')
  net.off = false

  // ---------- a file that is gone from the server ----------
  await t.cdp('Network.setBypassServiceWorker', { bypass: true })
  await t.cdp('Network.setCacheDisabled', { cacheDisabled: true })
  net.gone = '/assets/Privacy'
  await t.go('/privacy')
  check(await t.sees('Open again'), 'a missing file gives a kind message, not an empty page')
  net.gone = null

  // ---------- phone and iPhone ----------
  await t.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await t.cdp('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' })
  await t.go('/')
  await t.sees('Install app')
  if (shots) {
    await t.run(`[...document.querySelectorAll('button')].find((b) => b.innerText.includes('Install app')).scrollIntoView({ block: 'center' })`)
    await t.shot(join(shots, 'iphone-home.png'))
  }
  await t.click('Install app')
  check(await t.sees('Add to Home Screen'), 'iPhone: the button shows the picture steps')
  check(await t.until(`[...document.querySelectorAll('[role=dialog] img')].every((i) => i.complete && i.naturalWidth > 0)`), 'iPhone: the pictures are there')
  if (shots) {
    await t.shot(join(shots, 'iphone-steps.png'))
    await t.click('OK')
    await t.run(`document.querySelector('[aria-label="Switch to the dark theme"]').click()`)
    await t.click('Install app')
    await sleep(300)
    await t.shot(join(shots, 'iphone-dark.png'))
  }
} catch (err) {
  check(false, 'the test stopped', err.stack)
} finally {
  await Promise.race([send('Browser.close').catch(() => {}), sleep(2000)])
  chrome.kill()
  proxy.closeAllConnections()
  proxy.close()
  await sleep(700)
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) // (only the test's own empty Chrome profile)
  } catch {
    // Windows still holds a file: the temp folder cleans itself
  }
}
console.log(failures ? `\n${failures} failed` : '\nAll good')
process.exit(failures ? 1 : 0)
