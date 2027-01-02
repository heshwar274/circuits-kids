import { useCallback, useEffect, useRef, useState } from 'react'
import { useCircuit } from './store'
import type { Part } from './store'
import { simulate } from './sim'
import type { BoardDrive, Environment } from './sim'
import { BOARDS, isBoard } from './board'
import type { BoardType } from './board'
import { moreWorld } from './moreSensors'
import { newMachine, stepMachine } from './program'
import type { Machine, Outputs, Program, World } from './program'
import { compile } from './arduino/lang'
import type { CodeError, CodeInfo } from './arduino/lang'
import { newRunner, runRunner, sendSerial as sendToRunner, stepRunner, watchVars } from './arduino/run'
import type { Runner } from './arduino/run'
import { useUno } from './real/uno'

// ======================================================================
// The pretend microcontroller: while Start is on, it runs the blocks 20 times a second,
// reading the circuit's voltages and setting its pins. It also moves the robot car
// and lets a running water pump wet the soil.
// ======================================================================

const TICK_MS = 50

// ---------- the robot car's little world (in cm) ----------
export const ARENA = { w: 300, h: 200 }
export const OBSTACLES = [
  { x: 190, y: 60, w: 40, h: 40 },
  { x: 70, y: 130, w: 50, h: 25 },
]
export type CarState = { x: number; y: number; heading: number; crashed: boolean; travelled: number; turned: number }
export const START_CAR: CarState = { x: 50, y: 50, heading: 0, crashed: false, travelled: 0, turned: 0 }
const CAR_RADIUS = 11
const CAR_SPEED = 60 // cm per second at full power
const WHEEL_BASE = 16

const inBox = (x: number, y: number, r = 0) =>
  x < r ||
  y < r ||
  x > ARENA.w - r ||
  y > ARENA.h - r ||
  OBSTACLES.some((o) => x > o.x - r && x < o.x + o.w + r && y > o.y - r && y < o.y + o.h + r)

// how far the car's front sensor sees, straight ahead (cm, at most 200).
// It looks across the whole width of the car, so a box that would hit its side is seen too.
export function carDistance(c: CarState) {
  const cos = Math.cos(c.heading)
  const sin = Math.sin(c.heading)
  for (let d = 0; d < 200; d += 2) {
    for (const side of [-CAR_RADIUS, 0, CAR_RADIUS]) {
      const x = c.x + cos * (CAR_RADIUS + d) - sin * side
      const y = c.y + sin * (CAR_RADIUS + d) + cos * side
      if (inBox(x, y)) return d
    }
  }
  return 200
}

export function moveCar(c: CarState, left: number, right: number, dt: number): CarState {
  if (c.crashed) return c
  const v = ((left + right) / 2) * CAR_SPEED
  const w = ((right - left) * CAR_SPEED) / WHEEL_BASE
  const heading = c.heading + w * dt
  const x = c.x + Math.cos(heading) * v * dt
  const y = c.y + Math.sin(heading) * v * dt
  if (inBox(x, y, CAR_RADIUS)) return { ...c, heading, crashed: true }
  return { x, y, heading, crashed: false, travelled: c.travelled + Math.abs(v * dt), turned: c.turned + Math.abs(w * dt) }
}

// ---------- the phone (for ESP32 missions) ----------
export type PhoneInputs = {
  switches: Record<string, boolean>
  holds: Record<string, boolean>
  sliders: Record<string, number>
}
const NO_PHONE: PhoneInputs = { switches: {}, holds: {}, sliders: {} }

const EMPTY_OUT: Outputs = {
  drive: new Map(),
  tones: new Map(),
  servos: new Map(),
  lcd: ['', ''],
  serial: [],
  phone: new Map(),
  notes: [],
}

type Params = {
  running: boolean
  program: Program
  code: string
  lang: 'blocks' | 'code'
  requireResistor: boolean
  env: Environment
  heater?: boolean // this mission's relay switches a (model) heater
}

// what the code editor shows about the typed sketch while it runs
export type CodeView = {
  uploaded: string | null // the code the board is running (null = nothing uploaded)
  error: CodeError | null // a mistake found before running (the board won't start)
  runError: CodeError | null // a mistake found while running (the board stops)
  warnings: CodeError[]
  info: CodeInfo | null
  line: number // the line running now (0 = not started)
  ran: number // the line that just ran
  say: string // what it did, in kid words
  waitMs: number // the board is inside a delay this long
  vars: { name: string; value: string; local: boolean }[]
  weakPins: string[]
  floatPins: string[]
  serialMissed: boolean
  inLoop: boolean // setup() has finished and loop() has started
}
const NO_VIEW: CodeView = {
  uploaded: null,
  error: null,
  runError: null,
  warnings: [],
  info: null,
  line: 0,
  ran: 0,
  say: '',
  waitMs: 0,
  vars: [],
  weakPins: [],
  floatPins: [],
  inLoop: false,
  serialMissed: false,
}

