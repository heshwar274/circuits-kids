import { useMemo } from 'react'
import { useAuth } from './auth'
import { chapterItems } from './badges'
import { COURSES } from './course'
import type { Course } from './course/kit'
import { UNITS, quickUnits } from './course/quick'
import { LESSON_PATH, MAIN_STEPS, PATH, WIRE_LESSONS, trackOfStep } from './path'
import { CHAPTER_1 } from './rules'
import { useCircuit } from './store'
import { BOOKS, bookGradeOf, bookSteps } from './schoolBooks'

// ======================================================================
// Which missions and lessons a student sees. Their teacher chooses, for each class (/teacher → 👁️ Lessons).
// null = everything: no class, or a class where the teacher opened all of it.
// The school book of the class a student studies in is always open, without waiting for the teacher.
// 🤖 My Arduino course opens week by week: in a class the teacher says up to which week (0 = the course is hidden),
// without a class the next week opens when both missions of this one are done.
// ======================================================================

export type OpenSteps = Set<string> | null

export function openSteps(visible: string[] | null | undefined): OpenSteps {
  if (!visible) return null
  return new Set(visible.flatMap((id) => (id === CHAPTER_1 ? chapterItems(0).map((p) => p.id) : [id])))
}

// the missions and lessons of a student's own school book ('Class 8' → the Class 8 book)
const ownBook = (grade: string | null | undefined): string[] => BOOKS.filter((b) => b.grade === bookGradeOf(grade)).flatMap(bookSteps)

// up to which week a course is open. teacherWeek: what the teacher of the class chose, null = no class
export function openWeeks(course: Course, teacherWeek: number | null, done: string[]): number {
  if (teacherWeek !== null) return teacherWeek
  const next = course.weeks.findIndex((w) => !w.ids.every((id) => done.includes(id)))
  return next === -1 ? course.weeks.length : next + 1
}
export type Student = { visible: string[] | null | undefined; grade: string | null | undefined; teacherWeek: number | null; done: string[]; guest?: boolean }
// what one student can open: what the teacher opened, their own school book, how to connect wires,
// and the open weeks of their own Arduino course (a guest may look at every course)
export function studentSteps({ visible, grade, teacherWeek, done, guest }: Student): Set<string> {
  const weeks = COURSES.filter((c) => guest || c.grade === bookGradeOf(grade)).flatMap((c) => c.weeks.slice(0, openWeeks(c, teacherWeek, done)).flatMap((w) => w.ids))
  const quick = (guest ? Object.values(UNITS) : quickUnits(bookGradeOf(grade))).flatMap((u) => u.steps) // 🚀 Quick start
  return new Set([...WIRE_LESSONS, ...(openSteps(visible) ?? LESSON_PATH.map((p) => p.id)), ...ownBook(grade), ...weeks, ...quick])
}

export const isOpen = (open: OpenSteps, id: string) => !open || open.has(id)

// the player's own list
export function useOpenSteps(): Set<string> {
  const visible = useAuth((s) => s.account?.class?.visible)
  const grade = useAuth((s) => s.account?.grade)
  const guest = useAuth((s) => s.status === 'guest')
  const teacherWeek = useTeacherWeek()
  const done = useCircuit((s) => s.completed)
  return useMemo(() => studentSteps({ visible, grade, teacherWeek, done, guest }), [visible, grade, teacherWeek, done, guest])
}
// the course weeks the teacher opened, null = not in a class
export const useTeacherWeek = () => useAuth((s) => (s.account?.class ? (s.account.class.course ?? 0) : null))
// only what the teacher opened: for the Classes page and its badges
export function useTeacherSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  return useMemo(() => openSteps(visible), [visible])
}

// the next open step after this one (its place in PATH), or -1
// (a class's book or course only leads to missions of the same book or course)
export const nextOpenStep = (open: OpenSteps, step: number) => PATH.findIndex((p, i) => i > step && isOpen(open, p.id) && trackOfStep(i) === trackOfStep(step))

// the steps a student sees on the Classes page (the school-book missions are in My school book)
export const classSteps = (open: OpenSteps) => PATH.slice(0, MAIN_STEPS).filter((p) => isOpen(open, p.id))
