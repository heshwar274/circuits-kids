// ======================================================================
// 🗓️ One period (40 minutes) of the school book, ready to teach. Period 1 goes with level 1 of the chapter's game, and so on.
// The rule, its three points, the real-life example and the test questions come from the game (modules/).
// Here is what joins them: something modern to wonder about, a vote, an activity, the circuit missions and the Arduino course.
// ======================================================================

export type Period = {
  goal: string // the students can … at the end
  see: [emoji: string, title: string, text: string, ask: string] // to start: something modern, and a question about it
  guess: [question: string, options: [string, string, string], answer: number, why: string]
  say: string // the teacher's own words for the idea
  stuck: string // when nobody answers
  trap: [students: string, fact: string]
  act: [need: string, how: string, look: string, care?: string] // on the table: works without a kit and without internet
  missions?: string[] // circuits and Arduino missions that show the same idea (ids from path.ts)
  code?: [week: number, why: string] // the week of My Arduino course that fits
  now: [title: string, text: string, jobs: string, source: string] // today's world
  easy: string
  hard: string
  home: string
  // the higher standard, from Class 8 on
  board?: string[] // what the teacher writes on the board, line by line
  sheet?: Sheet // the worksheet of this lesson
  again?: [how: string, ask: string, answer: string] // ten minutes for a class that did not get it: another way to the same idea
}
export type QA = [question: string, answer: string]
export type Sheet = { easy: QA[]; normal: QA[]; hard: QA[] }
// chapter (module id) → its 5 periods
export type Periods = Record<string, Period[]>

export const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`
// the day the sources of “Today’s world” were opened. Look at them again once a year
export const CHECKED = '23 December 2026'
