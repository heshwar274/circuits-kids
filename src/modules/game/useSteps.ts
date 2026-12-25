import { useState } from 'react'

// The steps of one game level: which step is played, whether it is won, and what Next does.
// finish(at) marks step `at` as won (ignored if the student is already on another step).
export function useSteps(count: number, onDone: () => void) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const finish = (at: number) => {
    if (at === step) setDone(true)
  }
  const next = () => {
    if (step === count - 1) return onDone()
    setStep(step + 1)
    setDone(false)
  }
  return { step, done, finish, next }
}

// the same order every time for the same list, but not the order it was written in
export function mixed<T>(list: T[], seed = 7): T[] {
  const out = [...list]
  let s = seed
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647
    const k = s % (i + 1)
    ;[out[i], out[k]] = [out[k], out[i]]
  }
  return out
}
