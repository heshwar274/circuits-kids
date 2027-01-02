import type { Design } from './mySensors'
import { firstState } from './lab/types'
import type { LabState } from './lab/types'
import { create } from 'zustand'
import { PATH } from './path'
import { BOARDS, boardTerminals } from './board'
import { BB_H, BB_W, breadboardTerminals, stripOf } from './breadboardShape'
import { EMPTY_PROGRAM } from './program'
import type { Program } from './program'
import type { Circuit, Mission } from './missions'
import type { Finished } from './finished'

import { EMPTY_SKETCH } from './arduino/empty'
import { savedBoard, savedCode } from './progress'
import { unpackBoard, unpackDraft } from './savedBoard'
import type { BuildLink } from './buildRules'
import { LIBRARIES } from './libraries'
import { DEFAULT_SENSOR_ROOM, NEW_SENSORS, SENSOR_INFO } from './sensors'
import type { NewSensor, SensorRoom } from './sensors'
export { EMPTY_SKETCH }

// may this step be started? (-1 = Free Build). accessGate.ts gives the answer, and shows "Access denied"
let startGate: (index: number) => boolean = () => true
export const setStartGate = (gate: typeof startGate) => {
  startGate = gate
}

// ⌨️ the finished code of a mission, for logins with the tick “Code already written” (readyCode.ts). null = as usual
let readyLookup: (m: Mission) => { code?: string; program?: Program } | null = () => null
export const setReadyLookup = (fn: typeof readyLookup) => {
  readyLookup = fn
}

export type PartType =
  | 'battery'
  | 'led'
  | 'resistor'
  | 'switch'
  | 'pot'
  | 'ldr'
  | 'button'
  | 'buzzer'
  | 'motor'
  | 'transistor'
  | 'arduino'
  | 'esp32'
  | 'breadboard' // 🔳 parts push into its holes (breadboard.ts)
  | 'temp' // temperature sensor module
  | 'distance' // distance sensor module
  | 'pir' // motion sensor module
  | 'sound' // sound sensor module
  | 'soil' // soil moisture sensor module
  | 'servo'
  | 'rgb' // RGB LED (common cathode)
  | 'display' // 16×2 LCD screen (I2C)
  | 'relay' // relay module
  | 'pump' // water pump
  | 'emagnet' // electromagnet: a coil round an iron nail
  | 'car' // robot car kit
  | 'lab' // 🔬 the experiment part of a school-book experiment: electricity goes through it (lab/types.ts)
  | 'labcell' // 🔬 the same, but it makes the electricity itself
  | 'labmod' // 🕵️ the secret missions' own sensor module
  | 'labmod2' // 🕵️ the same with two signal legs
  | 'labmod3' // 🕵️ … with three
  | 'mysensor' // 🧪 a sensor the student invented (mySensors.ts)
  | NewSensor // the 14 sensors of "Sensors in real life" (sensors.ts)
export type LedColor = 'red' | 'green' | 'yellow' | 'blue' | 'white'

export type Part = {
  id: number
  type: PartType
  x: number
  y: number
  color?: LedColor // LEDs
  ohms?: number // resistors
  volts?: number // batteries
  rotation?: number // degrees, clockwise (0, 90, 180, 270)
  closed?: boolean // switches: true = ON (the gap is closed)
  knob?: number // potentiometers: wiper position, 0 (end a) to 1 (end b)
  pressed?: boolean // push buttons: true only while a finger is holding it down
  design?: Design & { name: string; emoji: string } // 🧪 my own sensor: how it is made
  sense?: number // 🧪 ... and what it feels now, 0 … 1
}

// e.g. 'pos', 'anode', 'a', 'w', a board pin like 'D13', or a module pin like 'vcc'
export type TerminalName = string
export type TerminalRef = { partId: number; term: TerminalName }
// bends: the corners the kid tapped while laying the wire (board points, in order from → to)
export type Wire = { id: number; from: TerminalRef; to: TerminalRef; bends?: { x: number; y: number }[] }

// Everything the kid adds is recorded here in order.
export type HistoryItem = { kind: 'part'; id: number } | { kind: 'wire'; id: number }

// What the kid has clicked on.
export type Selection = { kind: 'part' | 'wire'; id: number }

// vf = how many volts the LED "uses up" when it glows.
export const LED_COLORS: Record<
  LedColor,
  { label: string; vf: number; off: string; on: string; glow: string }
