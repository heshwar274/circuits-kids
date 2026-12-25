import type { Person } from '../../game/People'

// ⚡ The island after the storm: Lata repairs everything, Bablu helps, Nana is hungry and wants his tea.
export const LATA: Person = { id: 'lata', name: 'Lata', no: 1, jersey: '#ea580c', skin: '#b5743a', hair: '#111827', girl: true, look: 'helmet' }
export const BABLU: Person = { id: 'bablu', name: 'Bablu', no: 2, jersey: '#0284c7', skin: '#8d5524', hair: '#111827', girl: false }
export const NANA: Person = { id: 'nana', name: 'Nana', no: 3, jersey: '#65a30d', skin: '#a0522d', hair: '#e5e7eb', girl: false, look: 'glasses' }

export const turns = (v: number) => v * 50 // slider → turns of the coil
