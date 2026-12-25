import type { Person } from '../../game/People'

// 💍 Ira, her grandfather Dada, and her mother.
export const IRA: Person = { id: 'ira', name: 'Ira', no: 1, jersey: '#e11d48', skin: '#c98a55', hair: '#111827', girl: true, look: 'band' }
export const DADA: Person = { id: 'dada', name: 'Dada', no: 2, jersey: '#a3b18a', skin: '#b5743a', hair: '#e5e7eb', girl: false, look: 'glasses' }

export const NAMES = ['', 'methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane']
export const hydrogens = (c: number) => 2 * c + 2
