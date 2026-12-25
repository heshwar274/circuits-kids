import { createContext, useContext, useEffect } from 'react'
import type { Slip } from './work'

export type { Slip }

// ⭐ Stars for a game level: fewer mistakes and less help = more stars.
// THE RULE for every lesson and chapter, also new ones: a star is never lost without a reason.
// So miss() and help() need the reason in words: what the student did, and where to look. The pop-up and the
// concept card show these reasons ("Why 2 stars?"). A level calls miss() after a wrong move; the coach calls
// help() when the student was stuck and got a hint.
export type Score = { miss: (why: string) => void; help: (why: string) => void }
export const ScoreContext = createContext<Score>({ miss: () => {}, help: () => {} })
export const useScore = () => useContext(ScoreContext)

// No slips: 3 stars · 1 or 2: 2 stars · more: 1 star. A hint counts as two slips.
export const starsFor = (slips: Slip[]) => {
  const n = slips.reduce((sum, s) => sum + (s.kind === 'help' ? 2 : 1), 0)
  return n === 0 ? 3 : n <= 2 ? 2 : 1
}
export const starText = (n: number, of = 3) => '⭐'.repeat(n) + '☆'.repeat(Math.max(0, of - n))

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
// "You made 2 mistakes and needed 1 hint."
export const whyLine = (slips: Slip[]) => {
  const helps = slips.filter((s) => s.kind === 'help').length
  const misses = slips.length - helps
  if (!slips.length) return 'No mistakes and no hints. Perfect!'
  return `You ${[misses && `made ${count(misses, 'mistake')}`, helps && `needed ${count(helps, 'hint')}`].filter(Boolean).join(' and ')}.`
}

// 💬 A mistake is explained at once: the coach on the screen hears it, shows the reason and says it aloud.
let hear: ((why: string) => void) | null = null
export const tellMiss = (why: string) => hear?.(why)
export function useHearMiss(on: (why: string) => void) {
  useEffect(() => {
    hear = on
    return () => {
      if (hear === on) hear = null
    }
  })
}

// 👀 While a clip plays, the cast has its turn or the coach asks about the student's own life, there is nothing to
// solve: the hint timer waits, so watching and listening never costs a star.
let resting = 0
export const isResting = () => resting > 0
export function useRest(on = true) {
  useEffect(() => {
    if (!on) return
    resting++
    return () => void resting--
  }, [on])
}
