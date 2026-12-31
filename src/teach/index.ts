import { explainLine } from '../arduino/explain'
import { compile, usesPhone } from '../arduino/lang'
import type { BoardType } from '../board'
import { COURSE_MISSIONS, courseOf } from '../course'
import { QUICK_CHAPTERS } from '../course/quick'
import { CHAPTERS, PATH } from '../path'
import type { PathItem } from '../path'
import { programToCode } from '../program'
import { SOLUTIONS } from '../solutions'
import { BOOK_6, BOOK_7, BOOK_8 } from './books6to8'
import { BOOK_9, BOOK_10 } from './books9to10'
import { CODING_SESSIONS } from './coding'
import { LIVELY_6 } from './lively6'
import { LIVELY_8 } from './lively8'
import { make } from './make'
import { OTHER_SESSIONS } from './others'
import { PART_CARDS } from './partCards'
import type { PartCardId } from './partCards'
import type { Demo, Experiment, Idea, Lively, SessionText } from './types'

// ======================================================================
// All teaching sessions, in the order they are taught, and the pages of each one.
// ======================================================================

export type Session = SessionText & { id: string; chapter: number; no: number; items: PathItem[]; goals: string[]; demos: Demo[]; board: BoardType }

// a block mission's program as real code, explained line by line
function missionDemo(item: PathItem, sessionBoard: BoardType): Demo | null {
  const uses = (b: BoardType) => item.kind === 'mission' && item.mission.parts.includes(b)
  const board = uses('arduino') ? 'arduino' : uses('esp32') ? 'esp32' : sessionBoard
  const program = SOLUTIONS[item.id]
  const course = COURSE_MISSIONS.find((c) => c.mission.id === item.id)
  if (item.kind !== 'mission' || course?.bug || !(program || course?.sketch)) return null // (a 🐞 mission of a course: the class finds the bug first)
  const lines: Demo['lines'] = []
  // (the first line only says where the code was made)
  const code = (course?.sketch ?? programToCode(program!, board)).trimEnd().replace(/^\/\/ Made with.*\n+/, '')
  for (const line of code.split('\n')) {
    const say = explainLine(line)?.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim() // the voice would read the emoji names
    const last = lines[lines.length - 1]
    // a line with nothing to say (a bracket, an empty line) goes with the one before it
    if (last && !say) last[0] += `\n${line}`
    else lines.push([line, say ?? 'A comment: a note for people. The board skips it.'])
  }
  return { title: `“${item.title}” as real code`, lines, change: item.mission.explore.slice(0, 3), board }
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

// 🎪 the lively lesson of a week, if its class has them
const livelyOf = (id: string): Lively | undefined => {
  const [, grade, week] = /^a([68])-(\d+)a$/.exec(id) ?? []
  return (grade === '6' ? LIVELY_6 : grade === '8' ? LIVELY_8 : [])[Number(week) - 1]
}

let no = 0
export const SESSIONS: Session[] = CHAPTERS.flatMap(({ grade, course, quick }, chapter) =>
  (quick ? QUICK_CHAPTERS.find((c) => c.grade === grade)!.sessions : course ? courseOf(grade)!.sessions : grade ? BOOK_SESSIONS[grade] : chapter === 2 ? CODING_SESSIONS : OTHER_SESSIONS[chapter]).map((s): Session => {
    const items = s.steps.map((id) => PATH.find((p) => p.id === id)).filter((p) => p !== undefined)
    const board: BoardType = items.some((p) => p.kind === 'mission' && p.mission.parts.includes('esp32')) || chapter === 7 ? 'esp32' : 'arduino'
    const lessons = items.filter((p) => p.kind === 'lesson')
    return {
      ...s,
      lively: livelyOf(s.steps[0]),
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

// extra: only when there is time left (not counted in the minutes of the lesson)
export type Page = { extra?: boolean } & (
  | { kind: 'start'; title: string; minutes: number; beats: string[] }
  | { kind: 'lesson'; title: string; minutes: number; beats: string[]; item: PathItem & { kind: 'lesson' } }
  | { kind: 'ideas'; title: string; minutes: number; beats: string[] }
  | { kind: 'experiment'; title: string; minutes: number; beats: string[]; experiment: Experiment }
  | { kind: 'mission'; title: string; minutes: number; beats: string[]; item: PathItem & { kind: 'mission' } }
  | { kind: 'code'; title: string; minutes: number; beats: string[]; demo: Demo }
  | { kind: 'bug'; title: string; minutes: number; beats: string[] }
  | { kind: 'high'; title: string; minutes: number; beats: string[] }
  | { kind: 'asks'; title: string; minutes: number; beats: string[] }
  | { kind: 'mystery'; title: string; minutes: number; beats: string[]; part: PartCardId }
  | { kind: 'meet'; title: string; minutes: number; beats: string[]; part: PartCardId }
  | { kind: 'act'; title: string; minutes: number; beats: string[] }
  | { kind: 'vote'; title: string; minutes: number; beats: string[] }
  | { kind: 'challenge'; title: string; minutes: number; beats: string[] }
  | { kind: 'finish'; title: string; minutes: number; beats: string[] }
)

export const lessonMinutes = (s: Session) => pagesOf(s).reduce((n, p) => n + (p.extra ? 0 : p.minutes), 0)

// 🎪 the same week as a lively lesson: short talking, much doing
function livelyPages(s: Session, v: Lively): Page[] {
  const missions = s.items.filter((p) => p.kind === 'mission')
  const build = (i: number): Page => ({ kind: 'mission', title: `${i ? 'Mission' : 'Build it together'}: ${missions[i].title}`, minutes: i ? 4 : 5, beats: [], item: missions[i] })
  const { q, options, answer, why } = v.vote
  const { title, need, steps, see, safe } = v.table
  return [
    { kind: 'start', title: 'Let’s think', minutes: 3, beats: [s.hook, `Today we learn about: ${s.goals.join(', ')}.`] },
    ...(v.meet ?? []).flatMap((part): Page[] => {
      const c = PART_CARDS[part]
      return [
        { kind: 'mystery', title: '🎁 Mystery part', minutes: 2, beats: [...c.clues, `It is ${c.name}!`], part },
        { kind: 'meet', title: '🔍 Meet the part', minutes: 3, beats: [`${c.does} ${c.like}`, `Its legs. ${c.legs.map(([a, b]) => `${a}: ${b}`).join('. ')}.`, `You find it in: ${c.where.join(', ')}.`, c.care], part },
      ]
    }),
    { kind: 'act', title: `🙋 Be the Arduino: ${v.act.title}`, minutes: 5, beats: v.act.steps },
    build(0),
    { kind: 'vote', title: '🤔 What will happen?', minutes: 3, beats: [`${q} A: ${options[0]}. B: ${options[1]}. C: ${options[2]}. Hands up!`, `The answer is ${'ABC'[answer]}: ${options[answer]}. ${why}`] },
    { kind: 'ideas', title: 'Know more', minutes: 2, beats: s.ideas.map((i) => `${i.title}. ${i.text}`) },
    { kind: 'experiment', title: `🧪 On the table: ${title}`, minutes: 5, beats: [`You need: ${need.join(', ')}. ${safe}`, ...steps, see], experiment: v.table },
    build(1),
    { kind: 'challenge', title: '🏆 Team challenge', minutes: 5, beats: [v.challenge.task, ...v.challenge.levels, v.challenge.win] },
    { kind: 'high', title: s.high.title, minutes: 2, beats: [s.high.text] },
    { kind: 'asks', title: 'Questions for the class', minutes: 3, beats: s.asks.flatMap((a) => [a.q, a.a]) },
    { kind: 'finish', title: 'Your turn', minutes: 2, beats: [] },
    ...s.demos.map((demo): Page => ({ kind: 'code', title: demo.title, minutes: 8, beats: demo.lines.map(([, say]) => say), demo, extra: true })),
  ]
}

// 🎒 what to bring in a month: the parts of its missions, and the things for the table
const BRING: Record<string, string> = {
  arduino: 'Arduino Uno with USB cable', led: 'LEDs in different colours', resistor: 'resistors: 330 Ω for LEDs, 10 kΩ for the light sensor', buzzer: 'buzzer', button: 'push buttons',
  ldr: 'light sensor (LDR)', touch: 'touch sensor', servo: 'small servo motor (SG90)', irsensor: 'infrared sensor', display: 'LCD screen (16 × 2, with I2C)', hall: 'magnet sensor',
  pot: 'knob (potentiometer, 10 kΩ)', motor: 'small DC motor', transistor: 'transistor (NPN) with a 1 kΩ resistor, and a diode for the motor', battery: 'battery pack with holder', temp: 'temperature sensor (TMP36)', rgb: 'RGB LED (shared minus leg)', dht: 'humidity sensor (DHT11)',
  rain: 'rain sensor', sound: 'sound sensor with analog output', soil: 'soil moisture sensor', relay: 'relay module (5 V)', pump: 'small water pump (3 to 6 V)', distance: 'distance sensor (HC-SR04)', gas: 'gas sensor (MQ type)', rfid: 'card reader with cards', keypad: 'keypad',
}
export function prepareMonth(sessions: Session[]) {
  const used = new Set(sessions.flatMap((s) => s.items.flatMap((p) => (p.kind === 'mission' ? p.mission.parts : []))))
  return {
    parts: [...Object.keys(BRING).filter((p) => used.has(p as PartCardId)).map((p) => BRING[p]), 'breadboard and wires'],
    weeks: sessions.flatMap((s) => (s.lively ? [{ title: s.title, table: s.lively.table.title, need: s.lively.table.need, noKit: s.lively.table.noKit, safe: s.lively.table.safe }] : [])),
  }
}

export function pagesOf(s: Session): Page[] {
  if (s.lively) return livelyPages(s, s.lively)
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
