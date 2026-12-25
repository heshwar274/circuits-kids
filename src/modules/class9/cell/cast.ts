import type { Person } from '../../game/People'

// 🩹 Anvi cuts her finger, Rohan is her brother, Dr. Meher has the microscope.
export const ANVI: Person = { id: 'anvi', name: 'Anvi', no: 1, jersey: '#db2777', skin: '#c98a55', hair: '#111827', girl: true, look: 'tail' }
export const ROHAN: Person = { id: 'rohan', name: 'Rohan', no: 2, jersey: '#0d9488', skin: '#c98a55', hair: '#111827', girl: false }
export const MEHER: Person = { id: 'meher', name: 'Dr. Meher', no: 3, jersey: '#e2e8f0', skin: '#d9a066', hair: '#374151', girl: true, look: 'glasses' }

export const OBJ = [4, 10, 40, 100] // the objectives of the microscope
export type Part = 'nucleus' | 'mito' | 'ribo' | 'golgi' | 'lyso' | 'chloro'
