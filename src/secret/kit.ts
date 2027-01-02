import type { BookMission } from '../book/kit'
import type { Lab, LabState } from '../lab/types'
import type { Mission, QuizQuestion, Status } from '../missions'
import { stage } from '../plans'
import type { Plan } from '../plans'
import type { PartType } from '../store'

// ======================================================================
// 🕵️ Secret missions: one in every chapter of Lessons, about things hardly any school teaches.
// Each has its own little world (../lab/types.ts). Those with a board are solved with typed code.
// Students meet them only where the owner ticked "Secret missions" (../access.ts).
// ======================================================================

type Check = (s: LabState, v: Status) => boolean
export type Round = { sketch?: string; play: LabState[] } // what the automatic test does: code, then the controls (secs = how long it waits)
export type SecretMission = BookMission & { rounds: Round[]; sketch?: string }

export type SecretSpec = {
  id: string
  title: string
  parts: PartType[]
  plans: Plan[]
  lab: Lab
  wire: [label: string, hint: string, check: (s: Status) => boolean]
  metered?: [label: string, hint: string] // the voltmeter must be used
  code?: { label: string; hint: string; words: string[]; start?: string; keep?: string[] }
  tests: [label: string, hint: string, check: Check][] // each one must come after the one before it
  watch?: Record<string, Check>
  learn: [title: string, text: string, state: LabState][]
  ask: [question: string, options: string[], answer: number, explain: string][]
  explore: string[]
  rounds: Round[] // the last sketch is the finished code
  extra?: Partial<Mission>
}

// ---------- what the board shows, for the checks ----------
export const now = (facts: string[], ...f: string[]) => f.every((x) => facts.includes(x))
export const GAP = { ohms: 1e9 } // the world itself is joined to no wire
const numbers = (v: Status, start: string) => v.facts.filter((f) => f.startsWith(start)).map((f) => Number(f.slice(start.length)))
export const screen = (v: Status) => numbers(v, 'lcdNum:')
export const near = (v: Status, x: number, by: number) => screen(v).some((n) => Math.abs(n - x) <= by) // the 📺 screen shows about x
export const phoneNear = (v: Status, name: string, x: number, by: number) => numbers(v, `phoneNow:${name}:`).some((n) => Math.abs(n - x) <= by)
export const said = (v: Status, x: number, by: number) => [...numbers(v, 'said:'), ...numbers(v, 'big:')].some((n) => Math.abs(n - x) <= by) // the last number in the Serial Monitor
export const noted = (v: Status, word: string) => v.facts.includes(`note:${word}`) // an alert that begins with this word

// 🎭 a world with a few situations to pick from (key "what"): how long this one is on (same), and for how long the alarm rings (ring) or is silent (calm)
export const CASES = { what: 0, was: 0, same: 0, ring: 0, calm: 0 }
export const caseStep = (s: LabState, dt: number, p: { on: boolean }) =>
  s.what !== s.was ? { was: s.what, same: 0, ring: 0, calm: 0 } : { same: s.same + dt, ring: p.on ? s.ring + dt : 0, calm: p.on ? 0 : s.calm + dt }
export const rings = (s: LabState, what: number, secs = 0.7) => s.what === what && s.was === what && s.ring >= secs
export const silent = (s: LabState, what: number, secs = 2) => s.what === what && s.was === what && s.calm >= secs

const has = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))

// the lines to type (👻 ghost letters): without empty lines, comments and lonely brackets
const toType = (sketch: string) => sketch.split('\n').map((l) => l.trim().replace(/\s*\/\/.*$/, '')).filter((l) => l && l !== '}')

export function secret(x: SecretSpec): SecretMission {
  const { code } = x
  const sketch = [...x.rounds].reverse().find((r) => r.sketch)?.sketch
  const did = (s: Status, i: number) => s.flags.includes(`exp${i}`)
  const ready = (s: Status) => s.running && !!s.lab && s.lab.guess >= 0 && (!code || has(s, 'codeRunning'))
  const quiz: QuizQuestion[] = x.ask.map(([question, options, answer, explain]) => ({ question, options, answer, explain }))
  return {
    grade: 0, // (no class: it belongs to Lessons)
    play: [],
    rounds: x.rounds,
    sketch,
    guide: [stage(0, 0, ...x.plans)],
    mission: {
      id: x.id,
      title: x.title,
      parts: x.parts,
      requireResistor: true,
      lab: x.lab,
      explore: x.explore,
      ...(code && { code: code.start ?? '', trace: 'start' as const }),
      ...(x.metered && { meter: true }),
      ...x.extra,
      keepFlags: code?.keep,
      watch: {
        ...Object.fromEntries(Object.entries(x.watch ?? {}).map(([k, check]) => [k, (s: Status) => ready(s) && check(s.lab!, s)])),
        ...Object.fromEntries(x.tests.map(([, , check], i) => [`exp${i}`, (s: Status) => ready(s) && (i === 0 || did(s, i - 1)) && check(s.lab!, s)])),
      },
      steps: [
        { label: x.wire[0], hint: x.wire[1], check: x.wire[2] },
        { label: 'Make your guess', hint: 'Open 🔬 Experiment and choose what you think. A wrong guess is fine: that is how we learn!', check: (s) => (s.lab?.guess ?? -1) >= 0 },
        ...(x.metered ? [{ label: x.metered[0], hint: x.metered[1], check: (s: Status) => s.flags.includes('metered') }] : []),
        ...(code ? [{ label: code.label, hint: `In 🧩 Code: ${code.hint}`, type: code.start ? undefined : toType(sketch!), check: (s: Status) => has(s, 'code', 'typedOk') && code.words.every((w) => has(s, `typed:${w}`)) }] : []),
        ...x.tests.map(([label, hint], i) => ({ label, hint, check: (s: Status) => did(s, i) })),
      ],
      lesson: {
        title: x.learn[0][0],
        slides: x.learn.map(([title, text, state]) => ({ title, text, scene: 'loop' as const, lab: { lab: x.lab, state } })),
        quiz,
      },
    },
  }
}
