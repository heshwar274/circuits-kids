import type { Part, Wire } from './store'
import { LED_COLORS } from './store'

export const MAX_SAFE_CURRENT = 0.025 // above 25 mA the LED burns out
export const FULL_BRIGHT_CURRENT = 0.02 // 20 mA = full brightness
const MIN_VISIBLE_CURRENT = 0.001 // below 1 mA the LED looks off

// Every resistor or LED is an "edge" the electricity can travel along.
type Edge = {
  from: string
  to: string
  partId: number
  kind: 'resistor' | 'led'
  ohms: number // resistors only
  drop: number // volts an LED uses up
  reversed: boolean // true when going through an LED the wrong way
}

// The numbers for Ohm's law, for the first loop we find.
export type PathInfo = {
  volts: number // battery voltage
  ledDrop: number // volts used by the LEDs
  ohms: number // total resistance
  current: number // amps (can be Infinity with no resistor)
}

export type SimResult = {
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

export function simulate(parts: Part[], wires: Wire[], requireResistor: boolean): SimResult {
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

  // 2. Turn resistors and LEDs into routes between spots.
  const edges: Edge[] = []
  parts.forEach((p) => {
    if (p.type === 'resistor') {
      const a = find(key(p.id, 'a'))
      const b = find(key(p.id, 'b'))
      const ohms = p.ohms ?? 330
      edges.push({ from: a, to: b, partId: p.id, kind: 'resistor', ohms, drop: 0, reversed: false })
      edges.push({ from: b, to: a, partId: p.id, kind: 'resistor', ohms, drop: 0, reversed: false })
    }
    if (p.type === 'led') {
      const an = find(key(p.id, 'anode'))
      const ca = find(key(p.id, 'cathode'))
      const drop = LED_COLORS[p.color ?? 'red'].vf
      edges.push({ from: an, to: ca, partId: p.id, kind: 'led', ohms: 0, drop, reversed: false })
      edges.push({ from: ca, to: an, partId: p.id, kind: 'led', ohms: 0, drop, reversed: true })
    }
  })

  // 3. For each battery, follow the electricity from + to − and use Ohm's law.
  const currents = new Map<number, number>()
  let wired = false
  let shorted = false
  let reverseRoute = false
  let info: PathInfo | null = null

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

      const ledDrop = leds.reduce((sum, e) => sum + e.drop, 0)
      const resistors = path.filter((e) => e.kind === 'resistor')
      const ohms = resistors.reduce((sum, e) => sum + e.ohms, 0)

      // Ohm's law: I = V ÷ R, where V is the voltage left after the LED
      const push = Math.max(0, volts - ledDrop)
      const rawCurrent = push === 0 ? 0 : ohms === 0 ? Infinity : push / ohms

      // Mission 1 uses a "magic beginner LED" that never burns out
      const current = requireResistor ? rawCurrent : Math.min(rawCurrent, FULL_BRIGHT_CURRENT)

      if (resistors.length > 0 || !requireResistor) wired = true
      if (!info) info = { volts, ledDrop, ohms, current: rawCurrent }

      for (const e of leds) {
        currents.set(e.partId, Math.max(currents.get(e.partId) ?? 0, current))
      }
    }

    if (findPaths(edges, start, end, true).some((path) => path.some((e) => e.reversed))) {
      reverseRoute = true
    }
  }

  // 4. Decide what each LED does.
  const lit = new Map<number, number>()
  const burnt = new Set<number>()
  const dim = new Set<number>()
  currents.forEach((current, id) => {
    if (current > MAX_SAFE_CURRENT) burnt.add(id)
    else if (current < MIN_VISIBLE_CURRENT) dim.add(id)
    else lit.set(id, Math.min(1, Math.max(0.15, current / FULL_BRIGHT_CURRENT)))
  })

  return {
    lit,
    burnt,
    dim,
    wired,
    shorted,
    backwards: reverseRoute && lit.size === 0 && burnt.size === 0 && dim.size === 0,
    info,
  }
}