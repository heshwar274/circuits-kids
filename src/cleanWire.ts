import { plugsOf } from './breadboard'
import { partBox, terminalPoint } from './store'
import type { Part, TerminalRef, Wire } from './store'

// ======================================================================
// ✨ Clean wire: finds a neat way for one wire. Only straight lines and square corners,
// around the parts (not over them), with few corners, and not on top of another wire.
// ======================================================================

type Pt = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number }
type Way = 0 | 1 | 2 | 3 // up, right, down, left
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const

const CORNER = 60 // a corner costs as much as this much extra wire
const CROSS = 40 // and so does crossing another wire
const LANES = [14, 24, 34, 44] // how far from a part a wire may run beside it
const APART = 7 // closer than this, two wires look like one

// a leg is left by the nearest side of its part
function wayOut(p: Pt, b: Box): Way {
  const gaps = [p.y - b.y, b.x + b.w - p.x, b.y + b.h - p.y, p.x - b.x]
  return gaps.indexOf(Math.min(...gaps)) as Way
}

// the corners of the neat wire (in order from → to), or null when there is no free way
export function cleanWire(parts: Part[], wires: Wire[], wire: Wire): Pt[] | null {
  const spot = (r: TerminalRef) => {
    const part = parts.find((p) => p.id === r.partId)
    return part && { part, ...terminalPoint(part, r.term) }
  }
  const [a, b] = [spot(wire.from), spot(wire.to)]
  if (!a || !b) return null
  const others = wires.flatMap((w) => {
    const [s, e] = [spot(w.from), spot(w.to)]
    if (w.id === wire.id || !s || !e) return []
    const pts: Pt[] = [s, ...(w.bends ?? []), e]
    return pts.slice(1).map((p, i): [Pt, Pt] => [pts[i], p])
  })
  // 🔳 a wire to a hole runs over the breadboard, and over the parts in it
  const plugged = new Set(plugsOf(parts).map((p) => p.leg.partId))
  const flat = (p: Part) => p.type === 'breadboard' || plugged.has(p.id)
  const boxes = (flat(a.part) || flat(b.part) ? parts.filter((p) => !flat(p)) : parts).map(partBox)
  return route(a, b, partBox(a.part), partBox(b.part), boxes, others, 6) ?? route(a, b, partBox(a.part), partBox(b.part), boxes, others, 0)
}

