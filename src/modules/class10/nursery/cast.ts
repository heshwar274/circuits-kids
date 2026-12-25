import type { Person } from '../../game/People'

// 🐶 Neel, his friend Aditi, and the vet Dr. Fatima. The dog: Moti.
export const NEEL: Person = { id: 'neel', name: 'Neel', no: 1, jersey: '#16a34a', skin: '#c98a55', hair: '#111827', girl: false }
export const FATIMA: Person = { id: 'fatima', name: 'Dr. Fatima', no: 2, jersey: '#0891b2', skin: '#c98a55', hair: '#111827', girl: true, look: 'glasses' }

export const PLAN = 'ATGCTACG'
export const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
export const INK: Record<string, string> = { A: '#dc2626', T: '#2563eb', G: '#16a34a', C: '#d97706' }
export const PUPS: [string, string][] = [['#c98a4b', '#fff'], ['#8a5a34', '#c98a4b'], ['#e8c99a', '#8a5a34'], ['#c98a4b', '#3b2a1e']]
