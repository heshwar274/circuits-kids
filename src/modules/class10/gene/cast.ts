import type { Person } from '../../game/People'

// 🌱 The true story of Gregor Mendel, the monk with the peas (experiments 1856 to 1863, report 1865/66, honoured 1900).
export const MENDEL: Person = { id: 'mendel', name: 'Gregor', no: 1, jersey: '#1f2937', skin: '#f0c9a0', hair: '#4b5563', girl: false, look: 'glasses', pants: '#1f2937' }
export const HELPER: Person = { id: 'tomas', name: 'Tomas', no: 2, jersey: '#92602f', skin: '#eec39a', hair: '#7c4a1e', girl: false }

// four children of Tt × Tt, and the peas of five pods (true = yellow)
export const SQUARE = ['TT', 'Tt', 'tT', 'tt']
export const PODS = [[1, 1, 0, 1], [1, 1, 1, 1], [0, 1, 1, 1], [1, 0, 1, 0], [1, 1, 0, 1]]
