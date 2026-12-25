import { useRef, useState } from 'react'
import { useFrames } from '../../components/MagnetParts'

// Something on a thread (or on water) that can turn freely. 0° = north, clockwise.
// magnet: the Earth turns it back to north, with a swing. Otherwise it just runs out and stops anywhere.
export function useSpin(magnet: boolean, first: number, onRest: (angle: number) => void) {
  const [angle, setAngle] = useState(first)
  const [turning, setTurning] = useState(false)
  const sim = useRef({ a: first, w: 0, on: false })
  useFrames((dt) => {
    const s = sim.current
    if (!s.on) return
    const off = (s.a * Math.PI) / 180
    if (magnet) s.w += (-420 * Math.sin(off) + (Math.abs(Math.sin(off)) < 0.03 && Math.cos(off) < 0 ? 90 : 0)) * dt
    s.w *= Math.exp(-1.7 * dt)
    s.a += s.w * dt
    if (Math.abs(s.w) < 3 && (!magnet || (Math.abs(Math.sin(off)) < 0.03 && Math.cos(off) > 0))) {
      s.on = false
      if (magnet) s.a = Math.round(s.a / 360) * 360
      setTurning(false)
      onRest(((s.a % 360) + 360) % 360)
    }
    setAngle(s.a)
  })
  // by: how far a thing without magnetism will turn
  const spin = (by: number) => {
    const s = sim.current
    if (s.on) return
    Object.assign(s, { w: by * 1.7, on: true })
    setTurning(true)
  }
  return { angle, turning, spin }
}
