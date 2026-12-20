import { useMemo } from 'react'
import { useAuth } from './auth'
import { chapterItems } from './badges'
import { MAIN_STEPS, PATH, WIRE_LESSONS, gradeOfStep } from './path'
import { CHAPTER_1 } from './rules'
import { BOOKS, bookGradeOf, bookSteps } from './schoolBooks'

// ======================================================================
// Which missions and lessons a student sees. Their teacher chooses, for each class (/teacher → 👁️ Lessons).
// null = everything: no class, or a class where the teacher opened all of it.
// The school book of the class a student studies in is always open, without waiting for the teacher.
// ======================================================================

export type OpenSteps = Set<string> | null

export function openSteps(visible: string[] | null | undefined): OpenSteps {
  if (!visible) return null
  return new Set(visible.flatMap((id) => (id === CHAPTER_1 ? chapterItems(0).map((p) => p.id) : [id])))
}

// the missions and lessons of a student's own school book ('Class 8' → the Class 8 book)
const ownBook = (grade: string | null | undefined): string[] => BOOKS.filter((b) => b.grade === bookGradeOf(grade)).flatMap(bookSteps)
// what one student can open: what the teacher opened, their own school book, and how to connect wires
export function studentSteps(visible: string[] | null | undefined, grade: string | null | undefined): OpenSteps {
  const open = openSteps(visible)
  return open && new Set([...WIRE_LESSONS, ...open, ...ownBook(grade)])
}

export const isOpen = (open: OpenSteps, id: string) => !open || open.has(id)

// the player's own list
export function useOpenSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  const grade = useAuth((s) => s.account?.grade)
  return useMemo(() => studentSteps(visible, grade), [visible, grade])
}
// only what the teacher opened: for the Lessons page and its badges
export function useTeacherSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  return useMemo(() => openSteps(visible), [visible])
}

// the next open step after this one (its place in PATH), or -1
// (a class book's missions only lead to missions of the same class)
export const nextOpenStep = (open: OpenSteps, step: number) => PATH.findIndex((p, i) => i > step && isOpen(open, p.id) && gradeOfStep(i) === gradeOfStep(step))

// the steps a student sees on the Lessons page (the school-book missions are in My school book)
export const classSteps = (open: OpenSteps) => PATH.slice(0, MAIN_STEPS).filter((p) => isOpen(open, p.id))
