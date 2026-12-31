// 📱 Plays the ESP32 phone missions (Chapter 8) with the code that 💡 Code help suggests, as blocks and as TYPED code:
// every step must pass, and the mistakes students make must get a kind message. Run: npm run test:phone
import { compile, usesPhone } from '../src/arduino/lang'
import { newRunner, runRunner } from '../src/arduino/run'
import { BOARDS } from '../src/board'
import { codeQuestion } from '../src/codeQuestion'
import { computeFacts } from '../src/facts'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import type { Status } from '../src/missions'
import { PATH } from '../src/path'
import { EMPTY_PROGRAM, newMachine, programToCode, stepMachine } from '../src/program'
import type { World } from '../src/program'
import { START_CAR, moveCar } from '../src/runtime'
import type { CodeView } from '../src/runtime'
import { simulate } from '../src/sim'
import { SOLUTIONS } from '../src/solutions'
import { DEFAULT_ROOM, buildCircuit } from '../src/store'

let failures = 0
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}

type Hand = { secs: number; on?: string; hold?: string; moisture?: number }
const HANDS: Record<string, Hand[]> = {
  phonelight: [{ secs: 1 }, { secs: 1, on: 'Light' }, { secs: 1 }],
  dashboard: [{ secs: 7 }],
  smartplant: [{ secs: 2, moisture: 0.8 }, { secs: 3, moisture: 0.1 }],
  btrobot: [{ secs: 1 }, { secs: 1.2, hold: 'Forward' }, { secs: 3, hold: 'Left' }, { secs: 0.5 }],
}

function play(id: string, typing: boolean, hands = HANDS[id]) {
  const item = PATH.find((p) => p.id === id)
  if (item?.kind !== 'mission') throw new Error(id)
  const m = item.mission
  const { parts, wires } = buildCircuit(FINISHED_CIRCUITS[id])
  const board = parts.find((p) => p.type === 'esp32')!
  const def = BOARDS.esp32
  const src = programToCode(SOLUTIONS[id], 'esp32', m.phone ?? 'wifi')
  const compiled = typing ? compile(src, []) : null // []: a new student has installed no library
  if (compiled && !compiled.ok) {
    check(false, `${id}: the suggested code is refused, line ${compiled.error.line}: ${compiled.error.msg}`)
    return
  }
  const machine = typing ? null : newMachine(SOLUTIONS[id], 0)
  const runner = compiled?.ok ? newRunner(compiled.sketch, 'esp32', 0) : null
  const out = (machine ?? runner!).out
  const room = { ...DEFAULT_ROOM }
  const env = { light: 0.8, room }
  let car = START_CAR
  let status!: Status
  const flags = new Set<string>()
  let t = 0
  const lit: boolean[] = []
  for (const h of hands) {
    if (h.moisture !== undefined) room.moisture = h.moisture
    const phone = { switches: h.on ? { [h.on]: true } : {}, holds: h.hold ? { [h.hold]: true } : {}, sliders: {} }
    for (const end = t + h.secs * 1000; t < end; t += 25) {
      const before = simulate(parts, wires, true, env, out.drive)
      const volts = (pin: string) => (before.voltageAt({ partId: board.id, term: pin }) ?? 0) - (before.voltageAt({ partId: board.id, term: 'GND' }) ?? 0)
      const world: World = {
        board: 'esp32',
        volts,
        analog: (pin) => Math.max(0, Math.min(def.adcMax, Math.round((volts(pin) / def.logicV) * def.adcMax))),
        sonar: () => 0,
        phoneSwitch: (name) => h.on === name,
        phoneHold: (name) => h.hold === name,
        phoneSlider: () => 50,
        dht: () => null,
        irButton: () => 0,
        bus: () => 0,
      }
      if (machine) stepMachine(machine, world, t)
      if (runner) runRunner(runner, world, t)
      if (runner?.error) {
        check(false, `${id}: typed code stops at line ${runner.errorLine}: ${runner.error}`)
        return
      }
      const sim = simulate(parts, wires, true, env, out.drive)
      const c = parts.find((p) => p.type === 'car')
      if (c && sim.powered.has(c.id)) {
        const v = (term: string) => sim.voltageAt({ partId: c.id, term }) ?? 0
        const duty = (term: string) => Math.max(0, Math.min(1, (v(term) - v('gnd')) / Math.max(0.1, v('vcc') - v('gnd'))))
        car = moveCar(car, duty('left'), duty('right'), 0.025)
      }
      const view = { info: compiled?.info ?? null, error: null, runError: null, weakPins: [...(runner?.weakPins ?? [])], floatPins: [], inLoop: true, serialMissed: false } as unknown as CodeView
      const facts = computeFacts({
        parts, wires, sim, running: true, requireResistor: true, env, room, light: 0.8,
        program: typing ? EMPTY_PROGRAM : SOLUTIONS[id], lang: typing ? 'code' : 'blocks', code: view,
        typed: compiled ? { src, result: compiled } : null, out, car, phone, servoAngles: new Map(), displayOn: false,
      })
      facts.forEach((f) => flags.add(f))
      status = { facts, flags: [...flags], running: true, lit: sim.lit.size > 0, wired: sim.wired } as unknown as Status
      Object.entries(m.watch ?? {}).forEach(([name, when]) => when(status) && flags.add(name))
      status = { ...status, flags: [...flags] }
    }
    lit.push(status.lit)
  }
  return { failed: m.steps.filter((s) => !s.check(status)).map((s) => s.label), lit, out, compiled }
}

