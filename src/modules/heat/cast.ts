import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🌙 The night clinic: Mini is ill, Mum and Dad bring her, Arif helps, and Doctor Sara is on the phone.
export const MINI: Person = { id: 'mini', name: 'Mini', no: 1, jersey: '#f59e0b', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const MUM: Person = { id: 'mum', name: 'Mum', no: 2, jersey: '#e11d74', skin: '#a0522d', hair: '#1f2937', girl: true, pants: '#9d174d' }
export const DAD: Person = { id: 'dad', name: 'Dad', no: 3, jersey: '#0f8bd8', skin: '#c68642', hair: '#1f2937', girl: false }
export const ARIF: Person = { id: 'arif', name: 'Arif', no: 4, jersey: '#0f766e', skin: '#e0ac69', hair: '#2a1c18', girl: false, look: 'glasses' }
export const SARA: Person = { id: 'sara', name: 'Doctor Sara', no: 5, jersey: '#f8fafc', skin: '#8d5524', hair: '#1f2937', girl: true, pants: '#475569' }
export const STEPS: readonly StripStep[] = [['✋', 'Hands'], ['🌡️', 'Read'], ['⏱️', 'Measure'], ['🍲', 'Which one'], ['📈', 'Chart']]
