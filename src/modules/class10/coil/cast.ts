import type { Person } from '../../game/People'

// 🧲 Copenhagen, spring 1820: Hans Christian Oersted and his students; today: Tara at the scrapyard crane.
export const HANS: Person = { id: 'hans', name: 'Hans Christian', no: 1, jersey: '#1e293b', skin: '#f0c9a0', hair: '#6b4f36', girl: false, pants: '#475569' }
export const KARL: Person = { id: 'karl', name: 'Karl', no: 2, jersey: '#7f1d1d', skin: '#eec39a', hair: '#c08a3e', girl: false }
export const LENE: Person = { id: 'lene', name: 'Lene', no: 3, jersey: '#0f766e', skin: '#f0c9a0', hair: '#7c4a1e', girl: true }
export const TARA: Person = { id: 'tara', name: 'Tara', no: 4, jersey: '#f59e0b', skin: '#8d5524', hair: '#111827', girl: true, look: 'helmet' }

// the field of a bar magnet: N at the left, S at the right end (two poles)
const N = [172, 100], S = [288, 100]
export const fieldAt = (x: number, y: number): [number, number] => { const f = (p: number[], q: number) => { const dx = x - p[0], dy = y - p[1], r = Math.hypot(dx, dy) || 1; return [(q * dx) / r ** 3, (q * dy) / r ** 3] }, a = f(N, 1), b = f(S, -1); return [a[0] + b[0], a[1] + b[1]] }
export const angleAt = (x: number, y: number) => { const [a, b] = fieldAt(x, y); return (Math.atan2(b, a) * 180) / Math.PI }
export const LINES = Array.from({ length: 14 }, (_, i) => { const a = ((i + 0.5) / 14) * Math.PI * 2; let x = N[0] + Math.cos(a) * 12, y = N[1] + Math.sin(a) * 12, d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let n = 0; n < 260; n++) { const [u, v] = fieldAt(x, y), r = Math.hypot(u, v) || 1; x += (u / r) * 4; y += (v / r) * 4; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; if (Math.hypot(x - S[0], y - S[1]) < 10) break } return d })
