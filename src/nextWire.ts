import { PLUG_PLAN, bestSpot, freeHole, plugsOf, stripJoins, withPlugs } from './breadboard'
import type { LedColor, Part, PartType, TerminalRef, Wire } from './store'
import { BOARDS, isBoard } from './board'
import { stripOf } from './breadboardShape'
import { TERMINALS } from './store'
import type { Stage } from './guides'

// ======================================================================
// 💡 "Help me": compare the kid's circuit with the mission's plan (guides.ts)
// and pick ONE next thing to do: add a part, lay a wire, take a wire away, or set a value.
// ======================================================================

export type HelpAction =
  | { kind: 'add'; type: PartType }
  | { kind: 'wire'; from: TerminalRef; to: TerminalRef }
  | { kind: 'unwire'; wire: Wire; a: TerminalRef; b: TerminalRef } // a and b should not be joined
  | { kind: 'plug'; partId: number; x: number; y: number } // 🔳 push this part into the breadboard: its place
  | { kind: 'set'; partId: number; ohms?: number; color?: LedColor }
  | { kind: 'done' } // the wiring matches the plan

// legs that may be either way round
const SWAPPABLE: Partial<Record<PartType, true>> = { resistor: true, switch: true, button: true, motor: true, pump: true, emagnet: true, lab: true, ldr: true, pot: true }

type Slot = { refs: TerminalRef[]; prefer: TerminalRef } // one leg of the plan (a board slot may accept several pins)

