import type { Person } from '../../game/People'

// 🌙 The village on the hill after the flood: Aaji knows the sky, Gauri watches, Soham counts.
export const AAJI: Person = { id: 'aaji', name: 'Aaji', no: 1, jersey: '#b45309', skin: '#a0522d', hair: '#e5e7eb', girl: true, look: 'glasses' }
export const GAURI: Person = { id: 'gauri', name: 'Gauri', no: 2, jersey: '#7c3aed', skin: '#b5743a', hair: '#111827', girl: true, look: 'tail' }
export const SOHAM: Person = { id: 'soham', name: 'Soham', no: 3, jersey: '#0891b2', skin: '#8d5524', hair: '#111827', girl: false }

export const MONTH = 29.5
// the bright part of the Moon as a path; p = 0 new, 0.25 first half, 0.5 full, 0.75 last half (seen from India: right side first)
export const bright = (r: number, p: number) => {
  const c = Math.cos(p * 2 * Math.PI) * r, up = p < 0.5
  return up ? `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(c) + 0.01} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z` : `M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${Math.abs(c) + 0.01} ${r} 0 0 ${c > 0 ? 1 : 0} 0 ${-r}Z`
}
export const nameOf = (day: number) => (day <= 1 || day >= 29 ? 'new Moon' : day < 14 ? 'growing' : day <= 16 ? 'full Moon' : 'shrinking')
