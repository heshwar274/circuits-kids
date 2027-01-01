// Draws a tidy finished circuit for every mission from its wiring plan (src/guides.ts) and writes
// src/finishedCircuits.ts. Run it again after changing a plan or adding a mission: npm run make:finished
//
// All parts stand in one row above the board (or battery). Each group of joined legs gets its own
// horizontal lane between them, so no two different wires ever lie on top of each other.
// A small search picks the order of the parts and lanes with the fewest crossings.
import './ticked' // (also the lessons that open only with a tick)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { BOARDS, isBoard } from '../src/board'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import { GUIDES } from '../src/guides'
import type { Stage } from '../src/guides'
import type { Circuit } from '../src/missions'
import { nextHelp } from '../src/nextWire'
import { cleanWire } from '../src/cleanWire'
import { PATH } from '../src/path'
import { simulate } from '../src/sim'
import { DEFAULT_ROOM, PART_SIZES, TERMINALS, buildCircuit } from '../src/store'
import type { Part, Wire } from '../src/store'

// the two-switch lock starts as the AND lock: the class turns it into the OR lock together
const FIRST_STAGE = ['lock']
const LANE = 16
const GAP = 30
const FLIPS = ['resistor', 'switch', 'button', 'ldr', 'motor', 'pump', 'emagnet', 'pot', 'lab']

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = (n: number) => Math.floor(rnd() * n)

type Pt = { x: number; y: number }
// a leg: where its wire starts, the corners on its way to the lanes, and the x where it comes in
type Leg = { ref: string; x: number; top: boolean; path: Pt[] }
type State = { order: string[]; flip: Set<string>; nets: number[]; shift: number }

