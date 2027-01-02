import { useEffect, useRef } from 'react'
import { useCircuit } from '../store'
import { stepLab } from './types'
import type { Lab, LabPower, LabState } from './types'

const TICK = 0.05

// while Start is on, the experiment's little world goes on, 20 times a second
export function useLabClock(lab: Lab | undefined, running: boolean, power: LabPower) {
  const now = useRef(power)
  useEffect(() => {
    now.current = power
  })
  useEffect(() => {
    if (!lab || !running) return
    // 🕵️ where code measures this world, both must keep the same time, also on a slow phone: late ticks are caught up
    const real = !!lab.module || !!lab.noPart
    if (lab.fresh) useCircuit.getState().setLab(lab.fresh(useCircuit.getState().lab) as LabState)
    if (lab.room) useCircuit.getState().setRoom(lab.room(useCircuit.getState().lab)) // (the first loop() must not feel the room of before)
    let last = performance.now()
    const id = window.setInterval(() => {
      const st = useCircuit.getState()
      const time = performance.now()
      let left = real ? Math.min(0.5, (time - last) / 1000) : TICK
      last = time
      let next = st.lab
      for (; left > 0.001; left -= TICK) next = stepLab(lab, next, Math.min(TICK, left), now.current)
      st.setLab(next)
      if (lab.room) st.setRoom(lab.room(next))
    }, TICK * 1000)
    return () => window.clearInterval(id)
  }, [lab, running])
}
