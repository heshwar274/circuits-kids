import type { Status } from '../missions'
import { bat, stage } from '../plans'
import type { Plan } from '../plans'
import type { LedColor } from '../store'
import type { Act, BookMission } from '../book/kit'
import { firstState } from './types'
import type { Lab, LabState } from './types'

// ======================================================================
// One spec for a school-book experiment (a mission without an Arduino): its circuit, its guess,
// its little world, what the student must find out, the lesson, and how the automatic test plays it.
// ======================================================================

type Out = { kind: 'lamp'; color?: LedColor; ohms?: number; what?: string } | { kind: 'bell' | 'motor'; what?: string }
type Check = (s: LabState, v: { on: boolean; status: Status }) => boolean

export type LabSpec = Omit<Lab, 'cell' | 'guess' | 'start' | 'part'> & {
  id: string
  title: string
  part: [name: string, emoji: string, help: string]
  cell?: boolean
  out: Out
  guess: [question: string, options: string[], answer: number, why: string]
  start?: LabState
  tests: [label: string, hint: string, check: Check][] // each one must come after the one before it
  explore: [string, string, string]
  learn: [title: string, text: string, state: LabState][] // each slide shows the experiment's own scene in this state
  ask: [question: string, options: string[], answer: number, explain: string]
  play: LabState[] // what the test sets, step by step; secs = how long it then waits (1 if not given)
}

const OUTS: Record<Out['kind'], string> = { lamp: 'LED', bell: 'buzzer', motor: 'motor' }

// + → experiment part → lamp, bell or motor → − (a part that makes electricity needs no battery)
function circuit(out: Out, cell: boolean): Plan {
  const start = cell ? 'bat.pos' : 'x.b'
  const end = cell ? 'bat.neg' : 'bat.neg'
  const load: Plan =
    out.kind === 'lamp'
      ? out.ohms === 0
        ? { roles: { led: { type: 'led', color: out.color } }, nets: [[start, 'led.anode'], ['led.cathode', end]] }
        : { roles: { led: { type: 'led', color: out.color }, r: { type: 'resistor', ohms: out.ohms } }, nets: [[start, 'r.a'], ['r.b', 'led.anode'], ['led.cathode', end]] }
      : out.kind === 'bell'
        ? { roles: { bz: { type: 'buzzer' } }, nets: [[start, 'bz.pos'], ['bz.neg', end]] }
        : { roles: { m: { type: 'motor' } }, nets: [[start, 'm.a'], ['m.b', end]] }
  return cell
    ? { roles: { bat: { type: 'labcell' }, ...load.roles }, nets: load.nets }
    : { roles: { ...bat.roles, x: { type: 'lab' }, ...load.roles }, nets: [['bat.pos', 'x.a'], ...load.nets] }
}

export function lab(grade: number, x: LabSpec): BookMission {
  const cell = !!x.cell
  const [name, emoji, help] = x.part
  const plan = circuit(x.out, cell)
  const lamp = x.out.kind === 'lamp'
  const bare = x.out.kind === 'lamp' && x.out.ohms === 0
  const what = `${OUTS[x.out.kind]}${x.out.what ? ` (${x.out.what})` : ''}`
  const load = lamp ? (bare ? 'long leg of the LED, short leg' : 'resistor → long leg of the LED, short leg') : x.out.kind === 'bell' ? '+ of the buzzer, − of the buzzer' : 'motor, its other leg'
  const model: Lab = {
    part: { name, emoji, help },
    cell,
    problem: x.problem,
    guess: { question: x.guess[0], options: x.guess[1], answer: x.guess[2], why: x.guess[3] },
    start: x.start ?? {},
    controls: x.controls,
    step: x.step,
    wire: x.wire,
    say: x.say,
    draw: x.draw,
    model: x.model,
  }
  const did = (s: Status, i: number) => s.flags.includes(`exp${i}`)
  return {
    grade,
    play: [{ lab: { guess: x.guess[2] }, secs: 0.2 }, ...x.play.map(({ secs, ...set }): Act => ({ lab: set, secs: secs ?? 1 }))],
    guide: [stage(0, 0, plan)],
    mission: {
      id: x.id,
      title: x.title,
      parts: [...new Set(Object.values(plan.roles).map((r) => r.type))],
      requireResistor: true,
      explore: x.explore,
      lab: model,
      watch: Object.fromEntries(
        x.tests.map(([, , check], i) => [
          `exp${i}`,
          (s: Status) => s.running && !!s.lab && s.lab.guess >= 0 && (i === 0 || did(s, i - 1)) && check(s.lab, { on: s.facts.includes('labOn'), status: s }),
        ]),
      ),
      steps: [
        {
          label: cell ? `Build: ${name} → ${what}` : `Build: battery → ${name} → ${what}`,
          hint: cell
            ? `Add the ${name} ${emoji}: it makes the electricity here. Wire its + → ${load} → its − leg.`
            : `Make one loop: battery + → ${name} ${emoji} → ${load} → battery −.`,
          check: (s) => s.facts.includes('labWired'),
        },
        { label: 'Make your guess', hint: `Open 🔬 Experiment and choose what you think will happen. A wrong guess is fine: that is how we learn!`, check: (s) => (s.lab?.guess ?? -1) >= 0 },
        ...x.tests.map(([label, hint], i) => ({ label, hint: `In 🔬 Experiment: ${hint}`, check: (s: Status) => did(s, i) })),
      ],
      lesson: {
        title: x.learn[0][0],
        slides: x.learn.map(([title, text, state]) => ({ title, text, scene: 'loop' as const, lab: { lab: model, state } })),
        quiz: [{ question: x.ask[0], options: x.ask[1], answer: x.ask[2], explain: x.ask[3] }],
      },
    },
  }
}

export { firstState }
