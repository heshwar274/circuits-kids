import type { Person } from '../../game/People'

// 🍋 Golu stirs, Tara wants to know where the sugar is, Chachi owns the nimbu pani stall.
export const GOLU: Person = { id: 'golu', name: 'Golu', no: 1, jersey: '#ea580c', skin: '#c68642', hair: '#1f2937', girl: false }
export const TARA: Person = { id: 'tara', name: 'Tara', no: 2, jersey: '#0891b2', skin: '#b5743a', hair: '#111827', girl: true, look: 'glasses' }
export const CHACHI: Person = { id: 'chachi', name: 'Chachi', no: 3, jersey: '#16a34a', skin: '#a0522d', hair: '#374151', girl: true, look: 'band' }

export const tri = (u: number) => { const m = ((u % 2) + 2) % 2; return m < 1 ? m : 2 - m } // 0 → 1 → 0, for things that bounce between two walls
export type State = 'solid' | 'liquid' | 'gas'
export const stateAt = (c: number): State => (c < 0 ? 'solid' : c < 100 ? 'liquid' : 'gas')
