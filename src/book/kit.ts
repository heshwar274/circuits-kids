import type { LessonData, Mission, Status } from '../missions'
import { bat, buzzerOn, i2c, ledOn, lightInto, module3, plan, stage, uno, esp } from '../plans'
import type { Guide, Plan } from '../plans'
import { makeProgram } from '../program'
import type { Cond, MathOp, Program, Value } from '../program'
import type { LabState } from '../lab/types'
import type { LedColor, PartType, Room } from '../store'
import type { WorldKind } from '../worlds'

// ======================================================================
// A small kit for the school-book missions (class6.ts … class10.ts).
// One spec gives everything a mission needs: its steps and hints, its wiring plan (💡 Help me),
// a working program, its lesson, and how the automatic test plays it.
// ======================================================================

// what the test does after Start, one thing after the other (secs: how long it then waits, 1.5 if not given)
export type Act = { room?: Partial<Room>; light?: number; press?: string | null; knob?: number; knob2?: number; switches?: number; ohms?: number[]; lab?: LabState; phone?: { switches?: Record<string, boolean>; holds?: Record<string, boolean>; sliders?: Record<string, number> }; secs?: number }

export type BookMission = {
  grade: number
  mission: Mission
  guide: Guide
  program?: Program
  world?: { kind: WorldKind; night?: boolean }
  play: Act[]
}

// ---------- looking at the board ----------
export const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
export const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
export const runs = (s: Status, ...f: string[]) => now(s, 'codeRunning', ...f)
const numbers = (s: Status, prefix: string) => s.facts.filter((x) => x.startsWith(prefix)).map((x) => Number(x.slice(prefix.length)))
// a measured number right now: nowIs(s, 'temp') = the room's temperature
export const nowIs = (s: Status, what: 'temp' | 'dist' | 'light' | 'gas' | 'magnet' | 'soil' | 'knob') => numbers(s, `${what}Now:`)[0] ?? 0
export const shown = (s: Status) => numbers(s, 'lcdNum:') // every number on the screen
export const shows = (s: Status, ...n: number[]) => runs(s, 'powered:display') && n.every((x) => shown(s).includes(x))
// a number on the screen is (almost) this one: a sensor may read 19.9 for 20
export const near = (s: Status, n: number, by = 1) => runs(s, 'powered:display') && shown(s).some((x) => Math.abs(x - n) <= by)
export const word = (s: Status, ...w: string[]) => runs(s, 'powered:display') && w.every((x) => now(s, `lcdWord:${x}`))
export const angle = (s: Status) => (now(s, 'powered:servo') ? (numbers(s, 'servo:')[0] ?? -1) : -1)
export const speed = (s: Status) => numbers(s, 'speed:')[0] ?? 0
export const litNow = (s: Status) => numbers(s, 'litCount:')[0] ?? 0
export const dark = (s: Status) => runs(s) && !now(s, 'lit')
export const quiet = (s: Status) => runs(s) && !now(s, 'sound')
export const held = (s: Status) => s.facts.some((x) => x.startsWith('press:'))

// ---------- writing programs ----------
type V = number | string | Value // a number, the name of a variable, or a value block
type S = Parameters<typeof makeProgram>[1][number]
const val = (v: V): Value => (typeof v === 'number' ? { k: 'num', n: v } : typeof v === 'string' ? { k: 'var', name: v } : v)
export const read = (pin: string): Value => ({ k: 'analog', pin })
export const temp = (pin = 'A0'): Value => ({ k: 'temp', pin })
export const dist = (trig = 'D9', echo = 'D10'): Value => ({ k: 'dist', trig, echo })
export const random = (min: number, max: number): Value => ({ k: 'random', min, max })
export const seconds: Value = { k: 'time' }
export const card: Value = { k: 'card' }

const cmp = (a: V, op: '<' | '>' | '=' | '≠', b: V): Cond => ({ k: 'cmp', a: val(a), op, b: val(b) })
export const lt = (a: V, b: V) => cmp(a, '<', b)
export const gt = (a: V, b: V) => cmp(a, '>', b)
export const eq = (a: V, b: V) => cmp(a, '=', b)
export const pressed = (pin: string): Cond => ({ k: 'pressed', pin })
export const high = (pin: string): Cond => ({ k: 'high', pin })

