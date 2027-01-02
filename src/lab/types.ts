import type { ReactNode } from 'react'
import type { PartType, Room } from '../store'

// ======================================================================
// 🔬 Experiments: a school-book mission without an Arduino. One part of the circuit (the experiment part)
// is a little world of its own, shown in the panel beside the board. What happens there
// decides how electricity gets through, and the circuit's current can change that world too.
// ======================================================================

export type LabState = Record<string, number> // every experiment also has t (seconds run) and guess (−1 = not yet)

// between the two legs of the experiment part: a resistance, and a push if it makes electricity itself
export type Electric = { ohms: number; volts?: number; outs?: number[] } // outs: a module's signals, 0 … 1 of its power
export const OPEN = 1e9 // ohms of a gap
export const CLOSED = 1 // ohms of good metal
export const contact = (closed: boolean): Electric => ({ ohms: closed ? CLOSED : OPEN }) // two metal strips: they touch, or not

type Base = { key: string; label: string; when?: (s: LabState) => boolean }
export type LabControl =
  | (Base & { kind: 'pick'; options: string[] }) // one of a few things: the value is its place
  | (Base & { kind: 'slide'; min: number; max: number; step: number; ends: [string, string] })
  | (Base & { kind: 'hold'; on: string }) // 1 while a finger is on it
  | (Base & { kind: 'toggle'; on: string }) // 1 or 0 (on = the words while it is 1)
  | (Base & { kind: 'tap' }) // adds 1 with every tap

export type LabPower = { on: boolean; amps: number;  sent?: number; wakes?: number; slept?: number } // sent: the last number the ESP32 sent to its friend. wakes, slept (minutes): since Start, with sleepMinutes(). The current goes through the experiment part
export type LabView = LabPower & { running: boolean }

export type Lab = {
  part: { name: string; emoji: string; help: string }
  cell: boolean // it makes electricity itself (+ and − leg), instead of letting it through
  module?: 1 | 2 | 3 // 🕵️ it is a sensor module instead (VCC, GND and one to three signal legs) …
  legs?: string[] // … with these names on its legs
  meter?: [string, string] // 🕵️ where the voltmeter's two probes belong, like 'labmod.out'
  lit?: (s: LabState) => boolean // in the lesson's picture: is the LED on?
  alive?: number // in the lesson its little world goes on, and begins again after so many seconds
  noPart?: boolean // 🕵️ nothing to wire: the code meets this world through the air (light, radio)
  room?: (s: LabState) => Partial<Room> // what the other sensors feel of it
  problem: string // the real problem, in one or two sentences
  guess: { question: string; options: string[]; answer: number; why: string }
  start: LabState
  controls: LabControl[]
  fresh?: (s: LabState) => Partial<LabState> // with every ▶ Start: a new program remembers nothing, so these begin again
  step?: (s: LabState, dt: number, p: LabPower) => Record<string, number | undefined> // only what changes (time goes on by itself)
  wire: (s: LabState) => Electric
  say: (s: LabState, v: LabView) => string // what is happening right now
  draw: (s: LabState, v: LabView) => ReactNode // inside an SVG of 400 × 240
  model?: string // what is pretend about it
}

// which part stands on the board for this experiment
export const labPartType = (lab: Lab): PartType => (lab.module === 3 ? 'labmod3' : lab.module === 2 ? 'labmod2' : lab.module ? 'labmod' : lab.cell ? 'labcell' : 'lab')

export const firstState = (lab: Lab): LabState => ({ t: 0, guess: -1, ...lab.start })

// one tick of the experiment's little world
export function stepLab(lab: Lab, s: LabState, dt: number, p: LabPower): LabState {
  return { ...s, ...(lab.step?.(s, dt, p) as LabState | undefined), t: s.t + dt }
}

// the current through the experiment part, from the volts at its two legs
export const labAmps = (e: Electric, va: number | null, vb: number | null) =>
  va === null || vb === null ? 0 : Math.abs(((e.volts ?? 0) - (va - vb)) / e.ohms)
