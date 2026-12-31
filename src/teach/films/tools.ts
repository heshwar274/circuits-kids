import { ease, mix } from '../../modules/game/ease'
import type { Person } from '../../modules/game/People'

export const YES = { bg: '#bbf7d0', c: '#14532d' }
export const NO = { bg: '#fecaca', c: '#7f1d1d' }
export const KEY = { bg: '#fde68a', c: '#422006' }
// back and forth between 0 and 1, for things that never stand still
export const sway = (t: number, speed = 1.5) => 0.5 + 0.5 * Math.sin(t * speed)
// 0 → 1 again and again, every `secs` seconds
export const loop = (t: number, secs: number) => (((t % secs) + secs) % secs) / secs
// the seconds (or steps) that have passed in this round: 0 … n, then again from 0
export const mod = (t: number, n: number) => ((t % n) + n) % n
export const go = (t: number, from: number, to: number, a: number, b: number) => mix(a, b, ease(t, from, to))
const kid = (id: string, name: string, no: number, jersey: string, skin: string, girl: boolean, look?: Person['look']): Person => ({ id, name, no, jersey, skin, hair: '#1f2937', girl, look })
export const MEENA = kid('meena', 'Meena', 1, '#db2777', '#c98a55', true, 'tail')
export const RAVI = kid('ravi', 'Ravi', 2, '#2563eb', '#a86b3c', false)
export const ZOYA = kid('zoya', 'Zoya', 3, '#16a34a', '#d9a06b', true, 'band')
export const ARJUN = kid('arjun', 'Arjun', 4, '#ea580c', '#b87945', false, 'glasses')
