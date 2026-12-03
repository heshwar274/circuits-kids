import type { Part, Wire } from './store'

// Every resistor or LED is an "edge" the electricity can travel along.
type Edge = {
  from: string
  to: string
  partId: number
  kind: 'resistor' | 'led'
  reversed: boolean // true when going through an LED the wrong way
}

export type SimResult = {
  lit: Set<number> // LEDs that glow safely
  burnt: Set<number> // LEDs that get too much electricity
  shorted: boolean // battery + and − joined directly
  backwards: boolean // an LED is wired the wrong way round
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
      edges.push({ from: a, to: b, partId: p.id, kind: 'resistor', reversed: false })
      edges.push({ from: b, to: a, partId: p.id, kind: 'resistor', reversed: false })
    }
    if (p.type === 'led') {
      const an = find(key(p.id, 'anode'))
      const ca = find(key(p.id, 'cathode'))
      edges.push({ from: an, to: ca, partId: p.id, kind: 'led', reversed: false })
      edges.push({ from: ca, to: an, partId: p.id, kind: 'led', reversed: true })
    }
  })

  // 3. For each battery, follow the electricity from + to −.
  const lit = new Set<number>()
  const burnt = new Set<number>()
  let shorted = false
  let reverseRoute = false

  parts
    .filter((p) => p.type === 'battery')
    .forEach((b) => {
      const start = find(key(b.id, 'pos'))
      const end = find(key(b.id, 'neg'))

      if (start === end) {
        shorted = true
        return
      }

      findPaths(edges, start, end, false).forEach((path) => {
        const leds = path.filter((e) => e.kind === 'led')
        const hasResistor = path.some((e) => e.kind === 'resistor')
        const safe = hasResistor || !requireResistor
        leds.forEach((e) => (safe ? lit.add(e.partId) : burnt.add(e.partId)))
      })

      if (findPaths(edges, start, end, true).some((path) => path.some((e) => e.reversed))) {
        reverseRoute = true
      }
    })

  burnt.forEach((id) => lit.delete(id))

  return {
    lit,
    burnt,
    shorted,
    backwards: reverseRoute && lit.size === 0 && burnt.size === 0,
  }
}