> = {
  red: { label: 'Red', vf: 2.0, off: '#991b1b', on: '#ef4444', glow: '#f87171' },
  yellow: { label: 'Yellow', vf: 2.1, off: '#a16207', on: '#facc15', glow: '#fde047' },
  green: { label: 'Green', vf: 2.2, off: '#166534', on: '#22c55e', glow: '#4ade80' },
  blue: { label: 'Blue', vf: 3.0, off: '#1e3a8a', on: '#3b82f6', glow: '#60a5fa' },
  white: { label: 'White', vf: 3.0, off: '#9ca3af', on: '#ffffff', glow: '#fef9c3' },
}

export const RESISTOR_VALUES = [100, 220, 330, 470, 1000, 2200, 4700, 10000]
export const BATTERY_VOLTS = [3, 6, 9]

export const formatOhms = (ohms: number) =>
  ohms >= 1000 ? `${Number((ohms / 1000).toFixed(2))}kΩ` : `${Math.round(ohms)}Ω`

// the three pins of every sensor module: power, ground and the signal out
// one table entry for each new sensor (from sensors.ts)
function fromSensors<T>(make: (info: (typeof SENSOR_INFO)[NewSensor]) => T): Record<NewSensor, T> {
  return Object.fromEntries(NEW_SENSORS.map((t) => [t, make(SENSOR_INFO[t])])) as Record<NewSensor, T>
}

const MODULE_PINS = [
  { name: 'vcc', dx: 25, dy: 84 },
  { name: 'gnd', dx: 55, dy: 84 },
  { name: 'out', dx: 85, dy: 84 },
]

// Where each terminal sits, relative to the part's top-left corner.
export const TERMINALS: Record<PartType, { name: TerminalName; dx: number; dy: number }[]> = {
  battery: [
    { name: 'neg', dx: 6, dy: 30 },
    { name: 'pos', dx: 194, dy: 30 },
  ],
  led: [
    { name: 'anode', dx: 20, dy: 135 },
    { name: 'cathode', dx: 40, dy: 120 },
  ],
  resistor: [
    { name: 'a', dx: 6, dy: 20 },
    { name: 'b', dx: 94, dy: 20 },
  ],
  switch: [
    { name: 'a', dx: 6, dy: 40 },
    { name: 'b', dx: 94, dy: 40 },
  ],
  pot: [
    { name: 'a', dx: 6, dy: 30 },
    { name: 'b', dx: 94, dy: 30 },
    { name: 'w', dx: 50, dy: 74 }, // the wiper (middle leg)
  ],
  ldr: [
    { name: 'a', dx: 6, dy: 22 },
    { name: 'b', dx: 94, dy: 22 },
  ],
  button: [
    { name: 'a', dx: 6, dy: 40 },
    { name: 'b', dx: 94, dy: 40 },
  ],
  buzzer: [
    { name: 'pos', dx: 32, dy: 104 },
    { name: 'neg', dx: 58, dy: 104 },
  ],
  motor: [
    { name: 'a', dx: 30, dy: 94 },
    { name: 'b', dx: 70, dy: 94 },
  ],
  pump: [
    { name: 'a', dx: 30, dy: 84 },
    { name: 'b', dx: 70, dy: 84 },
  ],
  emagnet: [
    { name: 'a', dx: 30, dy: 84 },
    { name: 'b', dx: 70, dy: 84 },
  ],
  lab: [
    { name: 'a', dx: 8, dy: 45 },
    { name: 'b', dx: 142, dy: 45 },
  ],
  labmod: MODULE_PINS,
  labmod2: [
    { name: 'vcc', dx: 25, dy: 84 },
    { name: 'gnd', dx: 55, dy: 84 },
    { name: 'out', dx: 85, dy: 84 },
    { name: 'out2', dx: 115, dy: 84 },
  ],
  labmod3: [
    { name: 'vcc', dx: 25, dy: 84 },
    { name: 'gnd', dx: 55, dy: 84 },
    { name: 'out', dx: 85, dy: 84 },
    { name: 'out2', dx: 115, dy: 84 },
    { name: 'out3', dx: 145, dy: 84 },
  ],
  labcell: [
    { name: 'neg', dx: 8, dy: 45 },
    { name: 'pos', dx: 142, dy: 45 },
  ],
  transistor: [
    { name: 'e', dx: 15, dy: 104 },
    { name: 'base', dx: 35, dy: 104 },
    { name: 'c', dx: 55, dy: 104 },
  ],
  arduino: boardTerminals('arduino'),
  esp32: boardTerminals('esp32'),
  breadboard: breadboardTerminals(),
  temp: MODULE_PINS,
  distance: [
    // HC-SR04 ultrasonic sensor, pins in the real order
    { name: 'vcc', dx: 25, dy: 84 },
    { name: 'trig', dx: 55, dy: 84 },
    { name: 'echo', dx: 85, dy: 84 },
    { name: 'gnd', dx: 115, dy: 84 },
  ],
  pir: MODULE_PINS,
  sound: MODULE_PINS,
  soil: MODULE_PINS,
  mysensor: MODULE_PINS,
  servo: [
    { name: 'vcc', dx: 30, dy: 94 },
    { name: 'gnd', dx: 60, dy: 94 },
    { name: 'sig', dx: 90, dy: 94 },
  ],
  rgb: [
    { name: 'r', dx: 20, dy: 144 },
    { name: 'gnd', dx: 40, dy: 144 },
    { name: 'g', dx: 60, dy: 144 },
    { name: 'b', dx: 80, dy: 144 },
  ],
  display: [
    { name: 'vcc', dx: 40, dy: 94 },
    { name: 'gnd', dx: 80, dy: 94 },
    { name: 'sda', dx: 120, dy: 94 },
    { name: 'scl', dx: 160, dy: 94 },
  ],
  relay: [
    { name: 'vcc', dx: 15, dy: 94 },
    { name: 'gnd', dx: 40, dy: 94 },
    { name: 'in', dx: 65, dy: 94 },
    { name: 'com', dx: 95, dy: 6 },
    { name: 'no', dx: 125, dy: 6 },
  ],
  car: [
    { name: 'vcc', dx: 20, dy: 124 },
    { name: 'gnd', dx: 46, dy: 124 },
    { name: 'left', dx: 72, dy: 124 },
    { name: 'right', dx: 98, dy: 124 },
    { name: 'trig', dx: 124, dy: 124 },
    { name: 'echo', dx: 150, dy: 124 },
  ],
  ...fromSensors((s) => s.pins.map(({ name, dx, dy }) => ({ name, dx, dy }))),
}

