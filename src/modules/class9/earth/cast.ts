import type { Person } from '../../game/People'

// 🌍 Kavi, his father Murugan (a farmer), and his teacher Miss Rani with her model of the Earth.
export const KAVI: Person = { id: 'kavi', name: 'Kavi', no: 1, jersey: '#2563eb', skin: '#8d5524', hair: '#111827', girl: false }
export const MURUGAN: Person = { id: 'murugan', name: 'Murugan', no: 2, jersey: '#f8fafc', skin: '#7a4a24', hair: '#374151', girl: false, look: 'band' }
export const RANI: Person = { id: 'rani', name: 'Miss Rani', no: 3, jersey: '#be185d', skin: '#b5743a', hair: '#111827', girl: true, look: 'glasses' }

export const SEA = 28 // °C of the sea in the model
export const wind = (land: number) => Math.max(0, (land - SEA) / 16) // 0 … 1
