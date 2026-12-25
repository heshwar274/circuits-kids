import type { Person } from '../game/People'
import type { StripStep } from '../game/Strip'

// 🏫 The children of the monsoon school, and their teacher.
export const ANU: Person = { id: 'anu', name: 'Anu', no: 1, jersey: '#e11d74', skin: '#c68642', hair: '#1f2937', girl: true, look: 'tail' }
export const RAJU: Person = { id: 'raju', name: 'Raju', no: 2, jersey: '#ea580c', skin: '#8d5524', hair: '#111827', girl: false }
export const NEEL: Person = { id: 'neel', name: 'Neel', no: 3, jersey: '#0f8bd8', skin: '#e0ac69', hair: '#2a1c18', girl: false, look: 'glasses' }
export const MISS: Person = { id: 'miss', name: 'Miss Rosy', no: 4, jersey: '#8b5cf6', skin: '#a0522d', hair: '#1f2937', girl: true, pants: '#6d28d9' }
export const STEPS: readonly StripStep[] = [['✨', 'Roof'], ['🔨', 'Floor'], ['🧱', 'Walls'], ['🔦', 'Windows'], ['🎈', 'Air']]

export type RoofOf = 'metal' | 'straw' | 'card'
export type WallOf = 'brick' | 'salt' | 'mud'
export type PaneOf = 'glass' | 'wood' | 'paper'
export type FloorOf = 'stone' | 'chalk' | 'foam'
export type Plan = { roof: RoofOf; wall: WallOf; pane: PaneOf; floor: FloorOf }
