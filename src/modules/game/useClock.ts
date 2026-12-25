import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'

// seconds since this picture appeared; onTick(dt, t) runs with every new picture
export function useClock(onTick?: (dt: number, t: number) => void) {
  const [t, setT] = useState(0)
  useFrames((dt) => {
    setT(t + dt)
    onTick?.(dt, t)
  })
  return t
}
