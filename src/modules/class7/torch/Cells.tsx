import { useState } from 'react'
import Hot from '../../game/Hot'
import { sfx } from '../../game/sfx'
import { cheer, thud } from '../../game/sounds'
import { Go } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { Stage } from '../../kit'
import { useScore } from '../../score'
import { Cave, Cell } from './art'

// 🔋 Two cells have fallen out of the torch: turn them by tapping until + of the one meets − of the next.
export default function Cells({ onOk }: { onOk: () => void }) {
  const [right, setRight] = useState([false, true]) // does its + point to the lamp (to the right)?
  const [test, setTest] = useState(-1)
  const { miss } = useScore()
  const good = right[0] && right[1]
  const t = useClock((dt) => {
    if (test < 0) return
    setTest(test + dt)
    if (test >= 1 || test + dt < 1) return
    if (good) { cheer(); setTimeout(onOk, 1300); return }
    thud()
    setTest(-1)
    miss(right[0] === right[1] ? 'Both cells look backwards now. In this torch the + cap must point to the lamp.' : 'Two equal ends touch. So the cells push against each other! + must meet −.')
  })
  const on = good && test > 0.5 ? 1 : 0
  const turn = (i: number) => { sfx('click'); setRight(right.map((v, j) => (j === i ? !v : v))) }
  return (
    <>
      <Stage w={460} h={250} label={`The open torch. Cell 1: plus to the ${right[0] ? 'right' : 'left'}. Cell 2: plus to the ${right[1] ? 'right' : 'left'}`}>
        <Cave t={t} light={on} lx={404} ly={140} bats={false}><rect x={52} y={98} width={278} height={84} rx={16} fill="#e11d48" /><rect x={64} y={110} width={254} height={60} rx={10} fill="#4c0519" /><path d="M68 140q6 -20 9 0t9 0t9 0" stroke="#cbd5e1" strokeWidth="4" fill="none" /><path d="M330 98L376 78V202L330 182Z" fill="#9f1239" /><rect x={374} y={76} width={16} height={128} rx={5} fill="#cbd5e1" /><ellipse cx={394} cy={140} rx={12} ry={58} fill="#fff7c2" opacity={on} />
          {right.map((v, i) => <Cell key={i} x={146 + i * 100} y={140} s={1.12} turn={v ? 0 : 180} />)}</Cave>
        {test < 0 && right.map((_, i) => <Hot key={i} x={146 + i * 100} y={140} r={40} label={`Turn cell ${i + 1}`} onTap={() => turn(i)} />)}
      </Stage>
      <Go disabled={test >= 0} onClick={() => { sfx('switch'); setTest(0) }}>🔦 Switch it on</Go>
    </>
  )
}
