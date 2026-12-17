import type { Experiment, SessionText } from './types'

// a short way to write a teaching session
export type Short = [
  title: string,
  steps: string[],
  hook: string,
  ideas: [title: string, text: string][],
  high: [emoji: string, title: string, text: string],
  asks: [q: string, a: string][],
  experiment?: Experiment,
]

export const make = ([title, steps, hook, ideas, high, asks, experiment]: Short): SessionText => ({
  title,
  steps,
  hook,
  ideas: ideas.map(([t, text]) => ({ title: t, text })),
  high: { emoji: high[0], title: high[1], text: high[2] },
  asks: asks.map(([q, a]) => ({ q, a })),
  experiment,
})
