import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🌱 Maya and Jai find a tin in the garden house of their grandmother, Dadi.
export const DADI: Person = { id: 'dadi', name: 'Dadi', no: 1, jersey: '#8b5cf6', skin: '#a0522d', hair: '#e2e8f0', girl: true, look: 'glasses', pants: '#6d28d9' }
export const MAYA: Person = { id: 'maya', name: 'Maya', no: 2, jersey: '#e11d74', skin: '#c68642', hair: '#1f2937', girl: true, look: 'band' }
export const JAI: Person = { id: 'jai', name: 'Jai', no: 3, jersey: '#0f8bd8', skin: '#8d5524', hair: '#111827', girl: false }
export const STEPS: readonly StripStep[] = [['🔍', 'Alive?'], ['🌱', 'Wake up'], ['🌿', 'Feel'], ['💨', 'Breathe'], ['🦟', 'Grow up']]
