import { create } from 'zustand'
import { useAuth } from './auth'
import { Cloud } from './cloud'

// ======================================================================
// 🔔 One message a day on this device (worker/remind.ts sends it, offline/sw.js shows it).
// It needs the installed app's service worker. On iPhones it only works after 📲 Install app.
// ======================================================================

const KEY = 'ck-remind' // the player who switched it on here
export const canRemind = !!import.meta.env.VITE_OFFLINE_APP && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

const saved = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
export const useRemind = create<{ who: string | null }>(() => ({ who: saved() }))
function remember(who: string | null) {
  try {
    if (who) localStorage.setItem(KEY, who)
    else localStorage.removeItem(KEY)
  } catch {
    // private window: it works until the page closes
  }
  useRemind.setState({ who })
}

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
async function subscription() {
  const push = (await navigator.serviceWorker.ready).pushManager
  const old = await push.getSubscription()
  if (old) return { ok: true as const, endpoint: old.endpoint }
  const key = await Cloud.remindKey()
  if (!key.ok) return key
  return { ok: true as const, endpoint: (await push.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key.data.key) })).endpoint }
}

// null = done, or what went wrong
export async function remindOn(playerId: string): Promise<string | null> {
  try {
    if ((await Notification.requestPermission()) !== 'granted') return 'This browser said no. Tap the lock 🔒 beside the website address, allow notifications, and try again.'
    const sub = await subscription()
    if (!sub.ok) return sub.error
    const res = await Cloud.remind({ on: true, endpoint: sub.endpoint, hello: true })
    if (!res.ok) return res.error
    remember(playerId)
    return null
  } catch {
    return 'That did not work on this browser. Try Chrome.'
  }
}

// Sign-up: the grown-up agreed in the tick box. The browser asks at once (it only may right after a tap), while the account
// is made; the result switches the messages on. Said no: the card on Home waits a week.
export const LATER = 'ck-remind-later'
const later = (at: number) => {
  try {
    if (at) localStorage.setItem(LATER, String(at))
    else localStorage.removeItem(LATER)
  } catch {
    // private window
  }
}
export function askAtSignUp(): (playerId: string) => void {
  if (!canRemind || Notification.permission === 'denied') return () => {}
  const answer = Notification.requestPermission().catch(() => 'default' as const)
  later(Date.now())
  return (playerId) =>
    void answer.then(async (a) => {
      if (a === 'granted' && (await remindOn(playerId))) later(0) // it did not work: the card may ask again
    })
}

export async function remindOff(): Promise<string | null> {
  const res = await Cloud.remind({ on: false })
  if (!res.ok) return res.error
  remember(null)
  return null
}

// A login on another device, or a logout, stops the messages here. When the same student is back on the device
// where they switched it on, it goes on by itself.
export function startRemind() {
  if (!canRemind) return
  let done: string | null = null
  const look = async () => {
    const { status, player, account } = useAuth.getState()
    if (status !== 'in' || !player) return void (done = null)
    if (!account || done === player.id || saved() !== player.id || Notification.permission !== 'granted') return
    done = player.id
    try {
      const sub = await subscription()
      if (!sub.ok || !(await Cloud.remind({ on: true, endpoint: sub.endpoint })).ok) done = null
    } catch {
      done = null // no internet: next time
    }
  }
  useAuth.subscribe(() => void look())
  void look()
}
