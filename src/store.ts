import { create } from 'zustand'

export type PartType = 'battery' | 'led' | 'resistor'
export type Part = { id: number; type: PartType; x: number; y: number }

export type TerminalName = 'pos' | 'neg' | 'anode' | 'cathode' | 'a' | 'b'
export type TerminalRef = { partId: number; term: TerminalName }
export type Wire = { id: number; from: TerminalRef; to: TerminalRef }

// Everything the kid adds is recorded here in order.
export type HistoryItem = { kind: 'part'; id: number } | { kind: 'wire'; id: number }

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
}

// Where a new part first appears on the board.
const START_POSITION: Record<PartType, { x: number; y: number }> = {
  battery: { x: 120, y: 260 },
  led: { x: 560, y: 120 },
  resistor: { x: 340, y: 120 },
}

export function terminalPoint(part: Part, term: TerminalName) {
  const t = TERMINALS[part.type].find((t) => t.name === term)!
  return { x: part.x + t.dx, y: part.y + t.dy }
}

type CircuitState = {
  parts: Part[]
  wires: Wire[]
  history: HistoryItem[]
  running: boolean
  nextId: number
  mission: number // which mission we are on (past the last one = free build)
  showLesson: boolean
  addPart: (type: PartType) => void
  movePart: (id: number, x: number, y: number) => void
  addWire: (from: TerminalRef, to: TerminalRef) => void
  removeLast: () => void
  setRunning: (running: boolean) => void
  openLesson: () => void
  nextMission: () => void
}

export const useCircuit = create<CircuitState>((set) => ({
  parts: [],
  wires: [],
  history: [],
  running: false,
  nextId: 1,
  mission: 0,
  showLesson: false,

  addPart: (type) =>
    set((state) => {
      const sameCount = state.parts.filter((p) => p.type === type).length
      const offset = (sameCount % 5) * 40
      const base = START_POSITION[type]
      return {
        parts: [
          ...state.parts,
          { id: state.nextId, type, x: base.x + offset, y: base.y + offset },
        ],
        history: [...state.history, { kind: 'part', id: state.nextId }],
        nextId: state.nextId + 1,
      }
    }),

  movePart: (id, x, y) =>
    set((state) => ({
      parts: state.parts.map((p) => (p.id === id ? { ...p, x, y } : p)),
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

  // removes only the most recently added part or wire
  removeLast: () =>
    set((state) => {
      const last = state.history[state.history.length - 1]
      if (!last) return {}
      const history = state.history.slice(0, -1)

      if (last.kind === 'wire') {
        return { wires: state.wires.filter((w) => w.id !== last.id), history }
      }

      const parts = state.parts.filter((p) => p.id !== last.id)
      const wires = state.wires.filter(
        (w) => w.from.partId !== last.id && w.to.partId !== last.id
      )
      return { parts, wires, history, running: parts.length > 0 ? state.running : false }
    }),

  setRunning: (running) => set({ running }),

  openLesson: () => set({ showLesson: true, running: false }),

  // go to the next mission with a fresh, empty board
  nextMission: () =>
    set((state) => ({
      mission: state.mission + 1,
      showLesson: false,
      parts: [],
      wires: [],
      history: [],
      running: false,
    })),
}))