function layout(stage: Stage, s: State, nets: string[][], base: string) {
  const sizeOf = (role: string) => PART_SIZES[stage.roles[role].type]
  const tallest = Math.max(0, ...s.order.map((r) => sizeOf(r).h))
  const at: Record<string, Pt> = {}
  let x = 40
  for (const role of s.order) {
    at[role] = { x, y: 40 + tallest - sizeOf(role).h }
    x += sizeOf(role).w + GAP + (stage.roles[role].type === 'relay' ? 36 : 0)
  }
  const rowEnd = 40 + tallest
  const bw = sizeOf(base).w
  at[base] = { x: Math.round((40 + x - GAP - bw) / 2) + s.shift, y: 0 } // y: when the lanes are known

  const bottomPins = isBoard(stage.roles[base].type)
    ? [...new Set(nets.flat().filter((l) => l.startsWith('B.')).map((l) => pinOf(stage, l)))]
        .filter((p) => BOARDS[stage.roles[base].type as 'arduino'].bottom.includes(p))
        .sort((a, b) => BOARDS[stage.roles[base].type as 'arduino'].bottom.indexOf(b) - BOARDS[stage.roles[base].type as 'arduino'].bottom.indexOf(a))
    : []
  const rightPins = bottomPins.filter((p) => p !== '5V' && p !== '3V3')

  // corners of the base are given relative to the base's y (added later)
  const legOf = (leg: string): Leg => {
    const [role, name] = [leg.slice(0, leg.indexOf('.')), leg.slice(leg.indexOf('.') + 1)]
    const type = stage.roles[role].type
    const o = at[role]
    const pt = (term: string) => {
      const t = TERMINALS[type].find((q) => q.name === term)!
      return { x: o.x + t.dx, y: o.y + t.dy }
    }
    if (role === base) {
      const term = role === 'B' ? pinOf(stage, leg) : name
      const p = pt(term)
      const ref = `${role}.${term}`
      if (!bottomPins.includes(term)) return { ref, x: p.x, top: false, path: [] }
      const h = sizeOf(role).h
      const i = rightPins.indexOf(term)
      const lane = i < 0 ? o.x - 18 : o.x + bw + 18 + LANE * i
      const y = h + 14 + (i < 0 ? 0 : LANE * i)
      return { ref, x: lane, top: false, path: [{ x: p.x, y }, { x: lane, y }] }
    }
    const term = s.flip.has(role) ? (name === 'a' ? 'b' : name === 'b' ? 'a' : name) : name
    const p = pt(term)
    const ref = `${role}.${term}`
    if (type === 'relay' && (term === 'com' || term === 'no')) {
      const far = term === 'com'
      const lane = o.x + sizeOf(role).w + (far ? 30 : 14)
      const y = o.y - (far ? 26 : 10)
      return { ref, x: lane, top: true, path: [{ x: p.x, y }, { x: lane, y }] }
    }
    return { ref, x: p.x, top: true, path: [] }
  }
  const legs = nets.map((n) => n.map(legOf).sort((a, b) => a.x - b.x))

  // ---------- lanes: nets that do not meet may share one ----------
  const lanes: number[][] = []
  const laneOf: number[] = []
  const span = (i: number) => [legs[i][0].x, legs[i][legs[i].length - 1].x]
  for (const i of s.nets) {
    const [a, b] = span(i)
    let k = lanes.findIndex((l) => l.every((j) => span(j)[1] + 18 < a || span(j)[0] - 18 > b))
    if (k < 0) k = lanes.push([]) - 1
    lanes[k].push(i)
    laneOf[i] = k
  }

  // ---------- how good is it? ----------
  let bad = 0
  let cost = lanes.length * 4 + Math.abs(s.shift) / 15
  const all = legs.flatMap((l, net) => l.map((leg) => ({ ...leg, net, lane: laneOf[net] })))
  for (const [i, a] of all.entries()) {
    cost += Math.abs(a.x - legs[a.net][0].x) / 60
    for (const b of all.slice(i + 1)) {
      if (a.net === b.net || Math.abs(a.x - b.x) >= 10) continue
      const [t, d] = a.top ? [a, b] : [b, a]
      if (a.top === b.top || t.lane >= d.lane) bad++
    }
    legs.forEach((l, net) => {
      if (net === a.net || a.x <= l[0].x || a.x >= l[l.length - 1].x) return
      if (a.top ? laneOf[net] < a.lane : laneOf[net] > a.lane) cost += 10
    })
  }
  cost += bad * 1000

  const draw = (): Circuit => {
    const laneY = (k: number) => rowEnd + 22 + k * LANE
    at[base].y = laneY(Math.max(0, lanes.length - 1)) + 26
    const wires: Circuit['wires'] = legs.flatMap((l, net) =>
      l.slice(1).map((to, i) => {
        const from = l[i]
        const y = laneY(laneOf[net])
        const way = (leg: Leg) => leg.path.map((p) => (leg.top ? p : { x: p.x, y: p.y + at[base].y }))
        const bends = [...way(from), { x: from.x, y }, { x: to.x, y }, ...way(to).reverse()]
        return { from: from.ref as `${string}.${string}`, to: to.ref as `${string}.${string}`, bends: from.x === to.x ? [...way(from), ...way(to).reverse()] : bends }
      }),
    )
    const parts = [base, ...s.order].map((key) => ({ key, type: stage.roles[key].type, ...at[key], ...extra(stage, key) }))
    return { parts, wires }
  }
  return { cost, bad, draw }
}

const pinOf = (stage: Stage, leg: string) => {
  const pin = leg.slice(2)
  if (pin === 'GND') return 'GND2' // the GND pin on the top edge
  if (pin === 'PWR') return BOARDS[stage.roles.B.type as 'arduino'].power
  return pin.includes(':') ? pin.split(':')[1] : pin
}

let ohms = 330
let mission = ''
const extra = (stage: Stage, role: string) => {
  const r = stage.roles[role]
  if (mission === 'series' && role === 'r2') return { ohms: 220 } // the answer of its puzzle: 330 + 220 = 550
  if (r.type === 'led') return { color: r.color ?? ('red' as const) }
  if (r.type === 'resistor') return { ohms: r.ohms ?? ohms }
  if (r.type === 'battery') return { volts: 9 }
  if (r.type === 'switch') return { closed: false }
  if (r.type === 'button') return { pressed: false }
  if (r.type === 'pot') return { ohms: 10000, knob: 0.5 }
  return {}
}

