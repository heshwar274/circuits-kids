import { plugsOf, stripJoins } from './breadboard'
import { CLOSED, OPEN } from './lab/types'
import type { Electric } from './lab/types'
import type { Part, Room, TerminalRef, Wire } from './store'
import { outPart } from './mySensors'
import { NEW_SENSORS, SENSOR_INPUTS, isNewSensor, sensorOutputs } from './sensors'
import { LED_COLORS, TERMINALS, DEFAULT_ROOM } from './store'
import { BOARDS, isBoard } from './board'
import type { BoardType } from './board'

export const MAX_SAFE_CURRENT = 0.025 // above 25 mA the LED burns out
export const FULL_BRIGHT_CURRENT = 0.02 // 20 mA = full brightness
const MIN_VISIBLE_CURRENT = 0.001 // below 1 mA the LED looks off
const LED_ON_RESISTANCE = 1 // a glowing LED behaves like its voltage drop plus about 1 Ω
const ACTIVE_CURRENT = 0.00001 // a resistor carrying more than 10 µA is "in use"
const SWITCH_ON_RESISTANCE = 0.01 // a closed switch is (almost) a plain wire
const SHORT_CURRENT = 1.5 // more than this from a battery, mostly not through LEDs = short circuit

// A buzzer works one way only (+ to −), like an LED: it needs about 1.5 V to start
// and then behaves like a 300 Ω load. Above 3 mA it is loud enough to hear.
export const BUZZER_VF = 1.5
const BUZZER_OHMS = 300
const BUZZER_MIN_CURRENT = 0.0025 // (a tone from a 3.3 V ESP32 pin is about 0.0029)
const BUZZER_FULL_CURRENT = 0.02

// A small DC motor (or water pump) is about a 25 Ω load. It needs 40 mA to turn and is at full speed at 250 mA.
const MOTOR_OHMS = 25
const MOTOR_MIN_CURRENT = 0.04
const MOTOR_FULL_CURRENT = 0.25

// A transistor (NPN): base → emitter is like a diode using 0.7 V.
// A tiny base current (over 0.05 mA) switches collector → emitter ON.
const BE_DROP = 0.7
const BE_OHMS = 10
const BASE_ON_CURRENT = 0.00005
const BASE_TOO_MUCH = 0.05 // more than 50 mA into the base: it needs a resistor
const CE_ON_OHMS = 0.5

// Microcontroller pins: an output pin is a little voltage source with about 25 Ω inside.
// More than 40 mA from one pin is too much (real pins get damaged).
const PIN_OHMS = 25
const PIN_MAX_CURRENT = 0.04
const POWER_PIN_OHMS = 0.5
const PULLUP_OHMS = 20000

// Modules (sensors, servo, screen, relay, robot car): the power they draw, and their inputs.
const MODULE_LOAD_OHMS = 1000
const MODULE_INPUT_OHMS = 100000
const MODULE_OUT_OHMS = 100
const MODULE_MIN_VOLTS = 2.5 // below this between vcc and gnd, a module is not powered

// The world around the circuit.
export type Environment = {
  light: number // 0 = dark, 1 = full sun
  room?: Room
  lab?: Electric // what the experiment part does right now (lab/types.ts)
  carDistance?: number // the robot car's own distance sensor (cm), read by the program through TRIG/ECHO
}

// A light sensor (LDR): about 400 Ω in full sun, about 100 kΩ in the dark.
export const ldrOhms = (light: number) => 400 * Math.pow(10, 2.4 * (1 - Math.min(1, Math.max(0, light))))

// What the program makes each pin of the (first) board do.
export type PinDrive = { mode: 'out'; duty: number } | { mode: 'pullup' }
export type BoardDrive = Map<string, PinDrive>

// sensors with an OUT pin that gives a voltage (the HC-SR04 distance sensor answers with timing instead)
const SENSOR_TYPES = ['temp', 'pir', 'sound', 'soil'] as const
const MODULE_TYPES = [...SENSOR_TYPES, 'mysensor', 'distance', 'servo', 'display', 'relay', 'car', 'labmod', 'labmod2', ...NEW_SENSORS] as string[]
const isSensor = (t: string) => (SENSOR_TYPES as readonly string[]).includes(t)

// a sensor's signal voltage, for a given supply voltage
function sensorVolts(type: string, supply: number, room: Room) {
  const clamp = (v: number) => Math.max(0, Math.min(supply, v))
  switch (type) {
    case 'temp':
      return clamp(0.5 + room.temp * 0.01) // TMP36: 0.5 V at 0 °C, +10 mV per °C
    case 'pir':
      return room.motion ? supply : 0
    case 'sound':
      return clamp(supply * room.sound)
    case 'soil':
      return clamp(supply * room.moisture)
  }
  return 0
}

