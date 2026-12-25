import type { Turn } from './CrewRound'
import type { Person } from './People'

// the student, and short ways to write a cast and its turns
export const YOU: Person = { id: 'you', name: 'You', no: 1, jersey: '#0f766e', skin: '#d29b6c', hair: '#1f2937', girl: false }
const SKINS = ['#c68642', '#e0ac69', '#8d5524', '#a0522d']
export const kid = (name: string, no: number, jersey: string, girl = false): Person => ({ id: name.toLowerCase(), name, no, jersey, girl, skin: SKINS[no % 4], hair: '#1f2937' })
// what one of the cast does, and how it ends
export const fail = (p: Person, say: string, result: string): Turn => ({ p, say, result: `❌ ${result}`, ok: false })
export const good = (p: Person, say: string, result: string): Turn => ({ p, say, result: `✅ ${result}`, ok: true })
