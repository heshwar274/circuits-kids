import type { LessonData, Mission, QuizQuestion } from './missions'
import { makeProgram } from './program'
import type { Program } from './program'
import { TERMINALS } from './store'
import type { LedColor, Part, Wire } from './store'
import { plugsOf, stripOf } from './breadboard'

// ======================================================================
// 🔬 Must try: after a mission works, the student does 3 small experiments (guess, do it, see why).
// 🧠 What if?: then a quiz of 5 questions, each with a picture.
// Every experiment and every picture is a small circuit in data, so `npm run test:whatif` can build it,
// run it and prove that the answer is right. Change a text or a circuit here: run that test again.
// ======================================================================

type Link = 'led' | 'turned' | 'gap' | number // turned = the LED the wrong way round, gap = a wire fell off, number = a resistor (Ω)
// A little circuit in one loop: from the power through the links and back
export type Setup = {
  volts?: number // a battery …
  pin?: string // … or this pin of an Arduino, with this program
  program?: Program
  chain: Link[]
  color?: LedColor
}
export type Ending = 'bright' | 'soft' | 'dark' | 'pop' | 'blink' | 'on' // on = a board's LED that never seems to go off
export type WhatIf = Setup & { then: Ending }

export type Change = { volts?: number; ohms?: number; turn?: true; program?: Program }
export type Try = {
  title: string
  ask: string // the guess
  options: string[]
  answer: number
  todo: string
  hint: string // after 20 seconds
  why: string // after they have seen it
  change: Change
  then: Ending
}
export type Tries = { start: Setup; list: Try[] }

// the picture of an experiment: the mission's circuit with the change in it
export const pictureOf = (start: Setup, t: Try): WhatIf => ({
  ...start,
  ...(t.change.volts && { volts: t.change.volts }),
  ...(t.change.program && { program: t.change.program }),
  chain: start.chain.map((l) => (typeof l === 'number' ? (t.change.ohms ?? l) : l === 'led' && t.change.turn ? 'turned' : l)),
  then: t.then,
})

// ---------- blinking ----------
const D = 'D13'
const ON = { t: 'write', pin: D, on: true } as const
const OFF = { t: 'write', pin: D, on: false } as const
const wait = (n: number) => ({ t: 'wait', secs: { k: 'num', n } }) as const
const blink = (yes: number, no = yes) => makeProgram([], [ON, wait(yes), OFF, wait(no)])
const withoutLastWait = makeProgram([], [ON, wait(1), OFF])

// how long the light is on and off in one round of the loop (seconds)
export function beatOf(program: Program): { on: number; off: number } {
  const sum = { on: 0, off: 0 }
  let lit = false
  for (const s of program.loop) {
    if (s.t === 'write') lit = s.on
    if (s.t === 'wait' && s.secs.k === 'num') sum[lit ? 'on' : 'off'] += s.secs.n
  }
  return sum
}
const near = (seen: number, want: number) => Math.abs(seen - want) <= Math.max(0.12, want * 0.25)

// ---------- has the student really done it? ----------
export type Seen = {
  parts: Part[]
  running: boolean
  lit: boolean
  burnt: boolean
  turned: boolean // the push on the LED goes the wrong way
  hasOff: boolean // the program also switches the pin off
  waits: number
  beat: { on: number; off: number } // the last flash and the last dark time, in seconds
}
export function isDone(t: Try, s: Seen): boolean {
  if (!s.running) return false
  const { volts, ohms, turn, program } = t.change
  if (volts && !s.parts.every((p) => p.type !== 'battery' || (p.volts ?? 9) === volts)) return false
  if (ohms && !s.parts.every((p) => p.type !== 'resistor' || (p.ohms ?? 330) === ohms)) return false
  if (turn) return s.turned && !s.lit
  if (program) {
    const want = beatOf(program)
    if (t.then === 'on') return s.lit && s.hasOff && s.waits === 1
    return near(s.beat.on, want.on) && near(s.beat.off, want.off)
  }
  return t.then === 'pop' ? s.burnt : t.then === 'dark' ? !s.lit && !s.burnt : s.lit
}
// watch it this long (seconds) before Volt explains
export const watchTime = (t: Try) => (t.then === 'on' ? 3.5 : t.change.program ? Math.max(2, beatOf(t.change.program).on + beatOf(t.change.program).off) : 2)

