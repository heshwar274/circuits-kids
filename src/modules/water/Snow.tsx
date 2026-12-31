import { useState } from 'react'
import { Country } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { RiverClip } from './clips'
import { Bindu, DropStrip } from './parts'
import { MEETS } from './meet'

// 🏔️ Level 4, one idea: freezing and melting in nature. Three places under one cloud: where does it snow? Then name the four changes by
// what happens to Bindu.

const RESULTS: Result[] = [
  { rule: 'Below 0 °C: snow!', saw: 'On the high mountain it has minus 5 degrees. There the rain became snow.', means: 'In summer the snow melts and fills the rivers, like the Ganga. So they have water even without rain.' },
  { rule: 'Freeze ⇄ melt', saw: 'You named four changes: melting, freezing, evaporation and condensation.', means: 'Two need heat: melting and evaporation. Two need cold: freezing and condensation.' },
]
const PLACES = [{ id: 'sea', name: 'Sea', deg: 28, x: 74, y: 186, wrong: 'At the sea it has 28 degrees. The drops stay water: rain.' }, { id: 'hill', name: 'Hill', deg: 12, x: 206, y: 140, wrong: 'On the hill it has 12 degrees. That is cold, but not below zero: rain.' }, { id: 'peak', name: 'Peak', deg: -5, x: 366, y: 74, wrong: '' }]
function Where({ onSnow }: { onSnow: () => void }) {
  const [at, setAt] = useState(-1)
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (at < 0) return
    if (s < 2.4 && s + dt >= 2.4) {
      if (at === 2) { cheer(); setTimeout(onSnow, 900) } else { thud(); miss(PLACES[at].wrong) }
    }
    setS(s + dt)
  })
  const p = PLACES[at]
  const cx = p ? p.x : 206
  const busy = at >= 0 && s < 2.4
  return (
    <Stage w={460} h={270} label="A cloud over the sea, a hill and a high mountain">
      <Country ground={210} houses={false} mood={at === 2 ? 'grey' : 'day'}>
        <path d="M250 214L366 56L470 200V214Z" fill="#7388a3" /><path d="M366 56L328 108L350 100L366 118L384 98L404 108Z" fill="#fff" /><path d="M120 216Q206 90 292 216Z" fill="#6fa86a" /><path d="M-60 188Q-20 180 20 188T100 188T146 190V290H-60Z" fill="#3f9fd8" />
        {PLACES.map((q, i) => <g key={q.id}><Pill x={q.x} y={q.y + (i === 2 ? 72 : i === 1 ? 44 : 40)} w={88}>{at === i || s > 0 && at === i ? `${q.deg} °C` : q.name}</Pill>{!busy && !(at === 2) && <Hot x={q.x} y={q.y + (i === 0 ? 8 : 10)} r={34} label={`The cloud goes to the ${q.name.toLowerCase()}`} onTap={() => { sfx('wind'); setAt(i); setS(0) }} />}</g>)}
        {p && Array.from({ length: 16 }, (_, i) => { const f = (t * (at === 2 ? 0.5 : 1.3) + i / 16) % 1; const x = cx - 44 + ((i * 0.618) % 1) * 88; const y = mix(at === 2 ? 58 : 40, p.y + 24, f); return at === 2 ? <circle key={i} cx={x + Math.sin(t * 3 + i) * 6} cy={y} r={3.8} fill="#fff" /> : <path key={i} d={`M${x} ${y}v9`} stroke="#2f86c4" strokeWidth="3.4" strokeLinecap="round" /> })}
        <g transform={`translate(${cx} ${at === 2 ? 40 : 28})`}><g fill={at < 0 ? '#fff' : '#dbe3ec'}><circle cx={-32} r={22} /><circle r={30} cy={-8} /><circle cx={32} r={22} /><rect x={-52} y={-2} width={104} height={24} rx={12} /></g><Bindu x={0} y={2} s={0.62} t={t} as={at === 2 && s > 1 ? 'ice' : 'water'} feel={at === 2 ? 'wow' : 'happy'} /></g>
      </Country>
    </Stage>
  )
}
type As = 'ice' | 'water' | 'vapour'
const ROUNDS: { todo: string; right: string; wrong: string; a: As; b: As }[] = [
  { todo: 'Ice cream drips in the sun. Ice becomes water. What is it?', right: 'melt', wrong: 'Ice gets warm and becomes water. What does ice cream do in your hand?', a: 'ice', b: 'water' },
  { todo: 'A wet floor gets dry. Water becomes vapour. What is it?', right: 'evap', wrong: 'It is like the puddle: the bits jump into the air.', a: 'water', b: 'vapour' },
  { todo: 'Water goes into the freezer and becomes ice. What is it?', right: 'freeze', wrong: 'It gets very cold and hard. The name is like freezer.', a: 'water', b: 'ice' },
  { todo: 'A cold mirror gets wet in the bathroom. Vapour becomes water. What is it?', right: 'cond', wrong: 'It is like the cold juice glass: water out of the air.', a: 'vapour', b: 'water' },
]
const NAMES: [string, string, As, As][] = [['melt', 'Melting', 'ice', 'water'], ['freeze', 'Freezing', 'water', 'ice'], ['evap', 'Evaporation', 'water', 'vapour'], ['cond', 'Condensation', 'vapour', 'water']]
export default function Snow({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1), 1500)
  const q = ROUNDS[r.n]
  return (
    <>
      <DropStrip at={3} />
      <Coach meet={{ 1: MEETS.names }} step={step} steps={2} todo={step === 0 ? (clip ? 'What does the mountain do with the snow? Watch!' : 'Bindu sits in the cloud. Where does it fall as snow? Tap the place!') : q.todo} hint={step === 0 ? 'Water freezes below zero degrees. Where is it coldest?' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Where onSnow={() => setClip(true)} />}
        {step === 0 && clip && <RiverClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={150} label={q.todo}><Country ground={196} houses={false} cam={[230, 150, 1]}><Bindu x={120} y={98} s={1.4} t={t} as={q.a} /><path d="M196 98H264M246 80L266 98L246 116" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Bindu x={340} y={98} s={1.4} t={t + 1} as={q.b} /></Country></Stage>
            {!done && <Cards cols={2} {...r.cards(NAMES.map(([id, name, a, b]) => ({ id, name, on: r.ok && q.right === id, art: <g><Bindu x={-34} y={0} s={0.62} as={a} /><path d="M-10 0H8M2 -6L9 0L2 6" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" /><Bindu x={34} y={0} s={0.62} as={b} /></g> })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
