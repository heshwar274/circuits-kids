import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🫓 Kaka has the village shop; Rani and Bablu help him after the flood.
export const KAKA: Person = { id: 'kaka', name: 'Kaka', no: 1, jersey: '#f8fafc', skin: '#a0522d', hair: '#cbd5e1', girl: false, look: 'glasses', pants: '#8a5a33' }
export const RANI: Person = { id: 'rani', name: 'Rani', no: 2, jersey: '#8b5cf6', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const BABLU: Person = { id: 'bablu', name: 'Bablu', no: 3, jersey: '#16a34a', skin: '#8d5524', hair: '#111827', girl: false, look: 'cap' }
export const STEPS: readonly StripStep[] = [['🌾', 'Wheat'], ['🥣', 'Flour'], ['💧', 'Water'], ['🧂', 'Salt'], ['🧈', 'Butter']]