// 🔄 the LED the other way round: each wire goes to the other leg. In a breadboard the LED itself is turned in its holes.
export function turnLeds(parts: Part[], wires: Wire[]): { parts: Part[]; wires: Wire[] } {
  const isLed = new Set(parts.filter((p) => p.type === 'led').map((p) => p.id))
  const other = (r: Wire['from']) => (isLed.has(r.partId) ? { ...r, term: r.term === 'anode' ? 'cathode' : 'anode' } : r)
  const strips = (all: Part[], id: number) => Object.fromEntries(plugsOf(all).filter((x) => x.leg.partId === id).map((x) => [x.leg.term, stripOf(x.hole.term)]))
  const next = parts.map((p) => {
    if (p.type !== 'led') return p
    const was = strips(parts, p.id)
    if (Object.keys(was).length < TERMINALS.led.length) return p
    // turned half round, then pushed down until the legs stand in each other's groups again
    for (let dy = 0; dy <= 260; dy += 2)
      for (const sign of [1, -1]) {
        const q = { ...p, rotation: ((p.rotation ?? 0) + 180) % 360, y: p.y + dy * sign }
        const is = strips(parts.map((x) => (x.id === p.id ? q : x)), p.id)
        if (is.anode === was.cathode && is.cathode === was.anode) return q
      }
    return p
  })
  return { parts: next, wires: wires.map((w) => ({ ...w, from: other(w.from), to: other(w.to) })) }
}

// ---------- the 3 sample missions ----------

const LOOP: Setup = { volts: 9, chain: ['led', 330] }
const BOARD: Setup = { pin: D, program: blink(1), chain: [330, 'led'] }

