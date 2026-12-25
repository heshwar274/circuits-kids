import type { Person } from '../../game/People'

// 🏛️ Tuli and her father Bimal, who looks after the museum of living things.
export const TULI: Person = { id: 'tuli', name: 'Tuli', no: 1, jersey: '#0d9488', skin: '#c98a55', hair: '#111827', girl: true, look: 'tail' }
export const BIMAL: Person = { id: 'bimal', name: 'Bimal', no: 2, jersey: '#92400e', skin: '#b5743a', hair: '#374151', girl: false, look: 'glasses' }

export type Id = 'bact' | 'amoeba' | 'mush' | 'mango' | 'fly' | 'algae' | 'moss' | 'fern' | 'pine' | 'crab' | 'worm' | 'snail' | 'star' | 'sponge' | 'jelly' | 'tape' | 'frog' | 'snake' | 'whale' | 'bat' | 'bird' | 'fish' | 'tiger' | 'dolphin'