// Every part that behaves like a resistor, split into simple two-ended pieces.
type Piece = { a: string; b: string; ohms: number; partId: number; kind: 'resistor' | 'switch' | 'motor' | 'load' }

function resistivePieces(parts: Part[], find: (k: string) => string, key: (id: number, t: string) => string, env: Environment) {
  const pieces: Piece[] = []
  const at = (p: Part, t: string) => find(key(p.id, t))
  for (const p of parts) {
    const a = at(p, 'a')
    const b = at(p, 'b')
    if (p.type === 'resistor') pieces.push({ a, b, ohms: p.ohms ?? 330, partId: p.id, kind: 'resistor' })
    if (p.type === 'ldr') pieces.push({ a, b, ohms: ldrOhms(env.light), partId: p.id, kind: 'resistor' })
    if (p.type === 'switch' && p.closed) pieces.push({ a, b, ohms: SWITCH_ON_RESISTANCE, partId: p.id, kind: 'switch' })
    if (p.type === 'button' && p.pressed) pieces.push({ a, b, ohms: SWITCH_ON_RESISTANCE, partId: p.id, kind: 'switch' })
    if (p.type === 'motor' || p.type === 'pump' || p.type === 'emagnet') pieces.push({ a, b, ohms: MOTOR_OHMS, partId: p.id, kind: 'motor' })
    if (p.type === 'lab') {
      const ohms = env.lab?.ohms ?? CLOSED
      if (ohms < OPEN) pieces.push({ a, b, ohms, partId: p.id, kind: ohms < 20 ? 'switch' : 'resistor' })
    }
    if (p.type === 'pot') {
      // a potentiometer is two resistors joined at the wiper
      const w = at(p, 'w')
      const total = p.ohms ?? 10000
      const k = p.knob ?? 0.5
      pieces.push({ a, b: w, ohms: Math.max(1, total * k), partId: p.id, kind: 'resistor' })
      pieces.push({ a: w, b, ohms: Math.max(1, total * (1 - k)), partId: p.id, kind: 'resistor' })
    }
    // modules draw a little power, and their inputs are almost (but not quite) disconnected
    if (MODULE_TYPES.includes(p.type)) {
      pieces.push({ a: at(p, 'vcc'), b: at(p, 'gnd'), ohms: MODULE_LOAD_OHMS, partId: p.id, kind: 'load' })
      const inputs = { servo: ['sig'], display: ['sda', 'scl'], relay: ['in'], car: ['left', 'right', 'trig'], distance: ['trig'], ...SENSOR_INPUTS }[p.type as string] ?? []
      inputs.forEach((t) => pieces.push({ a: at(p, t), b: at(p, 'gnd'), ohms: MODULE_INPUT_OHMS, partId: p.id, kind: 'load' }))
    }
  }
  return pieces
}

// Every resistor or LED is an "edge" the electricity can travel along.
type Edge = {
  from: string
  to: string
  partId: number
  kind: 'resistor' | 'led' | 'switch' | 'buzzer' | 'motor' | 'load'
  ohms: number // resistors only
  drop: number // volts an LED uses up
  reversed: boolean // true when going through an LED the wrong way
}

// How the resistors that carry current are arranged.
export type Layout = 'none' | 'single' | 'series' | 'parallel' | 'mixed'

// The numbers for Ohm's law, for the main glowing LED.
export type PathInfo = {
  volts: number // battery voltage
  ledDrop: number // volts used by the LEDs on the way
  ohms: number // total resistance the LED's current goes through
  current: number // amps through the LED (Infinity with no resistor)
  layout: Layout
  resistorOhms: number[] // values of the resistors carrying current
}

export type SimResult = {
  voltageAt: (ref: TerminalRef) => number | null // for the meter (null = nothing powering the circuit)
  nodeOf: (ref: TerminalRef) => string // which "spot" a terminal belongs to
  lit: Map<number, number> // LED id -> brightness (0 to 1)
  burnt: Set<number> // LEDs with too much current
  dim: Set<number> // LEDs with too little current to see
  wired: boolean // a complete, correct loop exists
  shorted: boolean // battery + and − joined directly
  backwards: boolean // an LED is wired the wrong way round
  sounding: Map<number, number> // buzzer id -> loudness (0 to 1)
  quiet: Set<number> // buzzers in a loop, but with too little current to hear
  buzzerBackwards: boolean // a buzzer is wired the wrong way round
  motors: Map<number, number> // motor/pump id -> speed (−1 … 1, the sign is the direction)
  transistorsOn: Set<number> // transistors switched ON
  baseTooMuch: boolean // a transistor's base has no resistor
  relaysOn: Set<number> // relays clicked ON
  powered: Set<number> // modules getting power
  rgb: Map<number, [number, number, number]> // RGB LED id -> red, green, blue brightness (0 to 1)
  rgbBurnt: Set<number>
  overloadedPins: string[] // board pins giving more than 40 mA
  boardShorted: boolean // a board's power pin joined straight to GND
  info: PathInfo | null
}