export const on = (pin: string): S => ({ t: 'write', pin, on: true })
export const off = (pin: string): S => ({ t: 'write', pin, on: false })
export const pwm = (pin: string, v: V): S => ({ t: 'pwm', pin, value: val(v) })
export const wait = (s: V): S => ({ t: 'wait', secs: val(s) })
export const repeat = (times: V, ...body: S[]): S => ({ t: 'repeat', times: val(times), body })
export const when = (cond: Cond, yes: S[], no?: S[]): S => ({ t: 'if', cond, body: yes, else: no })
export const set = (name: string, a: V, op: MathOp | null = null, b: V = 0): S => ({ t: 'set', name, a: val(a), op, b: val(b) })
export const add = (name: string, by: V): S => ({ t: 'change', name, by: val(by) })
export const print = (text: string, v?: V): S => ({ t: 'print', text, value: v === undefined ? null : val(v) })
export const tone = (pin: string, hz: V): S => ({ t: 'tone', pin, freq: val(hz) })
export const hush = (pin: string): S => ({ t: 'noTone', pin })
export const turn = (pin: string, deg: V): S => ({ t: 'servo', pin, angle: val(deg) })
export const lcd = (line: 1 | 2, text: string, v?: V): S => ({ t: 'lcd', line, text, value: v === undefined ? null : val(v) })
// if <cond> → the first pins ON and the others OFF, else → the other way round
export const choose = (cond: Cond, yes: string[], no: string[] = []) => when(cond, [...yes.map(on), ...no.map(off)], [...yes.map(off), ...no.map(on)])

// ---------- the pieces of a circuit: each one is a wiring step ----------
export type Piece = { parts: PartType[]; plan: Plan; label: string; hint: string; ok: (s: Status) => boolean; add?: boolean }