function route(a: Pt, b: Pt, boxA: Box, boxB: Box, boxes: Box[], others: [Pt, Pt][], air: number): Pt[] | null {
  const outA = wayOut(a, boxA)
  const outB = wayOut(b, boxB)
  const lines = (lo: (r: Box) => number, size: (r: Box) => number, p: number, q: number) =>
    [...new Set([p, q, (p + q) / 2, ...boxes.flatMap((r) => LANES.flatMap((m) => [lo(r) - m, lo(r) + size(r) + m]))])].sort((m, n) => m - n)
  const xs = lines((r) => r.x, (r) => r.w, a.x, b.x)
  const ys = lines((r) => r.y, (r) => r.h, a.y, b.y)

  // the short piece from a leg to the edge of its own part may cross that part
  const onStub = (m: Pt, t: Pt, out: Way) => (STEP[out][0] === 0 ? m.x === t.x && (m.y - t.y) * STEP[out][1] >= 0 : m.y === t.y && (m.x - t.x) * STEP[out][0] >= 0)
  const inside = (m: Pt, r: Box) => m.x > r.x - air && m.x < r.x + r.w + air && m.y > r.y - air && m.y < r.y + r.h + air
  const same = (r: Box, s: Box) => r.x === s.x && r.y === s.y && r.w === s.w && r.h === s.h
  const blocked = (m: Pt) => boxes.some((r) => inside(m, r) && !(same(r, boxA) && onStub(m, a, outA)) && !(same(r, boxB) && onStub(m, b, outB)))

  // what a piece of wire costs: its length, more beside another wire, and a bit for each crossing
  const price = (p: Pt, q: Pt) => {
    const length = Math.abs(p.x - q.x) + Math.abs(p.y - q.y)
    const flat = p.y === q.y
    let cost = length
    for (const [s, e] of others) {
      const alongO = flat ? Math.abs(s.y - e.y) < 1 : Math.abs(s.x - e.x) < 1
      const [lo, hi] = flat ? [Math.min(p.x, q.x), Math.max(p.x, q.x)] : [Math.min(p.y, q.y), Math.max(p.y, q.y)]
      if (alongO) {
        const [olo, ohi] = flat ? [Math.min(s.x, e.x), Math.max(s.x, e.x)] : [Math.min(s.y, e.y), Math.max(s.y, e.y)]
        const gap = flat ? Math.abs(s.y - p.y) : Math.abs(s.x - p.x)
        if (gap < APART) cost += Math.max(0, Math.min(hi, ohi) - Math.max(lo, olo)) * 6
      } else {
        // where the other wire meets our line
        const [s1, e1] = flat ? [s.y - p.y, e.y - p.y] : [s.x - p.x, e.x - p.x]
        if (s1 * e1 >= 0) continue
        const k = s1 / (s1 - e1)
        const at = flat ? s.x + (e.x - s.x) * k : s.y + (e.y - s.y) * k
        if (at >= lo && at < hi) cost += CROSS
      }
    }
    return cost
  }

  // the cheapest way over the grid (Dijkstra); a place is x, y and the way we came
  const id = (i: number, j: number, way: number) => (j * xs.length + i) * 4 + way
  const best = new Float64Array(xs.length * ys.length * 4).fill(Infinity)
  const from = new Int32Array(best.length).fill(-1)
  const start = id(xs.indexOf(a.x), ys.indexOf(a.y), outA)
  const end = id(xs.indexOf(b.x), ys.indexOf(b.y), (outB + 2) % 4)
  best[start] = 0
  const heap: [number, number][] = [[0, start]]
  const push = (x: [number, number]) => {
    let i = heap.push(x) - 1
    while (i && heap[(i - 1) >> 1][0] > heap[i][0]) {
      const up = (i - 1) >> 1
      ;[heap[i], heap[up]] = [heap[up], heap[i]]
      i = up
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      for (let i = 0; ; ) {
        let m = i
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c
        if (m === i) break
        ;[heap[i], heap[m]] = [heap[m], heap[i]]
        i = m
      }
    }
    return top
  }
  while (heap.length) {
    const [cost, at] = pop()
    if (at === end) break
    if (cost > best[at]) continue
    const way = at % 4
    const i = (at >> 2) % xs.length
    const j = Math.floor((at >> 2) / xs.length)
    for (let w = 0; w < 4; w++) {
      if (w === (way + 2) % 4 || (at === start && w !== outA)) continue // never back, and leave the leg by its side
      const [i2, j2] = [i + STEP[w][0], j + STEP[w][1]]
      if (i2 < 0 || j2 < 0 || i2 >= xs.length || j2 >= ys.length) continue
      const [p, q] = [{ x: xs[i], y: ys[j] }, { x: xs[i2], y: ys[j2] }]
      if (blocked({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 })) continue
      const next = cost + price(p, q) + (w === way ? 0 : CORNER)
      const to = id(i2, j2, w)
      if (next >= best[to]) continue
      best[to] = next
      from[to] = at
      push([next, to])
    }
  }
  if (best[end] === Infinity) return null
  const way: Pt[] = []
  for (let at = end; at !== -1; at = from[at]) way.unshift({ x: xs[(at >> 2) % xs.length], y: ys[Math.floor((at >> 2) / xs.length)] })
  // keep only the corners
  return way.filter((p, i) => i > 0 && i < way.length - 1 && !((way[i - 1].x === p.x && p.x === way[i + 1].x) || (way[i - 1].y === p.y && p.y === way[i + 1].y)))
}