// Find every route from start to end (never visiting a spot twice).
function findPaths(edges: Edge[], start: string, end: string, allowReverse: boolean) {
  const result: Edge[][] = []
  const walk = (node: string, visited: Set<string>, path: Edge[]) => {
    if (result.length > 200) return // plenty for our checks
    if (node === end && path.length > 0) {
      result.push(path)
      return
    }
    for (const e of edges) {
      if (e.from !== node) continue
      if (e.reversed && !allowReverse) continue
      if (visited.has(e.to)) continue
      walk(e.to, new Set(visited).add(e.to), [...path, e])
    }
  }
  walk(start, new Set([start]), [])
  return result
}

// Solve A·x = b (Gaussian elimination). Returns null if there is no single answer.
function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length
  const M = A.map((row, i) => [...row, b[i]])
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r
    if (Math.abs(M[pivot][col]) < 1e-14) return null
    ;[M[col], M[pivot]] = [M[pivot], M[col]]
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const f = M[r][col] / M[col][col]
      if (f === 0) continue
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c]
    }
  }
  return M.map((row, i) => row[n] / row[i])
}

// a one-way part: LEDs, buzzers, RGB channels, and a transistor's base
type Diode = { id: number; a: string; c: string; vf: number; ron: number }

const rgbId = (partId: number, ch: number) => -(partId * 4 + ch) // made-up ids for the three colours inside
const RGB_VF = [2.0, 3.0, 3.0] // red, green, blue

/**
 * Work out the voltage at every spot in the circuit (nodal analysis).
 * Resistors follow Ohm's law; batteries hold their voltage; board pins are small voltage sources.
 * One-way parts are either off (let nothing through) or on (use their voltage drop), transistors
 * and relays are either open or closed, and modules are either powered or not. We guess, solve,
 * fix any wrong guesses, and repeat until it settles.
 */
