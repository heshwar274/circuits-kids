import { useState } from 'react'
import type { ReactNode } from 'react'
import { Bubble } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { beep, cheer, click, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { SignsClip } from './clips'
import { Garden, GardenStrip, Pot, Puppy, Sprout } from './parts'

// 🔍 Level 1, one idea: living things grow and change by themselves. Let a year go by over four things, find the living ones; then use
// the signs of life on tricky ones.

const RESULTS: Result[] = [
  { rule: 'Living things grow', saw: 'After one year the puppy and the plant were big. The stone and the robot dog were the same.', means: 'Living things eat, grow, breathe, feel and have babies. The robot moves, but it does none of this.' },
  { rule: 'Moving is not enough', saw: 'A car moves, but it is not alive. A tree cannot walk, but it is alive.', means: 'Ask more questions: does it eat? Does it grow? Can it have babies?' },
]
const TODO = { year: 'Which of these are alive? Let one year go by and look!', pick: 'What grew all by itself? Tap the two living things.', clip: 'Watch what living things do.' }
const THINGS = [{ name: 'Puppy', live: true, wrong: '' }, { name: 'Stone', wrong: 'The stone is the same as one year ago. It did not grow.' }, { name: 'Robot dog', wrong: 'It moves with a battery. But it did not grow at all.' }, { name: 'Plant', live: true, wrong: '' }]
function Year({ pick, onYear, onFound }: { pick: boolean; onYear: () => void; onFound: () => void }) {
  const [s, setS] = useState(0)
  const [got, setGot] = useState<number[]>([])
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!s || s >= 4) return
    if (s + dt >= 4) { beep(); onYear() }
    setS(s + dt)
  })
  const g = ease(s, 0.4, 3.8)
  const month = Math.min(12, Math.floor(s * 3))
  const night = s > 0 && s < 4 ? (Math.sin(s * 9) > 0.3 ? 0.28 : 0) : 0
  const tap = (i: number) => {
    const q = THINGS[i]
    if (!q.live) { thud(); return miss(q.wrong) }
    click()
    const all = [...got, i]
    setGot(all)
    if (all.length === 2) { cheer(); onFound() }
  }
  return (
    <>
      <Stage w={460} h={262} label={`A puppy, a stone, a robot dog and a plant. ${s ? `Month ${month}` : ''}`}>
        <Garden>
          <Puppy x={70} y={220} s={mix(0.68, 1.35, g)} t={t} /><path d="M146 220Q146 188 176 184Q208 186 208 220Z" fill="#8b97a6" /><path d="M158 204q8 -12 20 -12" stroke="#fff" strokeWidth="4" fill="none" opacity="0.5" strokeLinecap="round" /><Puppy x={290} y={220} s={0.9} t={t} robot /><Pot x={404} y={222} s={0.95} wet /><Sprout x={404} y={166} k={mix(0.3, 1, g)} s={mix(0.7, 1.35, g)} />
          {night > 0 && <rect width={460} height={262} fill="#0b1836" opacity={night} />}
          {THINGS.map((q, i) => { const x = [66, 178, 286, 404][i]; return <g key={q.name}><Txt x={x} y={246} size={17}>{q.name}</Txt>{got.includes(i) && <><circle cx={x + 34} cy={106} r={13} fill="#16a34a" /><path d={`M${x + 28} 106l4 5l8 -9`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>}{pick && !got.includes(i) && <Hot x={x} y={184} r={44} label={`${q.name} is alive`} onTap={() => tap(i)} />}</g> })}
          {s > 0 && <Pill x={230} y={32} w={118} fill="#ffd23f">{`month ${month}`}</Pill>}
        </Garden>
      </Stage>
      {!s && <Go onClick={() => setS(0.01)}>⏩ One year goes by</Go>}
    </>
  )
}
const ROUNDS: { todo: string; right: string; wrong: string; ok: string; art: (t: number) => ReactNode }[] = [
  { todo: 'A car drives fast. Is it alive?', right: 'no', wrong: 'It needs a driver and petrol. And a small car never becomes a big car.', ok: 'It never grows.', art: (t) => <g transform={`translate(${230 + Math.sin(t) * 60} 200)`}><path d="M-60 0V-26Q-58 -34 -44 -34L-26 -58H22L44 -34Q62 -32 62 -20V0Z" fill="#e11d48" /><path d="M-32 -36L-20 -52H-2V-36ZM6 -52H18L32 -36H6Z" fill="#dff3ff" /><circle cx={-34} r={13} fill="#1f2937" /><circle cx={36} r={13} fill="#1f2937" /></g> },
  { todo: 'A big tree never walks. Is it alive?', right: 'yes', wrong: 'It was small and it grew. It drinks water, and it makes seeds.', ok: 'It grew from a seed.', art: () => <g><rect x={218} y={120} width={24} height={88} fill="#8a5a33" /><circle cx={194} cy={106} r={40} fill="#3f9a2b" /><circle cx={266} cy={106} r={40} fill="#4ea62b" /><circle cx={230} cy={76} r={44} fill="#5fbd38" /></g> },
  { todo: 'Fire gets bigger and bigger. Is it alive?', right: 'no', wrong: 'Fire gets bigger, but it has no babies and no body. It cannot feel.', ok: 'It has no body.', art: (t) => <g>{[-34, 0, 34].map((a, i) => <path key={a} d={`M${230 + a - 22} 208Q${230 + a - 22} 160 ${230 + a} ${112 - Math.sin(t * 6 + i) * 12 - (i === 1 ? 20 : 0)}Q${230 + a + 22} 160 ${230 + a + 22} 208Z`} fill={i === 1 ? '#ffd23f' : '#ff8a2a'} />)}</g> },
  { todo: 'And the dry seed in the tin? It becomes a plant!', right: 'yes', wrong: 'A stone never becomes a plant. The seed can grow, it only waits.', ok: 'It only sleeps!', art: () => <g><ellipse cx={230} cy={160} rx={62} ry={46} fill="#6b4423" /><ellipse cx={208} cy={142} rx={20} ry={12} fill="#fff" opacity="0.35" /></g> },
]
export default function Alive({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('year')
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1), 1600)
  const q = ROUNDS[r.n]
  return (
    <>
      <GardenStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : q.todo} hint={step === 0 ? 'Compare before and after one year.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Year pick={part === 'pick'} onYear={() => setPart('pick')} onFound={() => setTimeout(() => setPart('clip'), 1200)} />}
        {step === 0 && part === 'clip' && <SignsClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={230} label={q.todo}><Garden>{q.art(t)}{r.ok && <Bubble x={90} y={62} text={q.ok} w={164} />}</Garden></Stage>
            {!done && <Cards cols={2} disabled={r.ok} items={[{ id: 'yes', name: 'Yes, alive', art: <path d="M0 22Q-30 0 -20 -16Q-8 -26 0 -10Q8 -26 20 -16Q30 0 0 22Z" fill="#16a34a" />, on: r.ok && q.right === 'yes' }, { id: 'no', name: 'No, not alive', art: <path d="M-26 20Q-26 -16 4 -18Q28 -16 28 20Z" fill="#8b97a6" />, on: r.ok && q.right === 'no' }]} onPick={r.pick} />}
          </>
        )}
      </Coach>
    </>
  )
}
