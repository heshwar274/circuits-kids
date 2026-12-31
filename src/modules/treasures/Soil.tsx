import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { Paint, Shrub, Tree } from '../art/Nature'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix, rnd } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import type { LevelProps } from '../types'
import { GAURI } from './cast'
import { RootClip } from './clips'
import { Rain, TownStrip } from './parts'

// 🟫 Level 5, one idea: roots hold the soil. Rain on the bare hill, then plants, then rain again. After that: small habits at home that
// save nature's treasures.

const RESULTS: Result[] = [
  { rule: 'Roots hold the soil', saw: 'On the bare hill the rain took the soil away. With plants it stayed.', means: 'Soil grows very slowly: a few centimetres need hundreds of years. So we must keep it.' },
  { rule: 'Reduce, reuse, recycle', saw: 'You found the good habit three times.', means: 'Use less (reduce), use it again (reuse), and make new things from old ones (recycle).' },
]
const SPOTS = [[92, 120], [176, 140], [262, 164], [346, 186]]
function Hill({ onSaved }: { onSaved: () => void }) {
  const [part, setPart] = useState<'bare' | 'lost' | 'plant' | 'rain'>('bare')
  const [s, setS] = useState(0)
  const [set, setSet] = useState<number[]>([])
  const t = useClock((dt) => {
    if (part === 'plant') return
    if (!s) return
    if (s < 3.2 && s + dt >= 3.2) { if (part === 'bare') { thud(); setPart('lost') } else if (part === 'rain') { cheer(); setTimeout(onSaved, 900) } }
    setS(s + dt)
  })
  const lost = part === 'rain' ? 0 : ease(s, 0.4, 3.2)
  const wet = s > 0 && s < 3.4 && part !== 'plant'
  return (
    <>
      <Stage w={460} h={256} label={part === 'bare' ? 'A hill without plants' : part === 'lost' ? 'The soil of the hill is in the river' : `${set.length} of 4 places have plants`}>
        <Paint /><rect width={460} height={256} fill={wet ? 'url(#i2-grey)' : 'url(#i2-day)'} />{part === 'plant' || part === 'rain' ? <path d="M0 96L400 200V256H0Z" fill="#8a5f35" /> : <path d={`M0 ${96 + lost * 34}L400 ${200 + lost * 6}V256H0Z`} fill="#8a5f35" />}<path d="M0 158L400 226V256H0Z" fill="#5b6472" />
        <rect x={384} y={206} width={80} height={54} fill={part === 'rain' || part === 'plant' ? '#4fb4e8' : `rgb(${mix(79, 138, lost)} ${mix(180, 98, lost)} ${mix(232, 52, lost)})`} />
        {wet && <Rain t={t} h={190} />}{wet && part === 'bare' && Array.from({ length: 20 }, (_, i) => { const f = (t * 0.6 + rnd(i)) % 1; return <circle key={i} cx={f * 400} cy={94 + f * 104 + lost * 24 - rnd(i, 2) * 8} r={6} fill="#5a3a1c" /> })}
        {SPOTS.map(([x, y], i) => set.includes(i) ? <g key={x}>{i % 2 ? <Shrub x={x} y={y} grow={0.75} /> : <Tree x={x} y={y} grow={0.8} />}<path d={`M${x} ${y}q-4 14 -14 22M${x} ${y}q2 16 0 30M${x} ${y}q6 12 16 18`} stroke="#f1d3a4" strokeWidth="3" fill="none" strokeLinecap="round" /></g> : part === 'plant' && <Hot key={x} x={x} y={y - 8} r={32} label={`Plant at place ${i + 1}`} onTap={() => { sfx('dig'); setSet([...set, i]); if (set.length === 3) { beep(); setPart('rain'); setS(0) } }} />)}
        {part === 'lost' && <Pill x={330} y={60} w={210} fill="#e11d48" ink="#fff">The soil is gone!</Pill>}{part === 'rain' && s > 2.6 && <Pill x={320} y={60} w={172} fill="#16a34a" ink="#fff">The soil stays!</Pill>}
      </Stage>
      {part === 'bare' && !s && <Go onClick={() => setS(0.01)}>🌧️ Let it rain</Go>}
      {part === 'lost' && <Go onClick={() => setPart('plant')}>🔁 Again, but with plants</Go>}
      {part === 'rain' && !s && <Go onClick={() => setS(0.01)}>🌧️ Now let it rain</Go>}
    </>
  )
}
const Bag = ({ c }: { c: string }) => <g><path d="M-20 -10H20L24 26H-24Z" fill={c} /><path d="M-11 -10Q-10 -28 0 -28Q10 -28 11 -10" stroke={c} strokeWidth="5" fill="none" /></g>
const ROUNDS: { todo: string; right: string; wrong: string; art: (t: number) => ReactNode; items: { id: string; name: string; art: ReactNode }[] }[] = [
  { todo: 'You leave the room. What about the light and the fan?', right: 'off', wrong: 'Nobody is in the room. The power comes from burnt coal!', art: (t) => <g><path d="M300 0V34" stroke="#64748b" strokeWidth="5" /><g transform="translate(300 40)">{[0, 1, 2].map((i) => <ellipse key={i} cx={Math.cos(t * 9 + i * 2.09) * 34} rx={Math.abs(Math.cos(t * 9 + i * 2.09)) * 34 + 4} ry={5} fill="#94a3b8" />)}<circle r={9} fill="#475569" /></g></g>, items: [{ id: 'on', name: 'Leave them on', art: <circle r={22} fill="#ffd23f" /> }, { id: 'off', name: 'Switch them off', art: <circle r={22} fill="#94a3b8" /> }] },
  { todo: 'You go to the market. Which bag do you take?', right: 'cloth', wrong: 'You can use it only once, and it is made from oil.', art: () => <g transform="translate(300 176)"><path d="M-60 0H60V-44H-60Z" fill="#a8764a" />{[-40, -14, 12, 38].map((x, i) => <circle key={x} cx={x} cy={-52} r={13} fill={['#e11d48', '#4ea62b', '#ff9d2e', '#e11d48'][i]} />)}</g>, items: [{ id: 'cloth', name: 'My cloth bag', art: <Bag c="#0d9488" /> }, { id: 'new', name: 'A new plastic bag', art: <Bag c="#cbd5e1" /> }] },
  { todo: 'Your copybook is full. What do you do with the paper?', right: 'again', wrong: 'Old paper can become new paper. Then a tree can stay!', art: () => <g transform="translate(300 150)"><rect x={-40} y={-46} width={80} height={70} rx={5} fill="#fff" stroke="#38a3e8" strokeWidth="5" /><path d="M-26 -28H26M-26 -14H26M-26 0H26M-26 14H10" stroke="#94a3b8" strokeWidth="4" /></g>, items: [{ id: 'burn', name: 'Burn it', art: <path d="M-20 24Q-24 -8 0 -28Q24 -8 20 24Z" fill="#ff8a2a" /> }, { id: 'again', name: 'Give it to the paper man', art: <g fill="none" stroke="#16a34a" strokeWidth="6" strokeLinecap="round">{[0, 120, 240].map((a) => <path key={a} d="M-8 -23A24 24 0 0 1 16 -17m-1 -11l1 11l-11 1" transform={`rotate(${a})`} />)}</g> }] },
]
export default function Soil({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const q = ROUNDS[r.n]
  return (
    <>
      <TownStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Look into the soil!' : 'The big rain comes to the hill. What will it do to the soil? Try it!') : q.todo} hint={step === 0 ? 'Tap the green button, or plant at the dashed circles.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Hill onSaved={() => setClip(true)} />}
        {step === 0 && clip && <RootClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={210} label={q.todo}><Room floor={176} shelf={false}><Buddy p={GAURI} x={170} y={202} s={1.4} t={t} feel={r.ok ? 'happy' : 'think'} wave={r.ok} />{q.art(t)}</Room>{r.ok && <Pill x={400} y={110} w={80} fill="#16a34a" ink="#fff">Yes!</Pill>}</Stage>
            {!done && <Cards cols={2} {...r.cards(q.items.map((c) => ({ ...c, on: r.ok && c.id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
