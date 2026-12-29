import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Bubble } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer } from '../game/sounds'
import { Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { FlowClip } from './clips'
import { Bowl, Clinic, Glass, Hand, NightStrip } from './parts'

// ✋ Level 1, one idea: a hand only compares. One hand from warm water, one from cold water, then both into the same bowl: two answers.
// Then a thermometer in every bowl: one number for everybody.

const RESULTS: Result[] = [
  { rule: 'Hands can be wrong', saw: 'One water, but one hand felt cold and the other hand felt warm.', means: 'Mum came from cold water, so Mini felt hot. Dad came from the fire, so Mini felt cool.' },
  { rule: 'A thermometer gives one number', saw: 'The three bowls had 40, 25 and 10 degrees.', means: 'How hot a thing is, is called its temperature. We measure it in degrees Celsius.' },
]
const TODO = { dip: 'Put one hand into the warm water and one hand into the cold water.', both: 'Wait a little… Now put both hands into the middle bowl!', clip: 'One water, two answers! Watch why.' }
const X = [84, 230, 376]
function Dip({ onIn, onOut, part }: { part: string; onIn: () => void; onOut: () => void }) {
  const [left, setLeft] = useState(0) // seconds in the warm water
  const [right, setRight] = useState(0)
  const [mid, setMid] = useState(0)
  const t = useClock((dt) => {
    if (left) setLeft(left + dt)
    if (right) setRight(right + dt)
    if (mid) setMid(mid + dt)
    if (left > 1.4 && right > 1.4 && part === 'dip') { beep(); onIn() }
    if (mid < 4 && mid + dt >= 4 && mid) onOut()
  })
  const m = ease(mid, 0, 0.8)
  const lx = mix(X[0], X[1] - 26, m)
  const rx = mix(X[2], X[1] + 26, m)
  const y = (s: number) => mix(84, 128, ease(s, 0, 0.6)) - Math.sin(m * Math.PI) * 44
  return (
    <>
      <Stage w={460} h={262} label="Three bowls: warm water, water between, and cold water with ice">
        <Clinic floor={186} bare>
          <Bowl x={X[0]} y={150} w={112} c="#ffb38a" steam t={t} /><Bowl x={X[1]} y={150} w={124} c="#a9dcf2" /><Bowl x={X[2]} y={150} w={112} c="#5fb7ec" ice />
          <Hand x={lx} y={y(left)} glow={left > 0.8 ? '#ff7a5e' : undefined} /><Hand x={rx} y={y(right)} flip glow={right > 0.8 ? '#5fb7ff' : undefined} />
          <path d={`M${X[1] - 60} 152Q${X[1]} 166 ${X[1] + 60} 152`} stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" />
          <Txt x={X[0]} y={234} size={18}>warm</Txt><Txt x={X[1]} y={234} size={18}>?</Txt><Txt x={X[2]} y={234} size={18}>cold</Txt>
          {!left && <Hot x={X[0]} y={132} r={46} label="Left hand into the warm water" onTap={() => { sfx('splash'); setLeft(0.01) }} />}{!right && <Hot x={X[2]} y={132} r={46} label="Right hand into the cold water" onTap={() => { sfx('splash'); setRight(0.01) }} />}
          {mid > 1.2 && <Bubble x={128} y={66} text="It is cold!" w={118} bad />}{mid > 2.4 && <Bubble x={334} y={66} text="It is warm!" w={122} />}
        </Clinic>
      </Stage>
      {part === 'both' && !mid && <Go onClick={() => setMid(0.01)}>🙌 Both hands into the middle</Go>}
    </>
  )
}
const TEMPS = [40, 25, 10]
function Measure({ onAll }: { onAll: () => void }) {
  const [s, setS] = useState<Record<number, number>>({})
  const t = useClock((dt) => {
    const all = Object.values(s)
    if (all.length === 3 && Math.min(...all) < 2.4 && Math.min(...all) + dt >= 2.4) { cheer(); onAll() }
    setS(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v + dt])))
  })
  return (
    <Stage w={460} h={286} label="A thermometer for each bowl">
      <Clinic floor={210} bare>
        {X.map((x, i) => {
          const v = s[i]
          return (
            <g key={x}>
              {v !== undefined && <Glass x={x - 6} y={186} h={124} lo={0} hi={50} every={5} big={2} at={mix(20, TEMPS[i], ease(v, 0.3, 2))} w={18} />}{v !== undefined && <Grip x={x - 6} y={56} a={-84} s={0.7} len={110} />}
              <Bowl x={x} y={180} w={108} c={['#ffb38a', '#a9dcf2', '#5fb7ec'][i]} steam={i === 0 && v === undefined} ice={i === 2} t={t} />
              <rect x={x - 46} y={244} width={92} height={34} rx={17} fill={v !== undefined && v > 2 ? '#0f766e' : '#fff'} /><Txt x={x} y={267} size={19} fill={v !== undefined && v > 2 ? '#fff' : '#64748b'}>{v !== undefined && v > 2 ? `${TEMPS[i]} °C` : '?'}</Txt>
              {v === undefined && <Hot x={x} y={170} r={48} label={`Measure bowl ${i + 1}`} onTap={() => { sfx('drip'); setS({ ...s, [i]: 0 }) }} />}
            </g>
          )
        })}
      </Clinic>
    </Stage>
  )
}
export default function Hands({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('dip')
  return (
    <>
      <NightStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : 'Now ask a thermometer! Put one into each bowl.'} hint="Tap the dashed circles, then the green button." result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Dip part={part} onIn={() => setPart('both')} onOut={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <FlowClip onEnd={() => finish(0)} />}
        {step === 1 && <Measure onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