function solve(stage: Stage) {
  const base = stage.roles.B ? 'B' : 'bat'
  const roles = Object.keys(stage.roles).filter((r) => r !== base)
  // nets that share a leg are one net
  const nets: string[][] = []
  for (const net of stage.nets) {
    const hits = nets.filter((n) => n.some((l) => net.includes(l)))
    hits.forEach((h) => nets.splice(nets.indexOf(h), 1))
    nets.push([...new Set([...hits.flat(), ...net])])
  }
  const swap = <T,>(list: T[]) => {
    if (list.length < 2) return list
    const out = [...list]
    const [i, j] = [pick(out.length), pick(out.length)]
    ;[out[i], out[j]] = [out[j], out[i]]
    return out
  }
  let best: { s: State; cost: number } | null = null
  for (let start = 0; start < 24; start++) {
    let s: State = { order: [...roles], flip: new Set(), nets: nets.map((_, i) => i).sort(() => rnd() - 0.5), shift: 0 }
    if (start % 3) for (let i = 0; i < 8; i++) s.order = swap(s.order)
    let cost = layout(stage, s, nets, base).cost
    for (let i = 0; i < 2500; i++) {
      const t: State = { ...s, flip: new Set(s.flip) }
      const move = pick(4)
      if (move === 0) t.order = swap(t.order)
      if (move === 1) t.nets = swap(t.nets)
      if (move === 2) t.shift = Math.max(-200, Math.min(200, t.shift + (pick(13) - 6) * 5))
      if (move === 3) {
        const can = roles.filter((r) => FLIPS.includes(stage.roles[r].type))
        const r = can[pick(can.length)]
        if (r && !t.flip.delete(r)) t.flip.add(r)
      }
      const c = layout(stage, t, nets, base).cost
      if (c <= cost || rnd() < Math.exp((cost - c) / (12 * (1 - i / 2500) + 0.01))) [s, cost] = [t, c]
      if (!best || cost < best.cost) best = { s, cost }
    }
  }
  return layout(stage, best!.s, nets, base)
}

// 🔳 a mission on a breadboard: do exactly what 💡 Help me says, until it says "done"
function onBreadboard(stage: Stage): Circuit {
  const START: Record<string, Pt> = { arduino: { x: 40, y: 190 }, battery: { x: 180, y: 230 }, breadboard: { x: 460, y: 90 } }
  const parts: Part[] = []
  let wires: Wire[] = []
  for (let turn = 0; turn < 60; turn++) {
    const sim = simulate(parts, wires, true, { light: 0.8, room: DEFAULT_ROOM }, new Map())
    const help = nextHelp(stage, parts, wires, sim.nodeOf, true)
    if (help.kind === 'done') break
    if (help.kind === 'add') parts.push({ id: parts.length + 1, type: help.type, ...(START[help.type] ?? { x: -2000 - 400 * parts.length, y: 0 }), ...(help.type === 'led' && { color: 'red' as const }), ...(help.type === 'resistor' && { ohms }), ...(help.type === 'battery' && { volts: 9 }) })
    else if (help.kind === 'plug') Object.assign(parts.find((p) => p.id === help.partId)!, { x: Math.round(help.x), y: Math.round(help.y) })
    else if (help.kind === 'wire') wires.push({ id: 100 + wires.length, from: help.from, to: help.to })
    else throw new Error(`${mission}: help says ${JSON.stringify(help)}`)
  }
  for (let k = 0; k < 2; k++) for (const w of wires) wires = wires.map((x) => (x.id === w.id ? { ...x, bends: cleanWire(parts, wires, w)?.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })) } : x))
  const name = (id: number) => `${parts.find((p) => p.id === id)!.type}${id}`
  return {
    parts: parts.map(({ id, ...p }) => ({ key: name(id), ...p })),
    wires: wires.map((w) => ({ from: `${name(w.from.partId)}.${w.from.term}`, to: `${name(w.to.partId)}.${w.to.term}`, ...(w.bends?.length && { bends: w.bends }) })),
  }
}

