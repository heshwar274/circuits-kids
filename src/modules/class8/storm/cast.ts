import type { Person } from '../../game/People'

// 🌀 Selvi hears the radio, Murugan is a fisherman, Paati has seen many storms.
export const SELVI: Person = { id: 'selvi', name: 'Selvi', no: 1, jersey: '#e11d48', skin: '#8d5524', hair: '#111827', girl: true, look: 'tail' }
export const MURUGAN: Person = { id: 'murugan', name: 'Murugan', no: 2, jersey: '#0f766e', skin: '#7a4a24', hair: '#111827', girl: false, look: 'band' }
export const PAATI: Person = { id: 'paati', name: 'Paati', no: 3, jersey: '#7c3aed', skin: '#a0522d', hair: '#e5e7eb', girl: true, look: 'glasses' }

export const pascal = (area: number) => Math.round(600 / (area / 100) / 100) * 100 // 600 N on so many hundredths of a square metre
