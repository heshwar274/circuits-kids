// Plays every school-book mission and every mission of the Arduino courses: its finished circuit with its program, as blocks and as typed code.
// All steps must pass with the program, and the last ones must NOT pass without it.
// Run: npm run test:missions (after npm run make:finished). Give a word to play only missions with that id,
// and a part like 1/3 to play one third of them (several parts can run side by side).
import { firstState, labAmps, labPartType, stepLab } from '../src/lab/types'
import { compile } from '../src/arduino/lang'
import { newRunner, runRunner } from '../src/arduino/run'
import { BOARDS, isBoard } from '../src/board'
import type { BoardType } from '../src/board'
import { BOOK_MISSIONS } from '../src/book'
import { COURSE_MISSIONS } from '../src/course'
import type { CourseMission } from '../src/course/kit'
import type { Act, BookMission } from '../src/book/kit'
import { computeFacts } from '../src/facts'
import { EXTRA_MISSIONS } from '../src/secret'
import type { SecretMission } from '../src/secret/kit'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import type { Status } from '../src/missions'
import { EMPTY_PROGRAM, newMachine, programToCode, stepMachine } from '../src/program'
import type { Outputs, World } from '../src/program'
import { START_CAR } from '../src/runtime'
import type { CodeView } from '../src/runtime'
import { lampLight } from '../src/sensors'
import { moreWorld } from '../src/moreSensors'
import { simulate } from '../src/sim'
import type { BoardDrive } from '../src/sim'
import { DEFAULT_ROOM, buildCircuit } from '../src/store'
import type { Part } from '../src/store'

const TICK = 50
let failures = 0
const fail = (what: string) => {
  console.log(`✗ ${what}`)
  failures++
}
const nothing = (): Outputs => ({ drive: new Map(), tones: new Map(), servos: new Map(), lcd: ['', ''], serial: [], phone: new Map(), notes: [] })

