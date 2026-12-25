import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🏝️ The four friends who live on the island. The story shows them by name before they help in the levels.

export const CREW: Person[] = [
  { id: 'rohan', name: 'Rohan', no: 4, jersey: '#f0700f', skin: '#c98a56', hair: '#2a2130', girl: false },
  { id: 'priya', name: 'Priya', no: 7, jersey: '#8b3fd9', skin: '#e2ae79', hair: '#3f2a2a', girl: true, look: 'band' },
  { id: 'bablu', name: 'Bablu', no: 9, jersey: '#d92b3c', skin: '#9a6238', hair: '#1c1a24', girl: false, look: 'glasses', pants: '#6b5b45' },
  { id: 'asha', name: 'Asha', no: 2, jersey: '#159a55', skin: '#b0713f', hair: '#241a22', girl: true, look: 'tail' },
]
export const YOU: Person = { id: 'you', name: 'You', no: 1, jersey: '#0c8f9e', skin: '#d6a070', hair: '#2b2230', girl: false }
export const crew = (id: string) => CREW.find((p) => p.id === id) ?? CREW[0]

// the row of steps above every level
export const ISLAND_STEPS: readonly StripStep[] = [['🌳', 'Stems'], ['🌱', 'Roots'], ['🍃', 'Leaves'], ['🐸', 'Homes'], ['🌺', 'Many kinds']]
