import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 💧 Lata and Tinku with their paper boat, and Bindu, the drop of water that you become.
export const LATA: Person = { id: 'lata', name: 'Lata', no: 1, jersey: '#e11d74', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const TINKU: Person = { id: 'tinku', name: 'Tinku', no: 2, jersey: '#f59e0b', skin: '#a0522d', hair: '#1f2937', girl: false }
export const STEPS: readonly StripStep[] = [['🧊', 'Three faces'], ['👕', 'Dry'], ['☁️', 'Cloud'], ['🏔️', 'Snow'], ['🏺', 'Cool pot']]