export function useRuntime({ running, program, code, lang, requireResistor, env, heater }: Params) {
  const parts = useCircuit((s) => s.parts)
  const board = parts.find((p) => isBoard(p.type))
  const boardType = board?.type as BoardType | undefined
  const hasCar = parts.some((p) => p.type === 'car')
  const hasPump = parts.some((p) => p.type === 'pump')

  const machine = useRef<Machine | null>(null)
  const runner = useRef<Runner | null>(null)
  const [out, setOut] = useState<Outputs>(EMPTY_OUT)
  const [view, setView] = useState<CodeView>(NO_VIEW)
  const viewRef = useRef<CodeView>(NO_VIEW)
  const [uploads, setUploads] = useState(0) // bumped by ⬆ Upload
  const [stepping, setStepping] = useState(false) // 👣 Step mode: the code only moves when Step is tapped
  const steppingRef = useRef(false)
  const codeRef = useRef(code)
  useEffect(() => {
    codeRef.current = code
    steppingRef.current = stepping
  })
  const [car, setCar] = useState<CarState>(START_CAR)
  const carRef = useRef<CarState>(START_CAR)
  const [phone, setPhone] = useState<PhoneInputs>(NO_PHONE)
  const phoneRef = useRef<PhoneInputs>(NO_PHONE)
  const envRef = useRef(env)
  useEffect(() => {
    envRef.current = env
  })

  const active = running && (!!board || hasCar || hasPump)

  // start (or restart, when the blocks change) the program; clear everything on Stop
  useEffect(() => {
    const m = running && boardType && lang === 'blocks' ? newMachine(program, performance.now()) : null
    machine.current = m
    // show the fresh (empty) outputs straight after this render
    const timer = setTimeout(() => setOut(m ? { ...m.out, drive: new Map(m.out.drive) } : EMPTY_OUT), 0)
    return () => clearTimeout(timer)
  }, [running, program, boardType, lang])

  // ▶ the on-screen board starts: the Serial tab shows what that one prints
  useEffect(() => {
    if (running) useUno.setState({ show: 'screen' })
  }, [running])

  // typed code: check it and send it to the board when Start is pressed
  useEffect(() => {
    let next: CodeView = NO_VIEW
    runner.current = null
    if (running && boardType && lang === 'code') {
      const src = codeRef.current
      const c = compile(src, useCircuit.getState().libraries)
      if (c.ok) {
        runner.current = newRunner(c.sketch, boardType, performance.now())
        next = { ...NO_VIEW, uploaded: src, warnings: c.warnings, info: c.info }
      } else next = { ...NO_VIEW, uploaded: src, error: c.error, info: c.info }
    }
    viewRef.current = next
    const timer = setTimeout(() => {
      setView(next)
      setOut(runner.current ? { ...runner.current.out, drive: new Map() } : EMPTY_OUT)
    }, 0)
    return () => clearTimeout(timer)
  }, [running, boardType, lang, uploads])

  // tell the editor what the running sketch is doing (only when something it shows has changed)
  const publish = useCallback((r: Runner) => {
    const v = viewRef.current
    const vars = watchVars(r)
    const key = (x: CodeView) => `${x.line}|${x.ran}|${x.say}|${x.waitMs}|${x.runError?.msg}|${x.vars.map((a) => a.name + a.value).join()}|${x.weakPins.join()}|${x.floatPins.join()}|${x.serialMissed}|${x.inLoop}`
    const next: CodeView = {
      ...v,
      line: r.line,
      ran: r.ran,
      say: r.say,
      waitMs: r.waitMs,
      runError: r.error ? { line: r.errorLine, msg: r.error } : null,
      vars,
      weakPins: [...r.weakPins],
      floatPins: [...r.floatPins],
      inLoop: r.loops > 0,
      serialMissed: r.serialMissed,
    }
    if (key(next) === key(v)) return
    viewRef.current = next
    setView(next)
  }, [])

  // what the program can feel: the voltages on the first board's pins, its sensors and the phone
  // withPullup(pin): the same circuit once more, with a weak pull-up on that pin (to spot a floating input)
  const makeWorld = useCallback((type: BoardType, sim: ReturnType<typeof simulate>, withPullup?: (pin: string) => ReturnType<typeof simulate>): World => {
    const state = useCircuit.getState()
    const def = BOARDS[type]
    const bp = state.parts.find((p) => isBoard(p.type)) as Part
    const gnd = sim.voltageAt({ partId: bp.id, term: 'GND' }) ?? 0
    const volts = (pin: string) => (sim.voltageAt({ partId: bp.id, term: pin }) ?? 0) - gnd
    // an HC-SR04 (or the car's) answers if it is powered and its TRIG/ECHO go to these pins
    const node = (partId: number, term: string) => sim.nodeOf({ partId, term })
    const sonar = (trig: string, echo: string) => {
      const s = state.parts.find(
        (p) =>
          (p.type === 'distance' || p.type === 'car') &&
          sim.powered.has(p.id) &&
          node(p.id, 'trig') === node(bp.id, trig) &&
          node(p.id, 'echo') === node(bp.id, echo)
      )
      if (!s) return 0
      return s.type === 'car' ? carDistance(carRef.current) : state.room.distance
    }
    const floats = new Map<string, boolean>()
    const floating = (pin: string) => {
      if (!withPullup) return false
      if (!floats.has(pin)) {
        // it reads LOW now, but a weak pull-up alone lifts it HIGH: nothing holds it, it floats
        const lifted = withPullup(pin)
        const up = (lifted.voltageAt({ partId: bp.id, term: pin }) ?? 0) - (lifted.voltageAt({ partId: bp.id, term: 'GND' }) ?? 0)
        floats.set(pin, volts(pin) < def.logicV / 2 && up > def.logicV / 2)
      }
      return floats.get(pin)!
    }
    return {
      board: type,
      volts,
      floating,
      sonar,
      analog: (pin) => Math.max(0, Math.min(def.adcMax, Math.round((volts(pin) / def.logicV) * def.adcMax))),
      phoneSwitch: (name) => !!phoneRef.current.switches[name],
      phoneHold: (name) => !!phoneRef.current.holds[name],
      phoneSlider: (name) => phoneRef.current.sliders[name] ?? 50,
      // sensors that send digital messages: they answer if powered and wired to the asked pins
      dht: (pin) => {
        const ok = state.parts.some((p) => p.type === 'dht' && sim.powered.has(p.id) && node(p.id, 'out') === node(bp.id, pin))
        return ok ? { temp: Math.round(state.room.temp), humidity: Math.round(state.room.humidity) } : null
      },
      rssi: state.room.rssi,
      ...moreWorld(type, bp.id, state.parts, sim, state.room),
      irButton: (pin) =>
        state.parts.some((p) => p.type === 'irrecv' && sim.powered.has(p.id) && node(p.id, 'out') === node(bp.id, pin)) ? state.room.irButton : 0,
      bus: (kind) => {
        const type = { keypad: 'keypad', card: 'rfid', steps: 'accel' }[kind]
        const ok = state.parts.some(
          (p) => p.type === type && sim.powered.has(p.id) && node(p.id, 'sda') === node(bp.id, def.sda) && node(p.id, 'scl') === node(bp.id, def.scl),
        )
        if (!ok) return 0
        return kind === 'keypad' ? state.room.keypadCode : kind === 'card' ? state.room.card : state.room.steps
      },
    }
  }, [])

  const stepBank = useRef(0) // part of a step not counted yet

  // a fresh car each time Start is pressed
  useEffect(() => {
    if (running) return
    carRef.current = START_CAR
    const timer = setTimeout(() => setCar(START_CAR), 0)
    return () => clearTimeout(timer)
  }, [running])

  useEffect(() => {
    if (!active) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      const dt = Math.min(0.2, (now - last) / 1000)
      const from = last
      last = now
      const state = useCircuit.getState()
      const m = machine.current
      const carPart = state.parts.find((p) => p.type === 'car')
      // with a robot car, run the program and the car in small even steps (25 ms), so the car
      // behaves the same on a fast or a slow computer; otherwise one step per tick
      const steps = carPart ? Math.max(1, Math.ceil(dt / 0.025)) : 1
      let sim!: ReturnType<typeof simulate> // set in the first step below
      for (let k = 1; k <= steps; k++) {
        const at = steps === 1 ? now : from + ((now - from) * k) / steps
        const drive: BoardDrive = m ? m.out.drive : runner.current ? runner.current.out.drive : new Map()
        const envNow: Environment = { ...envRef.current, carDistance: carDistance(carRef.current) }
        sim = simulate(state.parts, state.wires, requireResistor, envNow, drive)

        // 1. run the program (blocks or typed code)
        const r = runner.current
        if (m && boardType) {
          const changed = stepMachine(m, makeWorld(boardType, sim), at)
          if (changed) setOut({ ...m.out, drive: new Map(m.out.drive) })
        } else if (r && boardType && !steppingRef.current) {
          const pull = (pin: string) => simulate(state.parts, state.wires, requireResistor, envNow, new Map(drive).set(pin, { mode: 'pullup' }))
          const changed = runRunner(r, makeWorld(boardType, sim, pull), at)
          if (changed) setOut({ ...r.out, drive: new Map(r.out.drive) })
          publish(r)
        }

        // 2. drive the robot car
        if (carPart && sim.powered.has(carPart.id)) {
          const v = (t: string) => sim.voltageAt({ partId: carPart.id, term: t }) ?? 0
          const supply = Math.max(0.1, v('vcc') - v('gnd'))
          const duty = (t: string) => Math.max(0, Math.min(1, (v(t) - v('gnd')) / supply))
          const next = moveCar(carRef.current, duty('left'), duty('right'), dt / steps)
          if (next !== carRef.current) {
            carRef.current = next
            setCar(next)
          }
        }
      }

      // 3. a running pump wets the soil; otherwise it slowly dries out
      const room = state.room
      const pumping = state.parts.some((p) => p.type === 'pump' && sim.motors.has(p.id))
      const moisture = Math.max(0, Math.min(1, room.moisture + (pumping ? 0.25 : state.parts.some((p) => p.type === 'soil') ? -0.01 : 0) * dt))
      if (Math.abs(moisture - room.moisture) > 1e-4) state.setRoom({ moisture })

      // 5. the step counter counts about 2 steps a second while the runner walks
      if (room.walking && state.parts.some((p) => p.type === 'accel')) {
        stepBank.current += 2 * dt
        if (stepBank.current >= 1) {
          const whole = Math.floor(stepBank.current)
          stepBank.current -= whole
          state.setRoom({ steps: room.steps + whole })
        }
      }

      // 4. a running fan cools the room down (to 16 °C at most)
      if (state.parts.some((p) => p.type === 'temp')) {
        const fan = Math.max(0, ...state.parts.filter((p) => p.type === 'motor').map((p) => Math.abs(sim.motors.get(p.id) ?? 0)))
        if (fan > 0.05 && room.temp > 16) state.setRoom({ temp: Math.max(16, room.temp - 2.5 * fan * dt) })
      }

      // 6. a heater (switched by a relay) warms things up; without it they slowly cool down to 20 °C
      if (heater) {
        const heating = sim.relaysOn.size > 0
        if (heating || room.temp > 20) state.setRoom({ temp: Math.max(heating ? 0 : 20, Math.min(45, room.temp + (heating ? 2 : -1) * dt)) })
      }
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [active, requireResistor, boardType, heater, makeWorld, publish])

  // 👣 run exactly one line of the typed code
  const step = useCallback(() => {
    const r = runner.current
    if (!r || !boardType) return
    const state = useCircuit.getState()
    const envNow: Environment = { ...envRef.current, carDistance: carDistance(carRef.current) }
    const sim = simulate(state.parts, state.wires, requireResistor, envNow, r.out.drive)
    const pull = (pin: string) => simulate(state.parts, state.wires, requireResistor, envNow, new Map(r.out.drive).set(pin, { mode: 'pullup' }))
    stepRunner(r, makeWorld(boardType, sim, pull), performance.now())
    setOut({ ...r.out, drive: new Map(r.out.drive) })
    publish(r)
  }, [boardType, requireResistor, makeWorld, publish])

  // a message typed in the on-screen Serial Monitor
  const sendSerial = useCallback((text: string) => {
    if (runner.current) sendToRunner(runner.current, text)
  }, [])

  const upload = useCallback(() => setUploads((n) => n + 1), [])

  // phone controls
  const setPhoneInput = useCallback((kind: keyof PhoneInputs, name: string, value: boolean | number) => {
    const next = { ...phoneRef.current, [kind]: { ...phoneRef.current[kind], [name]: value } }
    phoneRef.current = next
    setPhone(next)
  }, [])

  const resetCar = useCallback(() => {
    carRef.current = START_CAR
    setCar(START_CAR)
  }, [])

  return { out, drive: out.drive, car, resetCar, phone, setPhoneInput, boardType, view, upload, sendSerial, step, stepping, setStepping }
}