// Where a new part first appears on the board.
const START_POSITION: Record<PartType, { x: number; y: number }> = {
  battery: { x: 120, y: 260 },
  led: { x: 560, y: 120 },
  resistor: { x: 340, y: 120 },
  switch: { x: 340, y: 300 },
  pot: { x: 560, y: 300 },
  ldr: { x: 120, y: 120 },
  button: { x: 340, y: 300 },
  buzzer: { x: 580, y: 100 },
  motor: { x: 580, y: 100 },
  pump: { x: 580, y: 100 },
  emagnet: { x: 580, y: 100 },
  transistor: { x: 460, y: 260 },
  arduino: { x: 120, y: 240 },
  esp32: { x: 120, y: 240 },
  breadboard: { x: 560, y: 130 },
  temp: { x: 520, y: 300 },
  distance: { x: 520, y: 300 },
  pir: { x: 520, y: 300 },
  sound: { x: 520, y: 300 },
  soil: { x: 520, y: 300 },
  mysensor: { x: 520, y: 120 },
  servo: { x: 560, y: 80 },
  rgb: { x: 600, y: 60 },
  display: { x: 480, y: 60 },
  relay: { x: 500, y: 300 },
  car: { x: 520, y: 260 },
  lab: { x: 330, y: 260 },
  labcell: { x: 330, y: 260 },
  labmod: { x: 520, y: 300 },
  labmod2: { x: 500, y: 300 },
  labmod3: { x: 500, y: 300 },
  ...fromSensors(() => ({ x: 520, y: 300 })),
}

