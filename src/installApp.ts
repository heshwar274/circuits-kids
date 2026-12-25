import { create } from 'zustand'
import { saveNow } from './auth'

// ======================================================================
// 📲 The installable app: the Install button, and new versions.
// The offline files are kept by offline/sw.js; saving progress stays in auth.ts.
// ======================================================================

type InstallEvent = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> }

export const useInstall = create<{ ask: InstallEvent | null; installed: boolean; newVersion: ServiceWorker | null; bookKept: boolean }>(() => ({
  ask: null, // the browser can install it (Android, Chrome, Edge)
  installed: window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
  newVersion: null, // downloaded and waiting for the tap on Update
  bookKept: false, // 📖 My school book is on this device: it opens without internet
}))

// iPhones and iPads can't be asked: the student does it from the Share menu (an iPad may call itself a Mac)
export const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // our own button on Home asks instead
  useInstall.setState({ ask: e as InstallEvent })
})
window.addEventListener('appinstalled', () => useInstall.setState({ ask: null, installed: true }))

export async function install() {
  const ask = useInstall.getState().ask
  if (!ask) return
  useInstall.setState({ ask: null }) // one question can be asked only once; the browser sends a new one later
  await ask.prompt()
}

// ---------- new versions ----------

const HOUR = 3_600_000

export function startOfflineApp() {
  if (!import.meta.env.VITE_OFFLINE_APP || !('serviceWorker' in navigator)) return
  const start = async () => {
    const reg = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    // (without a controller this is the very first visit: nothing old to update)
    const look = () => reg.waiting && navigator.serviceWorker.controller && useInstall.setState({ newVersion: reg.waiting })
    look()
    reg.addEventListener('updatefound', () => {
      const coming = reg.installing
      coming?.addEventListener('statechange', () => coming.state === 'installed' && look())
    })
    let looked = Date.now()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - looked < HOUR) return
      looked = Date.now()
      reg.update().catch(() => {}) // no internet: next time
    })
  }
  const go = () => void start().catch(() => {}) // not allowed here (e.g. a private window): the website works as always
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go)
}

// 📖 for students who may open My school book: keep its files on this device too (about 3 MB, once)
export async function keepBook() {
  if (!import.meta.env.VITE_OFFLINE_APP || !('serviceWorker' in navigator)) return
  const reg = await navigator.serviceWorker.ready
  const answer = new MessageChannel()
  answer.port1.onmessage = (e) => useInstall.setState({ bookKept: e.data === 'ready' })
  reg.active?.postMessage('book', [answer.port2])
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

// save, switch to the new version, open again once
export async function updateApp() {
  const next = useInstall.getState().newVersion
  await Promise.race([saveNow().catch(() => {}), wait(3000)])
  if (next && next.state === 'installed') {
    const switched = new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }))
    next.postMessage('update')
    await Promise.race([switched, wait(4000)])
  }
  window.location.reload()
}
