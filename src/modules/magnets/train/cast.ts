import type { Person } from '../../game/People'
import type { StripStep } from '../../game/Strip'

// 🚄 The people of the flying train.
export const TARA: Person = { id: 'tara', name: 'Tara', no: 1, jersey: '#e11d74', skin: '#c68642', hair: '#2a1c18', girl: true, look: 'band' }
export const DEV: Person = { id: 'dev', name: 'Dev', no: 2, jersey: '#0f8bd8', skin: '#e0ac69', hair: '#1c1a24', girl: false, look: 'glasses' }
export const ANITA: Person = { id: 'anita', name: 'Anita', no: 3, jersey: '#f08c00', skin: '#a9693a', hair: '#1c1a24', girl: true, look: 'helmet' }
export const GRANDMA: Person = { id: 'grandma', name: 'Grandma', no: 4, jersey: '#8b5cf6', skin: '#c68642', hair: '#d6dbe2', girl: true, look: 'glasses', pants: '#7c3aed' }

export const STEPS: readonly StripStep[] = [['🧲', 'Float'], ['🧹', 'Clear track'], ['✂️', 'Poles'], ['🚄', 'Drive'], ['🧭', 'Fog']]
export type Pole = 'N' | 'S'
export const flipped = (p: Pole): Pole => (p === 'N' ? 'S' : 'N')