// Size of each part's box (before rotating).
export const PART_SIZES: Record<PartType, { w: number; h: number }> = {
  battery: { w: 200, h: 60 },
  led: { w: 60, h: 145 },
  resistor: { w: 100, h: 62 },
  switch: { w: 100, h: 66 },
  pot: { w: 100, h: 80 },
  ldr: { w: 100, h: 62 },
  button: { w: 100, h: 70 },
  buzzer: { w: 90, h: 110 },
  motor: { w: 100, h: 100 },
  pump: { w: 100, h: 90 },
  emagnet: { w: 100, h: 90 },
  transistor: { w: 70, h: 110 },
  arduino: { w: BOARDS.arduino.w, h: BOARDS.arduino.h },
  esp32: { w: BOARDS.esp32.w, h: BOARDS.esp32.h },
  breadboard: { w: BB_W, h: BB_H },
  temp: { w: 110, h: 90 },
  distance: { w: 140, h: 90 },
  pir: { w: 110, h: 90 },
  sound: { w: 110, h: 90 },
  soil: { w: 110, h: 90 },
  mysensor: { w: 110, h: 90 },
  servo: { w: 120, h: 100 },
  rgb: { w: 100, h: 150 },
  display: { w: 200, h: 100 },
  relay: { w: 140, h: 100 },
  car: { w: 170, h: 130 },
  lab: { w: 150, h: 90 },
  labcell: { w: 150, h: 90 },
  labmod: { w: 110, h: 90 },
  labmod2: { w: 140, h: 90 },
  labmod3: { w: 170, h: 90 },
  ...fromSensors((s) => ({ w: s.w, h: s.h })),
}

// The world around the circuit, which sensors can feel. Kids change it with sliders.
export type Room = SensorRoom & {
  temp: number // °C
  distance: number // cm, from a distance sensor to the nearest thing
  motion: boolean // someone is moving in front of a motion sensor
  sound: number // 0 quiet … 1 a loud clap
  rssi: number // dBm, how strongly the ESP32 hears the Wi-Fi
  moisture: number // 0 dry soil … 1 soaking wet
}
export const DEFAULT_ROOM: Room = { temp: 22, distance: 100, motion: false, sound: 0, rssi: -50, moisture: 0.6, ...DEFAULT_SENSOR_ROOM }

// Where a terminal is on the board. Parts rotate around their centre,
// so the terminal turns with them.
export function terminalPoint(part: Part, term: TerminalName) {
  const t = TERMINALS[part.type].find((t) => t.name === term)!
  const { w, h } = PART_SIZES[part.type]
  const a = ((part.rotation ?? 0) * Math.PI) / 180
  const dx = t.dx - w / 2
  const dy = t.dy - h / 2
  return {
    x: part.x + w / 2 + dx * Math.cos(a) - dy * Math.sin(a),
    y: part.y + h / 2 + dx * Math.sin(a) + dy * Math.cos(a),
  }
}

// The box a part takes up on the board after rotating (a quarter turn swaps width and height).
export function partBox(part: Part) {
  const { w, h } = PART_SIZES[part.type]
  const sideways = Math.round(((part.rotation ?? 0) % 360) / 90) % 2 === 1
  const bw = sideways ? h : w
  const bh = sideways ? w : h
  return { x: part.x + w / 2 - bw / 2, y: part.y + h / 2 - bh / 2, w: bw, h: bh }
}

type CircuitState = {
  parts: Part[]
  wires: Wire[]
  history: HistoryItem[]
  running: boolean
  nextId: number
  selected: Selection | null

  screen: 'home' | 'menu' | 'play' | 'lesson' // home = Lessons / Free Build, menu = the Lessons path
  step: number // where we are on the learning path (PATH), or -1 for Free Build
  completed: string[] // ids of path items the kid has finished
  goal: string | null // 🎯 what the kid wants to build (goals.ts)
  setGoal: (id: string) => void
  showLesson: boolean // the lesson after a mission is open
  light: number // how bright the room is, 0 (dark) to 1 (full sun): light sensors react to it
  meterOn: boolean // the voltmeter tool is active
  probes: TerminalRef[] // where the meter's red (first) and black (second) probes touch
  flags: string[] // things the kid has done in this mission (e.g. 'onBySwitch')
  tested: boolean // the board has been started since the code (or blocks) last changed
  missionLatched: boolean // this mission's steps were all done once: it stays complete while exploring
  completePopup: 'waiting' | 'open' | 'closed' // the "keep exploring or watch the lesson?" popup
  room: Room
  lab: LabState // 🔬 the little world of the experiment in this mission
  program: Program // the blocks for the board on this mission
  code: string // the typed Arduino code for the board on this mission
  lang: 'blocks' | 'code' // which one the board runs

  build: BuildLink | null // 🎨 Free Build: the saved build on the board (builds.ts), null = not saved yet

  addPart: (type: PartType) => void
  movePart: (id: number, x: number, y: number) => void
  updatePart: (id: number, patch: Partial<Part>) => void
  addWire: (from: TerminalRef, to: TerminalRef, bends?: { x: number; y: number }[]) => void
  bendWire: (id: number, bends: { x: number; y: number }[]) => void // new corners for a wire
  removeLast: () => void
  removeSelected: () => void
  select: (selection: Selection | null) => void
  setRunning: (running: boolean) => void

  startStep: (index: number, fresh?: boolean) => void // fresh: start again from zero, without the saved circuit and code
  round: number // a new number for every start from zero
  // a teacher shows a mission to the class: nothing of it is saved (auth.ts looks at `demo`)
  demo: null | 'build' | 'finished'
  demoRound: number // a new number for every start of a demo
  ownLibraries: string[] // the player's own libraries, put back after the demo
  openBuild: (board: string, code: string, link: BuildLink | null) => void // 🎨 a saved build on the Free Build board
  demoBuild: (board: string, code: string) => void // a teacher looks at a student's Free Build: nothing of it is saved
  startDemo: (index: number, finished?: Finished) => void // with `finished`: parts, wires and code are already in place
  endDemo: () => void
  completeStep: (id: string) => void
  latchMission: () => void
  setLight: (light: number) => void
  setRoom: (patch: Partial<Room>) => void
  setLab: (patch: LabState) => void
  setProgram: (program: Program) => void
  setCode: (code: string) => void
  libraries: string[] // ids of the libraries installed in the player's space (📚)
  installLibrary: (id: string) => void
  removeLibrary: (id: string) => void
  setLang: (lang: 'blocks' | 'code') => void
  toggleMeter: () => void
  addProbe: (ref: TerminalRef) => void
  addFlags: (names: string[]) => void
  setCompletePopup: (popup: 'waiting' | 'open' | 'closed') => void
  exitToMenu: () => void
  goHome: () => void
  openClasses: () => void
  openLesson: () => void
}

