import type { Person } from '../../game/People'

// 🛕 Thanjavur, a thousand years ago: Valli, her father Kannan the stonemason, and the master builder. (All made up.)
export const VALLI: Person = { id: 'valli', name: 'Valli', no: 1, jersey: '#db2777', skin: '#8d5524', hair: '#111827', girl: true, look: 'tail' }
export const KANNAN: Person = { id: 'kannan', name: 'Kannan', no: 2, jersey: '#b45309', skin: '#7a4a24', hair: '#111827', girl: false, look: 'band' }
export const MASTER: Person = { id: 'master', name: 'Master', no: 3, jersey: '#f8fafc', skin: '#8d5524', hair: '#94a3b8', girl: false }

export const STONE = 3000 // newton: weight of the practice stone
export const HIGH = 10 // metres up
export const need = (len: number) => Math.round((STONE * HIGH) / len) // pull along a ramp of this length, no friction
