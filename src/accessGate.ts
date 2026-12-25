import { create } from 'zustand'
import { DENIED, FREE, canUse } from './access'
import type { Access } from './access'
import { useAuth } from './auth'
import { Cloud } from './cloud'
import { accessSteps } from './openSteps'
import { PATH } from './path'
import { setStartGate } from './store'

// ======================================================================
// 🔑 The gate: only what the owner opened can be started (see access.ts). Locked things keep their name;
// a tap on one shows "Access denied. Please contact the admin."
// ======================================================================

type Gate = { message: string | null; close: () => void }
export const useDenied = create<Gate>((set) => ({ message: null, close: () => set({ message: null }) }))

// not known yet (the very first time, without internet): nothing is open, but that is not "denied"
const known = () => {
  const s = useAuth.getState()
  return (s.status === 'in' ? s.account?.access : s.guestAccess) !== undefined
}
export function deny() {
  useDenied.setState({ message: known() ? DENIED : "We can't check what is open for you right now. Check the internet and try again." })
  if (!known()) void loadGuestAccess()
}

// run it, or show the message
export const guard = (allowed: boolean, run: () => void) => (allowed ? run() : deny())

export const myAccess = (s: ReturnType<typeof useAuth.getState>): Access => (s.status === 'in' ? s.account?.access : s.guestAccess) ?? (known() ? null : [])

// every mission, lesson and Free Build starts through store.startStep, which asks here first
setStartGate((index) => {
  const access = myAccess(useAuth.getState())
  const steps = accessSteps(access)
  const ok = index === -1 ? canUse(access, FREE) : !steps || steps.has(PATH[index]?.id)
  if (!ok) deny()
  return ok
})

// guests: the owner's "No code" list
export async function loadGuestAccess() {
  const res = await Cloud.guestAccess()
  if (res.ok) useAuth.getState().setGuestAccess(res.data.access)
}
void loadGuestAccess()
