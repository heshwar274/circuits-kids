import { useState } from 'react'
import { Food } from '../art/Food'
import type { FoodId } from '../art/Food'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Duel from '../game/Duel'
import type { Round } from '../game/Duel'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { Gut as GutView, GUT } from './Body'
import { GutClip } from './clips'
import { TeamStrip } from './TeamStrip'
import { MEETS } from './meet'

// 💧 Level 4, one idea: fibre and water move food through the body. Meera's stomach hurts; the student looks inside and gives
// her food and water until it moves. Then: which of two foods has more fibre?

const TRAY: { id: FoodId; name: string; kind?: 'fibre' | 'water' }[] = [
  { id: 'apple', name: 'Apple', kind: 'fibre' }, { id: 'chips', name: 'Chips' }, { id: 'water', name: 'Water', kind: 'water' },
  { id: 'cola', name: 'Cola' }, { id: 'leaves', name: 'Green sabzi', kind: 'fibre' }, { id: 'biscuit', name: 'Biscuits' },
]
const TODO = { look: 'Meera cannot run. Her stomach hurts! The food is stuck. Give her what helps.', dry: 'Better! But it is still too dry. What else does she need?', fibre: 'Wet now, but still hard. What else does she need?', clip: 'Watch why it hurt.' }
const ROUNDS: Round[] = [
  { a: { name: 'Apple', art: <Food id="apple" x={0} y={0} />, value: 0.6 }, b: { name: 'Apple juice', art: <Food id="juice" x={0} y={0} />, value: 0.06 }, text: 'The whole fruit has the fibre. Juice has nearly none.' },
  { a: { name: 'White bread', art: <Food id="bread" x={0} y={0} />, value: 0.25 }, b: { name: 'Ragi roti', art: <Food id="ragi" x={0} y={0} />, value: 0.9 }, text: 'Ragi is a whole grain. It keeps its fibre.' },
  { a: { name: 'Chana', art: <Food id="chana" x={0} y={0} />, value: 0.85 }, b: { name: 'Biscuits', art: <Food id="biscuit" x={0} y={0} />, value: 0.2 }, text: 'Chana has much more fibre than biscuits.' },
]
const RESULTS: Result[] = [
  { rule: 'Fibre + water keep food moving', saw: 'With fruit, sabzi and water, the food went all the way through.', means: 'Fibre is also called roughage. It gives no energy, but it moves food through the body.' },
  { rule: 'Whole foods have more fibre', saw: 'Whole fruit, whole grain and chana had more fibre.', means: 'Eat fruits, vegetables and whole grains. And drink enough water every day.' },
]

export default function Gut({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [fibre, setFibre] = useState(0)
  const [water, setWater] = useState(0)
  const [at, setAt] = useState(0.36)
  const [clip, setClip] = useState(false)
  const [path, setPath] = useState<SVGPathElement | null>(null)
  const { miss } = useScore()
  const soft = (Math.min(fibre, 2) + Math.min(water, 2)) / 4
  const goal = 0.36 + Math.min(0.24, soft * 0.32) + (soft === 1 ? 0.4 : 0)
  const t = useClock((dt) => {
    if (at >= goal) return
    const n = Math.min(goal, at + dt * 0.2)
    setAt(n)
    if (n < 1) return
    cheer()
    setTimeout(() => setClip(true), 1500)
  })
  const give = (id: string) => {
    const f = TRAY.find((x) => x.id === id)!
    if (!f.kind) {
      thud()
      const why = `${f.name} did not help. It has very little fibre.`
      miss(why)
      return
    }
    sfx('gulp')
    if (f.kind === 'fibre') setFibre(fibre + 1)
    else setWater(water + 1)
  }
  const now = clip ? 'clip' : fibre >= 2 && water < 2 ? 'dry' : water >= 2 && fibre < 2 ? 'fibre' : 'look'
  return (
    <>
      <TeamStrip at={3} />
      <Coach meet={{ 0: MEETS.fibre }} step={step} steps={2} todo={step === 0 ? TODO[now] : 'Which one has more fibre? Tap it!'} hint={step === 0 ? 'She needs fruit or sabzi two times, and water two times.' : 'Whole foods keep their fibre.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && (
          <>
            <Stage w={460} h={250} label="Inside Meera: the way of the food from the mouth to the end">
              <Paint /><path ref={setPath} d={GUT} fill="none" /><GutView path={path} at={at + (soft < 1 && at >= goal ? Math.sin(t * 8) * 0.003 : 0)} soft={soft} t={t} />
              {([['Fibre', fibre, '#22a34a', 60], ['Water', water, '#2390cc', 150]] as const).map(([name, n, c, y]) => <g key={name}><Txt x={414} y={y} size={18} fill={c}>{name}</Txt>{[0, 1].map((i) => <circle key={i} cx={398 + i * 32} cy={y + 22} r={12} fill={n > i ? c : '#fff'} stroke={c} strokeWidth="3" />)}</g>)}
              <Txt x={44} y={146} size={18} fill={soft < 1 ? '#c81e4b' : '#15803d'}>{soft < 1 ? 'stuck!' : 'moving!'}</Txt>
            </Stage>
            <Cards items={TRAY.map((f) => ({ id: f.id, name: f.name, art: <Food id={f.id} x={0} y={-2} /> }))} disabled={soft === 1} onPick={give} />
          </>
        )}
        {step === 0 && clip && <GutClip onEnd={() => finish(0)} />}
        {step === 1 && !done && <Duel rounds={ROUNDS} bar="fibre" onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