function solveCircuit(
  parts: Part[],
  find: (k: string) => string,
  key: (id: number, t: string) => string,
  env: Environment,
  drive: BoardDrive
) {
  const at = (p: Part, t: string) => find(key(p.id, t))
  const room = env.room ?? DEFAULT_ROOM
  const batteries = parts
    .filter((p) => p.type === 'battery')
    .map((p) => ({ part: p, pos: at(p, 'pos'), neg: at(p, 'neg') }))
    .filter((b) => b.pos !== b.neg) // shorted batteries are handled elsewhere
  const boards = parts.filter((p) => isBoard(p.type))
  const resistors = resistivePieces(parts, find, key, env)
  const transistors = parts.filter((p) => p.type === 'transistor')
  const relays = parts.filter((p) => p.type === 'relay')
  const modules = parts.filter((p) => MODULE_TYPES.includes(p.type))

  const diodes: Diode[] = []
  for (const p of parts) {
    if (p.type === 'led')
      diodes.push({ id: p.id, a: at(p, 'anode'), c: at(p, 'cathode'), vf: LED_COLORS[p.color ?? 'red'].vf, ron: LED_ON_RESISTANCE })
    if (p.type === 'buzzer') diodes.push({ id: p.id, a: at(p, 'pos'), c: at(p, 'neg'), vf: BUZZER_VF, ron: BUZZER_OHMS })
    if (p.type === 'rgb')
      ['r', 'g', 'b'].forEach((t, ch) =>
        diodes.push({ id: rgbId(p.id, ch + 1), a: at(p, t), c: at(p, 'gnd'), vf: RGB_VF[ch], ron: LED_ON_RESISTANCE })
      )
    if (p.type === 'transistor') diodes.push({ id: p.id, a: at(p, 'base'), c: at(p, 'e'), vf: BE_DROP, ron: BE_OHMS })
  }

  const empty = {
    diodeCurrent: new Map<number, number>(),
    resistorCurrent: new Map<number, number>(),
    motorCurrent: new Map<number, number>(),
    baseCurrent: new Map<number, number>(),
    transistorsOn: new Set<number>(),
    relaysOn: new Set<number>(),
    powered: new Set<number>(),
    pinCurrent: new Map<string, number>(),
    boardPowerCurrent: 0,
    batteryCurrent: 0,
    voltage: null as ((node: string) => number) | null,
  }
  // experiments that make electricity themselves: a push with some resistance inside
  const cells = parts.filter((p) => p.type === 'labcell')
  const cell = env.lab?.volts !== undefined ? env.lab : { ohms: 10, volts: 3 }
  if (batteries.length === 0 && boards.length === 0 && cells.length === 0) return empty

  // number the spots; the first battery's − (or the first board's GND) is "ground" (0 volts)
  const ground = batteries.length ? batteries[0].neg : boards.length ? at(boards[0], 'GND') : at(cells[0], 'neg')
  const index = new Map<string, number>()
  for (const p of parts.filter((x) => x.type !== 'breadboard')) // (its holes only matter where a leg or wire is)
    for (const t of TERMINALS[p.type]) {
      const n = at(p, t.name)
      if (n !== ground && !index.has(n)) index.set(n, index.size)
    }

  const N = index.size
  const size = N + batteries.length
  const idx = (n: string) => (n === ground ? -1 : index.get(n) ?? -1)

  // the guesses
  const on = diodes.map(() => false)
  const ceOn = transistors.map(() => false)
  const relayOn = relays.map(() => false)
  const powered = modules.map(() => false)
  let volts: number[] | null = null

  // the board pins, as voltage sources (Norton: a conductance g and a push towards `v` volts)
  type Source = { pin: string; node: string; gnd: string; g: number; v: number; power: boolean }
  const sources: Source[] = []
  boards.forEach((bp, bi) => {
    const def = BOARDS[bp.type as BoardType]
    const gnd = at(bp, 'GND')
    sources.push({ pin: def.power, node: at(bp, def.power), gnd, g: 1 / POWER_PIN_OHMS, v: def.logicV, power: true })
    if (bi > 0) return // the program runs on the first board only
    drive.forEach((d, pin) => {
      if (!TERMINALS[bp.type].some((t) => t.name === pin)) return
      const node = at(bp, pin)
      if (d.mode === 'out') sources.push({ pin, node, gnd, g: 1 / PIN_OHMS, v: def.logicV * d.duty, power: false })
      else sources.push({ pin, node, gnd, g: 1 / PULLUP_OHMS, v: def.logicV, power: false })
    })
  })

  for (let round = 0; round < 60; round++) {
    const A = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    const rhs = new Array<number>(size).fill(0)

    // a conductance g between two spots (with an extra push `inject` from b to a)
    const stamp = (na: string, nb: string, g: number, inject = 0) => {
      const i = idx(na)
      const j = idx(nb)
      if (i >= 0) {
        A[i][i] += g
        rhs[i] += inject
      }
      if (j >= 0) {
        A[j][j] += g
        rhs[j] -= inject
      }
      if (i >= 0 && j >= 0) {
        A[i][j] -= g
        A[j][i] -= g
      }
    }

    // a tiny leak to ground keeps loose parts from confusing the maths
    for (let i = 0; i < N; i++) A[i][i] += 1e-9

    resistors.forEach((r) => stamp(r.a, r.b, 1 / r.ohms))
    cells.forEach((c) => stamp(at(c, 'pos'), at(c, 'neg'), 1 / cell.ohms, cell.volts! / cell.ohms))
    diodes.forEach((d, k) => {
      if (on[k]) stamp(d.a, d.c, 1 / d.ron, d.vf / d.ron)
      else stamp(d.a, d.c, 1e-9)
    })
    transistors.forEach((t, k) => ceOn[k] && stamp(at(t, 'c'), at(t, 'e'), 1 / CE_ON_OHMS))
    relays.forEach((r, k) => relayOn[k] && stamp(at(r, 'com'), at(r, 'no'), 1 / SWITCH_ON_RESISTANCE))
    sources.forEach((s) => stamp(s.node, s.gnd, s.g, s.v * s.g))
    modules.forEach((m, k) => {
      if (!powered[k] || !(isSensor(m.type) || isNewSensor(m.type) || m.design || m.type === 'labmod' || m.type === 'labmod2')) return
      const supply = volts ? vAt(volts, at(m, 'vcc')) - vAt(volts, at(m, 'gnd')) : 0
      const outs: [string, number][] = m.type === 'labmod' || m.type === 'labmod2' ? (m.type === 'labmod' ? ['out'] : ['out', 'out2']).map((t, i) => [t, Math.max(0, supply) * (env.lab?.outs?.[i] ?? 0)]) : isNewSensor(m.type) ? sensorOutputs(m.type, supply, room) : [['out', m.design ? Math.max(0, supply) * outPart(m.design, m.sense ?? 0) : sensorVolts(m.type, supply, room)]]
      outs.forEach(([term, v]) => stamp(at(m, term), at(m, 'gnd'), 1 / MODULE_OUT_OHMS, v / MODULE_OUT_OHMS))
    })
    batteries.forEach((b, k) => {
      const row = N + k
      const p = idx(b.pos)
      const n = idx(b.neg)
      if (p >= 0) {
        A[p][row] += 1
        A[row][p] += 1
      }
      if (n >= 0) {
        A[n][row] -= 1
        A[row][n] -= 1
      }
      rhs[row] = b.part.volts ?? 9
    })

    const x = solveLinear(A, rhs)
    if (!x) return empty // e.g. two batteries fighting each other
    volts = x
    const v = (n: string) => vAt(x, n)

    // fix wrong guesses
    let changed = false
    diodes.forEach((d, k) => {
      const across = v(d.a) - v(d.c)
      if (!on[k] && across > d.vf + 1e-6) {
        on[k] = true
        changed = true
      } else if (on[k] && across < d.vf) {
        on[k] = false
        changed = true
      }
    })
    transistors.forEach((t, k) => {
      const d = diodes.findIndex((dd) => dd.id === t.id && dd.vf === BE_DROP)
      const ib = on[d] ? (v(diodes[d].a) - v(diodes[d].c) - BE_DROP) / BE_OHMS : 0
      const next = ib > BASE_ON_CURRENT
      if (next !== ceOn[k]) {
        ceOn[k] = next
        changed = true
      }
    })
    modules.forEach((m, k) => {
      const next = v(at(m, 'vcc')) - v(at(m, 'gnd')) >= MODULE_MIN_VOLTS
      if (next !== powered[k]) {
        powered[k] = next
        changed = true
      }
    })
    relays.forEach((r, k) => {
      const k2 = modules.indexOf(r)
      const next = powered[k2] && v(at(r, 'in')) - v(at(r, 'gnd')) > 1.5
      if (next !== relayOn[k]) {
        relayOn[k] = next
        changed = true
      }
    })
    if (!changed) break
  }

  if (!volts) return empty
  const solved = volts
  const v = (n: string) => vAt(solved, n)
  function vAt(x: number[], n: string) {
    return n === ground ? 0 : x[index.get(n) ?? -1] ?? 0
  }

  const diodeCurrent = new Map<number, number>()
  diodes.forEach((d, k) => {
    if (d.vf === BE_DROP && transistors.some((t) => t.id === d.id)) return
    diodeCurrent.set(d.id, on[k] ? Math.max(0, (v(d.a) - v(d.c) - d.vf) / d.ron) : 0)
  })
  const baseCurrent = new Map<number, number>()
  diodes.forEach((d, k) => {
    if (d.vf === BE_DROP && transistors.some((t) => t.id === d.id))
      baseCurrent.set(d.id, on[k] ? Math.max(0, (v(d.a) - v(d.c) - d.vf) / d.ron) : 0)
  })
  const resistorCurrent = new Map<number, number>()
  const motorCurrent = new Map<number, number>()
  resistors.forEach((r) => {
    const i = (v(r.a) - v(r.b)) / r.ohms
    if (r.kind === 'resistor') resistorCurrent.set(r.partId, Math.max(resistorCurrent.get(r.partId) ?? 0, Math.abs(i)))
    if (r.kind === 'motor') motorCurrent.set(r.partId, i)
  })
  const pinCurrent = new Map<string, number>()
  let boardPowerCurrent = 0
  sources.forEach((s) => {
    const i = (s.v - (v(s.node) - v(s.gnd))) * s.g
    if (s.power) boardPowerCurrent = Math.max(boardPowerCurrent, Math.abs(i))
    else pinCurrent.set(s.pin, Math.abs(i))
  })
  const batteryCurrent = Math.max(0, ...batteries.map((_, k) => Math.abs(solved[N + k])))

  return {
    diodeCurrent,
    resistorCurrent,
    motorCurrent,
    baseCurrent,
    transistorsOn: new Set(transistors.filter((_, k) => ceOn[k]).map((t) => t.id)),
    relaysOn: new Set(relays.filter((_, k) => relayOn[k]).map((r) => r.id)),
    powered: new Set(modules.filter((_, k) => powered[k]).map((m) => m.id)),
    pinCurrent,
    boardPowerCurrent,
    batteryCurrent,
    voltage: (node: string) => (index.has(node) || node === ground ? v(node) : 0),
  }
}

