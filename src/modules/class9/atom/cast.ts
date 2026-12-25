import type { Person } from '../../game/People'

// ⚛️ Isha breaks a piece of chalk, Arjun does not believe it, Nanu was a chemist.
export const ISHA: Person = { id: 'isha', name: 'Isha', no: 1, jersey: '#7c3aed', skin: '#c98a55', hair: '#111827', girl: true, look: 'tail' }
export const ARJUN: Person = { id: 'arjun', name: 'Arjun', no: 2, jersey: '#0d9488', skin: '#b5743a', hair: '#111827', girl: false }
export const NANU: Person = { id: 'nanu', name: 'Nanu', no: 3, jersey: '#b45309', skin: '#c98a55', hair: '#cbd5e1', girl: false, look: 'glasses' }

export const shells = (n: number) => { const r: number[] = []; for (const m of [2, 8, 8, 2]) { if (n <= 0) break; r.push(Math.min(m, n)); n -= m } return r }
