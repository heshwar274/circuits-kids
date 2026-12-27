import { useState } from 'react'
import type { ReactNode } from 'react'
import { Paint, Tree } from '../art/Nature'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { beep, cheer, click, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { TreeClip } from './clips'
import { Stump, TownStrip } from './parts'

// 🌳 Level 1, one idea: we take everything from nature, so take only what grows back. Find out where things in a room come from; then
// lead the forest for 50 years with one of three plans.

const RESULTS: Result[] = [
  { rule: 'Everything comes from nature', saw: 'The table, the shirt, the pot and even the plastic bucket came from nature.', means: 'Trees, water, air, soil, rocks, coal and oil are called natural resources.' },
  { rule: 'Take only what grows back', saw: 'You cut 3 trees and planted 3. After 50 years the forest was still full.', means: 'So there is wood for you and for the people after you. This is called sustainable use.' },
]
const THINGS: { x: number; y: number; name: string; from: string; w: number; art: ReactNode }[] = [
  { x: 96, y: 196, name: 'table', from: 'from a tree', w: 122, art: <g><rect x={-46} y={-34} width={92} height={10} rx={3} fill="#a8764a" /><path d="M-38 -24V24M38 -24V24" stroke="#8a5a33" strokeWidth="8" /></g> },
  { x: 214, y: 116, name: 'shirt', from: 'from a cotton plant', w: 190, art: <path d="M-16 -30L-42 -16L-34 4L-24 0V34H24V0L34 4L42 -16L16 -30Q0 -18 -16 -30Z" fill="#38a3e8" /> },
  { x: 318, y: 206, name: 'pot', from: 'from a rock', w: 122, art: <g><path d="M-32 -20V10Q-32 20 -22 20H22Q32 20 32 10V-20Z" fill="url(#i2-steel)" /><path d="M-40 -14H-32M32 -14H40" stroke="#7b8798" strokeWidth="7" strokeLinecap="round" /></g> },
  { x: 410, y: 206, name: 'bucket', from: 'from oil in the ground', w: 214, art: <g><path d="M-28 -24H28L21 22H-21Z" fill="#e11d74" /><path d="M-28 -24Q0 -62 28 -24" stroke="#94a3b8" strokeWidth="4" fill="none" /></g> },
]
function Find({ onAll }: { onAll: () => void }) {
  const [seen, setSeen] = useState<number[]>([])
  const last = seen[seen.length - 1]
  return (
    <>
      <Stage w={460} h={262} label={`${seen.length} of 4 things are found`}>
        <Room shelf={false}>{THINGS.map((q, i) => <g key={q.name}><g transform={`translate(${q.x} ${q.y})`}>{q.art}{seen.includes(i) && <g transform="translate(26 -30)"><circle r={12} fill="#16a34a" /><path d="M-5 0l4 5l7 -9" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g>}</g>{!seen.includes(i) && <Hot x={q.x} y={q.y - 6} r={40} label={`Where is the ${q.name} from?`} onTap={() => { click(); setSeen([...seen, i]); if (seen.length === 3) cheer(); else beep() }} />}</g>)}{last !== undefined && <Pill x={300} y={42} w={THINGS[last].w} fill="#ffd23f">{THINGS[last].from}</Pill>}</Room>
      </Stage>
      {seen.length === 4 && <Go onClick={onAll}>🌍 All of it from nature!</Go>}
    </>
  )
}
const PLANS = [
  { id: 'all', name: 'Cut them all now', cut: 12, plant: 0, wrong: 'A lot of wood, but only one time! Then the forest is gone.' },
  { id: 'half', name: 'Cut 3, plant none', cut: 3, plant: 0, wrong: 'It took a little longer, but the forest is gone too. Nothing grew back.' },
  { id: 'both', name: 'Cut 3, plant 3', cut: 3, plant: 3, wrong: '' },
]
const at = (i: number) => [44 + (i % 6) * 74 + (i > 5 ? 20 : 0), i > 5 ? 226 : 178]
function Lead({ onRight }: { onRight: () => void }) {
  const [id, setId] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const p = PLANS.find((x) => x.id === id)
  useClock((dt) => {
    if (!p || s >= 5) return
    if (Math.floor(s) !== Math.floor(s + dt)) click()
    setS(s + dt)
    if (s + dt < 5) return
    if (!p.wrong) { cheer(); return setTimeout(onRight, 1000) }
    thud()
    miss(p.wrong)
  })
  const ten = Math.min(5, Math.floor(s)) // how many times ten years are over
  const inTen = ease(s % 1, 0.1, 0.9)
  return (
    <>
      <Stage w={460} h={250} label={p ? `${p.name}: year ${ten * 10}` : 'A forest with 12 trees'}>
        <Paint /><rect width={460} height={250} fill="url(#i2-day)" /><path d="M0 150Q120 100 240 140T460 126V250H0Z" fill="#8ecb8f" /><rect y={150} width={460} height={100} fill="url(#i2-green)" />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(i)
          if (!p) return <Tree key={i} x={x} y={y} grow={0.85} neem={i % 3 === 0} />
          const turn = Math.floor(i / 3) // in which ten years this group is cut (with 12 at once: the first)
          const mine = p.cut === 12 ? 0 : turn
          const gone = s > mine + 0.4
          const g = p.plant && gone ? mix(0.12, 0.85, Math.min(1, (s - mine - 0.5) / 2)) : 0
          return gone ? <g key={i}><Stump x={x - (g ? 14 : 0)} y={y} />{g > 0 && <Tree x={x} y={y} grow={g} neem={i % 3 === 0} />}</g> : <Tree key={i} x={x} y={y} grow={0.85} neem={i % 3 === 0} sway={s > mine && s < 5 ? Math.sin(inTen * 20) * 5 : 0} />
        })}
        {p && <Pill x={230} y={34} w={106} fill="#ffd23f">{`year ${Math.min(50, Math.round(s * 10))}`}</Pill>}
      </Stage>
      <Cards ask={{ right: 'both' }} disabled={!!p && (s < 5 || !p.wrong)} items={PLANS.map((x) => ({ id: x.id, name: x.name, on: id === x.id, art: <g><path d="M-30 14L-8 -14" stroke="#8a5a33" strokeWidth="6" strokeLinecap="round" /><path d="M-14 -22Q4 -24 6 -8L-6 -4Z" fill="#94a3b8" /><g transform="translate(20 20)">{x.plant ? <Tree x={0} y={0} grow={0.42} /> : <path d="M-10 -26L10 -6M10 -26L-10 -6" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" />}</g></g> }))} onPick={(x) => { click(); setId(x); setS(0) }} />
    </>
  )
}
export default function Forest({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  return (
    <>
      <TownStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Where do these things come from? Tap each one!' : clip ? 'How long does a tree need? Watch!' : 'The village needs wood for 50 years. Which plan do you take?'} hint={step === 0 ? 'Tap the dashed circles, then the green button.' : 'What is left for the children after 50 years?'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Find onAll={() => finish(0)} />}
        {step === 1 && clip && <TreeClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Lead onRight={() => finish(1)} />}
      </Coach>
    </>
  )
}
