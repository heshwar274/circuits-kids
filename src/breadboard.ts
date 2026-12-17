import type { PartType, TerminalRef, Wire } from './store'
import { TERMINALS, partBox, terminalPoint } from './store'
import type { Part } from './store'
import { COLS, PITCH, ROWS, ROW_Y, colX, holesOf, stripOf } from './breadboardShape'

// ======================================================================
// 🔳 The breadboard. Holes a–e of one number are joined inside (a short line of 5), so are f–j,
// and the two long lines: p = red + line, m = blue − line.
// A part is "plugged in" where its legs lie on holes: no wire is needed there.
// ======================================================================

export * from './breadboardShape'

// parts with legs that fit into the holes
const PLUGS: PartType[] = ['led', 'resistor', 'ldr', 'button', 'buzzer', 'pot', 'transistor', 'rgb', 'temp', 'distance', 'pir', 'sound']
export const canPlug = (t: PartType) => PLUGS.includes(t)
const REACH = 13 // a leg bends this far to its hole (board units)

export type Plug = { leg: TerminalRef; hole: TerminalRef }

// the hole under a point, at most `reach` away
export function holeAt(board: Part, x: number, y: number, reach = REACH): string | null {
  const [dx, dy] = [x - board.x, y - board.y]
  const c = Math.max(1, Math.min(COLS, Math.round(dx / PITCH)))
  const row = ROWS.reduce((best, r) => (Math.abs(ROW_Y[r] - dy) < Math.abs(ROW_Y[best] - dy) ? r : best))
  return Math.hypot(colX(c) - dx, ROW_Y[row] - dy) <= reach ? `${row}${c}` : null
}

export function plugsOf(parts: Part[]): Plug[] {
  const boards = parts.filter((p) => p.type === 'breadboard')
  if (!boards.length) return []
  return parts.flatMap((p) => {
    if (!canPlug(p.type)) return []
    return TERMINALS[p.type].flatMap(({ name }) => {
      const at = terminalPoint(p, name)
      for (const b of boards) {
        const hole = holeAt(b, at.x, at.y)
        if (hole) return [{ leg: { partId: p.id, term: name }, hole: { partId: b.id, term: hole } }]
      }
      return []
    })
  })
}

// the same as wires, for everything that looks at "what is this leg joined to?" (their ids are below 0)
export const withPlugs = (parts: Part[], wires: Wire[]): Wire[] => [...wires, ...plugsOf(parts).map((p, i) => ({ id: -i - 1, from: p.leg, to: p.hole }))]

// the legs that the breadboard itself joins, as pairs of keys "partId:term"
export function stripJoins(parts: Part[]): [string, string][] {
  return parts.flatMap((p) => {
    if (p.type !== 'breadboard') return []
    return ROWS.flatMap((r) =>
      r === 'p' || r === 'm'
        ? Array.from({ length: COLS - 1 }, (_, i): [string, string] => [`${p.id}:${r}1`, `${p.id}:${r}${i + 2}`])
        : r === 'a' || r === 'f'
          ? []
          : Array.from({ length: COLS }, (_, i): [string, string] => [`${p.id}:${r < 'f' ? 'a' : 'f'}${i + 1}`, `${p.id}:${r}${i + 1}`]),
    )
  })
}

// let go near the holes: slide the part a little, so all its legs sit on holes
export function snapToHoles(part: Part, parts: Part[]): { x: number; y: number } | null {
  if (!canPlug(part.type)) return null
  for (const b of parts.filter((p) => p.type === 'breadboard')) {
    const legs = TERMINALS[part.type].map((t) => terminalPoint(part, t.name))
    const first = holeAt(b, legs[0].x, legs[0].y, 16)
    if (!first) continue
    const toHole = (x: number, y: number) => {
      const h = holeAt(b, x, y, 16)
      if (!h) return null
      return { x: b.x + colX(Number(h.slice(1))) - x, y: b.y + ROW_Y[h[0]] - y }
    }
    // first leg on its hole, then share the rest of the error between the legs
    const d = toHole(legs[0].x, legs[0].y)!
    const rest = legs.map((l) => toHole(l.x + d.x, l.y + d.y))
    if (rest.some((r) => !r)) continue
    const middle = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2
    return { x: part.x + d.x + middle(rest.map((r) => r!.x)), y: part.y + d.y + middle(rest.map((r) => r!.y)) }
  }
  return null
}

// ---------- how the breadboard missions are built ----------

// the leg that goes into a hole (the other legs follow)
export const PLUG_PLAN: Partial<Record<PartType, [leg: string, hole: string]>> = { resistor: ['a', 'd3'], led: ['anode', 'b7'], button: ['a', 'h10'] }

