import { EMPTY_SKETCH } from '../arduino/empty'
import { book, now, runs } from '../book/kit'
import type { BookMission, Piece, Spec } from '../book/kit'
import { FINISHED_CIRCUITS } from '../finishedCircuits'
import type { Status } from '../missions'
import { makeProgram, programToCode, scanProgram } from '../program'
import type { Cond, Program, Value } from '../program'
import type { BoardType } from '../board'
import { i2c, module3 } from '../plans'
import type { Plan } from '../plans'
import type { SessionText } from '../teach/types'

// ======================================================================
// 🤖 My Arduino course: 32 weeks for each class, 2 missions every week.
// A week = [its name, Mission 1 (learn it), Mission 2 (use it), what the teacher needs].
// The missions are made with the kit of the school-book missions (../book/kit.ts).
// ======================================================================

// A moment that must happen, in facts (facts.ts): 'lit:red+press:D2+!sound' = red light, button 2 held, no sound, all at once.
// '@lit' = seen before: '!lit+@lit' = the light went off again.
type Test = [label: string, hint: string, check: string[] | ((s: Status) => boolean)]

export type M = Omit<Spec, 'id' | 'tests' | 'explore' | 'learn' | 'needs' | 'play'> & {
  play?: Spec['play'] // what the automatic test does after Start (nothing: it just waits 6 seconds)
  tests: Test[]
  explore: [string, string, string] // two ideas, and the ⭐ bonus
  learn: Spec['learn']
  needs?: string[] // more than what is found in the program, e.g. 'repeat', 'var'
  sketch?: string // a program only typed code can do (functions, lists): the finished code …
  typed?: string[] // … and the words it must use: 'function', 'millis', 'array', 'while'
  start?: string // what is already in the editor
  bug?: { setup?: Spec['setup']; loop: NonNullable<Spec['loop']> } // 🐞 the wrong blocks the mission starts with
}

export type Teach = {
  hook: string // the question that starts the class
  ideas: [title: string, text: string][]
  high: [emoji: string, title: string, text: string] // the same idea in the big world
  asks: [q: string, a: string][]
  mistakes: string[] // what students often get wrong
  home: string // homework
}
export type WeekSpec = [title: string, learn: M, use: M, teach: Teach]
export type CourseMonth = { title: string; emoji: string; weeks: [WeekSpec, WeekSpec, WeekSpec, WeekSpec] }
export type CourseSpec = { grade: number; level: string; about: string; months: CourseMonth[] }

export type CourseMission = BookMission & { week: number; sketch?: string; bug?: boolean }
export type CourseWeek = { no: number; title: string; month: number; ids: [string, string] }
export type Course = { grade: number; level: string; about: string; months: { title: string; emoji: string }[]; weeks: CourseWeek[]; missions: CourseMission[]; sessions: SessionText[] }

