import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🌃 Anaya and Kabir sit on the roof with Nani when the power goes off.
export const ANAYA: Person = { id: 'anaya', name: 'Anaya', no: 1, jersey: '#8b5cf6', skin: '#c68642', hair: '#111827', girl: true, look: 'band' }
export const KABIR: Person = { id: 'kabir', name: 'Kabir', no: 2, jersey: '#f59e0b', skin: '#8d5524', hair: '#1f2937', girl: false }
export const NANI: Person = { id: 'nani', name: 'Nani', no: 3, jersey: '#0d9488', skin: '#a0522d', hair: '#e2e8f0', girl: true, look: 'glasses', pants: '#0f766e' }
export const STEPS: readonly StripStep[] = [['🌃', 'Stars'], ['🧭', 'North'], ['🔄', 'Turning'], ['☀️', 'The Sun'], ['🪐', 'Planets']]
// Saptarishi: seven stars, from the end of the handle to the bowl; the last two are the pointers
export const SEVEN: [number, number][] = [[52, 92], [104, 74], [146, 88], [190, 104], [204, 150], [270, 158], [272, 108]]
// the planets from the Sun outwards: name, size in the picture, colour, distance in the picture, years for one round
export const PLANETS: { name: string; r: number; c: string; far: number; year: number }[] = [
  { name: 'Mercury', r: 4, c: '#b8a89a', far: 40, year: 0.24 }, { name: 'Venus', r: 6, c: '#f2cf8a', far: 58, year: 0.62 }, { name: 'Earth', r: 6.4, c: '#38a3e8', far: 78, year: 1 }, { name: 'Mars', r: 5, c: '#d9572b', far: 98, year: 1.9 },
  { name: 'Jupiter', r: 15, c: '#d9a873', far: 138, year: 11.9 }, { name: 'Saturn', r: 12, c: '#ecd49a', far: 172, year: 29 }, { name: 'Uranus', r: 9, c: '#8fdbe0', far: 198, year: 84 }, { name: 'Neptune', r: 9, c: '#3b6fe0', far: 220, year: 165 },
]
// two pointer stars and the Pole star in the pictures: near = Dubhe, far = Merak
export const UP: { far: [number, number]; near: [number, number]; pole: [number, number] } = { far: [178, 204], near: [204, 180], pole: [333, 61] }
