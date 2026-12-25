import { useEffect, useState } from 'react'
import { gameChanged, useGameSync } from '../gameSync'
import { readWork, writeWork } from './keep'
import { EMPTY_WORK } from './work'
import type { ModuleWork } from './work'

// 💾 What a student has done in a chapter: on this device, and (when logged in) on the server too (gameSync.ts).
// player null = a teacher shows the chapter to the class: nothing is kept.
export function useModuleWork(moduleId: string, player: string | null) {
  const [work, setWork] = useState<ModuleWork>(() => (player === null ? EMPTY_WORK : readWork(moduleId, player)))
  // results from another device came in: show them
  useEffect(() => (player === null ? undefined : useGameSync.subscribe(() => setWork(readWork(moduleId, player)))), [moduleId, player])
  const change = (next: (w: ModuleWork) => ModuleWork) =>
    setWork((w) => {
      const all = { ...next(w), at: Date.now() }
      if (player === null) return all
      writeWork(moduleId, player, all)
      gameChanged(moduleId, player)
      return all
    })
  return [work, change] as const
}
