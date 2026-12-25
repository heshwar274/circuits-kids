import type { Person } from '../../game/People'

// 🗼 The lighthouse: Josef the keeper, his granddaughter Rosy.
export const JOSEF: Person = { id: 'josef', name: 'Josef', no: 1, jersey: '#1d4ed8', skin: '#b5743a', hair: '#e5e7eb', girl: false, look: 'cap' }
export const ROSY: Person = { id: 'rosy', name: 'Rosy', no: 2, jersey: '#f97316', skin: '#b5743a', hair: '#111827', girl: true, look: 'tail' }

export const F = 20 // focal length of the big mirror in cm (R = 40)
export const L = 10 // focal length of the lens in cm
export const image = (u: number) => (u * L) / (u - L)
