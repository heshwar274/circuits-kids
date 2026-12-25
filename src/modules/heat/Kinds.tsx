import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { cheer, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { ARIF, DAD } from './cast'
import { TwoClip } from './clips'
import { Bed, Bowl, Clinic, Digital, Glass, NightStrip } from './parts'

// 🍲 Level 4, one idea: two thermometers for two kinds of jobs. Choose for four things; then hold the laboratory thermometer in the right
// way in the water for Mini's cool cloth.

const RESULTS: Result[] = [
  { rule: 'Body: clinical · Other things: laboratory', saw: 'Soup is too hot for the clinical thermometer, and ice is too cold.', means: 'The clinical one shows only 35 to 42 degrees, because a body is never hotter or colder.' },
  { rule: 'In the water, not on the bottom', saw: 'The bulb was in the water all around, and it did not touch the bowl.', means: 'Water of 28 degrees is good for the cloth. Read it while the bulb is still in the water!' },
]
const ROUNDS: { todo: string; right: string; wrong: string; name: string; v: string; draw: (t: number) => ReactNode }[] = [
  { todo: 'How hot is Mini now? Which thermometer do you take?', right: 'clinical', wrong: 'This is a body. The clinical thermometer is made for it.', name: 'Mini', v: '39.0 °C', draw: (t) => <Bed x={110} y={216} t={t} s={1.15} hot /> },
  { todo: 'Mum brings hot soup. Is it too hot for Mini?', right: 'lab', wrong: 'Soup can have 70 degrees. The clinical one stops at 42.', name: 'Soup', v: '70 °C', draw: (t) => <Bowl x={230} y={138} w={170} c="#f0a04a" steam t={t} /> },
  { todo: 'How cold is the ice water?', right: 'lab', wrong: 'Ice water has about 0 degrees. The clinical one begins at 35.', name: 'Ice water', v: '0 °C', draw: () => <Bowl x={230} y={138} w={170} c="#5fb7ec" ice /> },
  { todo: 'Dad does not feel well too. Does he have fever?', right: 'clinical', wrong: 'Dad is a person. Take the one for the body.', name: 'Dad', v: '37.1 °C', draw: (t) => <Buddy p={DAD} x={230} y={218} s={1.6} t={t} feel="tired" /> },
]
const TYPES = [
  { id: 'clinical', name: 'Clinical', sub: '35 to 42 °C', art: <Digital x={-33} y={0} s={0.48} shows="" /> },
  { id: 'lab', name: 'Laboratory', sub: '−10 to 110 °C', art: <g transform="rotate(72)"><rect x={-5} y={-32} width={10} height={54} rx={5} fill="#fff" stroke="#94a3b8" strokeWidth="2" /><path d="M0 22V-8" stroke="#e11d48" strokeWidth="3" /><circle cy={25} r={7} fill="#e11d48" /></g> },
]
const WAYS = [{ x: 82, y: 196, wrong: 'The bulb touches the bottom. Then you measure the bowl, not only the water.' }, { x: 230, y: 168, wrong: '' }, { x: 378, y: 108, wrong: 'The bulb is in the air! It does not touch the water at all.' }]
function Hold({ onRight }: { onRight: () => void }) {
  const [ok, setOk] = useState(0)
  const { miss } = useScore()
  useClock((dt) => { if (ok) { if (ok < 2.4 && ok + dt >= 2.4) onRight(); setOk(ok + dt) } })
  return (
    <Stage w={460} h={262} label="Three ways to hold a thermometer in a glass bowl of water">
      <Clinic floor={214} bare>
        {WAYS.map((w, i) => (
          <g key={w.x}><path d={`M${w.x - 62} 120V196Q${w.x - 62} 212 ${w.x - 46} 212H${w.x + 46}Q${w.x + 62} 212 ${w.x + 62} 196V120`} fill="#eaf6fc" opacity="0.7" /><path d={`M${w.x - 60} 134H${w.x + 60}V196Q${w.x + 60} 210 ${w.x + 46} 210H${w.x - 46}Q${w.x - 60} 210 ${w.x - 60} 196Z`} fill="#6cc3ef" opacity="0.7" /><path d={`M${w.x - 62} 116V196Q${w.x - 62} 212 ${w.x - 46} 212H${w.x + 46}Q${w.x + 62} 212 ${w.x + 62} 196V116`} fill="none" stroke="#7fb0cc" strokeWidth="4" />
            <Glass x={w.x} y={w.y} h={58} lo={0} hi={50} every={10} big={9} at={i === 1 ? 20 + 8 * ease(ok, 0, 1.4) : 22} w={16} />
            <circle cx={w.x} cy={236} r={16} fill={i === 1 && ok ? '#16a34a' : '#fff'} /><Txt x={w.x} y={243} size={19} fill={i === 1 && ok ? '#fff' : '#334155'}>{i + 1}</Txt>
            {!ok && <Hot x={w.x} y={w.y} r={36} label={`Way ${i + 1}`} onTap={() => { if (w.wrong) { thud(); return miss(w.wrong) } cheer(); setOk(0.01) }} />}
          </g>
        ))}
        {ok > 1.4 && <g><rect x={180} y={8} width={100} height={34} rx={17} fill="#16a34a" /><Txt x={230} y={32} size={20} fill="#fff">28 °C</Txt></g>}
      </Clinic>
    </Stage>
  )
}
export default function Kinds({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(0), 1500)
  const q = ROUNDS[r.n]
  return (
    <>
      <NightStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'The clinic has two thermometers. Watch!' : q.todo) : 'Mini gets a cool wet cloth. Which way measures the water right?'} hint={step === 0 ? q.wrong : 'The bulb must be in the water and must not touch the bowl.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && clip && <TwoClip onEnd={() => setClip(false)} />}
        {step === 0 && !clip && (
          <>
            <Stage w={460} h={236} label={q.todo}><Clinic>{q.draw(t)}<Buddy p={ARIF} x={420} y={228} s={1.15} t={t} feel="think" />{r.ok && <g><rect x={306} y={14} width={140} height={40} rx={20} fill="#16a34a" /><Txt x={376} y={42} size={22} fill="#fff">{q.v}</Txt></g>}</Clinic></Stage>
            {!done && <Cards cols={2} disabled={r.ok} items={TYPES.map((x) => ({ ...x, on: r.ok && x.id === q.right }))} onPick={r.pick} />}
          </>
        )}
        {step === 1 && <Hold onRight={() => finish(1)} />}
      </Coach>
    </>
  )
}