const pinName = (pin: string) => (pin.startsWith('D') ? `pin ${pin.slice(1)}` : pin)
const NAMES: Partial<Record<PartType, [name: string, emoji: string, out: string]>> = {
  temp: ['temperature sensor', '🌡️', 'OUT'],
  pir: ['motion sensor', '🚶', 'OUT'],
  soil: ['soil sensor', '🌱', 'OUT'],
  touch: ['touch sensor', '👆', 'OUT'],
  flame: ['flame sensor', '🔥', 'DO'],
  tilt: ['tilt sensor', '↗️', 'OUT'],
  irsensor: ['IR obstacle sensor', '🚧', 'OUT'],
  gas: ['gas sensor', '💨', 'AO'],
  probes: ['test probes', '🔬', 'AO'],
  hall: ['magnet sensor', '🧭', 'AO'],
}
export const sensor = (type: PartType, pin: string, called?: string): Piece => {
  const [name, emoji, out] = NAMES[type]!
  return {
    parts: [type],
    plan: module3('sensor' + (type === 'gas' ? '2' : ''), type, pin),
    label: `Power the ${called ?? name}, ${out} → ${pinName(pin)}`,
    hint: `Add the ${name} ${emoji}. Wire VCC → 5V, GND → GND, ${out} → ${pinName(pin)}.`,
    ok: (s) => now(s, `powered:${type}`),
  }
}
export const distance = (trig = 'D9', echo = 'D10'): Piece => ({
  parts: ['distance'],
  plan: { roles: { sonar: { type: 'distance' } }, nets: [['sonar.vcc', 'B.PWR'], ['sonar.gnd', 'B.GND'], ['sonar.trig', `B.${trig}`], ['sonar.echo', `B.${echo}`]] },
  label: `Power the distance sensor, TRIG → ${pinName(trig)}, ECHO → ${pinName(echo)}`,
  hint: `Add the distance sensor 📏. VCC → the power pin, GND → GND, TRIG → ${pinName(trig)}, ECHO → ${pinName(echo)}.`,
  ok: (s) => now(s, 'powered:distance'),
})
export const screen: Piece = {
  parts: ['display'],
  plan: i2c('screen', 'display'),
  label: 'Power the screen, SDA → A4, SCL → A5',
  hint: 'Add the screen 📺. Wire VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
  ok: (s) => now(s, 'powered:display'),
}
export const cardReader: Piece = {
  parts: ['rfid'],
  plan: i2c('reader', 'rfid'),
  label: 'Power the card reader, SDA → A4, SCL → A5',
  hint: 'Add the card reader 💳. Wire VCC → 5V, GND → GND, SDA → A4, SCL → A5. (The screen can share A4 and A5 with it.)',
  ok: (s) => now(s, 'powered:rfid'),
}
export const servo = (pin: string, what: string): Piece => ({
  parts: ['servo'],
  plan: module3('servo', 'servo', pin, 'sig'),
  label: `Power the servo (${what}), SIG → ${pinName(pin)}`,
  hint: `Add the servo 🦾: it is ${what}. Wire VCC → 5V, GND → GND, SIG → ${pinName(pin)}.`,
  ok: (s) => now(s, 'powered:servo'),
})
export const buzzer = (pin: string): Piece => ({
  parts: ['buzzer'],
  plan: buzzerOn(pin),
  label: `Wire the buzzer to ${pinName(pin)}`,
  hint: `Add a buzzer 🔔: + → ${pinName(pin)}, − → GND.`,
  ok: (s) => now(s, 'buzzerWired'),
})
type Lamp = [pin: string, color: LedColor, what?: string]
// `more`: LEDs wired in an earlier piece (the check counts them all)
export const leds = (list: Lamp[], more = 0): Piece => ({
  parts: ['led', 'resistor'],
  plan: plan(...list.map(([pin, color], i) => ledOn(pin, `led${i + 1 + more}`, `r${i + 1 + more}`, color))),
  label:
    list.length === 1
      ? `Wire ${list[0][2] ? `${list[0][2]} (a ${list[0][1]} LED)` : `a ${list[0][1]} LED`} to ${pinName(list[0][0])}`
      : `Wire ${list.length} LEDs: ${list.map(([pin, color, what]) => `${color}${what ? ` (${what})` : ''} → ${pin.replace('D', '')}`).join(', ')}`,
  hint: `${list.length === 1 ? 'The LED goes' : 'Each LED goes'} like this: pin → resistor → long leg, short leg → GND. Tap an LED to change its colour.`,
  ok: (s) => now(s, `ledsWired:${list.length + more}`),
})
export const buttons = (list: [pin: string, what: string][]): Piece => ({
  parts: ['button'],
  plan: plan(...list.map(([pin], i): Plan => ({ roles: { [`btn${i + 1}`]: { type: 'button' } }, nets: [[`B.${pin}`, `btn${i + 1}.a`], [`btn${i + 1}.b`, 'B.GND']] }))),
  label: list.length === 1 ? `Wire the button (${list[0][1]}) to ${pinName(list[0][0])}` : `Wire ${list.length} buttons: ${list.map(([pin, what]) => `${what} → ${pin.slice(1)}`).join(', ')}`,
  hint: `${list.length === 1 ? 'One side of the button' : 'One side of each button'} goes to its pin (${list.map(([pin]) => pin.slice(1)).join(', ')}), the other side to GND.`,
  ok: (s) => now(s, `buttonsToPin:${list.length}`),
})
export const knob = (pin: string, what: string, role = 'pot'): Piece => ({
  parts: ['pot'],
  plan: { roles: { [role]: { type: 'pot' } }, nets: [[`${role}.a`, 'B.GND'], [`${role}.b`, 'B.PWR'], [`${role}.w`, `B.${pin}`]] },
  label: `Wire the knob (${what}) to ${pin}`,
  hint: `Add a knob 🎛️. One outer leg → GND, the other outer leg → 5V, the middle leg → ${pin}.`,
  ok: (s) => now(s, 'potToAnalog'),
})
export const lightSensor = (pin = 'A0'): Piece => ({
  parts: ['ldr', 'resistor'],
  plan: lightInto(pin, 'rl'),
  label: `Wire the light sensor to ${pin}`,
  hint: `5V → light sensor → ${pin}, and a 10kΩ resistor from ${pin} to GND. More light gives a bigger number.`,
  ok: (s) => now(s, 'ldrToAnalog'),
})
// a battery motor, switched (and slowed down) by a pin through a transistor
// `more`: motors wired in an earlier piece (the check counts them all)
export const motor = (pin: string, what: string, more = 0): Piece => ({
  parts: ['battery', 'motor', 'transistor', 'resistor'],
  plan: plan(bat, {
    roles: { m: { type: 'motor' }, tr: { type: 'transistor' }, rb: { type: 'resistor', ohms: 1000 } },
    nets: [['bat.pos', 'm.a'], ['m.b', 'tr.c'], ['tr.e', 'bat.neg', 'B.GND'], [`B.${pin}`, 'rb.a'], ['rb.b', 'tr.base']],
  }),
  label: `Wire the motor (${what}) with a transistor on ${pinName(pin)}`,
  hint: `Battery + → motor → C of the transistor. E → battery − and also to GND. ${pinName(pin)} → 1kΩ resistor → B.`,
  ok: (s) => now(s, 'motorWired') && (!more || now(s, `motorsWired:${more + 1}`)),
})
const viaRelay = (pin: string, parts: PartType[], load: Plan, label: string, hint: string, ok: string): Piece => ({
  parts: ['relay', 'battery', ...parts],
  plan: plan(bat, module3('relay', 'relay', pin, 'in'), load),
  label,
  hint: `Relay: VCC → 5V, GND → GND, IN → ${pinName(pin)}. Then battery + → COM. ${hint}`,
  ok: (s) => now(s, 'relayWired', ok),
})
export const pump = (pin: string): Piece =>
  viaRelay(pin, ['pump'], { roles: { pump: { type: 'pump' } }, nets: [['bat.pos', 'relay.com'], ['relay.no', 'pump.a'], ['pump.b', 'bat.neg']] }, `Wire the pump with a relay on ${pinName(pin)}`, 'NO → pump, and the pump’s other leg → battery −.', 'motorWired')
