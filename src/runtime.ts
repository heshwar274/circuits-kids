import { useCallback, useEffect, useRef, useState } from 'react'
import { useCircuit } from './store'
import type { Part } from './store'
import { simulate } from './sim'
import type { BoardDrive, Environment } from './sim'
import { BOARDS, isBoard } from './board'
import type { BoardType } from './board'
import { newMachine, stepMachine } from './program'
import type { Machine, Outputs, Program } from './program'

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

// how far the car's front sensor sees, straight ahead (cm, at most 200)
export function carDistance(c: CarState) {
  for (let d = 0; d < 200; d += 2) {
    const x = c.x + Math.cos(c.heading) * (CAR_RADIUS + d)
    const y = c.y + Math.sin(c.heading) * (CAR_RADIUS + d)
    if (inBox(x, y)) return d
  }
  return 200
}

function moveCar(c: CarState, left: number, right: number, dt: number): CarState {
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
  requireResistor: boolean
  env: Environment
}

export function useRuntime({ running, program, requireResistor, env }: Params) {
  const parts = useCircuit((s) => s.parts)
  const board = parts.find((p) => isBoard(p.type))
  const boardType = board?.type as BoardType | undefined
  const hasCar = parts.some((p) => p.type === 'car')
  const hasPump = parts.some((p) => p.type === 'pump')

  const machine = useRef<Machine | null>(null)
  const [out, setOut] = useState<Outputs>(EMPTY_OUT)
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
    const m = running && boardType ? newMachine(program, performance.now()) : null
    machine.current = m
    // show the fresh (empty) outputs straight after this render
    const timer = setTimeout(() => setOut(m ? { ...m.out, drive: new Map(m.out.drive) } : EMPTY_OUT), 0)
    return () => clearTimeout(timer)
  }, [running, program, boardType])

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
      last = now
      const state = useCircuit.getState()
      const m = machine.current
      const drive: BoardDrive = m ? m.out.drive : new Map()
      const envNow: Environment = { ...envRef.current, carDistance: carDistance(carRef.current) }
      const sim = simulate(state.parts, state.wires, requireResistor, envNow, drive)

      // 1. run the program
      if (m && boardType) {
        const def = BOARDS[boardType]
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
        const changed = stepMachine(
          m,
          {
            board: boardType,
            volts,
            sonar,
            analog: (pin) => Math.max(0, Math.min(def.adcMax, Math.round((volts(pin) / def.logicV) * def.adcMax))),
            phoneSwitch: (name) => !!phoneRef.current.switches[name],
            phoneHold: (name) => !!phoneRef.current.holds[name],
            phoneSlider: (name) => phoneRef.current.sliders[name] ?? 50,
          },
          now
        )
        if (changed) setOut({ ...m.out, drive: new Map(m.out.drive) })
      }

      // 2. drive the robot car
      const carPart = state.parts.find((p) => p.type === 'car')
      if (carPart && sim.powered.has(carPart.id)) {
        const v = (t: string) => sim.voltageAt({ partId: carPart.id, term: t }) ?? 0
        const supply = Math.max(0.1, v('vcc') - v('gnd'))
        const duty = (t: string) => Math.max(0, Math.min(1, (v(t) - v('gnd')) / supply))
        const next = moveCar(carRef.current, duty('left'), duty('right'), dt)
        if (next !== carRef.current) {
          carRef.current = next
          setCar(next)
        }
      }

      // 3. a running pump wets the soil; otherwise it slowly dries out
      const room = state.room
      const pumping = state.parts.some((p) => p.type === 'pump' && sim.motors.has(p.id))
      const moisture = Math.max(0, Math.min(1, room.moisture + (pumping ? 0.25 : state.parts.some((p) => p.type === 'soil') ? -0.01 : 0) * dt))
      if (Math.abs(moisture - room.moisture) > 1e-4) state.setRoom({ moisture })
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [active, requireResistor, boardType])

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

  return { out, drive: out.drive, car, resetCar, phone, setPhoneInput, boardType }
}
