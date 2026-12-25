import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { useRest } from '../score'

// a clock for a short scene that plays by itself: the time in seconds, and onDone once when it reaches `length`
export function useTimeline(length: number, onDone?: () => void) {
  const [t, setT] = useState(0)
  const [over, setOver] = useState(false)
  useRest(!over && length < 60) // a scene that runs for ever is no clip
  useFrames((dt) => {
    if (over) return
    const n = t + dt
    setT(n)
    if (n >= length) {
      setOver(true)
      onDone?.()
    }
  })
  return t
}
