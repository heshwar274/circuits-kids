import { useRef, useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { sfx } from '../game/sfx'
import { mix } from '../game/ease'
import { Go } from '../game/ui'
import { Stage, Txt } from '../kit'
import { Ball, Batter, Ground, Pitch, Stumps } from './Ground'
import { energyAt, YOU } from './team'
import type { Fuel } from './team'

// 🏏 The student bats: tap HIT when the ball is over the green mat. The energy from food makes the mat wide or narrow.

type Props = { fuel: Fuel; balls: number; need?: number; onOver: (runs: number) => void }
const SPOT = 318
export default function Bat({ fuel, balls, need, onOver }: Props) {
  const [ball, setBall] = useState(-1)
  const [x, setX] = useState(20)
  const [runs, setRuns] = useState(0)
  const [shot, setShot] = useState<{ r: number; age: number } | null>(null) // the last stroke
  const [t, setT] = useState(0)
  const [over, setOver] = useState(false)
  const swung = useRef(false)
  const e = energyAt(fuel, Math.max(0, ball))
  const wide = 34 + 92 * e
  useFrames((dt) => {
    setT(t + dt)
    if (shot) setShot({ ...shot, age: shot.age + dt })
    if (ball < 0 || over) return
    const n = x + dt * 190
    if (n <= 420) return setX(n)
    swung.current = false
    const faced = ball + 1
    if (faced >= balls || (need !== undefined && runs >= need)) {
      setOver(true)
      return onOver(runs)
    }
    setBall(faced)
    setX(20)
    setShot(null)
  })
  const hit = () => {
    if (ball < 0) return setBall(0)
    if (swung.current || over) return
    swung.current = true
    const d = Math.abs(x - SPOT)
    const r = d <= wide / 5 ? 6 : d <= wide / 2 ? 4 : d <= wide / 2 + 26 ? 1 : 0
    setRuns(runs + r)
    setShot({ r, age: 0 })
    if (r >= 4) { sfx('crack+applause@0.2') }
    else sfx('tock')
  }
  const far = shot && shot.r > 0 ? Math.min(1, shot.age / 0.9) : 0
  return (
    <div className="space-y-2">
      <Stage w={460} h={250} label={`You bat. Ball ${Math.max(1, ball + 1)} of ${balls}, ${runs} runs, energy ${Math.round(e * 100)} percent`}>
        <Ground t={t} cheerful={!!shot && shot.r >= 4} screen={<><Txt x={230} y={28} size={17} fill="#fff">{need === undefined ? `${runs} runs` : `${runs} of ${need} runs`}</Txt><Txt x={230} y={54} size={shot ? 22 : 15} fill="#ffe07a">{shot ? ['No run', 'One run', '', '', 'FOUR!', '', 'SIX!'][shot.r] : `Ball ${Math.min(balls, Math.max(1, ball + 1))} of ${balls}`}</Txt></>}>
          <Pitch /><ellipse cx={SPOT} cy={216} rx={wide / 2} ry={11} fill="#16a34a" opacity="0.55" /><ellipse cx={SPOT} cy={216} rx={wide / 5} ry={6} fill="#d9ffb0" opacity="0.9" />
          <Stumps x={416} y={226} /><Batter p={YOU} x={368} y={230} s={1.12} t={t} feel={e < 0.35 ? 'tired' : 'happy'} swing={shot && shot.age < 0.6 ? Math.min(1, shot.age / 0.22 + 0.05) : 0} />
          {ball >= 0 && !over && (far > 0 ? <Ball x={mix(SPOT, shot!.r === 1 ? 180 : 20, far)} y={206 - Math.sin(far * 1.6) * (shot!.r === 6 ? 190 : shot!.r === 4 ? 70 : 10)} /> : <Ball x={x} y={206 - Math.abs(Math.sin((x / 420) * Math.PI * 1.5)) * 26} />)}
        </Ground>
        <g><rect x={8} y={8} width={128} height={40} rx={12} fill="#fff" opacity="0.94" /><Txt x={72} y={25} size={15}>your energy</Txt><rect x={18} y={31} width={108} height={10} rx={5} fill="#e2e8f0" /><rect x={18} y={31} width={108 * e} height={10} rx={5} fill={e > 0.5 ? '#22a34a' : e > 0.28 ? '#f59e0b' : '#e11d48'} /></g>
      </Stage>
      {!over && <Go onClick={hit}>{ball < 0 ? '🏏 Start to bat' : '💥 HIT!'}</Go>}
    </div>
  )
}
