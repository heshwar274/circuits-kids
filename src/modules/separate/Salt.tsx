import { Grip } from '../game/RealParts'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { RANI } from './cast'
import { SaltClip } from './clips'
import { Jar, RotiStrip, Yard } from './parts'

// 🧂 Level 4, one idea: a filter cannot hold dissolved salt; the sun can take the water away. Then: a wide pan or a deep pot?

const RESULTS: Result[] = [
  { rule: 'The sun takes the water, the salt stays', saw: 'The salt went through the cloth. But in the sun the water flew away, and white salt was left.', means: 'This is called evaporation. The salt was dissolved: its bits are much too small for a filter.' },
  { rule: 'Wide and flat is faster', saw: 'In the flat pan the salt was ready first.', means: 'So at the sea people make salt in very wide, flat fields. They are called salt pans.' },
]
const WAYS: { id: string; name: string; art: ReactNode; wrong: string }[] = [
  { id: 'filter', name: 'Filter it', art: <path d="M-28 -22H28L6 6V22H-6V6Z" fill="#fff" stroke="#64748b" strokeWidth="4" strokeLinejoin="round" />, wrong: 'The water below is still salty! The salt went through the cloth.' },
  { id: 'sun', name: 'Put it in the sun', art: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g>, wrong: '' },
  { id: 'wait', name: 'Let it sink', art: <g><circle r={24} fill="#fff" stroke="#334155" strokeWidth="5" /><path d="M0 -14V0L10 8" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" /></g>, wrong: 'Nothing sinks. The salt is dissolved, it is everywhere in the water.' },
]
const Crystals = ({ x, y, w, k }: { x: number; y: number; w: number; k: number }) => <g opacity={k}>{Array.from({ length: Math.round(w / 9) }, (_, i) => <rect key={i} x={x - w / 2 + i * 9} y={y - 8 - (i % 3) * 5} width={10} height={10} rx={2} fill="#fff" stroke="#cbd8e6" strokeWidth="1.2" transform={`rotate(${(i * 37) % 40} ${x - w / 2 + i * 9} ${y})`} />)}</g>
function Try({ onRight }: { onRight: () => void }) {
  const [way, setWay] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!way || s >= 3.6) return
    setS(s + dt)
    if (s + dt < 3.6) return
    if (way === 'sun') { cheer(); return setTimeout(onRight, 900) }
    thud()
    miss(WAYS.find((w) => w.id === way)?.wrong ?? '')
  })
  const k = ease(s, 0.4, 3.4)
  return (
    <>
      <Stage w={460} h={250} label={way === 'sun' ? 'The water gets less and white salt stays' : way === 'filter' ? 'The water runs through the cloth and is still salty' : 'Salty water in a glass'}>
        <Yard floor={210}><circle cx={398} cy={44} r={24} fill="#ffd23f" /><Buddy p={RANI} x={70} y={242} s={1.4} t={t} feel={way && s > 3.4 && way !== 'sun' ? 'sad' : 'think'} />
          {way === 'filter' ? <g><path d="M196 74H324L272 130V150H248V130Z" fill="#fff" stroke="#cbd5e1" strokeWidth="4" />{k < 1 && <path d="M260 34V120M260 152V190" stroke="#8fd6f7" strokeWidth="8" strokeDasharray="12 7" strokeDashoffset={-t * 70} />}<g transform={`translate(292 ${k < 1 ? 30 : 8}) rotate(${k < 1 ? -72 : 0})`}><path d="M-20 -24L-15 24H15L20 -24Z" fill="#8fd6f7" opacity="0.85" stroke="#6b94aa" strokeWidth="3" /></g><Grip x={300} y={k < 1 ? 34 : 12} a={-14} s={0.85} len={190} /><Jar x={260} y={236} w={110} h={76} clear={1} full={k * 0.8} />{s > 3 && <Pill x={390} y={190} w={122} fill="#e11d48" ink="#fff">still salty</Pill>}</g>
            : <g><Jar x={260} y={232} w={way === 'sun' ? 190 : 120} h={way === 'sun' ? 74 : 150} clear={1} full={way === 'sun' ? 0.8 * (1 - k) : 0.8} />{way === 'sun' && <><Crystals x={262} y={228} w={160} k={ease(s, 1.6, 3.4)} />{k < 1 && [0, 1, 2, 3, 4, 5].map((i) => { const f = (t * 0.5 + i / 6) % 1; return <path key={i} d={`M${190 + i * 28} ${mix(160, 40, f)}q6 -8 0 -15`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity={1 - f} /> })}{s > 3 && <Pill x={262} y={120} w={84}>salt!</Pill>}</>}{way === 'wait' && s > 3 && <Pill x={394} y={150} w={122} fill="#e11d48" ink="#fff">nothing</Pill>}</g>}
        </Yard>
      </Stage>
      <Cards ask={{ right: 'sun' }} disabled={!!way && (s < 3.6 || way === 'sun')} items={WAYS.map((w) => ({ ...w, on: way === w.id }))} onPick={(id) => { click(); setWay(id); setS(0) }} />
    </>
  )
}
function Race({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(0)
  const [say, setSay] = useState('')
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!s) return
    if (s < 4.4 && s + dt >= 4.4) { cheer(); onDone() }
    setS(s + dt)
  })
  const pick = (flat: boolean) => {
    sfx('pour')
    setSay(flat ? 'flat' : 'deep')
    setS(0.01)
    if (!flat) miss('Look: in the deep pot only a little water touches the air and the sun.')
  }
  const a = ease(s, 0.3, 3.4)
  const b = ease(s, 0.3, 14)
  return (
    <Stage w={460} h={260} label="The same salty water in a flat pan and in a deep pot">
      <Yard floor={214}><circle cx={230} cy={40} r={24} fill="#ffd23f" />
        <Jar x={136} y={236} w={210} h={44} clear={1} full={0.8 * (1 - a)} /><Crystals x={138} y={232} w={180} k={ease(s, 1.6, 3.4)} /><Jar x={356} y={236} w={74} h={138} clear={1} full={0.85 * (1 - b)} />
        {s > 0 && [0, 1, 2, 3, 4, 5].map((i) => { const f = (t * 0.6 + i / 6) % 1; return a < 1 && <path key={i} d={`M${60 + i * 30} ${mix(180, 70, f)}q6 -8 0 -15`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity={1 - f} /> })}{s > 0 && [0, 1].map((i) => { const f = (t * 0.6 + i / 2) % 1; return <path key={i} d={`M${344 + i * 24} ${mix(90, 40, f)}q6 -8 0 -15`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity={1 - f} /> })}
        <Txt x={136} y={256} size={17}>Flat pan</Txt><Txt x={356} y={256} size={17}>Deep pot</Txt>
        {!say && <><Hot x={136} y={196} r={50} label="The flat pan is faster" onTap={() => pick(true)} /><Hot x={356} y={170} r={46} label="The deep pot is faster" onTap={() => pick(false)} /></>}
        {s > 3.4 && <Pill x={136} y={130} w={116} fill="#16a34a" ink="#fff">first!</Pill>}</Yard>
    </Stage>
  )
}
export default function Salt({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  return (
    <>
      <RotiStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Why does the salt stay? Watch!' : 'The salt fell into water, and it dissolved. How do we get it back?') : 'The same water in both. Where is the salt ready first? Tap it!'} hint={step === 0 ? 'Think of the puddle that was gone the next day.' : 'More water in the sun and the wind means faster.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Try onRight={() => setClip(true)} />}
        {step === 0 && clip && <SaltClip onEnd={() => finish(0)} />}
        {step === 1 && <Race onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
