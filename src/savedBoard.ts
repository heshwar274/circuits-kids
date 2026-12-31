import { TERMINALS } from './store'
import type { HistoryItem, Part, PartType, TerminalRef, Wire } from './store'
import { MAX_SENSOR_NAME, cleanDesign } from './mySensors'
import type { Program } from './program'
import { joinDraft, splitDraft } from './buildRules'
import type { BuildLink } from './buildRules'

// ======================================================================
// 💾 A mission's board as a short text, so the circuit is still there when the player comes back.
// (The typed code is kept by itself: see auth.ts.)
// ======================================================================

type Board = { parts: Part[]; wires: Wire[]; history: HistoryItem[]; program: Program; lang: 'blocks' | 'code' }
type Packed = {
  p: [type: string, x: number, y: number, more?: Partial<Part>][]
  w: [from: string, to: string, bends?: number[]][]
  own: [parts: number[], wires: number[]] // what the player added (🧹 Clear only takes these away)
  b?: Program // the blocks
  l: 'blocks' | 'code'
}

// '' = nothing on the board: next time the mission starts fresh
export function packBoard(s: Board): string {
  const blocks = s.program.setup.length + s.program.loop.length > 0
  if (!s.parts.length && !blocks) return ''
  const at = new Map(s.parts.map((p, i) => [p.id, i]))
  const leg = (r: TerminalRef) => `${at.get(r.partId)}.${r.term}`
  const own = (kind: 'part' | 'wire', ids: number[]) => s.history.filter((h) => h.kind === kind && ids.includes(h.id)).map((h) => ids.indexOf(h.id))
  const packed: Packed = {
    p: s.parts.map((part) => {
      const more: Partial<Part> = { ...part }
      for (const k of ['id', 'type', 'x', 'y', 'pressed'] as const) delete more[k]
      return [part.type, Math.round(part.x), Math.round(part.y), ...(Object.keys(more).length ? [more] : [])] as Packed['p'][number]
    }),
    w: s.wires.map((w) => [leg(w.from), leg(w.to), ...(w.bends ? [w.bends.flatMap((b) => [Math.round(b.x), Math.round(b.y)])] : [])] as Packed['w'][number]),
    own: [own('part', s.parts.map((p) => p.id)), own('wire', s.wires.map((w) => w.id))],
    ...(blocks && { b: s.program }),
    l: s.lang,
  }
  return JSON.stringify(packed)
}

// the Free Build board also remembers which saved build it is
export const packDraft = (s: Board & { build: BuildLink | null }) => joinDraft(packBoard(s), s.build)
export const unpackDraft = (text: string | undefined) => ({ ...unpackBoard(text), build: splitDraft(text).link })

// null = nothing saved, or saved by a version we can't read any more: start fresh
export function unpackBoard(text: string | undefined) {
  if (!text) return null
  try {
    const s = JSON.parse(text) as Packed
    const parts: Part[] = s.p.map(([type, x, y, more], i) => {
      if (!TERMINALS[type as PartType] || !Number.isFinite(x) || !Number.isFinite(y)) throw new Error('unknown part')
      if (type === 'mysensor') {
        const design = cleanDesign(more?.design)
        if (!design) throw new Error('unknown sensor')
        more = { ...more, design: { ...design, name: String(more?.design?.name ?? '').slice(0, MAX_SENSOR_NAME), emoji: String(more?.design?.emoji ?? '').slice(0, 8) } }
      }
      return { ...more, ...(type === 'button' && { pressed: false }), id: i + 1, type: type as PartType, x, y }
    })
    const end = (leg: string): TerminalRef => {
      const [i, term] = leg.split('.')
      const part = parts[Number(i)]
      if (!TERMINALS[part.type].some((t) => t.name === term)) throw new Error('unknown leg')
      return { partId: part.id, term: term as TerminalRef['term'] }
    }
    const wires: Wire[] = s.w.map(([from, to, b], i) => ({
      id: parts.length + i + 1,
      from: end(from),
      to: end(to),
      ...(b?.length ? { bends: Array.from({ length: b.length / 2 }, (_, k) => ({ x: b[2 * k], y: b[2 * k + 1] })) } : {}),
    }))
    const history: HistoryItem[] = [...s.own[0].map((i) => ({ kind: 'part' as const, id: parts[i].id })), ...s.own[1].map((i) => ({ kind: 'wire' as const, id: wires[i].id }))]
    return { parts, wires, history, nextId: parts.length + wires.length + 1, ...(s.b && { program: s.b }), lang: s.l === 'blocks' ? ('blocks' as const) : ('code' as const) }
  } catch {
    return null
  }
}
