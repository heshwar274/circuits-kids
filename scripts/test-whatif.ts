// 🔬 Proves the must-try experiments and the "What if?" quizzes (src/mustTry.ts): builds every little circuit,
// runs its program for a few seconds and compares what the LED does with what the app says.
// Also: each experiment can be done in the real mission, and is not already done before it. Run: npm run test:whatif
import './ticked'
import { runRunner, newRunner } from '../src/arduino/run'
import { compile } from '../src/arduino/lang'
import { allPinsHigh } from '../src/facts'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import { MUST_TRY_IDS, beatOf, isDone, pictureOf, turnLeds } from '../src/mustTry'
import type { Ending, Setup, Try } from '../src/mustTry'
import { PATH } from '../src/path'
import { EMPTY_PROGRAM, newMachine, programToCode, stepMachine } from '../src/program'
import type { Program, World } from '../src/program'
import { simulate } from '../src/sim'
import type { BoardDrive } from '../src/sim'
import { buildCircuit } from '../src/store'
import type { Part, Wire } from '../src/store'
import type { Circuit } from '../src/missions'

let failures = 0
let checks = 0
const check = (ok: boolean, what: string) => {
  checks++
  if (!ok) {
    failures++
    console.log(`✗ ${what}`)
  }
}
const ENV = { light: 0.8 }
const TICK = 10

function build(s: Setup): { parts: Part[]; wires: Wire[] } {
  const parts: Circuit['parts'] = [s.pin ? { key: 'P', type: 'arduino', x: 0, y: 0 } : { key: 'P', type: 'battery', x: 0, y: 0, volts: s.volts }]
  const wires: Circuit['wires'] = []
  let from: string | null = s.pin ? `P.${s.pin}` : 'P.pos'
  s.chain.forEach((l, i) => {
    const key = `x${i}`
    if (l === 'gap') return void (from = null)
    const [a, b] = typeof l === 'number' ? ['a', 'b'] : l === 'led' ? ['anode', 'cathode'] : ['cathode', 'anode']
    parts.push(typeof l === 'number' ? { key, type: 'resistor', x: 0, y: 0, ohms: l } : { key, type: 'led', x: 0, y: 0, color: s.color ?? 'red' })
    if (from) wires.push({ from, to: `${key}.${a}` })
    from = `${key}.${b}`
  })
  if (from) wires.push({ from, to: s.pin ? 'P.GND' : 'P.neg' })
  return buildCircuit({ parts, wires })
}

// what the LED does in 13 seconds
function watch(parts: Part[], wires: Wire[], program: Program | undefined, typed: boolean) {
  const board = parts.some((p) => p.type === 'arduino')
  const world = { board: 'arduino', volts: () => 0, analog: () => 0 } as unknown as World
  const sketch = typed && program ? compile(programToCode(program, 'arduino')) : null
  if (sketch && !sketch.ok) throw new Error(sketch.error.msg)
  const runner = sketch?.ok ? newRunner(sketch.sketch, 'arduino', 0) : null
  const machine = runner ? null : newMachine(program ?? EMPTY_PROGRAM, 0)
  const cache = new Map<string, ReturnType<typeof simulate>>()
  const beat = { on: 0, off: 0 }
  let [flank, was, flips, litTime, burnt, level] = [0, false, 0, 0, false, 0]
  const END = board ? 13_000 : 100
  for (let t = 0; t < END; t += TICK) {
    if (runner) runRunner(runner, world, t)
    else stepMachine(machine!, world, t)
    const drive = (runner ?? machine!).out.drive as BoardDrive
    const k = JSON.stringify([...drive])
    if (!cache.has(k)) cache.set(k, simulate(parts, wires, true, ENV, drive))
    const sim = cache.get(k)!
    const on = sim.lit.size > 0
    level = Math.max(level, ...sim.lit.values())
    burnt ||= sim.burnt.size > 0
    if (on) litTime += TICK
    if (on !== was) {
      beat[was ? 'on' : 'off'] = (t - flank) / 1000
      flank = t
      flips++
      was = on
    }
  }
  const then: Ending = burnt ? 'pop' : flips > 2 ? 'blink' : litTime === 0 ? 'dark' : board ? 'on' : level < 0.8 ? 'soft' : 'bright'
  return { then, beat, lit: was, burnt }
}
const both = (what: string, parts: Part[], wires: Wire[], program: Program | undefined, then: Ending) => {
  for (const typed of program ? [false, true] : [false]) {
    const r = watch(parts, wires, program, typed)
    check(r.then === then, `${what}${typed ? ' (typed)' : ''}: the app says ${then}, the simulator ${r.then}`)
    if (program && then === 'blink') {
      const want = beatOf(program)
      check(Math.abs(r.beat.on - want.on) < 0.06 && Math.abs(r.beat.off - want.off) < 0.06, `${what}: blinks ${JSON.stringify(r.beat)}, not ${JSON.stringify(want)}`)
    }
  }
}

