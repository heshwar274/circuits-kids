import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { Country } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import { cheer, click, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { TINKU } from './cast'
import { JumpClip } from './clips'
import { Bindu, DropStrip, Puddle } from './parts'

// 👕 Level 2, one idea: water leaves as vapour (evaporation), and sun, wind and a wide shape make it faster. Bindu leaves the puddle;
// then Tinku's wet shirt must be dry before the bell.

const RESULTS: Result[] = [
  { rule: 'The water went into the air', saw: 'The sun warmed the puddle. The bits jumped out, and it was dry.', means: 'So nobody took the water! It became vapour. This is called evaporation. It does not need to boil.' },
  { rule: 'Sun + wind + wide = fast', saw: 'In the sun, in the wind and hung out wide, the shirt was dry in time.', means: 'More heat, more wind and more open space: more bits can jump out at the same time.' },
]
function Sunshine({ onDry }: { onDry: () => void }) {
  const [k, setK] = useState(1)
  const [on, setOn] = useState(false)
  const t = useClock((dt) => {
    if (!on || k <= 0) return
    const n = Math.max(0, k - dt / 4)
    setK(n)
    if (!n) { cheer(); setTimeout(onDry, 1000) }
  })
  return (
    <>
      <Stage w={460} h={250} label={on ? 'The puddle gets smaller and Bindu flies up' : 'Clouds hide the sun. Bindu sits in the puddle'}>
        <Country ground={186} mood={on ? 'day' : 'grey'} houses={false}><rect x={-60} y={186} width={580} height={90} fill="#c4ccd6" /><Puddle x={230} y={224} k={k} w={150} />{on && [0, 1, 2, 3, 4, 5].map((i) => { const f = (t * 0.4 + i / 6) % 1; return k > 0.05 && <Bindu key={i} x={150 + i * 32} y={mix(214, 30, f)} s={0.32} t={t} as="vapour" /> })}<Bindu x={230} y={on ? mix(60, 196, k) : 196} s={1.05} t={t} as={on && k < 0.7 ? 'vapour' : 'water'} feel={on ? 'wow' : 'happy'} /></Country>
      </Stage>
      {!on && <Go onClick={() => setOn(true)}>☀️ Let the sun come out</Go>}
    </>
  )
}
const PAIRS = [[{ id: 'sun', name: 'In the sun' }, { id: 'shade', name: 'In the shade' }], [{ id: 'wind', name: 'In the wind' }, { id: 'room', name: 'No wind' }], [{ id: 'wide', name: 'Hung out wide' }, { id: 'fold', name: 'Folded' }]]
const ART: Record<string, ReactNode> = {
  sun: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g>,
  shade: <g><path d="M-26 -6Q0 -32 26 -6Z" fill="#475569" /><path d="M0 -8V22" stroke="#475569" strokeWidth="4" /><ellipse cy={24} rx={24} ry={5} fill="#94a3b8" /></g>,
  wind: <path d="M-28 -8H10Q20 -8 18 -18Q14 -26 6 -20M-28 4H22Q30 6 26 14Q20 20 14 14M-28 16H2" stroke="#38a3e8" strokeWidth="5" fill="none" strokeLinecap="round" />,
  room: <g><rect x={-24} y={-22} width={48} height={44} rx={4} fill="#fff" stroke="#94a3b8" strokeWidth="4" /><path d="M0 -22V22M-24 0H24" stroke="#94a3b8" strokeWidth="4" /></g>,
  wide: <g><path d="M-32 -20H32" stroke="#64748b" strokeWidth="3" /><path d="M-12 -20L-28 -10L-22 4L-14 0V24H14V0L22 4L28 -10L12 -20Q0 -12 -12 -20Z" fill="#38a3e8" /></g>,
  fold: <g><rect x={-20} y={2} width={40} height={9} rx={4} fill="#38a3e8" /><rect x={-20} y={12} width={40} height={9} rx={4} fill="#1f7fc4" /><rect x={-20} y={-8} width={40} height={9} rx={4} fill="#6cc3ef" /></g>,
}
function Shirt({ onDry }: { onDry: () => void }) {
  const [on, setOn] = useState<string[]>([])
  const [s, setS] = useState(-1)
  const { miss } = useScore()
  const good = ['sun', 'wind', 'wide'].filter((x) => on.includes(x)).length
  const wet = s < 0 ? 1 : Math.max(0, 1 - (s / 4) * [0.12, 0.3, 0.6, 1.02][good])
  const t = useClock((dt) => {
    if (s < 0 || s >= 4) return
    setS(s + dt)
    if (s + dt < 4) return
    if (good === 3) { cheer(); return setTimeout(onDry, 900) }
    thud()
    miss('The bell rings, and the shirt is still wet. Give it more heat, more wind and more open space.')
  })
  const wind = on.includes('wind')
  const wide = on.includes('wide')
  const busy = s >= 0 && s < 4
  return (
    <>
      <Stage w={460} h={226} label={`The shirt is ${Math.round(wet * 100)} percent wet`}>
        <Country ground={186} mood={on.includes('shade') ? 'grey' : 'day'} houses={false}>
          <path d="M60 60V196M400 60V196" stroke="#8a5a33" strokeWidth="8" strokeLinecap="round" /><path d="M60 66Q230 78 400 66" stroke="#475569" strokeWidth="3" fill="none" />
          <g transform={`translate(230 74) skewX(${wind ? Math.sin(t * 5) * 9 : 0})`}>{wide ? <path d="M-28 0L-66 20L-54 52L-34 42V104H34V42L54 52L66 20L28 0Q0 14 -28 0Z" fill={wet > 0.05 ? '#2f86c4' : '#8fd6f7'} /> : <rect x={-22} y={-2} width={44} height={56} rx={6} fill={wet > 0.05 ? '#2f86c4' : '#8fd6f7'} />}</g>
          {busy && wet > 0 && Array.from({ length: 3 + good * 3 }, (_, i) => { const f = (t * (0.4 + good * 0.15) + i / (3 + good * 3)) % 1; return <circle key={i} cx={190 + ((i * 0.618) % 1) * 80 + (wind ? f * 90 : 0)} cy={mix(150, 10, f)} r={5} fill="#fff" opacity="0.8" /> })}
          {wet > 0.05 && [0, 1, 2].map((i) => <circle key={i} cx={210 + i * 20} cy={180 + ((t * 60 + i * 9) % 22)} r={3} fill="#38a3e8" />)}
          <Buddy p={TINKU} x={344} y={214} s={1} t={t} feel={wet < 0.05 ? 'happy' : 'think'} wave={wet < 0.05} />
        </Country>
        <Pill x={60} y={30} w={100}>{`${Math.round(wet * 100)}% wet`}</Pill>{s >= 0 && <Pill x={404} y={30} w={96} fill="#ffd23f">{s < 4 ? `${String(7 + Math.floor(s / 4)).padStart(2, '0')}:${String(Math.floor((s % 4) * 15)).padStart(2, '0')}` : '🔔 08:00'}</Pill>}
      </Stage>
      <Cards disabled={busy || (s >= 4 && good === 3)} items={[0, 1].flatMap((i) => PAIRS.map((p) => ({ id: p[i].id, name: p[i].name, art: ART[p[i].id], on: on.includes(p[i].id) })))} onPick={(id) => { click(); setS(-1); const p = PAIRS.find((q) => q.some((x) => x.id === id)) ?? []; setOn([...on.filter((o) => !p.some((q) => q.id === o)), id]) }} />
      <Go disabled={on.length < 3 || s >= 0} onClick={() => setS(0)}>{on.length < 3 ? `${on.length} of 3 chosen` : '⏰ Start, one hour!'}</Go>
    </>
  )
}
export default function Shirts({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  return (
    <>
      <DropStrip at={1} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'What happened? Look from very near.' : 'Bindu sits in the puddle. Let the sun come out!') : 'The bell rings in one hour, and the shirt is wet! Choose three things to dry it.'} hint={step === 0 ? 'Tap the green button.' : 'What did the sun do to the puddle? And where do clothes dry fast at home?'} patience={step === 1 ? 35 : undefined} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Sunshine onDry={() => setClip(true)} />}
        {step === 0 && clip && <JumpClip onEnd={() => finish(0)} />}
        {step === 1 && <Shirt onDry={() => finish(1)} />}
      </Coach>
    </>
  )
}