// ---------- values and pieces the school-book kit does not have ----------
export const humidity = (pin: string): Value => ({ k: 'humidity', pin })
export const irButton = (pin: string): Value => ({ k: 'irButton', pin })
export const typedCode: Value = { k: 'keypad' }
export const card: Value = { k: 'card' }
export const steps: Value = { k: 'steps' }
// 📱 the phone (ESP32 missions with blocks)
type S = Parameters<typeof makeProgram>[1][number]
const value = (v: number | string | Value): Value => (typeof v === 'number' ? { k: 'num', n: v } : typeof v === 'string' ? { k: 'var', name: v } : v)
export const phoneOn = (name: string): Cond => ({ k: 'phoneSwitch', name })
export const phoneHeld = (name: string): Cond => ({ k: 'phoneHold', name })
export const slider = (name: string): Value => ({ k: 'phoneSlider', name })
export const show = (label: string, v: number | string | Value): S => ({ t: 'phoneShow', label, value: value(v) })
export const notify = (text: string): S => ({ t: 'phoneNotify', text })
const pinName = (pin: string) => (pin.startsWith('D') ? `pin ${pin.slice(1)}` : pin)
const simple = (type: 'sound' | 'line' | 'rain' | 'reed' | 'dht' | 'irrecv', name: string, emoji: string, out: string) => (pin: string): Piece => ({
  parts: [type],
  plan: module3('in', type, pin),
  label: `Power the ${name}, ${out} → ${pinName(pin)}`,
  hint: `Add the ${name} ${emoji}. Wire VCC → the power pin, GND → GND, ${out} → ${pinName(pin)}.`,
  ok: (s) => now(s, `powered:${type}`),
})
export const soundSensor = simple('sound', 'sound sensor', '🎤', 'OUT')
export const lineSensor = simple('line', 'line sensor', '🛤️', 'OUT')
export const rainSensor = simple('rain', 'rain sensor', '🌧️', 'DO')
export const doorSensor = simple('reed', 'magnet switch', '🚪', 'OUT')
export const dht = simple('dht', 'DHT11 sensor', '💧', 'DATA')
export const remote = simple('irrecv', 'remote receiver', '📡', 'OUT')
export const keypad: Piece = {
  parts: ['keypad'],
  plan: i2c('keys', 'keypad'),
  label: 'Power the keypad, SDA → A4, SCL → A5',
  hint: 'Add the keypad 🔢. Wire VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
  ok: (s) => now(s, 'powered:keypad'),
}
export const stepSensor: Piece = {
  parts: ['accel'],
  plan: i2c('steps', 'accel'),
  label: 'Power the step counter, SDA → A4, SCL → A5',
  hint: 'Add the step counter 👟. Wire VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
  ok: (s) => now(s, 'powered:accel'),
}
export const joystick = (pin = 'A0'): Piece => ({
  parts: ['joystick'],
  plan: { roles: { joy: { type: 'joystick' } }, nets: [['joy.gnd', 'B.GND'], ['joy.vcc', 'B.PWR'], ['joy.vrx', `B.${pin}`]] } as Plan,
  label: `Power the joystick, VRX → ${pin}`,
  hint: `Add the joystick 🕹️. Wire VCC → 5V, GND → GND, VRX → ${pin}. Left gives a small number, right a big one.`,
  ok: (s) => now(s, 'powered:joystick'),
})

// ---------- putting it together ----------
const AUTO = ['wait', 'if', 'lcd', 'print', 'tone', 'servo', 'pwm', 'phoneShow', 'phoneNotify', 'v:analog', 'v:temp', 'v:dist', 'v:random', 'v:time', 'c:pressed', 'v:humidity', 'v:irButton', 'v:keypad', 'v:card', 'v:steps', 'c:phoneSwitch', 'c:phoneHold', 'v:phoneSlider']

function moment(text: string) {
  const parts = text.split('+')
  return (s: Status) => runs(s) && parts.every((f) => (f.startsWith('@') ? s.flags.includes(f.slice(1)) : f.startsWith('!') ? !s.facts.includes(f.slice(1)) : s.facts.includes(f)))
}

