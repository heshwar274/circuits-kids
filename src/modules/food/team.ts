import type { FoodId } from '../art/Food'
import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🏏 The five players of the school team, and how energy from food carries a batter through an over.

export const TEAM: Person[] = [
  { id: 'arjun', name: 'Arjun', no: 7, jersey: '#2563eb', skin: '#c68642', hair: '#1f2937', girl: false, look: 'cap', pants: '#eef2f7' },
  { id: 'meera', name: 'Meera', no: 10, jersey: '#db2777', skin: '#e0ac69', hair: '#3f2a1d', girl: true, look: 'tail', pants: '#eef2f7' },
  { id: 'kabir', name: 'Kabir', no: 3, jersey: '#16a34a', skin: '#8d5524', hair: '#111827', girl: false, pants: '#eef2f7' },
  { id: 'zoya', name: 'Zoya', no: 18, jersey: '#9333ea', skin: '#f1c27d', hair: '#1f2937', girl: true, look: 'band', pants: '#eef2f7' },
  { id: 'ravi', name: 'Ravi', no: 45, jersey: '#ea580c', skin: '#a0522d', hair: '#292524', girl: false, look: 'glasses', pants: '#eef2f7' },
]
export const YOU: Person = { id: 'you', name: 'You', no: 1, jersey: '#0f766e', skin: '#d29b6c', hair: '#1f2937', girl: false, look: 'cap', pants: '#eef2f7' }
export const player = (id: string) => TEAM.find((p) => p.id === id) ?? YOU
// what the five levels are about, shown above every level
export const NEEDS: readonly StripStep[] = [['⚡', 'Energy'], ['💪', 'Muscles'], ['🩺', 'Health'], ['💧', 'Stomach'], ['🍱', 'Full plate']]

// the breakfast of the student → how much energy it gives at the start, and how fast it is used up
export type Fuel = 'full' | 'some' | 'quick' | 'none'
export const FUEL: Record<Fuel, { start: number; loss: number }> = {
  full: { start: 1, loss: 0.03 },
  some: { start: 0.7, loss: 0.06 },
  quick: { start: 0.95, loss: 0.13 }, // sweet things: a lot at once, soon gone
  none: { start: 0.42, loss: 0.08 },
}
export const energyAt = (fuel: Fuel, ball: number) => Math.max(0.06, FUEL[fuel].start - ball * FUEL[fuel].loss)
const STARCH: FoodId[] = ['roti', 'rice', 'bread', 'potato']
const BODY: FoodId[] = ['dal', 'egg', 'milk', 'banana']
export function fuelOf(ate: string[]): Fuel {
  const has = (list: string[]) => list.some((id) => ate.includes(id))
  if (has(STARCH)) return has(BODY) ? 'full' : 'some'
  if (has(BODY)) return 'some'
  return has(['biscuit']) ? 'quick' : 'none'
}