type Content = { tries: Tries; quiz: QuizQuestion[]; explore: string[] }
const CONTENT: Record<string, Content> = {
  protect: {
    explore: ['Tap the LED and pick a new colour. Is a blue one just as bright?', 'Try 6 V, and then find a resistor that makes the LED bright again.', 'Add a second LED to the loop. What happens to the light?'],
    tries: {
      start: LOOP,
      list: [
        {
          title: 'A weaker battery',
          ask: 'You change the battery from 9 V to 3 V. What will the LED do?',
          options: ['Glow brighter', 'Glow softer', 'Stay the same'],
          answer: 1,
          todo: 'Tap the battery and pick 3 V. Then press Start.',
          hint: 'Tap the battery on the board. A box opens with 3 V, 6 V and 9 V.',
          why: 'Fewer volts push less. Less current flows, so the light is softer.',
          change: { volts: 3 },
          then: 'soft',
        },
        {
          title: 'A small resistor',
          ask: 'You change the resistor from 330 Ω to only 100 Ω. What will the LED do?',
          options: ['Pop', 'Glow softer', 'Stay the same'],
          answer: 0,
          todo: 'Tap the resistor and pick 100 Ω. Then press Start.',
          hint: 'Tap the resistor on the board. A box opens with all the sizes. 100 Ω is the smallest one.',
          why: 'A small resistor lets too much current through. The LED gets too hot and pops.',
          change: { ohms: 100 },
          then: 'pop',
        },
        {
          title: 'A very big resistor',
          ask: 'Now a very big resistor: 10 kΩ. What will the LED do?',
          options: ['Glow brighter', 'Pop', 'Stay dark'],
          answer: 2,
          todo: 'Tap the resistor and pick 10 kΩ. Then press Start.',
          hint: 'Tap the resistor on the board. 10 kΩ is the biggest size in the box.',
          why: 'A very big resistor lets almost no current through. It is too little to see any light.',
          change: { ohms: 10000 },
          then: 'dark',
        },
      ],
    },
    quiz: [
      {
        question: 'The LED and the resistor swap places. What happens?',
        options: ['The LED pops', 'The LED still glows', 'The LED stays dark'],
        answer: 1,
        explain: 'It is one loop, so the same current goes through both. The resistor protects the LED from either side.',
        pic: { volts: 9, chain: [330, 'led'], then: 'bright' },
      },
      {
        question: 'You take the resistor out and put a plain wire there. What happens?',
        options: ['The LED glows softer', 'Nothing changes', 'The LED pops'],
        answer: 2,
        explain: 'Now nothing slows the current. Too much rushes through the LED.',
        pic: { volts: 9, chain: ['led'], then: 'pop' },
      },
      {
        question: 'One wire falls off the resistor. What happens?',
        options: ['The LED goes dark', 'The LED glows softer', 'The LED pops'],
        answer: 0,
        explain: 'The loop has a gap. Electricity needs a full loop, so nothing flows at all.',
        pic: { volts: 9, chain: ['led', 330, 'gap'], then: 'dark' },
      },
      {
        question: 'The two legs of the LED are swapped. What happens?',
        options: ['The LED glows in another colour', 'The LED stays dark', 'The LED glows softer'],
        answer: 1,
        explain: 'An LED is a one-way street. The current can only go in at the long leg.',
        pic: { volts: 9, chain: ['turned', 330], then: 'dark' },
      },
      {
        question: 'You use a 6 V battery and keep the 330 Ω resistor. What happens?',
        options: ['The LED pops', 'The LED stays dark', 'The LED glows, but softer than with 9 V'],
        answer: 2,
        explain: '6 volts push less than 9 volts, but still enough to see the light.',
        pic: { volts: 6, chain: ['led', 330], then: 'soft' },
      },
    ],
  },

  blink: {
    explore: ['Look at the board: the little light marked L blinks too. It is wired to pin 13 inside!', 'Make a heartbeat: two quick flashes, then a long wait.', 'Open the ✍️ Code tab. Can you find digitalWrite and delay?'],
    tries: {
      start: BOARD,
      list: [
        {
          title: 'Short waits',
          ask: 'You change both waits from 1 second to 0.2 seconds. How will it blink?',
          options: ['Slower', 'Faster', 'The same'],
          answer: 1,
          todo: 'Open the code and make both waits 0.2 seconds. Then press Start.',
          hint: 'Tap 🧩 Code. Tap the number in each wait block and type 0.2. If it is running, press Stop first.',
          why: 'The board waits less between ON and OFF, so it blinks faster.',
          change: { program: blink(0.2) },
          then: 'blink',
        },
        {
          title: 'Two different waits',
          ask: 'Now ON for 2 seconds and OFF for 0.2 seconds. What will you see?',
          options: ['Short light, long dark', 'Light and dark for the same time', 'Long light, short dark'],
          answer: 2,
          todo: 'Make the first wait 2 seconds and the last wait 0.2 seconds. Then press Start.',
          hint: 'The wait after ON is how long it shines: 2. The wait after OFF is how long it is dark: 0.2.',
          why: 'The first wait is the light time. The second wait is the dark time. They can be different.',
          change: { program: blink(2, 0.2) },
          then: 'blink',
        },
        {
          title: 'Turn the LED around',
          ask: 'You turn the LED around, so its legs are swapped. What will it do?',
          options: ['Stay dark', 'Blink as before', 'Blink faster'],
          answer: 0,
          todo: 'Tap the LED and press 🔄 Turn around. Then press Start.',
          hint: 'Tap the LED on the board. The 🔄 Turn around button is in the box that opens.',
          why: 'An LED is a one-way street. The current can only go in at the long leg.',
          change: { turn: true },
          then: 'dark',
        },
      ],
    },
    quiz: [
      {
        question: 'The resistor and the LED swap places. What happens?',
        options: ['It still blinks', 'It stays dark', 'The LED pops'],
        answer: 0,
        explain: 'Surprise! It is one loop, so the same current goes through both. The order does not matter.',
        pic: { pin: D, program: blink(1), chain: ['led', 330], then: 'blink' },
      },
      {
        question: 'The wire moves to pin 12, but the code still says pin 13. What does your LED do?',
        options: ['It blinks as before', 'It stays on all the time', 'It stays dark'],
        answer: 2,
        explain: 'The code only switches pin 13. Nobody tells pin 12 to do anything. The wire and the code must use the same pin.',
        pic: { pin: 'D12', program: blink(1), chain: [330, 'led'], then: 'dark' },
      },
      {
        question: 'The last wait is taken away. What do your eyes see?',
        options: ['It blinks twice as fast', 'It looks as if it is always on', 'It stays dark'],
        answer: 1,
        explain: 'It goes off, but the loop starts again and switches it on at once. Your eyes are too slow to see the dark moment.',
        pic: { pin: D, program: withoutLastWait, chain: [330, 'led'], then: 'on' },
      },
      {
        question: 'Both waits are 0.1 second instead of 1 second. How much faster does it blink?',
        options: ['2 times as fast', '5 times as fast', '10 times as fast'],
        answer: 2,
        explain: 'Ten waits of 0.1 second fit into 1 second. So it blinks 10 times as fast.',
        pic: { pin: D, program: blink(0.1), chain: [330, 'led'], then: 'blink' },
      },
      {
        question: 'The two legs of the LED are swapped. What happens?',
        options: ['It blinks the other way round', 'It stays dark', 'It blinks as before'],
        answer: 1,
        explain: 'The code still runs, but the current cannot pass the LED from the wrong side.',
        pic: { pin: D, program: blink(1), chain: [330, 'turned'], then: 'dark' },
      },
    ],
  },

  'a6-1a': {
    explore: ['Tap the LED and choose your favourite colour.', 'Make two short flashes, then a long dark time.', 'Look at the board: the little light marked L blinks too!'],
    tries: {
      start: BOARD,
      list: [
        {
          title: 'Long waits',
          ask: 'You change both waits from 1 second to 2 seconds. How will it blink?',
          options: ['Slower', 'Faster', 'Brighter'],
          answer: 0,
          todo: 'Open the code and make both waits 2 seconds. Then press Start.',
          hint: 'Tap 🧩 Code. Tap the number in each wait block and type 2. If it is running, press Stop first.',
          why: 'The board waits longer between ON and OFF, so it blinks slower.',
          change: { program: blink(2) },
          then: 'blink',
        },
        {
          title: 'Two different waits',
          ask: 'Now ON for 3 seconds and OFF for 0.2 seconds. What will you see?',
          options: ['Short light, long dark', 'Long light, short dark', 'Light and dark for the same time'],
          answer: 1,
          todo: 'Make the first wait 3 seconds and the last wait 0.2 seconds. Then press Start.',
          hint: 'The wait after ON is how long it shines: 3. The wait after OFF is how long it is dark: 0.2.',
          why: 'The first wait is the light time. The second wait is the dark time. They can be different.',
          change: { program: blink(3, 0.2) },
          then: 'blink',
        },
        {
          title: 'One wait is missing',
          ask: 'You take the last wait away. What will your eyes see?',
          options: ['It stays dark', 'It blinks twice as fast', 'It looks as if it is always on'],
          answer: 2,
          todo: 'Delete the last wait block with its ✕. Then press Start.',
          hint: 'Tap 🧩 Code. The last wait stands under OFF. Tap the ✕ on it. Keep the other three blocks.',
          why: 'It goes off, but the loop switches it on again at once. Your eyes are too slow to see the dark moment.',
          change: { program: withoutLastWait },
          then: 'on',
        },
      ],
    },
    quiz: [
      {
        question: 'The red LED is swapped for a green one. The code stays the same. What happens?',
        options: ['It blinks green, just as fast', 'It blinks green, but slower', 'It stays dark'],
        answer: 0,
        explain: 'The code only switches the pin on and off. It does not know which colour is there.',
        pic: { pin: D, program: blink(1), chain: [330, 'led'], color: 'green', then: 'blink' },
      },
      {
        question: 'The first wait is taken away, not the last one. What do your eyes see?',
        options: ['It looks as if it is always on', 'It blinks as before', 'It stays dark'],
        answer: 2,
        explain: 'It goes on, and off again at once. The light is much too short for your eyes. Then it waits in the dark.',
        pic: { pin: D, program: makeProgram([], [ON, OFF, wait(1)]), chain: [330, 'led'], then: 'dark' },
      },
      {
        question: 'Both waits are half a second instead of 1 second. How does it blink?',
        options: ['Half as fast', 'Twice as fast', 'The same'],
        answer: 1,
        explain: 'Half the waiting means twice as many flashes in the same time.',
        pic: { pin: D, program: blink(0.5), chain: [330, 'led'], then: 'blink' },
      },
      {
        question: 'The wire to GND falls off. What happens?',
        options: ['It blinks softer', 'It stays dark', 'It blinks as before'],
        answer: 1,
        explain: 'Electricity needs a way back to the board. Without that wire there is a gap, so nothing flows.',
        pic: { pin: D, program: blink(1), chain: [330, 'led', 'gap'], then: 'dark' },
      },
      {
        question: 'You change the order: first OFF and wait, then ON and wait. What happens?',
        options: ['It stays dark', 'It stays on all the time', 'It still blinks'],
        answer: 2,
        explain: 'The loop goes round and round. It only starts with the dark part, then it blinks just the same.',
        pic: { pin: D, program: makeProgram([], [OFF, wait(1), ON, wait(1)]), chain: [330, 'led'], then: 'blink' },
      },
    ],
  },
}

export const MUST_TRY_IDS = Object.keys(CONTENT)

// puts the experiments and the quiz into a mission (used by path.ts)
export function withTries(m: Mission): Mission {
  const c = CONTENT[m.id]
  if (!c) return m
  const lesson: LessonData = { ...m.lesson, quiz: c.quiz }
  return { ...m, tries: c.tries, explore: c.explore, lesson }
}

// ---------- how many experiments are done (kept on this device, so an Exit in the middle loses nothing) ----------
const keyOf = (player: string) => `ck-tries-${player}`
const read = (player: string): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(keyOf(player)) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}
export const triesDone = (player: string, id: string) => read(player)[id] ?? 0
export function keepTries(player: string, id: string, n: number) {
  try {
    localStorage.setItem(keyOf(player), JSON.stringify({ ...read(player), [id]: n }))
  } catch {
    // private browsing: they are only remembered while the page is open
  }
}
