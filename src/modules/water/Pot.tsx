import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { TINKU } from './cast'
import { PotClip } from './clips'
import { Bindu, DropStrip } from './parts'

// 🏺 Level 5, one idea: when water becomes vapour it takes heat away: cool! Guess which of three pots keeps the water cool, wait three
// hours, and look. Then use it: three hot moments of a summer day.

const RESULTS: Result[] = [
  { rule: 'The clay pot is the coolest', saw: 'After 3 hours: steel 34, plastic 33, but clay only 25 degrees!', means: 'Water comes through the clay and becomes vapour. It takes heat with it. This is called the cooling effect.' },
  { rule: 'Wet + wind = cool', saw: 'A wet cloth, a sprinkled roof, sweat and a fan: all of them cool.', means: 'Your body does it too: your sweat becomes vapour and cools you.' },
]
const POTS = [{ id: 'steel', name: 'Steel', end: 34, wrong: 'The steel pot got hot. No water can come through steel.' }, { id: 'clay', name: 'Clay', end: 25, wrong: '' }, { id: 'plastic', name: 'Plastic', end: 33, wrong: 'The plastic bottle got warm. No water can come through plastic.' }]
const Vessel = ({ id, x, y, s = 1 }: { id: string; x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={40} ry={6} fill="#10240f" opacity="0.15" />{id === 'steel' ? <g><path d="M-32 -66H32L26 -2Q0 4 -26 -2Z" fill="url(#i2-steel)" /><rect x={-36} y={-72} width={72} height={9} rx={4} fill="#aab6c4" /><path d="M-20 -56L-17 -12" stroke="#fff" strokeWidth="6" opacity="0.7" strokeLinecap="round" /></g> : id === 'clay' ? <g><path d="M-14 -78H14L12 -66Q42 -54 38 -28Q32 0 0 0Q-32 0 -38 -28Q-42 -54 -12 -66Z" fill="#c26a3a" /><rect x={-19} y={-84} width={38} height={9} rx={4} fill="#a5532a" /><path d="M-36 -40Q0 -30 36 -40" stroke="#f0c9a0" strokeWidth="4" fill="none" /><path d="M-26 -46Q-28 -24 -18 -12" stroke="#fff" strokeWidth="5" opacity="0.35" fill="none" strokeLinecap="round" /></g> : <g><path d="M-9 -84H9V-70Q26 -62 26 -46V-6Q26 0 20 0H-20Q-26 0 -26 -6V-46Q-26 -62 -9 -70Z" fill="#a9dcf2" /><rect x={-11} y={-92} width={22} height={11} rx={3} fill="#0f8bd8" /><path d="M-24 -26H24M-24 -36H24" stroke="#7cc0de" strokeWidth="2.4" /></g>}</g>
)
function Three({ onSeen }: { onSeen: () => void }) {
  const [pick, setPick] = useState(-1)
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (pick < 0 || s >= 4.6) return
    if (s < 3.4 && s + dt >= 3.4) {
      if (pick === 1) cheer()
      else { thud(); miss(POTS[pick].wrong) }
    }
    if (s + dt >= 4.6) onSeen()
    setS(s + dt)
  })
  return (
    <Stage w={460} h={270} label="A steel pot, a clay pot and a plastic bottle in the summer heat">
      <Room floor={206} shelf={false}>
        <rect width={460} height={206} fill="#ffb35c" opacity="0.22" />
        {POTS.map((p, i) => { const x = 82 + i * 148; const v = Math.round(mix(30, p.end, ease(s, 0.4, 3.2))); return <g key={p.id}><Vessel id={p.id} x={x} y={222} s={1.25} />{p.id === 'clay' && s > 0.6 && [0, 1, 2, 3].map((k) => { const f = (t * 0.5 + k / 4) % 1; return <circle key={k} cx={x + (k % 2 ? 48 : -48) + Math.sin(f * 9) * 5} cy={mix(196, 120, f)} r={4.4} fill="#fff" opacity={1 - f} /> })}<rect x={x - 38} y={66} width={76} height={34} rx={17} fill={s > 3.4 ? (i === 1 ? '#16a34a' : '#e11d48') : '#fff'} /><Txt x={x} y={90} size={19} fill={s > 3.4 ? '#fff' : '#334155'}>{`${v} °C`}</Txt><Txt x={x} y={252} size={18}>{p.name}</Txt>{pick < 0 && <Hot x={x} y={174} r={50} label={`${p.name} keeps it cool`} onTap={() => { beep(); setPick(i) }} />}</g> })}
        <Pill x={392} y={30} w={112} fill="#ffd23f">{pick < 0 ? '12 o’clock' : `${Math.min(3, Math.floor(s / 1.1))} hours`}</Pill>
      </Room>
    </Stage>
  )
}
const FAN = <g><circle r={5} fill="#334155" />{[0, 120, 240].map((a) => <ellipse key={a} cy={-15} rx={7} ry={13} fill="#38a3e8" transform={`rotate(${a})`} />)}</g>
const ROUNDS: { todo: string; right: string; wrong: string; choices: { id: string; name: string; art: ReactNode }[] }[] = [
  { todo: 'You ran and you sweat. What cools you best?', right: 'fan', wrong: 'The sweat must become vapour. Wind helps it, a thick coat stops it.', choices: [{ id: 'coat', name: 'A thick coat', art: <path d="M-14 -24L-30 -10L-24 12L-16 6V26H16V6L24 12L30 -10L14 -24Q0 -14 -14 -24Z" fill="#7c4a2a" /> }, { id: 'fan', name: 'Stand at a fan', art: FAN }] },
  { todo: 'The roof is very hot in the evening. What do you do?', right: 'water', wrong: 'What takes heat away when it dries?', choices: [{ id: 'water', name: 'Sprinkle water', art: <Bindu x={0} y={0} s={0.8} /> }, { id: 'sand', name: 'Put sand on it', art: <path d="M-30 20Q0 -36 30 20Z" fill="#e0b25c" /> }] },
  { todo: 'A bottle of water should stay cool on a trip. What do you put around it?', right: 'wet', wrong: 'A dry cloth has no water that can become vapour.', choices: [{ id: 'dry', name: 'A dry cloth', art: <rect x={-24} y={-18} width={48} height={36} rx={5} fill="#f1c7a5" /> }, { id: 'wet', name: 'A wet cloth', art: <g><rect x={-24} y={-22} width={48} height={34} rx={5} fill="#5fa8d3" /><circle cx={-12} cy={20} r={4} fill="#38a3e8" /><circle cx={10} cy={22} r={4} fill="#38a3e8" /></g> }] },
]
export default function Pot({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<'guess' | 'clip'>('guess')
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const q = ROUNDS[r.n]
  return (
    <>
      <DropStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? (part === 'clip' ? 'How can a pot cool without a fridge? Watch!' : 'A hot day, and no fridge! Which one keeps the water cool? Tap it.') : q.todo} hint={step === 0 ? 'Which one do people use in summer? Just try!' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part === 'guess' && <Three onSeen={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <PotClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={200} label={q.todo}><Room floor={160} shelf={false}><rect width={460} height={200} fill={r.ok ? '#7cc7f0' : '#ff9d4d'} opacity="0.3" /><Buddy p={TINKU} x={150} y={190} s={1.35} t={t} feel={r.ok ? 'happy' : 'tired'} wave={r.ok} /><Bindu x={300} y={110} s={1.3} t={t} as={r.ok ? 'vapour' : 'water'} />{r.ok && <Pill x={300} y={40} w={110} fill="#16a34a" ink="#fff">Cool!</Pill>}</Room></Stage>
            {!done && <Cards cols={2} disabled={r.ok} items={q.choices.map((c) => ({ ...c, on: r.ok && c.id === q.right }))} onPick={r.pick} />}
          </>
        )}
      </Coach>
    </>
  )
}
