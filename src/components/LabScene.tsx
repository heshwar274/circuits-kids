import { useEffect, useState } from 'react'
import { OPEN, firstState, stepLab } from '../lab/types'
import type { Lab, LabState } from '../lab/types'

// 🔬 an experiment's scene as a moving picture (for its lesson): the state stays, only the time goes on
export default function LabScene({ lab, state, className }: { lab: Lab; state: LabState; className?: string }) {
  const [t, setT] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setT((x) => x + 0.05), 50)
    return () => window.clearInterval(id)
  }, [])
  let s: LabState = { ...firstState(lab), guess: 0, ...state, t: t + (state.t ?? 0) }
  if (lab.alive) {
    s = { ...s, t: state.t ?? 0 }
    for (let i = Math.round((t % lab.alive) * 20); i > 0; i--) s = stepLab(lab, s, 0.05, { on: false, amps: 0 })
  }
  const e = lab.wire(s)
  const on = lab.lit ? lab.lit(s) : e.volts !== undefined ? e.volts > 1.8 : e.ohms < OPEN
  return (
    <svg viewBox="0 0 400 240" className={className}>
      {lab.draw(s, { running: true, on, amps: on ? 0.02 : 0 })}
    </svg>
  )
}
