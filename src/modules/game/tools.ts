import type { TestQuestion } from '../types'

// small helpers for the clips and scenes
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// a number between 0 and 1 that is always the same for the same i (for scattered things)
export const spot = (i: number, k = 1) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}
// keep a number between two others
export const within = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

// the chapter test, written short: the right answer comes first (the page mixes the options)
type Row = [topic: number, question: string, right: string, wrong1: string, wrong2: string, wrong3: string, why: string]
export const quiz = (rows: Row[]): TestQuestion[] => rows.map(([topic, question, right, a, b, c, why]) => ({ topic, question, options: [right, a, b, c], answer: 0, why }))
