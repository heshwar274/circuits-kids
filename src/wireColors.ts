import { stripJoins, withPlugs } from './breadboard'
import { isBoard } from './board'
import type { Part, TerminalRef, Wire } from './store'

// ======================================================================
// Wire colours, like real makers use them: red = joined to +, black = joined to − or GND, green = all others.
// Only wires count: the colour does not go through a part, and does not change when a switch is pressed.
// ======================================================================

export type WireColor = { main: string; shine: string }
const RED: WireColor = { main: '#dc2626', shine: '#fecaca' }
const BLACK: WireColor = { main: '#111827', shine: '#9ca3af' }
const GREEN: WireColor = { main: '#22c55e', shine: '#bbf7d0' }

const PLUS = ['pos', '5V', '3V3']
const MINUS = ['neg', 'GND', 'GND2']
const key = (r: TerminalRef) => `${r.partId}:${r.term}`

// colours in the same order as `wires`
export function wireColors(parts: Part[], wires: Wire[]): WireColor[] {
  const group = new Map<string, string>()
  const find = (k: string): string => {
    const up = group.get(k)
    return up === undefined || up === k ? k : find(up)
  }
  const join = (a: string, b: string) => find(a) !== find(b) && group.set(find(a), find(b))
  stripJoins(parts).forEach(([a, b]) => join(a, b))
  for (const w of withPlugs(parts, wires)) join(key(w.from), key(w.to))
  const sources = parts.filter((p) => p.type === 'battery' || isBoard(p.type))
  const joined = (terms: string[]) => new Set(sources.flatMap((p) => terms.map((t) => find(`${p.id}:${t}`))))
  const [plus, minus] = [joined(PLUS), joined(MINUS)]
  return wires.map((w) => {
    const g = find(key(w.from))
    // both: two batteries in a row, or a short circuit
    return plus.has(g) === minus.has(g) ? GREEN : plus.has(g) ? RED : BLACK
  })
}
