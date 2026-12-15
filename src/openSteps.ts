import { useMemo } from 'react'
import { useAuth } from './auth'
import { chapterItems } from './badges'
import { PATH } from './path'
import { CHAPTER_1 } from './rules'

// ======================================================================
// Which missions and lessons a student sees. Their teacher chooses, for each class (/teacher → 👁️ Lessons).
// null = everything: no class, or a class where the teacher opened all of it.
// ======================================================================

export type OpenSteps = Set<string> | null

export function openSteps(visible: string[] | null | undefined): OpenSteps {
  if (!visible) return null
  return new Set(visible.flatMap((id) => (id === CHAPTER_1 ? chapterItems(0).map((p) => p.id) : [id])))
}

export const isOpen = (open: OpenSteps, id: string) => !open || open.has(id)

// the player's own list
export function useOpenSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  return useMemo(() => openSteps(visible), [visible])
}

// the next open step after this one (its place in PATH), or -1
export const nextOpenStep = (open: OpenSteps, step: number) => PATH.findIndex((p, i) => i > step && isOpen(open, p.id))