type Mode = 'blocks' | 'typed' | 'none' | 'buggy' // buggy: what a 🐞 mission starts with
function play(b: BookMission & Partial<CourseMission> & Partial<SecretMission>, mode: Mode) {
  const m = b.mission
  const { parts, wires } = buildCircuit(FINISHED_CIRCUITS[m.id])
  const board = parts.find((p) => isBoard(p.type))
  const type = board?.type as BoardType | undefined
  const def = type && BOARDS[type]
  let room = { ...DEFAULT_ROOM }
  let sun = 0.8
  let phone = { switches: {}, holds: {}, sliders: {} } as { switches: Record<string, boolean>; holds: Record<string, boolean>; sliders: Record<string, number> }
  const flags = new Set<string>()
  const typing = mode === 'typed' || (mode === 'buggy' && m.code !== undefined)
  const blocks = mode === 'blocks' ? b.program! : mode === 'buggy' && m.starter ? m.starter : EMPTY_PROGRAM
  const machine = !typing && board ? newMachine(blocks, 0) : null
  let src = mode === 'buggy' ? (m.code ?? '') : (b.sketch ?? (b.program && type ? programToCode(b.program, type) : ''))
  if (b.rounds?.[0].sketch && mode === 'typed') src = b.rounds[0].sketch
  let compiled = typing ? compile(src) : null
  if (compiled && !compiled.ok) {
    if (mode === 'buggy') return null // a mistake the checker finds: nothing to play
    fail(`${m.id}: typed code does not compile: line ${compiled.error.line}: ${compiled.error.msg}\n${src}`)
    return null
  }
  let runner = compiled?.ok ? newRunner(compiled.sketch, type!, 0) : null
  let out = machine?.out ?? runner?.out ?? nothing()
  let lab = m.lab && firstState(m.lab)
  const env = () => ({ light: m.lamp ? lampLight(room.distance) : sun, room, lab: m.lab?.wire(lab!) })
  let status!: Status
  const log: string[] = []

  const look = () => {
    const sim = simulate(parts, wires, true, env(), out.drive as BoardDrive)
    const node = (partId: number, term: string) => sim.nodeOf({ partId, term })
    const servoAngles = new Map<number, number>()
    for (const p of parts.filter((x) => x.type === 'servo')) {
      const pin = def?.digital.find((d) => node(board!.id, d) === node(p.id, 'sig'))
      servoAngles.set(p.id, pin ? (out.servos.get(pin) ?? 90) : 90)
    }
    const screen = parts.find((p) => p.type === 'display')
    const view = { info: compiled?.info ?? null, error: null, runError: null, weakPins: [], floatPins: [], inLoop: true, serialMissed: false } as unknown as CodeView
    const facts = computeFacts({
      parts,
      wires,
      sim,
      running: true,
      requireResistor: true,
      env: env(),
      room,
      light: env().light,
      program: blocks,
      lang: typing ? 'code' : 'blocks',
      code: view,
      typed: compiled ? { src, result: compiled } : null,
      out,
      car: START_CAR,
      phone,
      servoAngles,
      displayOn: !!screen && sim.powered.has(screen.id) && !!out.lcd.join('').trim(),
    })
    const bright = [...sim.lit.values()]
    const leds = parts.filter((p) => p.type === 'led')
    status = {
      hasBattery: parts.some((p) => p.type === 'battery'),
      hasLed: leds.length > 0,
      hasResistor: parts.some((p) => p.type === 'resistor'),
      wired: sim.wired,
      lit: bright.length > 0,
      softGlow: bright.length > 0 && Math.max(...bright) <= 0.5,
      running: true,
      buzzing: sim.sounding.size > 0,
      ledCount: leds.length,
      resistorCount: parts.filter((p) => p.type === 'resistor').length,
      flags: [...flags],
      facts,
      lab,
      bellReady: simulate(parts.map((p) => (p.type === 'button' ? { ...p, pressed: true } : p)), wires, true, env()).sounding.size > 0,
    } as Status
    // (a moment is remembered for the next look, like in the app)
    facts.forEach((f) => flags.add(f))
    facts.filter((f) => f in (m.watch ?? {})).forEach((f) => fail(`${m.id}: the moment "${f}" has the name of a fact`))
    Object.entries(m.watch ?? {}).forEach(([name, when]) => when(status) && flags.add(name))
    status = { ...status, flags: [...flags] }
    const line = facts.filter((f) => /^(lcd|lit|sound|servo|spin|speed|pump|relayOn|magnetOn|rgb|tempNow|press|knobNow|lightNow)/.test(f)).join(' ')
    if (log[log.length - 1] !== line) log.push(line)
  }

  let t = 0
  const act = (a: Act) => {
    if (a.lab) lab = { ...lab!, ...a.lab }
    if (a.room) room = { ...room, ...a.room }
    if (a.light !== undefined) sun = a.light
    if (a.phone) phone = { switches: { ...phone.switches, ...a.phone.switches }, holds: { ...phone.holds, ...a.phone.holds }, sliders: { ...phone.sliders, ...a.phone.sliders } }
    if (a.ohms) parts.filter((p) => p.type === 'resistor').forEach((p, i) => (p.ohms = a.ohms![i] ?? p.ohms))
    if (a.switches !== undefined) parts.filter((p) => p.type === 'switch').forEach((p, i) => (p.closed = i < a.switches!))
    const at = (p: Part, term: string) => simulate(parts, wires, true, env()).nodeOf({ partId: p.id, term })
    for (const [k, pin] of type === 'esp32' ? ([[a.knob, 'D34'], [a.knob2, 'D35']] as const) : ([[a.knob, 'A0'], [a.knob2, 'A1']] as const)) {
      if (k === undefined) continue
      const p = parts.find((x) => x.type === 'pot' && at(x, 'w') === at(board!, pin))
      if (!p) fail(`${m.id}: no knob on ${pin}`)
      else p.knob = at(p, 'a') === at(board!, 'GND') ? k : 1 - k // a knob wired the other way round turns the other way
    }
    if (a.press !== undefined) {
      const buttons = parts.filter((p) => p.type === 'button')
      buttons.forEach((p) => (p.pressed = false))
      if (a.press) {
        const hit = board ? buttons.find((p) => [at(p, 'a'), at(p, 'b')].includes(at(board, a.press!))) : buttons[Number(a.press.slice(3)) - 1]
        if (hit) hit.pressed = true
        else fail(`${m.id}: no button on ${a.press}`)
      }
    }
    for (const end = t + (a.secs ?? 1.5) * 1000; t < end; t += TICK) {
      if (m.lab) {
        const p = parts.find((x) => x.type === labPartType(m.lab!))
        const sim = simulate(parts, wires, true, env(), out.drive as BoardDrive)
        const v = (term: string) => (p ? sim.voltageAt({ partId: p.id, term }) : null)
        const e = m.lab.wire(lab!)
        if (m.lab.room) room = { ...room, ...m.lab.room(lab!) }
        if (m.lab.meter) flags.add('metered') // (the two probes of the voltmeter)
        lab = stepLab(m.lab, lab!, TICK / 1000, { on: sim.lit.size + sim.sounding.size + sim.motors.size > 0, sent: out.sent, wakes: out.wakes, slept: out.slept, amps: m.lab.module || m.lab.noPart ? 0 : m.lab.cell ? labAmps(e, v('pos'), v('neg')) : labAmps(e, v('a'), v('b')) })
        if (Object.values(lab).some((x) => !Number.isFinite(x))) fail(`${m.id}: a number of the experiment is broken: ${JSON.stringify(lab)}`)
        look()
      }
      if (board) {
        const sim = simulate(parts, wires, true, env(), out.drive as BoardDrive)
        const gnd = sim.voltageAt({ partId: board.id, term: 'GND' }) ?? 0
        const volts = (pin: string) => (sim.voltageAt({ partId: board.id, term: pin }) ?? 0) - gnd
        const joined = (p: Part, term: string, pin: string) => sim.nodeOf({ partId: p.id, term }) === sim.nodeOf({ partId: board.id, term: pin })
        const has = (kind: string, ok: (p: Part) => boolean) => parts.some((p) => p.type === kind && sim.powered.has(p.id) && ok(p))
        const world: World = {
          board: type!,
          volts,
          analog: (pin) => Math.max(0, Math.min(def!.adcMax, Math.round((volts(pin) / def!.logicV) * def!.adcMax))),
          sonar: (trig, echo) => (has('distance', (p) => joined(p, 'trig', trig) && joined(p, 'echo', echo)) ? room.distance : 0),
          phoneSwitch: (name) => !!phone.switches[name],
          phoneHold: (name) => !!phone.holds[name],
          phoneSlider: (name) => phone.sliders[name] ?? 50,
          dht: (pin) => (has('dht', (p) => joined(p, 'out', pin)) ? { temp: Math.round(room.temp), humidity: Math.round(room.humidity) } : null),
          irButton: (pin) => (has('irrecv', (p) => joined(p, 'out', pin)) ? room.irButton : 0),
          rssi: room.rssi,
          ...moreWorld(type!, board.id, parts, sim, room),
          bus: (kind) => {
            const ok = has({ keypad: 'keypad', card: 'rfid', steps: 'accel' }[kind], (p) => joined(p, 'sda', def!.sda) && joined(p, 'scl', def!.scl))
            return !ok ? 0 : kind === 'keypad' ? room.keypadCode : kind === 'card' ? room.card : room.steps
          },
        }
        if (machine) stepMachine(machine, world, t)
        if (runner) {
          runRunner(runner, world, t)
          if (runner.error) {
            // (a 🐞 program may stop with an error: that is its bug)
            if (mode !== 'buggy') fail(`${m.id}: typed code stops: ${runner.error}`)
            return
          }
        }
        // the same little world rules as runtime.ts
        const dt = TICK / 1000
        const runsNow = (kind: string) => parts.some((p) => p.type === kind && sim.motors.has(p.id))
        room = { ...room, moisture: Math.max(0, Math.min(1, room.moisture + (runsNow('pump') ? 0.25 : parts.some((p) => p.type === 'soil') ? -0.01 : 0) * dt)) }
        if (runsNow('motor') && parts.some((p) => p.type === 'temp')) room = { ...room, temp: Math.max(16, room.temp - 2.5 * dt) }
        if (m.heater) {
          const heating = sim.relaysOn.size > 0
          if (heating || room.temp > 20) room = { ...room, temp: Math.max(heating ? 0 : 20, Math.min(45, room.temp + (heating ? 2 : -1) * dt)) }
        }
      }
      look()
    }
  }
  look()
  if (mode === 'blocks' || mode === 'typed' || (!b.program && !b.sketch)) m.steps.slice(0, b.guide[0].wiring + 1).forEach((s) => !s.check(status) && fail(`${m.id}: wiring step does not pass: ${s.label}`))
  if (!b.rounds) b.play.forEach(act)
  b.rounds?.forEach((round, i) => {
    if (i && round.sketch && mode === 'typed') {
      // the code is changed: only some flags stay, and the new code starts
      src = round.sketch
      compiled = compile(src)
      if (!compiled.ok) return fail(`${m.id}: round ${i + 1} does not compile: ${compiled.error.msg}`)
      runner = newRunner(compiled.sketch, type!, t)
      out = runner.out
      if (m.lab?.fresh) lab = { ...lab!, ...(m.lab.fresh(lab!) as LabState) }
      ;[...flags].forEach((f) => m.keepFlags?.includes(f) || flags.delete(f))
    }
    round.play.forEach(({ secs, ...lab }, k) => act({ lab: { ...(i + k ? {} : { guess: 0 }), ...lab }, secs }))
  })
  return { status, log, failed: m.steps.filter((s) => !s.check(status)).map((s) => s.label), flags }
}

