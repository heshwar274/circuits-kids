import { BASICS_QUIZ, BASICS_TEST, QUICK, QUICK_OF } from './quickContent'
import type { Question } from './quickContent'
import { one, session } from './kit'
import type { CourseMission } from './kit'
import type { SessionText } from '../teach/types'

// ======================================================================
// 🚀 Quick start, put together: its missions, its teacher sessions, and who has finished or skipped what.
// A unit = the basics ('q0') or one Quick start week ('qa' … 'qg').
// Skipping is earned: a quiz (4 of 5 right) and one small build without help.
// What is remembered are short marks in the progress: 'qa-quiz' (quiz passed), 'qa-try1' (a quiz that was not passed),
// 'qa-miss3' (question 3 was answered wrongly once), 'qa-skip' (the teacher lets this student skip).
// ======================================================================

export type Unit = { id: string; title: string; emoji: string; steps: string[]; test: string; quiz: Question[] }

const week = (key: string, i: number) => `q${key}-${i + 1}`
const keys = Object.keys(QUICK)
// (Class 7 does weeks a and b; the others belong to Classes 8 and up)
const gradeOf = (key: string) => (QUICK_OF[7].includes(key) ? 7 : 8)

export const QUICK_MISSIONS: CourseMission[] = keys.flatMap((k) => QUICK[k].missions.map((m, i) => one(week(k, i), m, gradeOf(k), QUICK[k].typed)))
// the builds of the skip tests: missions without any help
export const QUICK_TESTS: CourseMission[] = [one('q0-test', BASICS_TEST, 7, false), ...keys.map((k) => one(`q${k}-test`, QUICK[k].test, gradeOf(k), QUICK[k].typed))]
export const isQuickTest = (id: string | undefined) => /^q[0a-g]-test$/.test(id ?? '')
// the week a mission belongs to: 'qa', or null
export const quickPlace = (id: string | undefined) => /^(q[0a-g])-(\d|test)$/.exec(id ?? '')?.[1] ?? null

export const BASICS: Unit = {
  id: 'q0',
  title: 'The basics',
  emoji: '👆',
  steps: ['learn-wires', 'learn-plus-minus', 'learn-breadboard', 'first-breadboard', 'learn-arduino'],
  test: 'q0-test',
  quiz: BASICS_QUIZ,
}
export const UNITS: Record<string, Unit> = Object.fromEntries(
  keys.map((k) => [`q${k}`, { id: `q${k}`, title: QUICK[k].title, emoji: QUICK[k].emoji, steps: QUICK[k].missions.map((_, i) => week(k, i)), test: `q${k}-test`, quiz: QUICK[k].quiz }]),
)
export const quickUnits = (grade: number | null | undefined): Unit[] => (QUICK_OF[grade ?? 0] ?? []).map((k) => UNITS[`q${k}`])

// one chapter for Class 7 and one for Classes 8 to 10, each with its sessions
export const QUICK_CHAPTERS = [
  { title: 'Quick start for Class 7', keys: QUICK_OF[7], grade: 7 },
  { title: 'Quick start for Classes 8 to 10', keys: QUICK_OF[10], grade: 8 },
].map((c) => ({
  ...c,
  steps: c.keys.flatMap((k) => UNITS[`q${k}`].steps),
  sessions: c.keys.map((k, i): SessionText => session(`Quick start ${i + 1}: ${QUICK[k].title}`, UNITS[`q${k}`].steps, QUICK[k].teach)),
}))

// ---------- the skip test ----------
export const ASKED = 5
export const NEEDED = 4

export type UnitState = {
  done: number // missions with a star
  quiz: boolean
  build: boolean
  way: 'learned' | 'tested' | 'teacher' | null // how it was finished
  canTry: boolean // may the quiz be taken now? After a try that did not pass: first do one more mission
}
export function unitState(u: Unit, completed: string[], marks: string[]): UnitState {
  const done = u.steps.filter((id) => completed.includes(id)).length
  const quiz = marks.includes(`${u.id}-quiz`)
  const build = completed.includes(u.test)
  const tries = marks.filter((m) => m.startsWith(`${u.id}-try`)).length
  return {
    done,
    quiz,
    build,
    way: done === u.steps.length ? 'learned' : quiz && build ? 'tested' : marks.includes(`${u.id}-skip`) ? 'teacher' : null,
    canTry: !quiz && tries <= done,
  }
}

// the marks one finished quiz leaves behind. wrong: the numbers of the questions that were not right
export function quizMarks(u: Unit, wrong: number[], marks: string[]): string[] {
  const passed = ASKED - wrong.length >= NEEDED
  const tries = marks.filter((m) => m.startsWith(`${u.id}-try`)).length
  return [...wrong.map((n) => `${u.id}-miss${n}`), passed ? `${u.id}-quiz` : `${u.id}-try${tries + 1}`]
}
