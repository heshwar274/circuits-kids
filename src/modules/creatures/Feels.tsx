import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { LightClip } from './clips'
import { Garden, GardenStrip, Pot, Sprout } from './parts'

// 🌿 Level 3, one idea: plants answer to what happens (response to a stimulus). Touch the leaves of the touch-me-not; then find out where a
// plant in a box with one hole goes.

const RESULTS: Result[] = [
  { rule: 'The plant feels your finger', saw: 'You touched four leaves, and each one closed.', means: 'The plant is called touch-me-not, or chhui-mui. A touch, light or heat is a stimulus. The answer of the living thing is the response.' },
  { rule: 'Plants grow to the light', saw: 'There was one hole on the right side. The plant bent and grew out there.', means: 'Animals can walk to a better place. A plant grows to it, slowly.' },
]
const LEAVES = [[120, 128, -28], [180, 84, -8], [280, 84, 8], [340, 128, 28]]
function Touch({ onAll }: { onAll: () => void }) {
  const [hit, setHit] = useState<Record<number, number>>({})
  useClock((dt) => {
    const n = Object.keys(hit).length
    if (!n) return
    const now = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, v + dt]))
    if (n === 4 && Math.min(...Object.values(hit)) < 1.2 && Math.min(...Object.values(now)) >= 1.2) { cheer(); setTimeout(onAll, 700) }
    setHit(now)
  })
  return (
    <Stage w={460} h={262} label={`A plant with four leaves. ${Object.keys(hit).length} are closed`}>
      <Garden>
        <Pot x={230} y={250} s={1.4} wet /><path d="M230 168V120M230 160Q170 156 120 132M230 150Q196 120 182 90M230 150Q264 120 278 90M230 160Q290 156 340 132" stroke="#5b8c3a" strokeWidth="6" fill="none" strokeLinecap="round" />
        {LEAVES.map(([x, y, a], i) => {
          const s = hit[i]
          const k = s === undefined ? 0 : ease(s, 0, 0.7)
          return <g key={x}><g transform={`translate(${x} ${y + k * 10}) rotate(${a + k * (a < 0 ? -26 : 26)})`}><path d="M0 8V-66" stroke="#4a7a2c" strokeWidth="4" strokeLinecap="round" />{Array.from({ length: 9 }, (_, j) => [-1, 1].map((d) => <ellipse key={`${j}${d}`} cx={d * 14} cy={0} rx={14} ry={4.4} fill={d > 0 ? '#5fbd38' : '#4ea62b'} transform={`translate(0 ${-j * 7.6}) rotate(${d * -(8 + k * 74)})`} />))}</g>{s === undefined && <Hot x={x + (a < 0 ? -12 : 12)} y={y - 28} r={36} label={`Touch leaf ${i + 1}`} onTap={() => { sfx('rustle'); setHit({ ...hit, [i]: 0 }) }} />}{s !== undefined && s < 0.5 && <circle cx={x} cy={y - 28} r={20 + s * 50} fill="none" stroke="#fff" strokeWidth="4" opacity={1 - s * 2} />}</g>
        })}
      </Garden>
    </Stage>
  )
}
const WAYS = [{ id: 'left', name: 'To the left' }, { id: 'up', name: 'Straight up' }, { id: 'right', name: 'To the right' }]
function Box({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(0)
  const { miss } = useScore()
  useClock((dt) => {
    if (!s) return
    if (s < 3.4 && s + dt >= 3.4) { cheer(); setTimeout(onDone, 900) }
    setS(s + dt)
  })
  const k = ease(s, 0.2, 3.2)
  const pick = (id: string) => {
    if (id !== 'right') { thud(); return miss('There it is dark. Look at the box: where does the light come in?') }
    click()
    setS(0.01)
  }
  return (
    <>
      <Stage w={460} h={250} label="A plant in a dark box with one hole on the right side">
        <Garden><circle cx={420} cy={40} r={22} fill="#ffd23f" /><rect x={100} y={18} width={240} height={222} rx={6} fill="#8a5a33" /><rect x={112} y={30} width={216} height={200} fill="#17110c" /><path d="M326 70L130 150V210L326 118Z" fill="#ffe27a" opacity="0.35" /><rect x={324} y={70} width={20} height={48} fill="#cdeafc" /><Pot x={190} y={230} s={1.05} wet /><Sprout x={190} y={168} k={0.55 + k * 0.45} bend={k * 1.5} s={1.35} pale={k < 0.5} /></Garden>
      </Stage>
      <Cards disabled={s > 0} items={WAYS.map((w, i) => ({ ...w, on: s > 0 && w.id === 'right', art: <path d="M-24 0H20M6 -14L22 0L6 14" stroke="#16a34a" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${[180, -90, 0][i]})`} /> }))} onPick={pick} />
    </>
  )
}
export default function Feels({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  return (
    <>
      <GardenStrip at={2} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Can a plant feel? Touch the leaves of this plant!' : clip ? 'Can a plant feel light too? Watch!' : 'This plant is in a dark box. Where will it grow?'} hint={step === 0 ? 'Tap the dashed circles.' : 'The light comes in through the hole.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Touch onAll={() => finish(0)} />}
        {step === 1 && clip && <LightClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Box onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
