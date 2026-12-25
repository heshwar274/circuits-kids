import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🚀 The people who build the Moon lander.
export const ISHA: Person = { id: 'isha', name: 'Isha', no: 6, jersey: '#2563eb', skin: '#a0522d', hair: '#1f2937', girl: true, look: 'tail' }
export const SAM: Person = { id: 'sam', name: 'Sam', no: 8, jersey: '#ea580c', skin: '#e0ac69', hair: '#1f2937', girl: false, look: 'glasses' }
export const GOLU: Person = { id: 'golu', name: 'Golu', no: 3, jersey: '#16a34a', skin: '#c68642', hair: '#2a1c18', girl: false, look: 'cap' }
export const STEPS: readonly StripStep[] = [['🖐️', 'Door'], ['📏', 'Bolt'], ['🧵', 'Cable'], ['🔢', 'Units'], ['🎢', 'Motion']]
