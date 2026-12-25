import type { Person } from '../../game/People'

// 👓 Manu in the last row, neighbour Pia, the teacher Mr. Nair, grandfather.
export const MANU: Person = { id: 'manu', name: 'Manu', no: 1, jersey: '#0f766e', skin: '#8d5524', hair: '#111827', girl: false }
export const MANU2: Person = { ...MANU, look: 'glasses' }
export const PIA: Person = { id: 'pia', name: 'Pia', no: 2, jersey: '#db2777', skin: '#c98a55', hair: '#111827', girl: true, look: 'tail' }
export const NAIR: Person = { id: 'nair', name: 'Mr. Nair', no: 3, jersey: '#475569', skin: '#7a4a24', hair: '#374151', girl: false }
export const GRANDPA: Person = { id: 'grandpa', name: 'Grandpa', no: 4, jersey: '#a16207', skin: '#8d5524', hair: '#e5e7eb', girl: false }

export const RAINBOW = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#4f46e5', '#7c3aed']
