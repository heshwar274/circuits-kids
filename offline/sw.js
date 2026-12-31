// 📲 The installable app: keeps the website's own files on the device, so it opens without internet.
// offline/plugin.ts fills in the four values below and writes the result to dist/sw.js at each build.
// It never touches /api/ (logins, student data) and never saves progress: src/auth.ts does that.
const VERSION = '__VERSION__'
const FILES = __FILES__
const BOOK = __BOOK__ // 📖 My school book: kept only when the page asks for it (the student may open the book)
const ENTRY = '__ENTRY__' // the main code file the home page must ask for

const PREFIX = 'circuit-kids-'
const CACHE = PREFIX + VERSION

async function keep(cache, path) {
  // files in /assets/ and /book/ have their version in the name: take over the ones this device already has
  if (path.startsWith('/assets/') || path.startsWith('/book/')) {
    const old = await caches.match(path)
    if (old) return cache.put(path, old)
  }
  const res = await fetch(path, { cache: 'reload', credentials: 'same-origin' })
  // a missing file is answered with the home page (status 200): never keep that under another name
  const html = (res.headers.get('Content-Type') || '').includes('text/html')
  if (!res.ok || res.redirected || html !== (path === '/')) throw new Error(`Not the right file: ${path}`)
  if (path === '/' && !(await res.clone().text()).includes(ENTRY)) throw new Error('The home page is from another version')
  return cache.put(path, res)
}

// 📖 is the book on this device already? Then a new version brings its new book along
async function hadBook() {
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue
    if ((await (await caches.open(name)).keys()).some((r) => new URL(r.url).pathname.startsWith('/book/'))) return true
  }
  return false
}

async function keepBook() {
  const cache = await caches.open(CACHE)
  const there = new Set((await cache.keys()).map((r) => new URL(r.url).pathname))
  await Promise.all(BOOK.filter((path) => !there.has(path)).map((path) => keep(cache, path)))
}

// all files or nothing: when one fails, the old version stays and the browser tries again later
self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE)
        const files = (await hadBook()) ? [...FILES, ...BOOK] : FILES
        await Promise.all(files.map((path) => keep(cache, path)))
      } catch (err) {
        await caches.delete(CACHE)
        throw err
      }
    })(),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})

// 🔔 one message a day (worker/remind.ts). The push is empty: the words come from our own server,
// and without internet or a login a fixed text is shown (a push must always show something)
self.addEventListener('push', (e) => {
  e.waitUntil(
    self.registration.pushManager
      .getSubscription()
      .catch(() => null)
      // (X-Push: which device this is. The owner's own device gets news about new sensors)
      .then((sub) => fetch('/api/remind', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8000), headers: sub ? { 'X-Push': sub.endpoint } : {} }))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((m) =>
        self.registration.showNotification(m?.title || '⚡ Circuit Kids', {
          body: m?.body || 'What will you build today?',
          icon: '/app/icon-192.png',
          tag: m?.url ? 'new-sensor' : 'daily', // a second one takes the place of the first
          data: m?.url || '/',
          renotify: true,
        }),
      ),
  )
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
      const to = e.notification.data || '/'
      const open = all.find((c) => new URL(c.url).pathname === to.split('#')[0])
      return open ? open.focus() : self.clients.openWindow(to)
    }),
  )
})

// only when the student taps "Update": a child may be in the middle of building
self.addEventListener('message', (e) => {
  if (e.data === 'update') self.skipWaiting()
  if (e.data === 'book') e.waitUntil(keepBook().then(() => e.ports[0]?.postMessage('ready'), () => e.ports[0]?.postMessage('later')))
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  // every page (/, /teacher, /school, /admin, /privacy) is the same home page file
  const path = req.mode === 'navigate' && !url.pathname.includes('.') ? '/' : url.pathname
  if (!FILES.includes(path) && !BOOK.includes(path)) return
  e.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(path))
      .then((saved) => saved || fetch(req)),
  )
})
