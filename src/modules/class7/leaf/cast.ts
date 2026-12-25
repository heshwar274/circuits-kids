import type { Person } from '../../game/People'

// 🌿 Ira and Om each have a plant; Dada is their grandfather and an old gardener.
export const IRA: Person = { id: 'ira', name: 'Ira', no: 1, jersey: '#7c3aed', skin: '#c68642', hair: '#111827', girl: true, look: 'band' }
export const OM: Person = { id: 'om', name: 'Om', no: 2, jersey: '#0284c7', skin: '#8d5524', hair: '#1f2937', girl: false }
export const DADA: Person = { id: 'dada', name: 'Dada', no: 3, jersey: '#4d7c0f', skin: '#a0522d', hair: '#e5e7eb', girl: false, look: 'glasses' }
// well: 1 = green and strong … 0 = yellow and weak
const MIX = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`
export const green = (k: number) => MIX([221, 205, 98], [76, 166, 60], k)