for (const id of Object.keys(HANDS)) {
  for (const typing of [false, true]) {
    const r = play(id, typing)
    if (r) check(!r.failed.length, `${id}, ${typing ? 'typed code' : 'blocks'}: every step passes ${r.failed.length ? `— NOT: ${r.failed.join(' | ')}` : ''}`)
  }
}
const light = play('phonelight', true)
check(light?.lit.join() === 'false,true,false', 'the light follows the phone switch: off, on, off')
check(light?.compiled?.ok === true && light.compiled.info.phone.switches.join() === 'Light' && usesPhone(light.compiled.info.phone), 'the phone draws the switch “Light” from the typed code')
check(!!play('phonelight', true, [{ secs: 2 }])?.failed.length, 'the light mission does not finish if nobody uses the phone')
check(!!play('smartplant', true, [{ secs: 3, moisture: 0.8 }])?.failed.length, 'no alert while the soil is wet')
const plant = play('smartplant', true, [{ secs: 12, moisture: 0.1 }])
check(plant?.out.notes.length === 3 && plant.out.notes[0] === 'Water me! 🌱', 'the same alert comes at most once every 5 seconds')
check(!!codeQuestion(programToCode(SOLUTIONS.phonelight, 'esp32')), 'Volt can ask a question about the phone code')

// mistakes
const good = programToCode(SOLUTIONS.phonelight, 'esp32')
const says = (src: string, words: RegExp, what: string) => {
  const c = compile(src, [])
  check(!c.ok && words.test(c.error.msg), `${what}: ${c.ok ? 'NO MESSAGE' : c.error.msg}`)
}
says(good.replace('KidsPhone phone;', ''), /KidsPhone phone;/, 'phone not made')
says(good.replace(/#include "KidsPhone.*\n/, ''), /#include "KidsPhone\.h"/, 'no #include for the phone')
says(good.replace(/#include <WiFi.*\n/, ''), /#include <WiFi\.h>/, 'no #include for the WiFi')
says(good.replace('"Light"', 'Light'), /quotes/, 'name without quotes')
says(good.replace('switchOn', 'switchon'), /switchOn/, 'small letter in switchOn')
says(good.replace('WiFi.begin', 'wifi.begin'), /WiFi\.begin/, 'small letters in WiFi')
const stops = (src: string, board: 'esp32' | 'arduino', words: RegExp, what: string) => {
  const c = compile(src, [])
  if (!c.ok) return check(false, `${what}: ${c.error.msg}`)
  const r = newRunner(c.sketch, board, 0)
  runRunner(r, { board, volts: () => 0, analog: () => 0, sonar: () => 0, phoneSwitch: () => false, phoneHold: () => false, phoneSlider: () => 50, dht: () => null, irButton: () => 0, bus: () => 0 }, 0)
  check(words.test(r.error ?? ''), `${what}: ${r.error}`)
}
stops(good.replace(/ {2}phone\.begin.*\n/, ''), 'esp32', /phone\.begin/, 'phone.begin forgotten')
stops(good, 'arduino', /ESP32/, 'the phone code on an Arduino Uno')

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
