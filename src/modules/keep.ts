import { EMPTY_WORK, cleanWork } from './work'
import type { ModuleWork } from './work'

// 💾 The work of a chapter on this device
export const workKey = (moduleId: string, player: string) => `module2:${moduleId}:${player}`

export function readWork(moduleId: string, player: string): ModuleWork {
  try {
    return { ...EMPTY_WORK, ...cleanWork(JSON.parse(localStorage.getItem(workKey(moduleId, player)) ?? '{}')) }
  } catch {
    return EMPTY_WORK
  }
}

export function writeWork(moduleId: string, player: string, work: ModuleWork) {
  try {
    localStorage.setItem(workKey(moduleId, player), JSON.stringify(work))
  } catch {
    // no room or not allowed: it still works until the page closes
  }
}
