import type { Person } from '../../game/People'

// 🌍 The school ship of the year 2100: Captain Arya, Tenzin and the robot Bit.
export const ARYA: Person = { id: 'arya', name: 'Arya', no: 1, jersey: '#1d4ed8', skin: '#b5743a', hair: '#111827', girl: true, look: 'cap' }
export const TENZIN: Person = { id: 'tenzin', name: 'Tenzin', no: 2, jersey: '#ea580c', skin: '#d9a066', hair: '#111827', girl: false }

export const warmth = (d: number) => Math.round(150 - d * 27) // place 1 (near) … 10 (far) → °C
export const deg = (n: number) => `${Math.round(n)} °C`.replace('-', '−')
export const heat = (g: number) => (g === 0 ? -18 : -18 + g * 6.6) // blankets of greenhouse gas → °C, 5 = 15 °C
