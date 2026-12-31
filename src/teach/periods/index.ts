import { CLASS_7A } from './class7a'
import { CLASS_7B } from './class7b'
import { CLASS_8A } from './class8a'
import { CLASS_8B } from './class8b'
import { CLASS_8C } from './class8c'
import type { Period, Periods } from './types'

const PERIODS: Periods = { ...CLASS_7A, ...CLASS_7B, ...CLASS_8A, ...CLASS_8B, ...CLASS_8C }
// the periods of a chapter (its module id); undefined = this chapter has only the guide so far
export const periodsOf = (module: string): Period[] | undefined => PERIODS[module]
export const ALL_PERIODS = PERIODS

// The 40 minutes, always in the same order
export const PARTS = [
  { emoji: '✨', name: 'Wonder', minutes: 4 },
  { emoji: '🤔', name: 'Guess', minutes: 3 },
  { emoji: '🎮', name: 'Discover', minutes: 10 },
  { emoji: '💡', name: 'Understand', minutes: 6 },
  { emoji: '🔧', name: 'Build and try', minutes: 10 },
  { emoji: '🌍', name: 'Today’s world', minutes: 4 },
  { emoji: '✅', name: 'Check', minutes: 3 },
] as const
