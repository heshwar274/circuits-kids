import type { Person } from '../../game/People'

// 🚁 Pema flies the drone, Dr. Nima packs the medicine, small Dolma is ill.
export const PEMA: Person = { id: 'pema', name: 'Pema', no: 1, jersey: '#dc2626', skin: '#d9a066', hair: '#111827', girl: true, look: 'tail' }
export const NIMA: Person = { id: 'nima', name: 'Dr. Nima', no: 2, jersey: '#e2e8f0', skin: '#c98a55', hair: '#374151', girl: false, look: 'glasses' }
export const DOLMA: Person = { id: 'dolma', name: 'Dolma', no: 3, jersey: '#7c3aed', skin: '#d9a066', hair: '#111827', girl: true }

export const BRAKE = 4 // m/s² of the jeep
export const COW = 25 // metres to the cow
export const stop = (v: number) => (v * v) / (2 * BRAKE) // braking distance