export function nextHelp(stage: Stage, parts: Part[], realWires: Wire[], nodeOf: (r: TerminalRef) => string, checkConflicts: boolean): HelpAction {
  const wires = withPlugs(parts, realWires) // a leg in the breadboard is as good as wired to its hole
  const ends = new Set(wires.flatMap((w) => [`${w.from.partId}:${w.from.term}`, `${w.to.partId}:${w.to.term}`]))
  const isWired = (r: TerminalRef) => ends.has(`${r.partId}:${r.term}`)

  // ---------- 1. which of the kid's parts plays which role ----------
  const assigned = new Map<string, Part>()
  const swapped = new Set<string>()
  const used = new Set<number>()
  // the board first, then parts that go straight to their own pin: they tell many equal LEDs apart
  const hasPin = (role: string) => stage.nets.some((n) => n.some((l) => l.startsWith(`${role}.`)) && n.some((l) => /^B\.[DA]\d/.test(l)))
  const roleNames = Object.keys(stage.roles).sort(
    (a, b) => Number(b === 'B') - Number(a === 'B') || Number(b === 'bat') - Number(a === 'bat') || Number(hasPin(b)) - Number(hasPin(a)),
  )
  const board = () => assigned.get('B')

  // a board leg like "B.GND" or "B.any:D13" → the pins it may use
  const boardSlot = (pin: string): Slot | null => {
    const b = board()
    if (!b || !isBoard(b.type)) return null
    const def = BOARDS[b.type]
    const at = (term: string) => ({ partId: b.id, term })
    if (pin === 'GND') return { refs: [at('GND'), at('GND2')], prefer: at('GND') }
    if (pin === 'PWR') return { refs: [at(def.power)], prefer: at(def.power) }
    const [kind, name] = pin.includes(':') ? pin.split(':') : ['fixed', pin]
    if (kind === 'fixed') return { refs: [at(name)], prefer: at(name) }
    const pool = kind === 'pwm' ? def.pwm : def.digital
    return { refs: [name, ...pool.filter((p) => p !== name)].map(at), prefer: at(name) }
  }
  const legRef = (role: string, term: string, part = assigned.get(role), swap = swapped.has(role)): TerminalRef | null => {
    if (!part) return null
    const t = swap && SWAPPABLE[part.type] ? (term === 'a' ? 'b' : term === 'b' ? 'a' : term) : term
    return { partId: part.id, term: t }
  }
  const slotOf = (leg: string): Slot | null => {
    const [role, term] = [leg.slice(0, leg.indexOf('.')), leg.slice(leg.indexOf('.') + 1)]
    if (role === 'B') return boardSlot(term)
    const r = legRef(role, term)
    return r ? { refs: [r], prefer: r } : null
  }

  // then always the part with the most wires of its own to parts we already know (two equal motors, each
  // with its own transistor and resistor, must not be mixed up): pin → resistor → transistor → motor
  const roleOf = (leg: string) => leg.slice(0, leg.indexOf('.'))
  const privateNets = stage.nets.filter((n) => !n.some((l) => ['B', 'bat'].includes(roleOf(l))))
  const links = (role: string) => privateNets.filter((n) => n.some((l) => roleOf(l) === role) && n.some((l) => roleOf(l) !== role && assigned.has(roleOf(l)))).length
  const waiting = [...roleNames]
  while (waiting.length) {
    const first = waiting[0]
    const role = first === 'B' || first === 'bat' || hasPin(first) ? first : waiting.reduce((a, b) => (links(b) > links(a) ? b : a))
    waiting.splice(waiting.indexOf(role), 1)
    const want = stage.roles[role]
    const cands = parts.filter((p) => p.type === want.type && !used.has(p.id))
    if (!cands.length) return { kind: 'add', type: want.type }
    // score: how many of this role's legs already sit with the right partners
    const score = (p: Part, swap: boolean) => {
      let n = 0
      for (const net of stage.nets) {
        for (const leg of net) {
          if (!leg.startsWith(`${role}.`)) continue
          const mine = legRef(role, leg.slice(role.length + 1), p, swap)!
          if (!isWired(mine)) continue
          for (const other of net) {
            if (other === leg) continue
            const s = slotOf(other)
            if (s?.refs.some((r) => isWired(r) && nodeOf(r) === nodeOf(mine))) n++
          }
        }
      }
      const props = (want.ohms === undefined || p.ohms === want.ohms) && (want.color === undefined || (p.color ?? 'red') === want.color)
      const legs = [...ends].filter((e) => e.startsWith(`${p.id}:`)).length
      return n * 10 + (props ? 3 : 0) + legs * 0.01
    }
    let best = { part: cands[0], swap: false, s: -1 }
    for (const p of cands) for (const swap of SWAPPABLE[p.type] ? [false, true] : [false]) {
      const s = score(p, swap)
      if (s > best.s) best = { part: p, swap, s }
    }
    assigned.set(role, best.part)
    used.add(best.part.id)
    if (best.swap) swapped.add(role)
  }

  // ---------- 2. merge nets that share a leg ----------
  const nets: string[][] = []
  for (const net of stage.nets) {
    const hits = nets.filter((n) => n.some((l) => net.includes(l)))
    const merged = [...new Set([...hits.flat(), ...net])]
    hits.forEach((h) => nets.splice(nets.indexOf(h), 1))
    nets.push(merged)
  }
  // keep the plan's order: sort by the first appearance of each net's first leg
  const order = (n: string[]) => Math.min(...n.map((l) => stage.nets.findIndex((x) => x.includes(l))))
  nets.sort((a, b) => order(a) - order(b))
  const slotsOf = nets.map((n) => n.map(slotOf).filter((s): s is Slot => !!s))

  // where a slot sits now: a fixed leg's own spot, or the pin (of several allowed) that joins its net
  const placed = (slot: Slot, net: Slot[]): TerminalRef | null => {
    if (slot.refs.length === 1) return isWired(slot.refs[0]) ? slot.refs[0] : null
    const others = net.filter((s) => s !== slot && s.refs.length === 1 && isWired(s.refs[0])).map((s) => nodeOf(s.refs[0]))
    return slot.refs.find((r) => isWired(r) && (others.includes(nodeOf(r)) || slot.refs[0] === r)) ?? null
  }

  // ---------- 3. wires that join things which should stay apart ----------
  if (checkConflicts) {
    const owner = new Map<string, number>() // spot → net
    const legsAt = new Map<string, TerminalRef[]>()
    for (let i = 0; i < slotsOf.length; i++) {
      for (const slot of slotsOf[i]) {
        const at = placed(slot, slotsOf[i])
        if (!at) continue
        const node = nodeOf(at)
        legsAt.set(`${i}|${node}`, [...(legsAt.get(`${i}|${node}`) ?? []), at])
        const prev = owner.get(node)
        if (prev === undefined) owner.set(node, i)
        else if (prev !== i) {
          const mineSet = new Set((legsAt.get(`${i}|${node}`) ?? []).map((r) => `${r.partId}:${r.term}`))
          const theirs = new Set((legsAt.get(`${prev}|${node}`) ?? []).map((r) => `${r.partId}:${r.term}`))
          const k = (r: TerminalRef) => `${r.partId}:${r.term}`
          const onBoard = plugsTogether(parts, legsAt.get(`${prev}|${node}`) ?? [], legsAt.get(`${i}|${node}`) ?? [], realWires)
          if (onBoard) return { kind: 'unwire', ...onBoard }
          const culprit =
            wires.find((w) => (mineSet.has(k(w.from)) && theirs.has(k(w.to))) || (mineSet.has(k(w.to)) && theirs.has(k(w.from)))) ??
            wires.find((w) => mineSet.has(k(w.from)) || mineSet.has(k(w.to)))
          if (culprit) return { kind: 'unwire', wire: culprit, a: (legsAt.get(`${prev}|${node}`) ?? [at])[0], b: at }
        }
      }
    }
  }

  // ---------- 4. parts that still have to go into the breadboard ----------
  const bb = assigned.get('bb')
  if (bb) {
    const plugged = new Set(plugsOf(parts).map((p) => `${p.leg.partId}:${p.leg.term}`))
    for (const role of Object.keys(stage.roles)) {
      const part = assigned.get(role)!
      if (!PLUG_PLAN[part.type] || TERMINALS[part.type].every((t) => plugged.has(`${part.id}:${t.name}`))) continue
      const partners: Record<string, { refs: TerminalRef[]; near: boolean }> = {}
      for (const net of nets)
        for (const leg of net)
          if (leg.startsWith(`${role}.`)) partners[slotOf(leg)!.prefer.term] = { refs: net.filter((l) => l !== leg).flatMap((l) => slotOf(l)?.refs.filter(isWired) ?? []), near: !net.some((l) => /^(B|bat)\./.test(l)) }
      const spot = bestSpot(part, bb, parts, realWires, partners, nodeOf)
      if (spot) return { kind: 'plug', partId: part.id, ...spot }
    }
  }

  // ---------- 5. the next missing wire ----------
  for (const net of slotsOf) {
    if (net.length < 2) continue
    const groups = new Map<string, Slot[]>()
    for (const slot of net) {
      const at = placed(slot, net)
      const node = at ? nodeOf(at) : `alone:${slot.prefer.partId}:${slot.prefer.term}`
      groups.set(node, [...(groups.get(node) ?? []), slot])
    }
    if (groups.size < 2) continue
    const list = [...groups.values()].sort((a, b) => b.length - a.length)
    const fromSlot = list[0].find((s) => placed(s, net)) ?? list[0][0]
    const from = placed(fromSlot, net) ?? pickFree(fromSlot, isWired)
    const toSlot = list[1][0]
    // (a leg in the breadboard: the wire goes to a free hole of its strip)
    return { kind: 'wire', from: freeHole(from, parts, realWires), to: freeHole(placed(toSlot, net) ?? pickFree(toSlot, isWired), parts, realWires) }
  }

  // ---------- 6. values: resistor sizes, LED colours ----------
  for (const role of roleNames) {
    const want = stage.roles[role]
    const p = assigned.get(role)!
    if (want.ohms !== undefined && p.ohms !== want.ohms) return { kind: 'set', partId: p.id, ohms: want.ohms }
    if (want.color !== undefined && (p.color ?? 'red') !== want.color) return { kind: 'set', partId: p.id, color: want.color }
  }
  return { kind: 'done' }
}

