import { OwnerSensors } from './cloud'

// 🔔 notifications on the owner's own devices (only /admin uses this). They need the installed app's service worker.
const can = () => !!import.meta.env.VITE_OFFLINE_APP && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const ON = 'ck-owner-bell'
const registration = async () => (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }))

export async function ownerBell(): Promise<'on' | 'off' | 'no'> {
  if (!can()) return 'no'
  try {
    // (the same device may also get the daily message of a student: so the owner's choice is noted by itself)
    return localStorage.getItem(ON) && (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()) ? 'on' : 'off'
  } catch {
    return 'no'
  }
}

// null = done, or what went wrong
export async function setOwnerBell(adminKey: string, on: boolean): Promise<string | null> {
  try {
    await registration()
    const push = (await navigator.serviceWorker.ready).pushManager
    const old = await push.getSubscription()
    if (!on) {
      if (old) {
        const res = await OwnerSensors.push(adminKey, old.endpoint, false)
        if (!res.ok) return res.error
      }
      localStorage.removeItem(ON)
      return null
    }
    if ((await Notification.requestPermission()) !== 'granted') return 'The browser did not allow messages. Tap the lock beside the website address, allow notifications, and try again.'
    const key = await OwnerSensors.pushKey(adminKey)
    if (!key.ok) return key.error
    const sub = old ?? (await push.subscribe({ userVisibleOnly: true, applicationServerKey: key.data.key }))
    const res = await OwnerSensors.push(adminKey, sub.endpoint, true)
    if (res.ok) {
      localStorage.setItem(ON, 'yes')
      return null
    }
    if (!old) await sub.unsubscribe()
    return res.error
  } catch {
    return 'That did not work on this browser. Try Chrome.'
  }
}
