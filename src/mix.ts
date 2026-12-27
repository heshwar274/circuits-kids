import { useState } from 'react'

// 🔀 RULE (from the owner): the right answers must never follow the order of the options ("next, next, next").
// Every question shows its options in a new order. While one question is on the screen its order stays the same,
// also after a wrong tap; the next question, and the next try of the lesson, gets another one.

export const newSeed = () => Math.floor(Math.random() * 1e9)
export const useSeed = () => useState(newSeed)[0]
export const PAGE_SEED = newSeed() // for a row of questions with other screens in between

function dice(seed: number) {
  let a = seed | 0
  return (n: number) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
}

// where the right answer stands in each question of a row; sizes = how many options each question has
export function places(sizes: number[], seed: number): number[] {
  const roll = dice(seed)
  let at: number[] = []
  for (let i = 0; i < 60; i++) {
    at = sizes.map((n) => roll(n))
    if (!guessable(at, sizes)) return at
  }
  return at
}
// can the answers be tapped without reading? (all in one place, always the next one, always the one before)
export function guessable(at: number[], sizes: number[]) {
  const steps = at.slice(1).map((p, i) => (p - at[i] + sizes[i + 1]) % sizes[i + 1])
  const next = (i: number) => steps[i] === 1 && sizes[i + 1] > 2
  return next(0) || steps.some((_, i) => i > 0 && next(i) && next(i - 1)) || (steps.length > 1 && steps.every((s) => s === steps[0]))
}

export type Row = { n: number; sizes: number[] } // question n of a row of questions
const ONE: Row = { n: 0, sizes: [] }

// The numbers of the options in the order they are shown. right = the number of the right one (−1: there is not just one).
// "The left one" and "Right of the Sun" keep their places, because they talk about the picture.
export function mixOrder(names: string[], right: number, seed: number, row: Row = ONE): number[] {
  const all = names.map((_, i) => i)
  if (names.some((x) => /^(the |to the )?(left|right)\b(?! (there|at)\b)/i.test(x))) return all
  const roll = dice(seed + 7919 * (row.n + 1))
  const rest = all.filter((i) => i !== right)
  for (let i = rest.length - 1; i > 0; i--) {
    const k = roll(i + 1)
    ;[rest[i], rest[k]] = [rest[k], rest[i]]
  }
  if (right >= 0) rest.splice(places(row.sizes.length ? row.sizes : [names.length], seed)[row.n], 0, right)
  return rest
}