export const relayMagnet = (pin: string): Piece =>
  viaRelay(pin, ['emagnet'], { roles: { mag: { type: 'emagnet' } }, nets: [['bat.pos', 'relay.com'], ['relay.no', 'mag.a'], ['mag.b', 'bat.neg']] }, `Wire the electromagnet with a relay on ${pinName(pin)}`, 'NO → electromagnet, and its other leg → battery −.', 'motorWired')
// a heater we can see: the relay switches a red LED on the battery (and the mission has heater: true)
export const heater = (pin: string, what = 'heater'): Piece =>
  viaRelay(
    pin,
    ['led', 'resistor'],
    { roles: { hot: { type: 'led', color: 'red' }, rh: { type: 'resistor' } }, nets: [['bat.pos', 'relay.com'], ['relay.no', 'rh.a'], ['rh.b', 'hot.anode'], ['hot.cathode', 'bat.neg']] },
    `Wire the ${what} with a relay on ${pinName(pin)}`,
    'NO → resistor → long leg of a red LED, short leg → battery −. The red LED shows when the heater is on.',
    'ledsWired:1',
  )
export const rgb = (r = 'D9', g = 'D10', b = 'D11'): Piece => ({
  parts: ['rgb', 'resistor'],
  plan: {
    roles: { rgb: { type: 'rgb' }, rr: { type: 'resistor' }, rg: { type: 'resistor' }, rb: { type: 'resistor' } },
    nets: [[`B.${r}`, 'rr.a'], ['rr.b', 'rgb.r'], [`B.${g}`, 'rg.a'], ['rg.b', 'rgb.g'], [`B.${b}`, 'rb.a'], ['rb.b', 'rgb.b'], ['rgb.gnd', 'B.GND']],
  },
  label: `Wire the RGB LED: red → ${r.slice(1)}, green → ${g.slice(1)}, blue → ${b.slice(1)}`,
  hint: 'Each colour leg gets its own resistor and pin. The long leg (−) goes to GND.',
  ok: (s) => now(s, 'rgbWired'),
})

// ---------- putting a mission together ----------
type Show = [label: string, hint: string, check: string[] | ((s: Status) => boolean)] // strings = moments that must have happened
type Scene = LessonData['slides'][number]['scene']
export type Spec = Pick<Mission, 'words' | 'materials' | 'heater' | 'lamp' | 'cards' | 'phone' | 'resistorValues'> & {
  id: string
  title: string
  board?: 'arduino' | 'esp32' | null // null = no board
  pieces: Piece[]
  code?: string // what the code must do (the coding step's label) …
  how?: string // … and how (its hint)
  needs?: string[] // blocks the code must use, e.g. 'if', 'lcd', 'v:temp' ('var' = set or change a variable)
  setup?: S[]
  loop?: S[]
  watch?: Mission['watch']
  tests: Show[]
  explore: [string, string, string]
  learn: [title: string, text: string, scene: Scene][]
  ask: [question: string, options: string[], answer: number, explain: string]
  world?: BookMission['world']
  play: Act[]
}

// the same pieces on an ESP32: power is 3V3, and the two I²C wires are pins 21 and 22
const onEsp = (p: Piece): Piece => {
  const text = (t: string) => t.replace(/\b5V\b/g, '3V3').replace(/\bA4\b/g, 'pin 21').replace(/\bA5\b/g, 'pin 22')
  const leg = (l: string) => (l === 'B.A4' ? 'B.D21' : l === 'B.A5' ? 'B.D22' : l)
  return { ...p, label: text(p.label), hint: text(p.hint), plan: { ...p.plan, nets: p.plan.nets.map((n) => n.map(leg)) } }
}

