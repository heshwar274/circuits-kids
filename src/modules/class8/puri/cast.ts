import type { Person } from '../../game/People'

// 🥞 Amma fries the puris; Kabir wants to do it like her; his sister Isha writes everything down.
export const AMMA: Person = { id: 'amma', name: 'Amma', no: 1, jersey: '#be185d', skin: '#b5743a', hair: '#111827', girl: true, look: 'tail' }
export const KABIR: Person = { id: 'kabir', name: 'Kabir', no: 2, jersey: '#0284c7', skin: '#c68642', hair: '#1f2937', girl: false }
export const ISHA: Person = { id: 'isha', name: 'Isha', no: 3, jersey: '#7c3aed', skin: '#c68642', hair: '#111827', girl: true, look: 'glasses' }

// seconds until a puri is puffed up, 2 mm thick
export const secs = (temp: number) => 9 - ((temp - 160) / 20) * 3