// words after the command: draw only missions with that in their id (and new ones), keep the others as they are
// A part like 1/3 draws one third of the new plans into node_modules/.cache/circuits (parts can run side by side);
// the run without a part then uses them and writes src/finishedCircuits.ts.
const PART = /^(\d+)\/(\d+)$/
const part = process.argv.slice(2).map((a) => PART.exec(a)).find((x) => x)
const redo = process.argv.slice(2).filter((a) => !PART.test(a))
const DRAWN = 'node_modules/.cache/circuits'
// the same plan gives the same circuit: each one is drawn only once
const planKey = (stage: Stage) => JSON.stringify([stage.roles, stage.nets, ohms])
const drawn = new Map<string, Circuit>()
// which plan each kept circuit was drawn from: a changed plan is drawn again
const PLANS = 'node_modules/.cache/circuit-plans.json'
const oldPlans: Record<string, string> = existsSync(PLANS) ? JSON.parse(readFileSync(PLANS, 'utf8')) : {}
const newPlans: Record<string, string> = {}
if (existsSync(DRAWN)) for (const f of readdirSync(DRAWN)) for (const [k, c] of Object.entries(JSON.parse(readFileSync(`${DRAWN}/${f}`, 'utf8')) as Record<string, Circuit>)) drawn.set(k, c)
let plans = 0
const out: Record<string, Circuit> = {}
let failures = 0
for (const item of PATH) {
  // (a 🐞 mission of a course starts with its own finished circuit)
  if (item.kind !== 'mission' || (item.mission.circuit && !item.mission.partBuilt && item.mission.circuit !== FINISHED_CIRCUITS[item.id])) continue
  const guide = GUIDES[item.id]
  const stage = guide && (FIRST_STAGE.includes(item.id) ? guide[0] : guide[guide.length - 1])
  if (!stage) {
    console.log(`✗ ${item.id}: no wiring plan`)
    failures++
    continue
  }
  mission = item.id
  ohms = item.mission.resistorValues?.[0] ?? 330
  const key = planKey(stage)
  newPlans[item.id] = key
  const kept = FINISHED_CIRCUITS[item.id]
  if (redo.length && kept && (oldPlans[item.id] ?? key) === key && !redo.some((w) => item.id.includes(w))) {
    out[item.id] = kept
    continue
  }
  const same = drawn.get(key)
  if (same) {
    out[item.id] = same
    continue
  }
  if (part && plans++ % Number(part[2]) !== Number(part[1]) - 1) {
    drawn.set(key, { parts: [], wires: [] }) // another part draws this one
    continue
  }
  const r = stage.roles.bb ? { bad: 0, cost: 0, draw: () => onBreadboard(stage) } : solve(stage)
  const circuit = r.draw()
  const { parts, wires } = buildCircuit(circuit)
  const sim = simulate(parts, wires, true, { light: 0.8, room: DEFAULT_ROOM }, new Map())
  const help = nextHelp(stage, parts, wires, sim.nodeOf, true)
  if (help.kind !== 'done' || r.bad) {
    console.log(`✗ ${item.id}: ${r.bad} wires on top of each other, help says ${JSON.stringify(help)}`)
    failures++
    continue
  }
  console.log(`${item.id}: cost ${Math.round(r.cost)}, ${parts.length} parts, ${wires.length} wires`)
  out[item.id] = circuit
  drawn.set(key, circuit)
}

const text = Object.entries(out)
  .map(([id, c]) => {
    const line = (o: object) => JSON.stringify(o).replace(/"([a-z]+)":/gi, ' $1: ').replace(/"/g, "'").replace(/\{ /g, '{ ').replace(/\}/g, ' }')
    return `  ${/^[a-z]+$/.test(id) ? id : `'${id}'`}: {\n    parts: [\n${c.parts.map((p) => `      ${line(p)},`).join('\n')}\n    ],\n    wires: [\n${c.wires.map((w) => `      ${line(w)},`).join('\n')}\n    ],\n  },`
  })
  .join('\n')
if (failures) process.exitCode = 1
// (a part keeps what it could draw, so that only the failed ones are drawn again)
if (part) {
  mkdirSync(DRAWN, { recursive: true })
  writeFileSync(`${DRAWN}/part-${part[1]}.json`, JSON.stringify(Object.fromEntries([...drawn].filter(([, c]) => c.parts.length))))
} else if (!failures) {
  writeFileSync(PLANS, JSON.stringify(newPlans))
  writeFileSync(
    'src/finishedCircuits.ts',
    `import type { Circuit } from './missions'\n\n// Made by scripts/make-finished.ts (npm run make:finished). Do not change by hand.\nexport const FINISHED_CIRCUITS: Record<string, Circuit> = {\n${text}\n}\n`,
  )
}
