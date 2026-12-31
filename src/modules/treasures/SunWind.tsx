import { useState } from 'react'
import { Paint, Tree } from '../art/Nature'
import { House } from '../art/Things'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { PowerClip } from './clips'
import { Mill, Panel, TownStrip } from './parts'
import { MEETS } from './meet'

// ☀️ Level 4, one idea: sun and wind never run out. Put the panels on the roofs that get sun; then find the best place for the windmill.

const RESULTS: Result[] = [
  { rule: 'Panels need sunshine', saw: 'You put three panels on the sunny roofs. The roofs in the shade stayed free.', means: 'A solar panel makes electricity from sunlight, without smoke. Sunlight does not run out: it is inexhaustible.' },
  { rule: 'Windmills need wind', saw: 'On the high hill the windmill turned fast, at night too.', means: 'Wind does not run out either. Sun and wind together give light by day and by night.' },
]
const ROOFS = [{ x: 62, sun: true }, { x: 152, sun: false }, { x: 242, sun: true }, { x: 332, sun: false }, { x: 416, sun: true }]
function Roofs({ onAll }: { onAll: () => void }) {
  const [on, setOn] = useState<number[]>([])
  const { miss } = useScore()
  const t = useClock()
  const tap = (i: number) => {
    if (!ROOFS[i].sun) { thud(); return miss('This roof is in the shade of the big tree. The panel gets no sunlight there.') }
    sfx('tock')
    const all = [...on, i]
    setOn(all)
    if (all.length === 3) { cheer(); setTimeout(onAll, 1200) } else beep()
  }
  return (
    <Stage w={460} h={250} label={`${on.length} of 3 panels are on the roofs`}>
      <Paint /><rect width={460} height={250} fill="url(#i2-day)" /><circle cx={230} cy={30} r={24} fill="#ffd23f" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M230 30L${230 + Math.cos(i + t * 0.2) * 44} ${30 + Math.sin(i + t * 0.2) * 44}`} stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" opacity="0.6" />)}<rect y={196} width={460} height={60} fill="url(#i2-green)" />
      {ROOFS.map((r, i) => <g key={r.x}><House x={r.x} y={212} s={2} lit={on.includes(i)} plain />{!r.sun && <><path d={`M${r.x - 44} 90H${r.x + 44}V214H${r.x - 44}Z`} fill="#0b1836" opacity="0.28" /><Tree x={r.x + (i === 1 ? 30 : -30)} y={222} grow={1.45} /></>}{on.includes(i) && <Panel x={r.x} y={150} s={1.05} />}</g>)}
      {on.length < 3 && ROOFS.map((r, i) => !on.includes(i) && <Hot key={r.x} x={r.x} y={150} r={32} label={`Panel on roof ${i + 1}`} onTap={() => tap(i)} />)}<Pill x={54} y={28} w={84}>{`${on.length} of 3`}</Pill>
    </Stage>
  )
}
const SPOTS = [{ x: 70, y: 214, label: 'Between the trees', wrong: 'The trees stop the wind. The windmill does not turn.' }, { x: 214, y: 222, label: 'In the valley', wrong: 'Down in the valley the air is still. The windmill nearly stands.' }, { x: 384, y: 112, label: 'On the hill', wrong: '' }]
function Wind({ onRight }: { onRight: () => void }) {
  const [at, setAt] = useState(-1)
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (at < 0) return
    const was = s
    setS(s + dt)
    if (at === 2 && was < 3.6 && s + dt >= 3.6) { cheer(); setTimeout(onRight, 800) }
    if (at < 2 && was < 1.4 && s + dt >= 1.4) { thud(); miss(SPOTS[at].wrong) }
    if (at < 2 && s + dt > 2) { setAt(-1); setS(0) }
  })
  const n = at === 2 ? ease(s, 1.4, 2.4) : 0
  return (
    <Stage w={460} h={256} label={at < 0 ? 'Three places for the windmill' : `The windmill stands: ${SPOTS[at].label}`}>
      <Paint /><rect width={460} height={256} fill="url(#i2-day)" />{n > 0 && <rect width={460} height={256} fill="#0b1836" opacity={n * 0.7} />}<path d="M0 200Q120 190 230 214T460 204V256H0Z" fill="#78c257" /><path d="M262 214Q330 100 392 100Q440 100 460 124V256H262Z" fill="#5fae62" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${((t * 130 + i * 130) % 520) - 50} ${34 + i * 17}q18 -10 36 0t36 0`} stroke="#fff" strokeWidth="4.6" fill="none" strokeLinecap="round" opacity="0.85" />)}
      {[24, 116].map((x) => <Tree key={x} x={x} y={214} grow={1.3} neem />)}{[182, 252].map((x) => <House key={x} x={x} y={236} s={1.2} lit={n > 0.4} />)}
      {at >= 0 && <Mill x={SPOTS[at].x} y={SPOTS[at].y} s={1.1} turn={at === 2 ? s * 260 : Math.sin(s * 3) * 9} />}{at < 0 && SPOTS.map((p, i) => <Hot key={p.label} x={p.x} y={p.y - 20} r={34} label={p.label} onTap={() => { sfx('wind'); setAt(i); setS(0) }} />)}{n > 0.6 && <Pill x={110} y={130} w={158} fill="#ffd23f">light at night!</Pill>}
    </Stage>
  )
}
export default function SunWind({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  return (
    <>
      <TownStrip at={3} />
      <Coach meet={{ 0: MEETS.power }} step={step} steps={2} todo={step === 0 ? 'Power without coal! Which three roofs are good for solar panels?' : clip ? 'And at night, without the sun? Watch!' : 'Where will the windmill turn best? Tap the place!'} hint={step === 0 ? 'Look for shade.' : 'Look at the white lines: where does the wind blow?'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Roofs onAll={() => finish(0)} />}
        {step === 1 && clip && <PowerClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Wind onRight={() => finish(1)} />}
      </Coach>
    </>
  )
}