// the flags that survive a change to the code: none, unless the mission keeps some on purpose
function freshFlags(state: { step: number; flags: string[] }): string[] {
  const item = PATH[state.step]
  const keep = item?.kind === 'mission' ? (item.mission.keepFlags ?? []) : []
  const kept = state.flags.filter((f) => keep.includes(f))
  return kept.length === state.flags.length ? state.flags : kept
}

// 🔳 with a breadboard around, a new part gets a free place, or it would fall into the holes by itself
function besideBreadboard(type: PartType, parts: Part[]) {
  if (type !== 'breadboard' && !parts.some((p) => p.type === 'breadboard')) return null
  const { w, h } = PART_SIZES[type]
  const boxes = parts.map(partBox)
  // upright phones: everything in one column, with the parts for the holes on top
  const bb = parts.find((p) => p.type === 'breadboard')
  const upright = bb && typeof window !== 'undefined' && window.innerWidth < Math.min(700, window.innerHeight)
  const home = !upright ? START_POSITION[type] : { x: bb.x, y: h < 160 ? bb.y - 60 - h : bb.y + BB_H + 20 }
  const grid = upright ? { x: bb.x, y: home.y - 400, nx: Math.max(1, Math.floor((BB_W - w) / 12) + 1), ny: 60, d: 12 } : { x: 40, y: 40, nx: 22, ny: 14, d: 40 }
  const spots = Array.from({ length: grid.nx * grid.ny }, (_, i) => ({ x: grid.x + (i % grid.nx) * grid.d, y: grid.y + Math.floor(i / grid.nx) * grid.d })).concat([home])
  const free = spots.filter((s) => boxes.every((b) => s.x + w + 12 < b.x || s.x > b.x + b.w + 12 || s.y + h + 12 < b.y || s.y > b.y + b.h + 12))
  const far = (s: { x: number; y: number }) => Math.hypot(s.x - home.x, s.y - home.y)
  return free.length ? free.reduce((a, b) => (far(b) < far(a) ? b : a)) : null
}
// the Arduino missions with a breadboard start with it on the board
const startCircuit = (m: Mission): Circuit | undefined =>
  m.circuit ?? (m.parts.includes('breadboard') && m.parts.includes('arduino') ? { parts: [{ key: 'bb', type: 'breadboard', ...START_POSITION.breadboard }], wires: [] } : undefined)

