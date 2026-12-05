import type { Part, TerminalRef, Wire } from './store'
import { LED_COLORS } from './store'

export const MAX_SAFE_CURRENT = 0.025 // above 25 mA the LED burns out
export const FULL_BRIGHT_CURRENT = 0.02 // 20 mA = full brightness
const MIN_VISIBLE_CURRENT = 0.001 // below 1 mA the LED looks off
const LED_ON_RESISTANCE = 1 // a glowing LED behaves like its voltage drop plus about 1 Ω
const ACTIVE_CURRENT = 0.00001 // a resistor carrying more than 10 µA is "in use"
const SWITCH_ON_RESISTANCE = 0.01 // a closed switch is (almost) a plain wire
const SHORT_CURRENT = 1.5 // more than this from a battery, mostly not through LEDs = short circuit

// The world around the circuit.
export type Environment = { light: number } // 0 = dark, 1 = full sun

// A light sensor (LDR): about 400 Ω in full sun, about 100 kΩ in the dark.
export const ldrOhms = (light: number) => 400 * Math.pow(10, 2.4 * (1 - Math.min(1, Math.max(0, light))))

// Every part that behaves like a resistor, split into simple two-ended pieces.
type Piece = { a: string; b: string; ohms: number; partId: number; kind: 'resistor' | 'switch' }

function resistivePieces(parts: Part[], find: (k: string) => string, key: (id: number, t: string) => string, env: Environment) {
  const pieces: Piece[] = []
  for (const p of parts) {
    const a = find(key(p.id, 'a'))
    const b = find(key(p.id, 'b'))
    if (p.type === 'resistor') pieces.push({ a, b, ohms: p.ohms ?? 330, partId: p.id, kind: 'resistor' })
    if (p.type === 'ldr') pieces.push({ a, b, ohms: ldrOhms(env.light), partId: p.id, kind: 'resistor' })
    if (p.type === 'switch' && p.closed) pieces.push({ a, b, ohms: SWITCH_ON_RESISTANCE, partId: p.id, kind: 'switch' })
    if (p.type === 'pot') {
      // a potentiometer is two resistors joined at the wiper
      const w = find(key(p.id, 'w'))
      const total = p.ohms ?? 10000
      const k = p.knob ?? 0.5
      pieces.push({ a, b: w, ohms: Math.max(1, total * k), partId: p.id, kind: 'resistor' })
      pieces.push({ a: w, b, ohms: Math.max(1, total * (1 - k)), partId: p.id, kind: 'resistor' })
    }
  }
  return pieces
}

// Every resistor or LED is an "edge" the electricity can travel along.
type Edge = {
  from: string
  to: string
  partId: number
  kind: 'resistor' | 'led' | 'switch'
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
  voltageAt: (ref: TerminalRef) => number | null // for the meter (null = no battery)
  nodeOf: (ref: TerminalRef) => string // which "spot" a terminal belongs to
  lit: Map<number, number> // LED id -> brightness (0 to 1)
  burnt: Set<number> // LEDs with too much current
  dim: Set<number> // LEDs with too little current to see
  wired: boolean // a complete, correct loop exists
  shorted: boolean // battery + and − joined directly
  backwards: boolean // an LED is wired the wrong way round
  info: PathInfo | null
}