type Solved = ReturnType<typeof solveCircuit>

/**
 * A dimming (PWM) pin is really flicking fully ON and OFF very fast. So we solve the circuit for every
 * mix of those pins being ON or OFF, and average the results by how much of the time each mix happens.
 * (This is what our eyes and the meter see: the average.)
 */
function solveAveraged(
  parts: Part[],
  find: (k: string) => string,
  key: (id: number, t: string) => string,
  env: Environment,
  drive: BoardDrive
): Solved {
  const flicker = [...drive].filter(([, d]) => d.mode === 'out' && d.duty > 0.001 && d.duty < 0.999).slice(0, 4)
  if (flicker.length === 0) return solveCircuit(parts, find, key, env, drive)

  const mixes: { weight: number; result: Solved }[] = []
  for (let mask = 0; mask < 1 << flicker.length; mask++) {
    const d2: BoardDrive = new Map(drive)
    let weight = 1
    flicker.forEach(([pin, d], i) => {
      const high = (mask >> i) & 1
      const duty = (d as { duty: number }).duty
      weight *= high ? duty : 1 - duty
      d2.set(pin, { mode: 'out', duty: high })
    })
    mixes.push({ weight, result: solveCircuit(parts, find, key, env, d2) })
  }
  const avg = (pick: (r: Solved) => Map<number, number>) => {
    const out = new Map<number, number>()
    mixes.forEach(({ weight, result }) => pick(result).forEach((v, k) => out.set(k, (out.get(k) ?? 0) + v * weight)))
    return out
  }
  const union = (pick: (r: Solved) => Set<number>) => new Set(mixes.flatMap(({ result }) => [...pick(result)]))
  const pinCurrent = new Map<string, number>()
  mixes.forEach(({ result }) => result.pinCurrent.forEach((v, k) => pinCurrent.set(k, Math.max(pinCurrent.get(k) ?? 0, v))))
  const anyVoltage = mixes.some(({ result }) => result.voltage)
  return {
    diodeCurrent: avg((r) => r.diodeCurrent),
    resistorCurrent: avg((r) => r.resistorCurrent),
    motorCurrent: avg((r) => r.motorCurrent),
    baseCurrent: avg((r) => r.baseCurrent),
    transistorsOn: union((r) => r.transistorsOn),
    relaysOn: union((r) => r.relaysOn),
    powered: union((r) => r.powered),
    pinCurrent,
    boardPowerCurrent: Math.max(...mixes.map(({ result }) => result.boardPowerCurrent)),
    batteryCurrent: Math.max(...mixes.map(({ result }) => result.batteryCurrent)),
    voltage: anyVoltage
      ? (node: string) => mixes.reduce((sum, { weight, result }) => sum + weight * (result.voltage ? result.voltage(node) : 0), 0)
      : null,
  }
}