// What is already on the page of a typed mission. The long function for the distance sensor is always there.
// Classes 7 and 8 also find the lines that get a screen, servo or sensor ready, so they type only what matters.
function startCode(program: Program, board: BoardType, grade: number) {
  const code = programToCode(program, board).split('\n').slice(1)
  const at = (line: string) => code.indexOf(line)
  const head = code.slice(0, at('void setup() {'))
  const helper = head.findIndex((l) => l.startsWith('// HC-SR04'))
  const long = helper < 0 ? [] : head.slice(helper)
  const ready = grade > 8 ? [] : head.slice(0, helper < 0 ? undefined : helper).filter((l) => l && !/^(int|float) /.test(l))
  const begin = grade > 8 ? [] : code.slice(at('void setup() {'), at('void loop() {')).filter((l) => /\.(attach|init|backlight|begin)\(/.test(l) && !/Serial/.test(l))
  if (!long.length && !ready.length) return EMPTY_SKETCH
  return [...ready, ...(ready.length ? [''] : []), ...long, 'void setup() {', ...begin, '', '}', '', 'void loop() {', '', '}', ''].join('\n')
}

// Classes 7 to 10 type their code. Class 6 uses blocks.
// Two pieces may use the same name for a part (two sensors, two servos): the second one gets its own name.
function ownRoles(pieces: Piece[]): Piece[] {
  const taken = new Set<string>()
  return pieces.map((p) => {
    const other = new Map<string, string>()
    for (const role of Object.keys(p.plan.roles)) {
      if (role === 'bat' || !taken.has(role)) taken.add(role)
      else {
        let n = 2
        while (taken.has(`${role}_${n}`)) n++
        other.set(role, `${role}_${n}`)
        taken.add(`${role}_${n}`)
      }
    }
    if (!other.size) return p
    const rename = (leg: string) => {
      const dot = leg.indexOf('.')
      return (other.get(leg.slice(0, dot)) ?? leg.slice(0, dot)) + leg.slice(dot)
    }
    return { ...p, plan: { roles: Object.fromEntries(Object.entries(p.plan.roles).map(([r, x]) => [other.get(r) ?? r, x])), nets: p.plan.nets.map((n) => n.map(rename)) } }
  })
}

const build = (grade: number, week: number, letter: 'a' | 'b', given: M): CourseMission => ({ ...one(`a${grade}-${week}${letter}`, given, grade, grade >= 7 && !given.phone), week })

// one mission. typesCode: the student types the program (else: blocks)
export function one(id: string, given: M, grade: number, typesCode: boolean): CourseMission {
  const m = { ...given, pieces: ownRoles(given.pieces) }
  const watch = { ...m.watch }
  for (const [, , check] of m.tests) if (typeof check !== 'function') for (const t of check) if (/[+!@]/.test(t)) watch[t] = moment(t)
  const program = m.loop && makeProgram(m.setup ?? [], m.loop)
  const used = program ? [...scanProgram(program).types] : []
  const needs = [...new Set([...AUTO.filter((x) => used.includes(x)), ...(m.needs ?? [])])]
  const b = book(grade, { ...m, id, play: m.play ?? [{ secs: 6 }], tests: m.tests, needs: needs.length ? needs : ['write'], watch })
  if (m.sketch) {
    const step = b.mission.steps[m.pieces.length]
    step.check = (s) => now(s, 'code', 'typedOk') && (m.typed ?? []).every((w) => now(s, `typed:${w}`))
  }
  const typed = !!m.sketch || typesCode
  if (typed) b.mission.code = m.start ?? (b.program ? startCode(b.program, m.board ?? 'arduino', grade) : EMPTY_SKETCH)
  if (m.bug) {
    const wrong = makeProgram(m.bug.setup ?? [], m.bug.loop)
    b.mission.circuit = FINISHED_CIRCUITS[id]
    if (typed) b.mission.code = `// 🐞 The circuit is ready. Find the mistake in the code!\n${programToCode(wrong, m.board ?? 'arduino').replace(/^\/\/ Made with.*\n+/, '')}\n`
    else b.mission.starter = wrong
  } else if (m.start && m.sketch && m.title.startsWith('🐞')) b.mission.circuit = FINISHED_CIRCUITS[id]
  return { ...b, week: 0, sketch: m.sketch, bug: m.title.startsWith('🐞') }
}

// what the teacher needs for one week
export const session = (title: string, steps: string[], t: Teach): SessionText => ({
  title,
  steps,
  hook: t.hook,
  ideas: t.ideas.map(([a, text]) => ({ title: a, text })),
  high: { emoji: t.high[0], title: t.high[1], text: t.high[2] },
  asks: t.asks.map(([q, a]) => ({ q, a })),
  mistakes: t.mistakes,
  homework: t.home,
})

export function course({ grade, level, about, months }: CourseSpec): Course {
  const missions: CourseMission[] = []
  const weeks: CourseWeek[] = []
  const sessions: SessionText[] = []
  months.forEach((month, mi) =>
    month.weeks.forEach(([title, learn, use, t], wi) => {
      const no = mi * 4 + wi + 1
      const two = [build(grade, no, 'a', learn), build(grade, no, 'b', use)]
      const ids: [string, string] = [two[0].mission.id, two[1].mission.id]
      missions.push(...two)
      weeks.push({ no, title, month: mi, ids })
      sessions.push(session(`Week ${no}: ${title}`, ids, t))
    }),
  )
  return { grade, level, about, months: months.map(({ title, emoji }) => ({ title, emoji })), weeks, missions, sessions }
}

// ---------- small helpers for the class files ----------
const countFlags = (flags: string[], prefix: string) => flags.filter((x) => x.startsWith(prefix)).length
export const tones = (n: number) => (s: Status) => countFlags(s.flags, 'tone:') >= n // n different notes were played
export const angles = (n: number) => (s: Status) => s.flags.includes('powered:servo') && countFlags(s.flags, 'servo:') >= n // the servo stood at n different places