for (const id of MUST_TRY_IDS) {
  const item = PATH.find((p) => p.id === id)
  if (item?.kind !== 'mission' || !item.mission.tries) {
    check(false, `${id}: not on the path`)
    continue
  }
  const { tries, lesson } = item.mission
  const quiz = lesson.quiz ?? []
  check(tries.list.length === 3, `${id}: needs 3 experiments`)
  check(quiz.length === 5, `${id}: needs 5 questions`)
  check(new Set(quiz.map((q) => q.answer)).size === 3, `${id}: the right answers are always in the same places`)
  for (const q of [...quiz, ...tries.list.map((t) => ({ question: t.ask, options: t.options, answer: t.answer }))]) check(new Set(q.options).size === 3 && q.answer >= 0 && q.answer < 3, `${id}: options of "${q.question}"`)

  quiz.forEach((q, i) => {
    check(!!q.pic, `${id} question ${i + 1}: no picture`)
    if (q.pic) both(`${id} question ${i + 1}`, build(q.pic).parts, build(q.pic).wires, q.pic.program, q.pic.then)
  })

  // the experiments: as a picture, and in the finished circuit of the mission itself
  const real = buildCircuit(FINISHED_CIRCUITS[id])
  const seen = (t: Try, parts: Part[], wires: Wire[], program?: Program) => {
    const r = watch(parts, wires, program, false)
    const push = simulate(parts, wires, true, ENV, parts.some((p) => p.type === 'arduino') ? allPinsHigh(parts) : undefined)
    const leds = parts.filter((p) => p.type === 'led')
    const turned = leds.every((p) => (push.voltageAt({ partId: p.id, term: 'cathode' }) ?? 0) - (push.voltageAt({ partId: p.id, term: 'anode' }) ?? 0) > 1)
    const loop = program?.loop ?? []
    return isDone(t, { parts, running: true, lit: r.lit, burnt: r.burnt, turned, hasOff: loop.some((s) => s.t === 'write' && !s.on), waits: loop.filter((s) => s.t === 'wait').length, beat: r.beat })
  }
  for (const t of tries.list) {
    const pic = pictureOf(tries.start, t)
    const own = build(pic)
    both(`${id} "${t.title}"`, own.parts, own.wires, pic.program, t.then)
    const parts = real.parts.map((p) => (p.type === 'battery' && t.change.volts ? { ...p, volts: t.change.volts } : p.type === 'resistor' && t.change.ohms ? { ...p, ohms: t.change.ohms } : p))
    const now = t.change.turn ? turnLeds(parts, real.wires) : { parts, wires: real.wires }
    check(seen(t, now.parts, now.wires, pic.program), `${id} "${t.title}": done in the mission, but not accepted`)
    check(!seen(t, real.parts, real.wires, tries.start.program), `${id} "${t.title}": accepted before anything was changed`)
    for (const u of tries.list) if (u !== t) check(!seen(u, now.parts, now.wires, pic.program), `${id}: doing "${t.title}" also passes "${u.title}"`)
  }
}

// 🔳 an LED in a breadboard can be turned around too, and back again
{
  const c = FINISHED_CIRCUITS['code-blink']
  const { parts, wires } = buildCircuit(c)
  check(parts.some((p) => p.type === 'breadboard'), 'code-blink has no breadboard any more: test another circuit')
  const lit = (x: { parts: Part[]; wires: Wire[] }) => simulate(x.parts, x.wires, true, ENV, allPinsHigh(x.parts)).lit.size > 0
  const turned = turnLeds(parts, wires)
  check(lit({ parts, wires }), 'breadboard: lit before')
  check(!lit(turned), 'breadboard: dark when turned')
  check(lit(turnLeds(turned.parts, turned.wires)), 'breadboard: lit when turned back')
}

console.log(failures ? `${failures} of ${checks} checks failed` : `✓ all ${checks} checks of the experiments and What if? questions are right`)
process.exit(failures ? 1 : 0)
