// 🛑 Emergency off switch (see offline/plugin.ts): removes the offline part from every device.
// It leaves localStorage alone: work that is not sent yet is there.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith('circuit-kids-')) await caches.delete(name)
      await self.registration.unregister()
    })(),
  )
})
