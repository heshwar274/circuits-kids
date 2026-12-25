import type { Person } from '../../game/People'

// 🌻 Ammu, her grandmother Paati, and her mother, who is expecting a baby.
export const AMMU: Person = { id: 'ammu', name: 'Ammu', no: 1, jersey: '#db2777', skin: '#8d5524', hair: '#111827', girl: true, look: 'tail' }
export const PAATI: Person = { id: 'paati', name: 'Paati', no: 2, jersey: '#7c3aed', skin: '#7a4a24', hair: '#e5e7eb', girl: true, look: 'glasses' }
export const AMMA: Person = { id: 'amma', name: 'Amma', no: 3, jersey: '#0d9488', skin: '#8d5524', hair: '#111827', girl: true }

export const SIZE: Record<number, string> = { 1: 'like a poppy seed', 3: 'like a lemon', 5: 'like a mango', 7: 'like a coconut', 9: 'about 3 kg' }
