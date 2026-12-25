import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🏡 Raghu is the head of the village; Gauri and Imran go back to year 1 with the student.
export const RAGHU: Person = { id: 'raghu', name: 'Raghu', no: 1, jersey: '#f8fafc', skin: '#a0522d', hair: '#94a3b8', girl: false, pants: '#c2410c' }
export const GAURI: Person = { id: 'gauri', name: 'Gauri', no: 2, jersey: '#f59e0b', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const IMRAN: Person = { id: 'imran', name: 'Imran', no: 3, jersey: '#0d9488', skin: '#8d5524', hair: '#111827', girl: false }
export const STEPS: readonly StripStep[] = [['🌳', 'Forest'], ['💧', 'Well'], ['⚫', 'Coal'], ['☀️', 'Sun'], ['🟫', 'Soil']]
