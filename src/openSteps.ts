import { useMemo } from 'react'
import { bookKey } from './access'
import type { Access } from './access'
import { useAuth } from './auth'
import { chapterItems } from './badges'
import { MAIN_STEPS, PATH, gradeOfStep } from './path'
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
// ---------- 🔑 what the owner opened (access.ts): nothing goes over this, whatever a teacher chooses ----------

// a few missions stand in a lesson chapter and in an NCERT chapter too, like the fire alarm
const LESSONS = new Set(PATH.slice(0, MAIN_STEPS).map((p) => p.id))
let last: { access: Access; steps: OpenSteps; lessons: OpenSteps } = { access: null, steps: null, lessons: null }
function read(access: Access) {
  if (access !== last.access) {
    const inBooks = BOOKS.flatMap((b) => b.chapters.flatMap((c) => (access?.includes(bookKey(b.grade, c.no)) ? c.items.flatMap((i) => ('id' in i ? [i.id] : [])) : [])))
    last = { access, steps: access && new Set([...access, ...inBooks]), lessons: access && new Set([...access, ...inBooks.filter((id) => !LESSONS.has(id))]) }
  }
  return last
}
// all steps of an access list, null = everything: what can be started, also from an NCERT chapter that is ticked
export const accessSteps = (access: Access): OpenSteps => read(access).steps
// the same for the Lessons page and the "next" button: there a lesson is open only when it is ticked itself
export const lessonAccess = (access: Access): OpenSteps => read(access).lessons
// where the owner starts when choosing one by one: everything but the school book (that is ticked by hand)
export const allAccess = (): string[] => [
  'free',
  'uno',
  ...PATH.slice(0, MAIN_STEPS).map((p) => p.id),
]

const NOTHING: string[] = [] // (one list, so that nothing is drawn again and again)
// the player's own list. Not known yet = nothing is open
export const useAccess = (): Access =>
  useAuth((s) => {
    const access = s.status === 'in' ? s.account?.access : s.guestAccess
    return access === undefined ? NOTHING : access
  })

const both = (a: OpenSteps, b: OpenSteps): OpenSteps => (!a ? b : !b ? a : new Set([...a].filter((id) => b.has(id))))

// what one student can open: what the teacher opened, and their own school book, but only inside
// what the owner opened (access)
export function studentSteps(visible: string[] | null | undefined, grade: string | null | undefined, access: Access = null): OpenSteps {
  const open = openSteps(visible)
  return both(open && new Set([...open, ...ownBook(grade)]), accessSteps(access))
}

export const allBook = (): string[] => BOOKS.flatMap((b) => b.chapters.map((c) => bookKey(b.grade, c.no)))

export const isOpen = (open: OpenSteps, id: string) => !open || open.has(id)

// the player's own list
export function useOpenSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  const grade = useAuth((s) => s.account?.grade)
  const access = useAccess()
  return useMemo(() => studentSteps(visible, grade, access), [visible, grade, access])
}
// where "next" may lead: from lesson to lesson only what is open on the Lessons page
export function useNextSteps(): OpenSteps {
  const open = useOpenSteps()
  const lessons = useTeacherSteps()
  return useMemo(() => (open && lessons ? new Set([...open].filter((id) => !LESSONS.has(id) || lessons.has(id))) : open), [open, lessons])
}
// what the teacher opened, and the owner too: for the Lessons page and its badges
export function useTeacherSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  const access = useAccess()
  return useMemo(() => both(openSteps(visible), lessonAccess(access)), [visible, access])
}
// the Classes page shows these: the open ones, and the names of what the owner keeps locked 🔒
// (what only the teacher has not opened yet stays hidden, as before)
export function useShownSteps(): OpenSteps {
  const visible = useAuth((s) => s.account?.class?.visible)
  const access = useAccess()
  return useMemo(() => {
    const teacher = openSteps(visible)
    const owner = lessonAccess(access)
    return teacher && owner ? new Set([...teacher, ...PATH.filter((p) => !owner.has(p.id)).map((p) => p.id)]) : teacher
  }, [visible, access])
}

// the next open step after this one (its place in PATH), or -1
// (a class book's missions only lead to missions of the same class)
export const nextOpenStep = (open: OpenSteps, step: number) => PATH.findIndex((p, i) => i > step && isOpen(open, p.id) && gradeOfStep(i) === gradeOfStep(step))

// the steps a student sees on the Lessons page (the school-book missions are in My school book)
export const classSteps = (open: OpenSteps) => PATH.slice(0, MAIN_STEPS).filter((p) => isOpen(open, p.id))
