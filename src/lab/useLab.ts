import { useEffect, useRef } from 'react'
import { useCircuit } from '../store'
import { stepLab } from './types'
import type { Lab, LabPower } from './types'

const TICK = 0.05

// while Start is on, the experiment's little world goes on, 20 times a second
export function useLabClock(lab: Lab | undefined, running: boolean, power: LabPower) {
  const now = useRef(power)
  useEffect(() => {
    now.current = power
  })
  useEffect(() => {
    if (!lab || !running) return
    const id = window.setInterval(() => {
      const st = useCircuit.getState()
      st.setLab(stepLab(lab, st.lab, TICK, now.current))
    }, TICK * 1000)
    return () => window.clearInterval(id)
  }, [lab, running])
}
