import type { Person } from '../../game/People'

// 🕵️ The night in the museum: guard Ramu, cook Tara, the magician Maxo, and Inspector Lata.
export const RAMU: Person = { id: 'ramu', name: 'Ramu', no: 1, jersey: '#1e3a8a', skin: '#8d5524', hair: '#374151', girl: false, look: 'cap' }
export const TARA: Person = { id: 'tara', name: 'Tara', no: 2, jersey: '#f8fafc', skin: '#c98a55', hair: '#111827', girl: true, look: 'band' }
export const MAXO: Person = { id: 'maxo', name: 'Maxo', no: 3, jersey: '#7c3aed', skin: '#d9a066', hair: '#111827', girl: false, look: 'glasses' }
export const LATA: Person = { id: 'lata', name: 'Lata', no: 4, jersey: '#b45309', skin: '#b5743a', hair: '#111827', girl: true, look: 'tail' }

export const WATER = 90 // grams of water in the glass
export const percent = (g: number) => (g / (g + WATER)) * 100
// the dyes in the pens: [colour, how far it runs from 0 to 1]
export const PENS: [string, string][][] = [
  [['#2563eb', '0.8']],
  [['#2563eb', '0.8'], ['#eab308', '0.45']],
  [['#2563eb', '0.8'], ['#db2777', '0.55'], ['#eab308', '0.3']],
]
