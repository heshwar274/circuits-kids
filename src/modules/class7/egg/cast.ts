import type { Person } from '../../game/People'

// 🚁 Meher and Sunny help the drone pilot.
export const MEHER: Person = { id: 'meher', name: 'Meher', no: 1, jersey: '#2563eb', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const SUNNY: Person = { id: 'sunny', name: 'Sunny', no: 2, jersey: '#f59e0b', skin: '#8d5524', hair: '#111827', girl: false, look: 'cap' }
export const RAO: Person = { id: 'rao', name: 'Pilot Rao', no: 3, jersey: '#334155', skin: '#a0522d', hair: '#1f2937', girl: false, look: 'glasses' }
// a box with a cloth of m metres: how fast it comes down (metres in a second)
export const speed = (m: number) => Math.min(16, 5.3 / m)
