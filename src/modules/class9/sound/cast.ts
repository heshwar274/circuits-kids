import type { Person } from '../../game/People'

// 🎶 The school band: Farid (tabla), Leela (song), Bina (flute). A story of the future.
export const FARID: Person = { id: 'farid', name: 'Farid', no: 1, jersey: '#ea580c', skin: '#c98a55', hair: '#111827', girl: false }
export const LEELA: Person = { id: 'leela', name: 'Leela', no: 2, jersey: '#7c3aed', skin: '#8d5524', hair: '#111827', girl: true, look: 'tail' }
export const BINA: Person = { id: 'bina', name: 'Bina', no: 3, jersey: '#0891b2', skin: '#b5743a', hair: '#111827', girl: true, look: 'glasses' }

export const V = 340 // metres per second in air
export const wave = (x0: number, x1: number, y: number, amp: number, n: number, ph = 0) => { let d = ''; for (let i = 0; i <= 80; i++) { const u = i / 80; d += `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * u).toFixed(1)} ${(y - Math.sin(u * n * 6.283 + ph) * amp).toFixed(1)}` } return d }
// trembling after a hit: age = seconds since then (−1 = not hit), force 0…1. We see it in slow motion.
export const shake = (age: number, force = 1, speed = 45, fade = 2.6) => (age < 0 ? 0 : force * Math.exp(-age * fade) * Math.cos(age * speed))
