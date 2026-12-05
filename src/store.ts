import { create } from 'zustand'
import { PATH } from './path'

export type PartType = 'battery' | 'led' | 'resistor' | 'switch' | 'pot' | 'ldr'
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
}

export type TerminalName = 'pos' | 'neg' | 'anode' | 'cathode' | 'a' | 'b' | 'w'
export type TerminalRef = { partId: number; term: TerminalName }
export type Wire = { id: number; from: TerminalRef; to: TerminalRef }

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
}

// Where a new part first appears on the board.
const START_POSITION: Record<PartType, { x: number; y: number }> = {
  battery: { x: 120, y: 260 },
  led: { x: 560, y: 120 },
  resistor: { x: 340, y: 120 },
  switch: { x: 340, y: 300 },
  pot: { x: 560, y: 300 },
  ldr: { x: 120, y: 120 },
}

// Size of each part's box (before rotating).
export const PART_SIZES: Record<PartType, { w: number; h: number }> = {
  battery: { w: 200, h: 60 },
  led: { w: 60, h: 145 },
  resistor: { w: 100, h: 62 },
  switch: { w: 100, h: 66 },
  pot: { w: 100, h: 80 },
  ldr: { w: 100, h: 62 },
}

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

  screen: 'menu' | 'play' | 'lesson'
  step: number // where we are on the learning path (PATH), or -1 for Free Build
  completed: string[] // ids of path items the kid has finished
  showLesson: boolean // the lesson after a mission is open
  light: number // how bright the room is, 0 (dark) to 1 (full sun): light sensors react to it
  meterOn: boolean // the voltmeter tool is active
  probes: TerminalRef[] // where the meter's red (first) and black (second) probes touch
  flags: string[] // things the kid has done in this mission (e.g. 'onBySwitch')
  missionLatched: boolean // this mission's steps were all done once: it stays complete while exploring
  completePopup: 'waiting' | 'open' | 'closed' // the "keep exploring or watch the lesson?" popup

  addPart: (type: PartType) => void
  movePart: (id: number, x: number, y: number) => void
  updatePart: (id: number, patch: Partial<Part>) => void
  addWire: (from: TerminalRef, to: TerminalRef) => void
  removeLast: () => void
  removeSelected: () => void
  select: (selection: Selection | null) => void
  setRunning: (running: boolean) => void

  startStep: (index: number) => void
  completeStep: (id: string) => void
  latchMission: () => void
  setLight: (light: number) => void
  toggleMeter: () => void
  addProbe: (ref: TerminalRef) => void
  addFlags: (names: string[]) => void
  setCompletePopup: (popup: 'waiting' | 'open' | 'closed') => void
  exitToMenu: () => void
  openLesson: () => void
}

export const useCircuit = create<CircuitState>((set) => ({
  parts: [],
  wires: [],
  history: [],
  running: false,
  nextId: 1,
  selected: null,

  screen: 'menu',
  step: 0,
  completed: [],
  showLesson: false,
  missionLatched: false,
  completePopup: 'waiting',
  light: 0.8,
  meterOn: false,
  probes: [],
  flags: [],

  addPart: (type) =>
    set((state) => {
      const sameCount = state.parts.filter((p) => p.type === type).length
      const offset = (sameCount % 5) * 40
      const base = START_POSITION[type]
      const part: Part = {
        id: state.nextId,
        type,
        x: base.x + offset,
        y: base.y + offset,
      }
      if (type === 'led') part.color = 'red'
      if (type === 'resistor') {
        // some missions only hand out one resistor value
        const item = PATH[state.step]
        part.ohms = (item?.kind === 'mission' && item.mission.resistorValues?.[0]) || 330
      }
      if (type === 'battery') part.volts = 9
      if (type === 'switch') part.closed = false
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

  addWire: (from, to) =>
    set((state) => {
      // no wire from a part to itself
      if (from.partId === to.partId) return {}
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
        wires: [...state.wires, { id: state.nextId, from, to }],
        history: [...state.history, { kind: 'wire', id: state.nextId }],
        nextId: state.nextId + 1,
      }
    }),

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

  setRunning: (running) => set({ running }),

  // open a path item: a lesson to read, or a mission (or Free Build with -1) on a fresh board
  startStep: (index) =>
    set(
      PATH[index]?.kind === 'lesson'
        ? { screen: 'lesson', step: index, showLesson: false, running: false, selected: null }
        : {
            screen: 'play',
            step: index,
            showLesson: false,
            missionLatched: false,
            completePopup: 'waiting',
            light: 0.8,
            meterOn: false,
            probes: [],
            flags: [],
            parts: [],
            wires: [],
            history: [],
            nextId: 1,
            selected: null,
            running: false,
          }
    ),

  completeStep: (id) =>
    set((state) => (state.completed.includes(id) ? {} : { completed: [...state.completed, id] })),

  // all steps done: remember it for this mission, and give it its star
  latchMission: () =>
    set((state) => {
      const id = PATH[state.step]?.id
      return {
        missionLatched: true,
        completed: !id || state.completed.includes(id) ? state.completed : [...state.completed, id],
      }
    }),

  setCompletePopup: (popup) => set({ completePopup: popup }),

  setLight: (light) => set({ light }),

  toggleMeter: () => set((state) => ({ meterOn: !state.meterOn, probes: [] })),

  // first tap = red probe, second = black probe, third starts again
  addProbe: (ref) => set((state) => ({ probes: state.probes.length >= 2 ? [ref] : [...state.probes, ref] })),

  addFlags: (names) =>
    set((state) => {
      const fresh = names.filter((n) => !state.flags.includes(n))
      return fresh.length ? { flags: [...state.flags, ...fresh] } : {}
    }),

  exitToMenu: () => set({ screen: 'menu', showLesson: false, running: false, selected: null }),

  // opens the animated lesson and records the mission as finished
  openLesson: () =>
    set((state) => {
      const id = PATH[state.step]?.id
      return {
        showLesson: true,
        running: false,
        completed: !id || state.completed.includes(id) ? state.completed : [...state.completed, id],
      }
    }),
}))