const legsOf = (p: Part) => TERMINALS[p.type].map((t) => ({ term: t.name, ...terminalPoint(p, t.name) }))
const k = (r: TerminalRef) => `${r.partId}:${r.term}`

// the legs that really go somewhere: they have a wire, or share their strip with another leg or wire
export function joinedLegs(parts: Part[], wires: Wire[]): Set<string> {
  const ends = wires.flatMap((w) => [w.from, w.to])
  const out = new Set(ends.map(k))
  const plugs = plugsOf(parts)
  const strip = (hole: TerminalRef) => `${hole.partId}:${stripOf(hole.term)}`
  const boards = new Set(parts.filter((p) => p.type === 'breadboard').map((p) => p.id))
  const used = [...plugs.map((p) => strip(p.hole)), ...ends.filter((r) => boards.has(r.partId)).map(strip)]
  for (const p of plugs) if (used.filter((x) => x === strip(p.hole)).length > 1) out.add(k(p.leg))
  return out
}

// 💡 Help me: the best place for a part. Every leg on its own strip, beside the legs it must be joined to.
// partners: for each leg, the legs it belongs to (from the wiring plan); near = joined by sharing a strip, not by a wire to the board or battery
export function bestSpot(part: Part, board: Part, parts: Part[], wires: Wire[], partners: Record<string, { refs: TerminalRef[]; near: boolean }>, nodeOf: (r: TerminalRef) => string): { x: number; y: number } | null {
  const plan = PLUG_PLAN[part.type]
  if (!plan) return null
  const others = parts.filter((p) => p.id !== part.id)
  const taken = [...plugsOf(others).map((p) => p.hole), ...wires.flatMap((w) => [w.from, w.to])].filter((r) => r.partId === board.id).map((r) => r.term)
  const strips = new Set(taken.map(stripOf))
  const bodies = others.filter((p) => canPlug(p.type)).map(partBox)
  const at = terminalPoint(part, plan[0])
  const home = { x: colX(Number(plan[1].slice(1))), y: ROW_Y[plan[1][0]] }
  let best: { x: number; y: number; score: number } | null = null
  for (const row of ROWS.slice(2))
    for (let c = 1; c <= COLS; c++) {
      const moved = { ...part, x: part.x + board.x + colX(c) - at.x, y: part.y + board.y + ROW_Y[row] - at.y }
      const spot = { ...moved, ...(snapToHoles(moved, [board]) ?? { x: NaN }) }
      const legs = legsOf(spot).map((l) => ({ term: l.term, hole: Number.isFinite(spot.x) ? holeAt(board, l.x, l.y) : null }))
      if (legs.some((l) => !l.hole || taken.includes(l.hole) || 'pm'.includes(l.hole[0]))) continue
      if (new Set(legs.map((l) => stripOf(l.hole!))).size < legs.length) continue
      let shared = 0
      const clash = legs.some((l) => {
        if (!strips.has(stripOf(l.hole!))) return false
        const node = nodeOf({ partId: board.id, term: l.hole! })
        if (!partners[l.term]?.refs.some((r) => nodeOf(r) === node)) return true
        if (partners[l.term].near) shared++
        return false
      })
      if (clash) continue
      const box = partBox({ ...part, x: spot.x, y: spot.y })
      const covers = bodies.some((b) => box.x < b.x + b.w && b.x < box.x + box.w && box.y < b.y + b.h && b.y < box.y + box.h)
      const score = shared * 10_000 - (covers ? 5_000 : 0) - Math.hypot(colX(c) - home.x, ROW_Y[row] - home.y)
      if (!best || score > best.score) best = { x: spot.x, y: spot.y, score }
    }
  return best && { x: best.x, y: best.y }
}

// the hole for a wire to a plugged leg: free, and away from the parts so it is easy to reach
export function freeHole(leg: TerminalRef, parts: Part[], wires: Wire[]): TerminalRef {
  const plugs = plugsOf(parts)
  const mine = plugs.find((p) => k(p.leg) === k(leg))
  if (!mine) return leg
  const board = parts.find((p) => p.id === mine.hole.partId)!
  const taken = new Set([...plugs.map((p) => k(p.hole)), ...wires.flatMap((w) => [k(w.from), k(w.to)])])
  const bodies = parts.filter((p) => plugs.some((x) => x.leg.partId === p.id)).map(partBox)
  const away = (hole: string) => {
    const [x, y] = [board.x + colX(Number(hole.slice(1))), board.y + ROW_Y[hole[0]]]
    return Math.min(...bodies.map((b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))))
  }
  const free = holesOf(stripOf(mine.hole.term)).filter((h) => !taken.has(`${board.id}:${h}`)).sort((a, b) => away(b) - away(a))
  return free.length ? { partId: board.id, term: free[0] } : leg
}
