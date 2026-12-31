import { useMemo } from 'react'
import { bookKey, courseCap, courseKey, gradesIn } from './access'
import type { Access } from './access'
import { useAuth } from './auth'
import { chapterItems } from './badges'
import { COURSES } from './course'
import type { Course } from './course/kit'
import { BASICS, quickUnits } from './course/quick'
import { CAME_WITH, LESSON_PATH, MAIN_STEPS, PATH, trackOfStep } from './path'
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

// the extra steps of the easier start (path.ts) open together with an older one
function withNew(open: Set<string>) {
  for (const [id, older] of Object.entries(CAME_WITH)) if (open.has(older)) open.add(id)
  return open
}

export function openSteps(visible: string[] | null | undefined): OpenSteps {
  if (!visible) return null
  return withNew(new Set(visible.flatMap((id) => (id === CHAPTER_1 ? chapterItems(0).map((p) => p.id) : [id]))))
}

// the missions and lessons of a student's own school book ('Class 8' → the Class 8 book)
const ownBook = (grade: string | null | undefined): string[] => BOOKS.filter((b) => b.grade === bookGradeOf(grade)).flatMap(bookSteps)

// up to which week a course is open. teacherWeek: what the teacher of the class chose, null = no class
export function openWeeks(course: Course, teacherWeek: number | null, done: string[]): number {
  if (teacherWeek !== null) return teacherWeek
  const next = course.weeks.findIndex((w) => !w.ids.every((id) => done.includes(id)))
  return next === -1 ? course.weeks.length : next + 1
}
// ---------- 🔑 what the owner opened (access.ts): nothing goes over this, whatever a teacher chooses ----------

// a few missions stand in a lesson chapter and in an NCERT chapter too, like the fire alarm
const LESSONS = new Set(PATH.slice(0, MAIN_STEPS).map((p) => p.id))
let last: { access: Access; steps: OpenSteps; lessons: OpenSteps } = { access: null, steps: null, lessons: null }
function read(access: Access) {
  if (access !== last.access) {
    const inBooks = BOOKS.flatMap((b) => b.chapters.flatMap((c) => (access?.includes(bookKey(b.grade, c.no)) ? c.items.flatMap((i) => ('id' in i ? [i.id] : [])) : [])))
    const inCourses = COURSES.flatMap((c) => {
      const cap = courseCap(access, c.grade)
      // (a course begins with the basics and the Quick start)
      return cap ? [...[BASICS, ...quickUnits(c.grade)].flatMap((u) => [...u.steps, u.test]), ...c.weeks.slice(0, cap).flatMap((w) => w.ids)] : []
    })
    const more = [...inBooks, ...inCourses]
    last = { access, steps: access && withNew(new Set([...access, ...more])), lessons: access && withNew(new Set([...access, ...more.filter((id) => !LESSONS.has(id))])) }
  }
  return last
}
// all steps of an access list, null = everything: what can be started, also from an NCERT chapter that is ticked
export const accessSteps = (access: Access): OpenSteps => read(access).steps
// the same for the Lessons page and the "next" button: there a lesson is open only when it is ticked itself
export const lessonAccess = (access: Access): OpenSteps => read(access).lessons
// where the owner starts when choosing one by one: everything but the school book and the Arduino courses (these are ticked by hand)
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

export type Student = { visible: string[] | null | undefined; grade: string | null | undefined; teacherWeek: number | null; done: string[]; guest?: boolean; access?: Access }
// the Arduino courses of a student: their own class, for a guest all of them, and without a teacher also what the owner
// opened besides. Only where the owner opened the course
export function coursesOf({ grade, teacherWeek, guest, access = null }: Pick<Student, 'grade' | 'teacherWeek' | 'guest' | 'access'>): Course[] {
  const more = teacherWeek === null ? gradesIn(access, 'course') : []
  return COURSES.filter((c) => courseCap(access, c.grade) > 0 && (guest || c.grade === bookGradeOf(grade) || more.includes(c.grade)))
}
// what one student can open: what the teacher opened, their own school book and the open weeks of their
// Arduino course, but only inside what the owner opened (access)
export function studentSteps({ visible, grade, teacherWeek, done, guest, access = null }: Student): Set<string> {
  const courses = coursesOf({ grade, teacherWeek, guest, access })
  const weeks = courses.flatMap((c) => c.weeks.slice(0, openWeeks(c, teacherWeek, done)).flatMap((w) => w.ids))
  const before = courses.flatMap((c) => [BASICS, ...quickUnits(c.grade)]).flatMap((u) => [...u.steps, u.test]) // the basics, 🚀 Quick start
  const all = new Set([...(openSteps(visible) ?? LESSON_PATH.map((p) => p.id)), ...ownBook(grade), ...weeks, ...before])
  return both(all, accessSteps(access)) ?? all
}

export const allBook = (): string[] => BOOKS.flatMap((b) => b.chapters.map((c) => bookKey(b.grade, c.no)))

export const allCourses = (): string[] => COURSES.map((c) => courseKey(c.grade, c.weeks.length))

export const isOpen = (open: OpenSteps, id: string) => !open || open.has(id)

// the player's own list
export function useOpenSteps(): Set<string> {
  const visible = useAuth((s) => s.account?.class?.visible)
  const grade = useAuth((s) => s.account?.grade)
  const guest = useAuth((s) => s.status === 'guest')
  const teacherWeek = useTeacherWeek()
  const done = useCircuit((s) => s.completed)
  const access = useAccess()
  return useMemo(() => studentSteps({ visible, grade, teacherWeek, done, guest, access }), [visible, grade, teacherWeek, done, guest, access])
}
// the course weeks the teacher opened, null = not in a class
export const useTeacherWeek = () => useAuth((s) => (s.account?.class ? (s.account.class.course ?? 0) : null))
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
// (a class's book or course only leads to missions of the same book or course)
export const nextOpenStep = (open: OpenSteps, step: number) => PATH.findIndex((p, i) => i > step && isOpen(open, p.id) && trackOfStep(i) === trackOfStep(step))

// the steps a student sees on the Lessons page (the school-book missions are in My school book)
export const classSteps = (open: OpenSteps) => PATH.slice(0, MAIN_STEPS).filter((p) => isOpen(open, p.id))