// a mission's ready-made circuit as parts and wires (not in the history, so 🧹 Clear leaves it alone)
export function buildCircuit(c: Circuit | undefined): { parts: Part[]; wires: Wire[]; nextId: number } {
  if (!c) return { parts: [], wires: [], nextId: 1 }
  const ids = new Map(c.parts.map((p, i) => [p.key, i + 1]))
  const parts: Part[] = c.parts.map(({ key, ...p }) => ({ ...p, id: ids.get(key)! }))
  const end = (leg: string): TerminalRef => {
    const dot = leg.indexOf('.')
    return { partId: ids.get(leg.slice(0, dot))!, term: leg.slice(dot + 1) as TerminalRef['term'] }
  }
  const wires: Wire[] = c.wires.map((w, i) => ({ id: parts.length + i + 1, from: end(w.from), to: end(w.to), ...(w.bends ? { bends: w.bends } : {}) }))
  return { parts, wires, nextId: parts.length + wires.length + 1 }
}

// the mission that gets its star as soon as it works (undefined: it has must-try experiments or explore tasks first)
function starNow(step: number): string | undefined {
  const item = PATH[step]
  return item?.kind === 'mission' && (item.mission.tries || item.mission.mustExplore) ? undefined : item?.id
}

// ⌨️ with the tick: the right code each time, in front of anything saved, and the libraries it needs
function readyFor(demo: CircuitState['demo'], step: number): Partial<CircuitState> {
  const item = PATH[step]
  const ready = !demo && item?.kind === 'mission' ? readyLookup(item.mission) : null
  if (!ready || item?.kind !== 'mission') return {}
  return {
    code: ready.code ?? EMPTY_SKETCH,
    program: ready.program ?? EMPTY_PROGRAM,
    lang: item.mission.code !== undefined || (ready.code !== undefined && !ready.program) ? 'code' : 'blocks',
    libraries: LIBRARIES.filter((l) => !l.builtIn).map((l) => l.id),
  }
}