export function book(grade: number, given: Spec): BookMission {
  const board = given.board === undefined ? 'arduino' : given.board
  const x = board === 'esp32' ? { ...given, pieces: given.pieces.map(onEsp) } : given
  const parts = [...new Set<PartType>([...(board ? [board] : []), ...x.pieces.flatMap((p) => p.parts)])]
  const program = x.loop ? makeProgram(x.setup ?? [], x.loop) : undefined
  const steps: Mission['steps'] = x.pieces.map((p, i) => ({ label: p.label, hint: board && i === 0 ? `Put the ${board === 'esp32' ? 'ESP32' : 'Arduino'} on the board first. ${p.hint}` : p.hint, check: p.ok }))
  if (x.code) steps.push({ label: `Code: ${x.code}`, hint: `In 🧩 Code: ${x.how ?? x.code}`, check: (s) => now(s, 'code') && (x.needs ?? []).every((n) => (n === 'var' ? now(s, 'code:set') || now(s, 'code:change') : now(s, `code:${n}`))) })
  for (const [label, hint, check] of x.tests) steps.push({ label, hint, check: typeof check === 'function' ? check : (s) => ever(s, ...check) })
  const last = x.pieces.length - 1
  return {
    grade,
    program,
    world: x.world,
    play: x.play,
    guide: [stage(0, last, ...(board ? [board === 'esp32' ? esp : uno] : []), ...x.pieces.map((p) => p.plan))],
    mission: {
      id: x.id,
      title: x.title,
      parts,
      requireResistor: true,
      resistorValues: x.resistorValues,
      explore: x.explore,
      steps,
      watch: x.watch,
      lesson: {
        title: x.learn[0][0],
        slides: x.learn.map(([title, text, scene]) => ({ title, text, scene })),
        quiz: [{ question: x.ask[0], options: x.ask[1], answer: x.ask[2], explain: x.ask[3] }],
      },
      words: x.words,
      materials: x.materials,
      heater: x.heater,
      lamp: x.lamp,
      cards: x.cards,
      phone: x.phone,
    },
  }
}

// ---------- quizzes: a question on the screen, one button for each answer ----------
// pins 2, 3 and 4 = answers 1, 2 and 3. Green LED on 13 = right, red LED on 12 = wrong.
type Quiz = { id: string; title: string; answers: string[]; items: [text: string, answer: number][]; why: string } & Pick<Spec, 'explore' | 'learn' | 'ask'>
export function quiz(grade: number, q: Quiz): BookMission {
  const pins = q.answers.map((_, i) => `D${i + 2}`)
  const key = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? []
  const asked = (s: Status) => q.items.find(([text]) => word(s, ...key(text)))
  const rightPin = (s: Status) => `press:D${(asked(s)?.[1] ?? 99) + 1}`
  const first = q.items[0]
  const wrongFirst = first[1] === 1 ? 2 : 1
  return book(grade, {
    id: q.id,
    title: q.title,
    pieces: [screen, buttons(q.answers.map((a, i) => [pins[i], a])), leds([['D13', 'green', 'right'], ['D12', 'red', 'wrong']])],
    code: 'show a question, check the button',
    how: `Keep the question’s number in a variable (start at 0). Show its word on line 1 and put the right answer (1 to ${pins.length}) in another variable. If a button is pressed, compare: right → green LED and the next question, wrong → red LED.`,
    needs: ['lcd', 'if', 'set', 'c:pressed'],
    loop: [
      ...q.items.map(([text, a], i) => when(eq('q', i), [lcd(1, text), set('answer', a)])),
      lcd(2, q.why),
      set('pick', 0),
      ...pins.map((p, i) => when(pressed(p), [set('pick', i + 1)])),
      when(gt('pick', 0), [
        when(eq('pick', 'answer'), [on('D13'), wait(1), off('D13'), add('q', 1)], [on('D12'), wait(1), off('D12')]),
        when(gt('q', q.items.length - 1), [set('q', 0)]),
      ]),
    ],
    watch: {
      right: (s) => !!asked(s) && now(s, 'lit:green', rightPin(s)) && !now(s, 'lit:red'),
      wrong: (s) => !!asked(s) && now(s, 'lit:red') && held(s) && !now(s, rightPin(s)) && !now(s, 'lit:green'),
    },
    tests: [
      ['A right answer lights the green LED', 'Press Start, read the screen and hold the button of the right answer for a moment.', ['right']],
      ['A wrong answer lights the red LED', 'Now answer wrongly on purpose: hold a wrong button for a moment.', ['wrong']],
    ],
    explore: q.explore,
    learn: q.learn,
    ask: q.ask,
    play: [{ secs: 0.5 }, { press: `D${wrongFirst + 1}`, secs: 0.5 }, { press: null }, { press: `D${first[1] + 1}`, secs: 0.5 }, { press: null }],
  })
}
