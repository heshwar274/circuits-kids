import { explainLine } from '../arduino/explain'
import { compile, usesPhone } from '../arduino/lang'
import type { BoardType } from '../board'
import { CHAPTERS, PATH } from '../path'
import type { PathItem } from '../path'
import { programToCode } from '../program'
import { SOLUTIONS } from '../solutions'
import { BOOK_6, BOOK_7, BOOK_8 } from './books6to8'
import { BOOK_9, BOOK_10 } from './books9to10'
import { CODING_SESSIONS } from './coding'
import { make } from './make'
import { OTHER_SESSIONS } from './others'
import type { Demo, Experiment, Idea, SessionText } from './types'

// ======================================================================
// All teaching sessions, in the order they are taught, and the pages of each one.
// ======================================================================

export type Session = SessionText & { id: string; chapter: number; no: number; items: PathItem[]; goals: string[]; demos: Demo[]; board: BoardType }

// a block mission's program as real code, explained line by line
function missionDemo(item: PathItem, board: BoardType): Demo | null {
  const program = SOLUTIONS[item.id]
  if (item.kind !== 'mission' || !program) return null
  const lines: Demo['lines'] = []
  // (the first line only says where the code was made)
  const code = programToCode(program, board).replace(/^\/\/ Made with.*\n+/, '')
  for (const line of code.split('\n')) {
    const say = explainLine(line)?.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim() // the voice would read the emoji names
    const last = lines[lines.length - 1]
    // a line with nothing to say (a bracket, an empty line) goes with the one before it
    if (last && !say) last[0] += `\n${line}`
    else lines.push([line, say ?? 'A comment: a note for people. The board skips it.'])
  }
  return { title: `“${item.title}” as real code`, lines, change: item.mission.explore.slice(0, 3) }
}

export const demoCode = (d: Demo, upTo = d.lines.length) => d.lines.slice(0, upTo).map(([code]) => code).join('\n')
// the phone and Bluetooth programs need the full mission screen: here they are only shown
export const canRun = (code: string) => {
  const c = compile(code)
  return c.ok && !usesPhone(c.info.phone)
}

// the school-book missions of each class
const BOOK_SESSIONS: Record<number, SessionText[]> = { 6: BOOK_6.map(make), 7: BOOK_7.map(make), 8: BOOK_8.map(make), 9: BOOK_9.map(make), 10: BOOK_10.map(make) }

// 🔬 an experiment: its problem and its guess, to talk about before the class plays it
const guessIdea = (item: PathItem): Idea[] => {
  const lab = item.kind === 'mission' ? item.mission.lab : undefined
  if (!lab) return []
  const { question, options, answer, why } = lab.guess
  return [{ title: `Guess first: ${item.title}`, text: `${lab.problem} Let the class guess: ${question} ${options.map((o) => o.replace(/[.!]$/, '')).join(', or: ')}? The answer is: ${options[answer].replace(/[.!]$/, '')}. ${why}` }]
}

let no = 0
export const SESSIONS: Session[] = CHAPTERS.flatMap(({ grade }, chapter) =>
  (grade ? BOOK_SESSIONS[grade] : chapter === 2 ? CODING_SESSIONS : OTHER_SESSIONS[chapter]).map((s): Session => {
    const items = s.steps.map((id) => PATH.find((p) => p.id === id)).filter((p) => p !== undefined)
    const board: BoardType = items.some((p) => p.kind === 'mission' && p.mission.parts.includes('esp32')) || chapter === 7 ? 'esp32' : 'arduino'
    const lessons = items.filter((p) => p.kind === 'lesson')
    return {
      ...s,
      ideas: [...s.ideas, ...items.flatMap(guessIdea)],
      id: s.steps[0],
      chapter,
      no: ++no,
      items,
      board,
      goals: [...lessons.map((p) => p.title), ...s.ideas.map((i) => i.title)].slice(0, 5),
      demos: s.demos ?? items.map((p) => missionDemo(p, board)).filter((d) => d !== null),
    }
  }),
)

// ---------- the pages of a session ----------
// beats: what is said and shown one after the other on a page (▶ Play reads them aloud)

export type Page =
  | { kind: 'start'; title: string; minutes: number; beats: string[] }
  | { kind: 'lesson'; title: string; minutes: number; beats: string[]; item: PathItem & { kind: 'lesson' } }
  | { kind: 'ideas'; title: string; minutes: number; beats: string[] }
  | { kind: 'experiment'; title: string; minutes: number; beats: string[]; experiment: Experiment }
  | { kind: 'mission'; title: string; minutes: number; beats: string[]; item: PathItem & { kind: 'mission' } }
  | { kind: 'code'; title: string; minutes: number; beats: string[]; demo: Demo }
  | { kind: 'bug'; title: string; minutes: number; beats: string[] }
  | { kind: 'high'; title: string; minutes: number; beats: string[] }
  | { kind: 'asks'; title: string; minutes: number; beats: string[] }
  | { kind: 'finish'; title: string; minutes: number; beats: string[] }

export function pagesOf(s: Session): Page[] {
  const pages: Page[] = [{ kind: 'start', title: 'Let’s think', minutes: 4, beats: [s.hook, `Today we learn about: ${s.goals.join(', ')}.`] }]
  for (const item of s.items)
    if (item.kind === 'lesson') pages.push({ kind: 'lesson', title: item.title, minutes: 6, beats: [], item })
  pages.push({ kind: 'ideas', title: 'Know more', minutes: s.ideas.length * 2, beats: s.ideas.map((i) => `${i.title}. ${i.text}`) })
  if (s.experiment) {
    const { title, need, steps, see, safe } = s.experiment
    pages.push({ kind: 'experiment', title, minutes: 10, beats: [`You need: ${need.join(', ')}. ${safe}`, ...steps, see], experiment: s.experiment })
  }
  for (const demo of s.demos) pages.push({ kind: 'code', title: demo.title, minutes: 8, beats: demo.lines.map(([, say]) => say), demo })
  for (const item of s.items)
    if (item.kind === 'mission') pages.push({ kind: 'mission', title: `Mission: ${item.title}`, minutes: 5, beats: [], item })
  if (s.bug) pages.push({ kind: 'bug', title: 'Find the mistake', minutes: 4, beats: [s.bug.ask, s.bug.why] })
  pages.push({ kind: 'high', title: s.high.title, minutes: 4, beats: [s.high.text] })
  pages.push({ kind: 'asks', title: 'Questions for the class', minutes: 5, beats: s.asks.flatMap((a) => [a.q, a.a]) })
  pages.push({ kind: 'finish', title: 'Your turn', minutes: 3, beats: [] })
  return pages
}
