import type { Module, TestQuestion } from '../modules/types'
import { PATH } from '../path'
import type { PathItem } from '../path'
import type { Period } from '../teach/periods/types'

// the circuits and Arduino missions of a period, and the two of its course week
export const missionsOf = (p: Period): PathItem[] => (p.missions ?? []).map((id) => PATH.find((x) => x.id === id)).filter((x) => x !== undefined)
export const weekOf = (p: Period, grade: number): PathItem[] => (p.code ? ['a', 'b'].map((k) => PATH.find((x) => x.id === `a${grade}-${p.code![0]}${k}`)).filter((x) => x !== undefined) : [])

// the questions at the end: from the chapter's own test
export const checksOf = (m: Module, no: number): TestQuestion[] => m.test.filter((q) => q.topic === no).slice(0, 3)

// The right answer must not always stand in the same place: turn the options, always in the same way for the same question
export function turned(question: string, options: string[], answer: number) {
  const by = [...question].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % options.length
  return { options: options.map((_, i) => options[(i + by) % options.length]), answer: (answer - by + options.length) % options.length }
}