const args = process.argv.slice(2)
const [part, parts] = args.find((a) => /^\d+\/\d+$/.test(a))?.split('/').map(Number) ?? [1, 1]
const only = args.find((a) => !a.includes('/'))
const ALL: (BookMission & Partial<CourseMission> & Partial<SecretMission>)[] = [...EXTRA_MISSIONS, ...BOOK_MISSIONS, ...COURSE_MISSIONS]
const ids = ALL.map((b) => b.mission.id)
ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => fail(`two missions are called ${x}`))
let played = 0
const MINE = ALL.filter((b) => !only || b.mission.id.includes(only)).filter((_, i) => i % parts === part - 1)
for (const b of MINE) {
  const m = b.mission
  if (!FINISHED_CIRCUITS[m.id]) {
    fail(`${m.id}: no finished circuit (run npm run make:finished)`)
    continue
  }
  played++
  const modes: Mode[] = b.sketch ? ['typed'] : b.program ? ['blocks', 'typed'] : ['none']
  for (const mode of modes) {
    const r = play(b, mode)
    if (m.lab) {
      m.lesson.slides.forEach((x) => Object.keys(x.lab!.state).forEach((k) => k !== 't' && !(k in m.lab!.start) && fail(`${m.id}: the lesson uses "${k}", which the experiment does not have`)))
      m.lab.controls.forEach((c) => !(c.key in m.lab!.start) && fail(`${m.id}: ${c.key} has no start value`))
      b.play.forEach((a) => Object.keys(a.lab ?? {}).forEach((k) => k !== 'guess' && !(k in m.lab!.start) && fail(`${m.id}: the test sets "${k}", which does not exist`)))
      const idle = play({ ...b, rounds: undefined, play: [{ lab: { guess: 0 }, secs: 12 }] }, mode)
      if (idle && !idle.failed.length) fail(`${m.id}: finishes by itself, with nothing done in the experiment`)
    }
    if (r?.failed.length) {
      fail(`${m.id} (${mode}): ${r.failed.join(' | ')}`)
      if (only) console.log(r.log.join('\n'), [...r.flags].filter((f) => !f.includes(':')).join(' '))
    }
  }
  if (b.bug) {
    const r = play(b, 'buggy')
    if (r && !r.failed.length) fail(`${m.id}: the bug does no harm: every step passes without fixing it`)
  }
  if (b.program || b.sketch) {
    const r = play(b, 'none')
    const tests = m.steps.slice(b.guide[0].wiring + 2)
    tests.forEach((s) => r && s.check(r.status) && fail(`${m.id}: passes without any code: ${s.label}`))
    const texts = [...JSON.stringify(b.program ?? {}).matchAll(/"t":"lcd","line":\d,"text":"([^"]*)","value":(null|\{)/g)]
    texts.filter(([, text, v]) => text.length > (v === 'null' ? 16 : 13)).forEach(([, text]) => fail(`${m.id}: too long for the screen: "${text}"`))
  }
  if (new Set(m.steps.map((s) => s.label)).size !== m.steps.length) fail(`${m.id}: two steps have the same name`)
  // newer emojis show as empty boxes on Windows 10
  const odd = JSON.stringify(m).match(/[\u{1FA70}-\u{1FAFF}\u{1F9CA}-\u{1F9CF}]/u)
  if (odd) fail(`${m.id}: ${odd[0]} does not show on older computers`)
}
console.log(failures ? `${failures} problem${failures === 1 ? '' : 's'} in ${played} missions` : `All ${played} missions can be finished, as blocks and as typed code.`)
process.exitCode = failures ? 1 : 0
