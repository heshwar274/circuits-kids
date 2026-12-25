import type { Person } from '../../game/People'

// 🌍 Anu and her grandmother Nani live in India; cousin Leo lives in Brazil.
export const ANU: Person = { id: 'anu', name: 'Anu', no: 1, jersey: '#7c3aed', skin: '#c68642', hair: '#111827', girl: true, look: 'glasses' }
export const NANI: Person = { id: 'nani', name: 'Nani', no: 2, jersey: '#be185d', skin: '#b5743a', hair: '#e5e7eb', girl: true }
export const LEO: Person = { id: 'leo', name: 'Leo', no: 3, jersey: '#16a34a', skin: '#c68642', hair: '#3f2a1d', girl: false, look: 'cap' }

// where a place stands on the rim of the Earth, seen from above the North Pole with the Sun on the left.
// The Earth turns against the clock: 6 o'clock = top, noon = left, 18 o'clock = bottom.
export const rim = (hour: number) => { const a = ((180 + (hour - 12) * 15) * Math.PI) / 180; return [Math.cos(a), -Math.sin(a)] }
export const clock = (h: number) => { const q = ((h % 24) + 24) % 24; return `${Math.floor(q)}:${q % 1 >= 0.5 ? '30' : '00'}` }