export const useCircuit = create<CircuitState>((set, get) => ({
  parts: [],
  wires: [],
  history: [],
  running: false,
  nextId: 1,
  selected: null,

  screen: 'home',
  step: 0,
  completed: [],
  goal: null,
  setGoal: (goal) => set({ goal }),
  showLesson: false,
  missionLatched: false,
  tested: false,
  completePopup: 'waiting',
  light: 0.8,
  meterOn: false,
  probes: [],
  flags: [],
  room: DEFAULT_ROOM,
  lab: {},
  program: EMPTY_PROGRAM,
  code: EMPTY_SKETCH,
  lang: 'code',
  build: null,

  addPart: (type) =>
    set((state) => {
      const sameCount = state.parts.filter((p) => p.type === type).length
      const offset = (sameCount % 5) * 40
      const base = besideBreadboard(type, state.parts) ?? START_POSITION[type]
      const part: Part = {
        id: state.nextId,
        type,
        x: base.x + (base === START_POSITION[type] ? offset : 0),
        y: base.y + (base === START_POSITION[type] ? offset : 0),
      }
      if (type === 'led') part.color = 'red'
      if (type === 'resistor') {
        // some missions only hand out one resistor value
        const item = PATH[state.step]
        part.ohms = (item?.kind === 'mission' && item.mission.resistorValues?.[0]) || 330
      }
      if (type === 'battery') part.volts = 9
      if (type === 'switch') part.closed = false
      if (type === 'button') part.pressed = false
      if (type === 'pot') {
        part.ohms = 10000
        part.knob = 0.5
      }
      return {
        parts: [...state.parts, part],
        history: [...state.history, { kind: 'part', id: part.id }],
        nextId: state.nextId + 1,
        selected: { kind: 'part', id: part.id },
      }
    }),

  movePart: (id, x, y) =>
    set((state) => ({
      parts: state.parts.map((p) => (p.id === id ? { ...p, x, y } : p)),
    })),

  updatePart: (id, patch) =>
    set((state) => ({
      parts: state.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),

  addWire: (from, to, bends) =>
    set((state) => {
      // no wire from a part to itself
      // (but two lines of one breadboard can be joined: a jumper wire)
      if (from.partId === to.partId && (state.parts.find((p) => p.id === from.partId)?.type !== 'breadboard' || stripOf(from.term) === stripOf(to.term))) return {}
      // no duplicate wires
      const exists = state.wires.some(
        (w) =>
          (w.from.partId === from.partId &&
            w.from.term === from.term &&
            w.to.partId === to.partId &&
            w.to.term === to.term) ||
          (w.from.partId === to.partId &&
            w.from.term === to.term &&
            w.to.partId === from.partId &&
            w.to.term === from.term)
      )
      if (exists) return {}
      return {
        wires: [...state.wires, bends && bends.length ? { id: state.nextId, from, to, bends } : { id: state.nextId, from, to }],
        history: [...state.history, { kind: 'wire', id: state.nextId }],
        nextId: state.nextId + 1,
      }
    }),

  bendWire: (id, bends) => set((state) => ({ wires: state.wires.map((w) => (w.id === id ? { id, from: w.from, to: w.to, ...(bends.length ? { bends } : {}) } : w)) })),

  // Clear button: removes only the most recently added part or wire
  removeLast: () =>
    set((state) => {
      const last = state.history[state.history.length - 1]
      if (!last) return {}
      const history = state.history.slice(0, -1)

      if (last.kind === 'wire') {
        return { wires: state.wires.filter((w) => w.id !== last.id), history, selected: null }
      }

      const parts = state.parts.filter((p) => p.id !== last.id)
      const wires = state.wires.filter(
        (w) => w.from.partId !== last.id && w.to.partId !== last.id
      )
      return {
        parts,
        wires,
        history,
        selected: null,
        running: parts.length > 0 ? state.running : false,
      }
    }),

  // Delete key: removes whatever is selected (a part with its wires, or one wire)
  removeSelected: () =>
    set((state) => {
      const sel = state.selected
      if (!sel) return {}

      if (sel.kind === 'wire') {
        return {
          wires: state.wires.filter((w) => w.id !== sel.id),
          history: state.history.filter((h) => !(h.kind === 'wire' && h.id === sel.id)),
          selected: null,
        }
      }

      const goneWires = state.wires
        .filter((w) => w.from.partId === sel.id || w.to.partId === sel.id)
        .map((w) => w.id)
      const parts = state.parts.filter((p) => p.id !== sel.id)
      const wires = state.wires.filter((w) => !goneWires.includes(w.id))
      const history = state.history.filter((h) =>
        h.kind === 'part' ? h.id !== sel.id : !goneWires.includes(h.id)
      )
      return {
        parts,
        wires,
        history,
        selected: null,
        running: parts.length > 0 ? state.running : false,
      }
    }),

  select: (selection) => set({ selected: selection }),

  setRunning: (running) => set(running ? { running, tested: true } : { running }),

  // open a path item: a lesson to read, or a mission with the circuit and code from last time (or Free Build with -1)
  round: 0,
  startStep: (index, fresh = false) => {
    if (!get().demo && !startGate(index)) return // 🔑 not opened by the owner
    set((state) =>
      PATH[index]?.kind === 'lesson'
        ? { screen: 'lesson', step: index, showLesson: false, running: false, selected: null }
        : {
            screen: 'play',
            step: index,
            round: fresh ? state.round + 1 : state.round,
            showLesson: false,
            missionLatched: false,
            tested: false,
            completePopup: 'waiting',
            light: 0.8,
            room: DEFAULT_ROOM,
            lab: PATH[index]?.kind === 'mission' && PATH[index].mission.lab ? firstState(PATH[index].mission.lab) : {},
            program: (PATH[index]?.kind === 'mission' && PATH[index].mission.starter) || EMPTY_PROGRAM,
            // typed-code missions start with their own code; block missions start in Blocks; Free Build starts typing
            ...(() => {
              const m = PATH[index]?.kind === 'mission' ? PATH[index].mission : null
              const saved = fresh ? undefined : savedCode(PATH[index]?.id ?? 'free') // the player's own code from last time
              return { code: saved ?? m?.code ?? EMPTY_SKETCH, lang: !m || m.code !== undefined ? ('code' as const) : ('blocks' as const) }
            })(),
            meterOn: false,
            probes: [],
            flags: [],
            ...buildCircuit(PATH[index]?.kind === 'mission' ? startCircuit(PATH[index].mission) : undefined),
            history: [],
            build: null,
            // the circuit (and the blocks) the player built here before
            ...(!fresh && !state.demo && index === -1 ? unpackDraft(savedBoard('free')) : null),
            ...(!fresh && !state.demo && PATH[index]?.kind === 'mission' ? unpackBoard(savedBoard(PATH[index].id)) : null),
            ...readyFor(state.demo, index),
            selected: null,
            running: false,
          },
    )
  },

  openBuild: (board, code, link) => {
    if (!get().demo && !startGate(-1)) return
    get().startStep(-1, true)
    set({ ...unpackBoard(board), code: code || EMPTY_SKETCH, build: link })
  },
  demoBuild: (board, code) => {
    set((state) => ({ demo: 'finished', ownLibraries: state.demo ? state.ownLibraries : state.libraries }))
    get().startStep(-1, true)
    set((state) => ({ ...unpackBoard(board), code: code || EMPTY_SKETCH, demoRound: state.demoRound + 1, libraries: LIBRARIES.filter((l) => !l.builtIn).map((l) => l.id) }))
  },

  demo: null,
  demoRound: 0,
  ownLibraries: [],
  startDemo: (index, finished) => {
    // (say that it is a demo first, so nothing that follows is saved)
    set((state) => ({ demo: finished ? 'finished' : 'build', ownLibraries: state.demo ? state.ownLibraries : state.libraries }))
    get().startStep(index)
    const m = PATH[index]?.kind === 'mission' ? PATH[index].mission : null
    set((state) => ({
      demoRound: state.demoRound + 1,
      code: finished?.code ?? m?.code ?? EMPTY_SKETCH, // never the player's saved code
      ...(finished && {
        ...buildCircuit(finished.circuit),
        ...(finished.program && { program: finished.program }),
        completePopup: 'closed' as const, // no party while the teacher explains
      }),
      libraries: finished ? LIBRARIES.filter((l) => !l.builtIn).map((l) => l.id) : state.ownLibraries,
    }))
  },
  endDemo: () =>
    set((state) =>
      state.demo
        ? { demo: null, libraries: state.ownLibraries, screen: 'menu', step: -1, showLesson: false, missionLatched: false, running: false, selected: null, code: EMPTY_SKETCH, program: EMPTY_PROGRAM, parts: [], wires: [], history: [] }
        : {},
    ),

  completeStep: (id) =>
    set((state) => (state.completed.includes(id) ? {} : { completed: [...state.completed, id] })),

  // all steps done: remember it for this mission, and give it its star
  latchMission: () =>
    set((state) => {
      const id = starNow(state.step)
      return {
        missionLatched: true,
        completed: state.demo || !id || state.completed.includes(id) ? state.completed : [...state.completed, id],
      }
    }),

  setCompletePopup: (popup) => set({ completePopup: popup }),

  setLight: (light) => set({ light }),

  setLab: (lab) => set((state) => ({ lab: { ...state.lab, ...lab } })),

  setRoom: (patch) => set((state) => ({ room: { ...state.room, ...patch } })),

  // new code = a new test: what earlier runs showed no longer counts (only the flags a mission keeps on purpose)
  setProgram: (program) => set((state) => (program === state.program ? {} : { program, flags: freshFlags(state), tested: state.running })),
  setCode: (code) => set((state) => (code === state.code ? {} : { code, flags: freshFlags(state), tested: state.running })),
  libraries: [],
  installLibrary: (id) => set((s) => (s.libraries.includes(id) ? s : { libraries: [...s.libraries, id] })),
  removeLibrary: (id) => set((s) => ({ libraries: s.libraries.filter((x) => x !== id) })),
  setLang: (lang) => set((state) => (lang === state.lang ? {} : { lang, flags: freshFlags(state), tested: state.running })),

  toggleMeter: () => set((state) => ({ meterOn: !state.meterOn, probes: [] })),

  // first tap = red probe, second = black probe, third starts again
  addProbe: (ref) => set((state) => ({ probes: state.probes.length >= 2 ? [ref] : [...state.probes, ref] })),

  addFlags: (names) =>
    set((state) => {
      const fresh = names.filter((n) => !state.flags.includes(n))
      return fresh.length ? { flags: [...state.flags, ...fresh] } : {}
    }),

  // leaving Free Build goes Home; leaving a mission or lesson goes back to the Lessons list
  exitToMenu: () =>
    set((state) => ({ screen: state.step === -1 ? 'home' : 'menu', showLesson: false, running: false, selected: null })),

  goHome: () => set({ screen: 'home', showLesson: false, running: false, selected: null }),

  openClasses: () => set({ screen: 'menu' }),

  // opens the animated lesson and records the mission as finished
  openLesson: () =>
    set((state) => {
      const id = starNow(state.step)
      return {
        showLesson: true,
        running: false,
        completed: state.demo || !id || state.completed.includes(id) ? state.completed : [...state.completed, id],
      }
    }),
}))
// Test hook (only while developing, never in the real site): lets an automatic browser test
// place parts, wire them and run missions.
if (import.meta.env.DEV)
  Promise.all([import('./solutions'), import('./program')]).then(([{ SOLUTIONS }, { programToCode }]) =>
    Object.assign(window, { __circuit: useCircuit, __path: PATH, __solutions: SOLUTIONS, __toCode: programToCode }),
  )
