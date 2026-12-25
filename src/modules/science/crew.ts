import type { Person } from '../game/People'

// 🧑‍🚀 The rover crew at mission control on Earth. Each has one habit of thinking, and it shows in every level.
// Nisha works like a scientist; the other three show the usual mistakes. The student plays last.

export type Habit = 'careful' | 'quick' | 'all' | 'luck'
export type Engineer = Person & { habit: Habit; motto: string }

export const CREW: Engineer[] = [
  { id: 'tara', name: 'Tara', no: 9, jersey: '#db2777', skin: '#e0ac69', hair: '#3f2a1d', girl: true, habit: 'quick', motto: '⚡ Decides in one second' },
  { id: 'dev', name: 'Dev', no: 11, jersey: '#ea580c', skin: '#c68642', hair: '#1f2937', girl: false, habit: 'all', motto: '🔧 Changes everything at once' },
  { id: 'om', name: 'Om', no: 2, jersey: '#64748b', skin: '#8d5524', hair: '#111827', girl: false, habit: 'luck', motto: '🍀 "It is just bad luck"' },
  { id: 'nisha', name: 'Nisha', no: 4, jersey: '#2563eb', skin: '#a0522d', hair: '#1f2937', girl: true, habit: 'careful', motto: '🔍 Looks, then tests one thing' },
]
export const YOU: Person = { id: 'you', name: 'You', no: 1, jersey: '#0f766e', skin: '#d29b6c', hair: '#1f2937', girl: false }
export const crew = (id: string) => CREW.find((p) => p.id === id) ?? CREW[0]