const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.5, b * 0.005)

export function simulate(
  parts: Part[],
  wires: Wire[],
  requireResistor: boolean,
  env: Environment = { light: 0.8 },
  drive: BoardDrive = new Map()
): SimResult {
  // 1. Group terminals that are joined by wires (they are the same "spot").
  const parent = new Map<string, string>()
  const find = (k: string): string => {
    if (!parent.has(k)) parent.set(k, k)
    const p = parent.get(k)!
    if (p === k) return k
    const root = find(p)
    parent.set(k, root)
    return root
  }
  const key = (id: number, term: string) => `${id}:${term}`
  const join = (a: string, b: string) => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent.set(ra, rb)
  }
  wires.forEach((w) => join(key(w.from.partId, w.from.term), key(w.to.partId, w.to.term)))
  // the breadboard: its strips, and the legs pushed into its holes
  stripJoins(parts).forEach(([a, b]) => join(a, b))
  plugsOf(parts).forEach((p) => join(key(p.leg.partId, p.leg.term), key(p.hole.partId, p.hole.term)))
  // a board's two GND pins are joined inside the board
  parts.forEach((p) => isBoard(p.type) && join(key(p.id, 'GND2'), key(p.id, 'GND')))

  // 2. Solve the whole circuit at once, so parallel lanes share the current properly.
  const solved = solveAveraged(parts, find, key, env, drive)
  const { diodeCurrent, resistorCurrent, motorCurrent, batteryCurrent, voltage } = solved

  // 3. Turn resistors, switches, LEDs and buzzers into routes between spots.
  const edges: Edge[] = []
  const twoWay = (a: string, b: string, partId: number, kind: Edge['kind'], ohms: number) => {
    edges.push({ from: a, to: b, partId, kind, ohms, drop: 0, reversed: false })
    edges.push({ from: b, to: a, partId, kind, ohms, drop: 0, reversed: false })
  }
  resistivePieces(parts, find, key, env).forEach((r) => r.kind !== 'load' && twoWay(r.a, r.b, r.partId, r.kind, r.ohms))
  parts.forEach((p) => {
    const at = (t: string) => find(key(p.id, t))
    if (p.type === 'transistor' && solved.transistorsOn.has(p.id)) twoWay(at('c'), at('e'), p.id, 'switch', CE_ON_OHMS)
    if (p.type === 'relay' && solved.relaysOn.has(p.id)) twoWay(at('com'), at('no'), p.id, 'switch', 0)
    if (p.type === 'led') {
      const an = at('anode')
      const ca = at('cathode')
      const drop = LED_COLORS[p.color ?? 'red'].vf
      edges.push({ from: an, to: ca, partId: p.id, kind: 'led', ohms: 0, drop, reversed: false })
      edges.push({ from: ca, to: an, partId: p.id, kind: 'led', ohms: 0, drop, reversed: true })
    }
    if (p.type === 'buzzer') {
      const pos = at('pos')
      const neg = at('neg')
      edges.push({ from: pos, to: neg, partId: p.id, kind: 'buzzer', ohms: BUZZER_OHMS, drop: BUZZER_VF, reversed: false })
      edges.push({ from: neg, to: pos, partId: p.id, kind: 'buzzer', ohms: BUZZER_OHMS, drop: BUZZER_VF, reversed: true })
    }
  })

  // 4. Follow the routes from + to − to see which LEDs are in a complete battery loop.
  let wired = false
  let shorted = false
  let reverseRoute = false
  let buzzerReverse = false
  const inLoop = new Set<number>() // LEDs on a complete forward loop
  const buzzersInLoop = new Set<number>() // buzzers on a complete forward loop
  let main: { volts: number; path: Edge[] } | null = null

  for (const b of parts.filter((p) => p.type === 'battery')) {
    const volts = b.volts ?? 9
    const start = find(key(b.id, 'pos'))
    const end = find(key(b.id, 'neg'))

    if (start === end) {
      shorted = true
      continue
    }

    for (const path of findPaths(edges, start, end, false)) {
      path.forEach((e) => e.kind === 'buzzer' && buzzersInLoop.add(e.partId))
      const leds = path.filter((e) => e.kind === 'led')
      if (leds.length === 0) continue
      // a buzzer (or motor) in the loop also holds the current down, so it protects the LED too
      if (path.some((e) => e.kind === 'resistor' || e.kind === 'buzzer' || e.kind === 'motor') || !requireResistor) wired = true
      leds.forEach((e) => inLoop.add(e.partId))
      if (!main) main = { volts, path }
    }

    for (const path of findPaths(edges, start, end, true)) {
      if (path.some((e) => e.reversed && e.kind === 'led')) reverseRoute = true
      if (path.some((e) => e.reversed && e.kind === 'buzzer')) buzzerReverse = true
    }
  }

  // a huge battery current that mostly bypasses the LEDs is a short circuit (e.g. a closed switch across the battery)
  const ledTotal = [...diodeCurrent.values()].reduce((sum, i) => sum + i, 0) // (buzzers included)
  const motorTotal = [...motorCurrent.values()].reduce((sum, i) => sum + Math.abs(i), 0)
  if (batteryCurrent > SHORT_CURRENT && ledTotal + motorTotal < batteryCurrent * 0.5) shorted = true

  // 5. Decide what each LED does. LEDs in a battery loop follow the classic rules;
  //    LEDs lit some other way (e.g. by a board pin) simply follow their current.
  const lit = new Map<number, number>()
  const burnt = new Set<number>()
  const dim = new Set<number>()
  const judge = (id: number, raw: number, loop: boolean) => {
    // Mission 1 uses a "magic beginner LED" that never burns out
    const current = requireResistor ? raw : Math.min(raw, FULL_BRIGHT_CURRENT)
    if (current > MAX_SAFE_CURRENT) burnt.add(id)
    else if (current < MIN_VISIBLE_CURRENT) {
      if (loop) dim.add(id)
    }
    else lit.set(id, Math.min(1, Math.max(0.15, current / FULL_BRIGHT_CURRENT)))
  }
  parts.forEach((p) => {
    if (p.type !== 'led') return
    const raw = diodeCurrent.get(p.id) ?? 0
    if (inLoop.has(p.id)) judge(p.id, raw, true)
    else if (raw >= MIN_VISIBLE_CURRENT) judge(p.id, raw, false)
  })

  // 5b. Buzzers, motors, RGB LEDs.
  const sounding = new Map<number, number>()
  const quiet = new Set<number>()
  parts.forEach((p) => {
    if (p.type !== 'buzzer') return
    const current = diodeCurrent.get(p.id) ?? 0
    if (current >= BUZZER_MIN_CURRENT) sounding.set(p.id, Math.min(1, Math.max(0.3, current / BUZZER_FULL_CURRENT)))
    else if (buzzersInLoop.has(p.id)) quiet.add(p.id)
  })
  const motors = new Map<number, number>()
  motorCurrent.forEach((i, id) => {
    if (Math.abs(i) >= MOTOR_MIN_CURRENT) motors.set(id, Math.sign(i) * Math.min(1, Math.abs(i) / MOTOR_FULL_CURRENT))
  })
  const rgb = new Map<number, [number, number, number]>()
  const rgbBurnt = new Set<number>()
  parts.forEach((p) => {
    if (p.type !== 'rgb') return
    const levels = [1, 2, 3].map((ch) => diodeCurrent.get(rgbId(p.id, ch)) ?? 0)
    if (levels.some((i) => i > MAX_SAFE_CURRENT)) rgbBurnt.add(p.id)
    const c = levels.map((i) => (i < MIN_VISIBLE_CURRENT ? 0 : Math.min(1, i / FULL_BRIGHT_CURRENT))) as [number, number, number]
    if (c.some((x) => x > 0)) rgb.set(p.id, c)
  })
  const baseTooMuch = [...solved.baseCurrent.values()].some((i) => i > BASE_TOO_MUCH)
  const overloadedPins = [...solved.pinCurrent].filter(([, i]) => i > PIN_MAX_CURRENT).map(([pin]) => pin)

  // 6. The numbers for the Ohm's law card, about the main LED.
  let info: PathInfo | null = null
  if (main) {
    const { volts, path } = main
    const pathLeds = path.filter((e) => e.kind === 'led')
    // volts used up by the one-way parts on the way (LEDs, and buzzers too)
    const ledDrop = path.filter((e) => e.kind === 'led' || e.kind === 'buzzer').reduce((sum, e) => sum + e.drop, 0)
    const current = diodeCurrent.get(pathLeds[0].partId) ?? 0
    const push = Math.max(0, volts - ledDrop)

    const active = parts.filter(
      (p) => (p.type === 'resistor' || p.type === 'ldr') && (resistorCurrent.get(p.id) ?? 0) > ACTIVE_CURRENT
    )
    const resistorOhms = active.map((p) => (p.type === 'ldr' ? ldrOhms(env.light) : (p.ohms ?? 330)))

    // total resistance seen by the LED's current: R = V ÷ I (minus the LEDs' own bit)
    let ohms =
      current > 0
        ? push / current - LED_ON_RESISTANCE * pathLeds.length
        : path.filter((e) => e.kind === 'resistor').reduce((sum, e) => sum + e.ohms, 0)
    if (ohms < 0.5) ohms = 0

    const sum = resistorOhms.reduce((s, r) => s + r, 0)
    const parallelTotal = 1 / resistorOhms.reduce((s, r) => s + 1 / r, 0)
    let layout: Layout = 'none'
    if (resistorOhms.length === 1) layout = 'single'
    else if (resistorOhms.length > 1) {
      if (close(ohms, sum)) layout = 'series'
      else if (close(ohms, parallelTotal)) layout = 'parallel'
      else layout = 'mixed'
    }

    info = { volts, ledDrop, ohms, current: ohms === 0 && current > 0 ? Infinity : current, layout, resistorOhms }
  }

  return {
    voltageAt: (ref) => (voltage ? voltage(find(key(ref.partId, ref.term))) : null),
    nodeOf: (ref) => find(key(ref.partId, ref.term)),
    lit,
    burnt,
    dim,
    wired,
    shorted,
    backwards: reverseRoute && lit.size === 0 && burnt.size === 0 && dim.size === 0,
    sounding,
    quiet,
    buzzerBackwards: buzzerReverse && buzzersInLoop.size === 0,
    motors,
    transistorsOn: solved.transistorsOn,
    baseTooMuch,
    relaysOn: solved.relaysOn,
    powered: solved.powered,
    rgb,
    rgbBurnt,
    overloadedPins,
    boardShorted: solved.boardPowerCurrent > 1,
    info,
  }
}