// Find every route from start to end (never visiting a spot twice).
function findPaths(edges: Edge[], start: string, end: string, allowReverse: boolean) {
  const result: Edge[][] = []
  const walk = (node: string, visited: Set<string>, path: Edge[]) => {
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

/**
 * Work out the voltage at every spot in the circuit (nodal analysis).
 * Resistors follow Ohm's law; batteries hold their voltage; each LED is either
 * off (lets nothing through) or on (uses its voltage drop). We guess which LEDs
 * are on, solve, fix any wrong guesses, and repeat until it settles.
 */
function solveCircuit(parts: Part[], find: (k: string) => string, key: (id: number, t: string) => string, env: Environment) {
  const batteries = parts
    .filter((p) => p.type === 'battery')
    .map((p) => ({ part: p, pos: find(key(p.id, 'pos')), neg: find(key(p.id, 'neg')) }))
    .filter((b) => b.pos !== b.neg) // shorted batteries are handled elsewhere
  const resistors = resistivePieces(parts, find, key, env)
  const leds = parts
    .filter((p) => p.type === 'led')
    .map((p) => ({
      part: p,
      a: find(key(p.id, 'anode')),
      c: find(key(p.id, 'cathode')),
      vf: LED_COLORS[p.color ?? 'red'].vf,
    }))

  const empty = {
    ledCurrent: new Map<number, number>(),
    resistorCurrent: new Map<number, number>(),
    batteryCurrent: 0,
    voltage: null as ((node: string) => number) | null,
  }
  if (batteries.length === 0) return empty

  // number the spots; the first battery's − is "ground" (0 volts)
  const ground = batteries[0].neg
  const index = new Map<string, number>()
  const addNode = (n: string) => {
    if (n !== ground && !index.has(n)) index.set(n, index.size)
  }
  batteries.forEach((b) => (addNode(b.pos), addNode(b.neg)))
  resistors.forEach((r) => (addNode(r.a), addNode(r.b)))
  leds.forEach((l) => (addNode(l.a), addNode(l.c)))

  const N = index.size
  const size = N + batteries.length
  const at = (n: string) => (n === ground ? -1 : index.get(n)!)

  const on = leds.map(() => false)
  let volts: number[] | null = null

  for (let round = 0; round < 40; round++) {
    const A = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    const rhs = new Array<number>(size).fill(0)

    // a conductance g between two spots (with an extra push `inject` from b to a)
    const stamp = (na: string, nb: string, g: number, inject = 0) => {
      const i = at(na)
      const j = at(nb)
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
    leds.forEach((l, k) => {
      if (on[k]) stamp(l.a, l.c, 1 / LED_ON_RESISTANCE, l.vf / LED_ON_RESISTANCE)
      else stamp(l.a, l.c, 1e-9)
    })
    batteries.forEach((b, k) => {
      const row = N + k
      const p = at(b.pos)
      const n = at(b.neg)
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

    // fix wrong guesses about which LEDs are on
    let changed = false
    const v = (n: string) => (n === ground ? 0 : x[index.get(n)!])
    leds.forEach((l, k) => {
      const across = v(l.a) - v(l.c)
      if (!on[k] && across > l.vf + 1e-6) {
        on[k] = true
        changed = true
      } else if (on[k] && across < l.vf) {
        on[k] = false
        changed = true
      }
    })
    if (!changed) break
  }

  if (!volts) return empty
  const solved = volts
  const v = (n: string) => (n === ground ? 0 : solved[index.get(n)!])

  const ledCurrent = new Map<number, number>()
  leds.forEach((l, k) => {
    ledCurrent.set(l.part.id, on[k] ? Math.max(0, (v(l.a) - v(l.c) - l.vf) / LED_ON_RESISTANCE) : 0)
  })
  const resistorCurrent = new Map<number, number>()
  resistors.forEach((r) => {
    if (r.kind !== 'resistor') return
    const i = Math.abs(v(r.a) - v(r.b)) / r.ohms
    resistorCurrent.set(r.partId, Math.max(resistorCurrent.get(r.partId) ?? 0, i))
  })
  const batteryCurrent = Math.max(0, ...batteries.map((_, k) => Math.abs(solved[N + k])))

  return { ledCurrent, resistorCurrent, batteryCurrent, voltage: (node: string) => (index.has(node) || node === ground ? v(node) : 0) }
}

const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.5, b * 0.005)

export function simulate(
  parts: Part[],
  wires: Wire[],
  requireResistor: boolean,
  env: Environment = { light: 0.8 }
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
  wires.forEach((w) =>
    parent.set(find(key(w.from.partId, w.from.term)), find(key(w.to.partId, w.to.term)))
  )

  // 2. Turn resistors, switches and LEDs into routes between spots.
  const edges: Edge[] = []
  resistivePieces(parts, find, key, env).forEach((r) => {
    edges.push({ from: r.a, to: r.b, partId: r.partId, kind: r.kind, ohms: r.ohms, drop: 0, reversed: false })
    edges.push({ from: r.b, to: r.a, partId: r.partId, kind: r.kind, ohms: r.ohms, drop: 0, reversed: false })
  })
  parts.forEach((p) => {
    if (p.type === 'led') {
      const an = find(key(p.id, 'anode'))
      const ca = find(key(p.id, 'cathode'))
      const drop = LED_COLORS[p.color ?? 'red'].vf
      edges.push({ from: an, to: ca, partId: p.id, kind: 'led', ohms: 0, drop, reversed: false })
      edges.push({ from: ca, to: an, partId: p.id, kind: 'led', ohms: 0, drop, reversed: true })
    }
  })

  // 3. Follow the routes from + to − to see which LEDs are in a complete loop.
  let wired = false
  let shorted = false
  let reverseRoute = false
  const inLoop = new Set<number>() // LEDs on a complete forward loop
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
      const leds = path.filter((e) => e.kind === 'led')
      if (leds.length === 0) continue
      if (path.some((e) => e.kind === 'resistor') || !requireResistor) wired = true
      leds.forEach((e) => inLoop.add(e.partId))
      if (!main) main = { volts, path }
    }

    if (findPaths(edges, start, end, true).some((path) => path.some((e) => e.reversed))) {
      reverseRoute = true
    }
  }

  // 4. Solve the whole circuit at once, so parallel lanes share the current properly.
  const { ledCurrent, resistorCurrent, batteryCurrent, voltage } = solveCircuit(parts, find, key, env)

  // a huge battery current that mostly bypasses the LEDs is a short circuit (e.g. a closed switch across the battery)
  const ledTotal = [...ledCurrent.values()].reduce((sum, i) => sum + i, 0)
  if (batteryCurrent > SHORT_CURRENT && ledTotal < batteryCurrent * 0.5) shorted = true

  // 5. Decide what each LED does.
  const lit = new Map<number, number>()
  const burnt = new Set<number>()
  const dim = new Set<number>()
  inLoop.forEach((id) => {
    const raw = ledCurrent.get(id) ?? 0
    // Mission 1 uses a "magic beginner LED" that never burns out
    const current = requireResistor ? raw : Math.min(raw, FULL_BRIGHT_CURRENT)
    if (current > MAX_SAFE_CURRENT) burnt.add(id)
    else if (current < MIN_VISIBLE_CURRENT) dim.add(id)
    else lit.set(id, Math.min(1, Math.max(0.15, current / FULL_BRIGHT_CURRENT)))
  })

  // 6. The numbers for the Ohm's law card, about the main LED.
  let info: PathInfo | null = null
  if (main) {
    const { volts, path } = main
    const pathLeds = path.filter((e) => e.kind === 'led')
    const ledDrop = pathLeds.reduce((sum, e) => sum + e.drop, 0)
    const current = ledCurrent.get(pathLeds[0].partId) ?? 0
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
    info,
  }
}