// 🔳 two legs that must stay apart are joined through the breadboard: what to take away?
// Both legs in the same strip: one of the parts. Otherwise the wire that joins them.
function plugsTogether(parts: Part[], these: TerminalRef[], those: TerminalRef[], wires: Wire[]) {
  const plugs = plugsOf(parts)
  if (!plugs.length) return null
  const k = (r: TerminalRef) => `${r.partId}:${r.term}`
  const strip = (r: TerminalRef) => {
    const p = plugs.find((x) => k(x.leg) === k(r))
    return p && `${p.hole.partId}:${stripOf(p.hole.term)}`
  }
  for (const a of these) for (const b of those) if (strip(a) && strip(a) === strip(b)) return { wire: { id: -1, from: b, to: plugs.find((x) => k(x.leg) === k(b))!.hole }, a, b }
  const [a, b] = [these[0], those[those.length - 1]]
  const joins = [...stripJoins(parts), ...plugs.map((p): [string, string] => [k(p.leg), k(p.hole)])]
  const apart = (without: Wire) => {
    const up = new Map<string, string>()
    const find = (x: string): string => (up.has(x) ? find(up.get(x)!) : x)
    for (const [x, y] of [...joins, ...wires.filter((w) => w !== without).map((w) => [k(w.from), k(w.to)])]) {
      const [m, n] = [find(x), find(y)]
      if (m !== n) up.set(m, n)
    }
    return find(k(a)) !== find(k(b))
  }
  const wire = wires.find(apart)
  return wire ? { wire, a, b } : null
}

// a board slot that accepts several pins: the suggested one, or the first free one
function pickFree(slot: Slot, isWired: (r: TerminalRef) => boolean): TerminalRef {
  if (slot.refs.length === 1 || !isWired(slot.prefer)) return slot.prefer
  return slot.refs.find((r) => !isWired(r)) ?? slot.prefer
}
