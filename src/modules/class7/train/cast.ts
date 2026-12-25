import type { Person } from '../../game/People'

// 🚂 Mr. Bose is the station master; his daughter Pihu and Golu, the tea boy's son, help him.
export const BOSE: Person = { id: 'bose', name: 'Mr. Bose', no: 1, jersey: '#1e3a8a', skin: '#a0522d', hair: '#374151', girl: false, look: 'cap', pants: '#172554' }
export const PIHU: Person = { id: 'pihu', name: 'Pihu', no: 2, jersey: '#e11d74', skin: '#c68642', hair: '#111827', girl: true, look: 'tail' }
export const GOLU: Person = { id: 'golu', name: 'Golu', no: 3, jersey: '#f59e0b', skin: '#8d5524', hair: '#1f2937', girl: false, look: 'glasses' }
// how long one swing (there and back) of a pendulum of m metres takes, in seconds
export const period = (m: number) => 2 * Math.PI * Math.sqrt(m / 9.81)
