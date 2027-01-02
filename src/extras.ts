import { ESP, PARTS, SECRETS, START, TRIES } from './access'
import type { Access } from './access'

// ======================================================================
// 🆕 Some new things change the lessons themselves: 🌱 the easier first steps, 🔬 the must-try experiments and 🕵️ the secret missions.
// They are for people where the owner ticked them (access.ts). The list of lessons is made once, when the app starts,
// so the choice is kept on this device, and the app starts again when somebody with another choice logs in.
// ======================================================================

const KEY = 'ck-extras'
const wanted = (access: Access) => [START, TRIES, SECRETS, PARTS, ESP].filter((k) => access?.includes(k)).join(',')
const saved = (): string => {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
const now = (globalThis as { CK_EXTRAS?: string }).CK_EXTRAS ?? saved() // (CK_EXTRAS: for the tests)
export const EASY_START = now.split(',').includes(START)
export const SECRET_MISSIONS_ON = now.split(',').includes(SECRETS)
export const PARTS_ON = now.split(',').includes(PARTS) // 🧰
export const ESP_ON = now.split(',').includes(ESP) // 📡
export const MUST_TRY = now.split(',').includes(TRIES)

// starts the app again when this person has another choice than the app was started with
export function fitExtras(access: Access | undefined) {
  if (access === undefined || wanted(access) === now) return
  try {
    if (wanted(access)) localStorage.setItem(KEY, wanted(access))
    else localStorage.removeItem(KEY)
  } catch {
    return
  }
  if (saved() === wanted(access)) location.reload()
}
