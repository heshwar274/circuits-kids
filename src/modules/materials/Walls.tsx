import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { MeltClip } from './clips'
import { Rain, SchoolStrip } from './School'
import { Thing } from './things'
import type { Stuff } from './things'
import { MEETS } from './meet'

// 🧱 Level 3, one idea: some things dissolve in water and seem to be gone (soluble), others do not (insoluble). Stir four glasses, then
// choose a block for the wall and let the rain fall on it.

const JARS: { id: Stuff; name: string; gone?: boolean; c: string }[] = [{ id: 'salt', name: 'Salt', gone: true, c: '#ffffff' }, { id: 'sand', name: 'Sand', c: '#d9a441' }, { id: 'sugar', name: 'Sugar', gone: true, c: '#ffffff' }, { id: 'chalk', name: 'Chalk', c: '#f3f1e6' }]
const RESULTS: Result[] = [
  { rule: 'Salt and sugar dissolve', saw: 'Salt and sugar seemed to be gone. Sand and chalk were still there.', means: 'Things that dissolve in water are called soluble. The others are insoluble.' },
  { rule: 'Walls must not dissolve', saw: 'The salt block and the jaggery block got smaller in the rain. The brick stayed.', means: 'Brick is insoluble. So the walls are made of brick.' },
]
const TODO = { stir: 'Rain must not wash the walls away! What dissolves in water? Stir each glass.', pick: 'In which two glasses is it gone? Tap them!', clip: 'Is the salt really gone? Watch!' }
function Stir({ pick, onAll, onFound }: { pick: boolean; onAll: () => void; onFound: () => void }) {
  const [s, setS] = useState<Record<string, number>>({})
  const [got, setGot] = useState<string[]>([])
  const { miss } = useScore()
  const busy = Object.values(s).some((v) => v < 1)
  const t = useClock((dt) => {
    if (!busy) return
    const now = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.min(1, v + dt / 2)]))
    setS(now)
    if (Object.keys(now).length === 4 && Object.values(now).every((v) => v >= 1)) onAll()
  })
  const tap = (j: (typeof JARS)[number]) => {
    if (!pick) { sfx('stir'); return setS({ ...s, [j.id]: 0 }) }
    if (!j.gone) { thud(); return miss(j.id === 'sand' ? 'The sand lies on the bottom. It did not dissolve.' : 'The water is white, and chalk lies on the bottom. It did not dissolve.') }
    beep()
    const all = [...got, j.id]
    setGot(all)
    if (all.length === 2) { cheer(); onFound() }
  }
  return (
    <Stage w={460} h={250} label="Four glasses of water with salt, sand, sugar and chalk">
      <Room floor={186} shelf={false}>
        {JARS.map((j, i) => {
          const x = 62 + i * 112
          const k = s[j.id]
          const mixIt = k === undefined ? 0 : k
          const settle = j.gone ? 0 : ease(mixIt, 0.7, 1)
          return (
            <g key={j.id}>
              <ellipse cx={x} cy={206} rx={42} ry={7} fill="#10240f" opacity="0.15" /><path d={`M${x - 38} 86L${x - 32} 204H${x + 32}L${x + 38} 86Z`} fill="#e8f6fd" opacity="0.8" /><path d={`M${x - 36.6} 112L${x - 32} 204H${x + 32}L${x + 36.6} 112Z`} fill={j.id === 'chalk' && mixIt > 0.3 ? '#dfeaf0' : '#8fd6f7'} opacity="0.75" />
              {Array.from({ length: 22 }, (_, q) => { const a = t * 7 + q; const swirl = mixIt > 0 && mixIt < 1; const px = swirl ? x + Math.sin(a) * (8 + (q % 5) * 5) : x - 25 + ((q * 19) % 50); const low = 200 - (q % 3) * 5; const py = swirl ? mix(low, 124 + ((q * 13) % 70), 1 - settle) : low; return <circle key={q} cx={px} cy={mixIt >= 1 ? low : py} r={3.6} fill={j.c} stroke="#9fb0bf" strokeWidth="0.6" opacity={j.gone ? 1 - ease(mixIt, 0.3, 0.95) : 1} /> })}
              {k !== undefined && k < 1 && <path d={`M${x + Math.sin(t * 9) * 18} 190L${x + 14 + Math.sin(t * 9) * 8} 56`} stroke="#7b8798" strokeWidth="6" strokeLinecap="round" />}{k !== undefined && k < 1 && <Grip x={x + 14 + Math.sin(t * 9) * 8} y={60} a={-72} s={0.9} len={120} />}
              <Txt x={x} y={236} size={18}>{j.name}</Txt>
              {got.includes(j.id) && <><circle cx={x + 34} cy={80} r={13} fill="#16a34a" /><path d={`M${x + 28} 80l4 5l8 -9`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>}
              {!busy && !got.includes(j.id) && (pick || k === undefined) && <Hot x={x} y={150} r={46} label={`${pick ? 'Gone in' : 'Stir'} ${j.name.toLowerCase()}`} onTap={() => tap(j)} />}
            </g>
          )
        })}
      </Room>
    </Stage>
  )
}
const BLOCKS: { id: Stuff; name: string; c: string; line: string }[] = [{ id: 'salt', name: 'Salt block', c: '#ffffff', line: '#c5d5e4' }, { id: 'brick', name: 'Brick', c: '#d9694a', line: '#f3c9b8' }, { id: 'jaggery', name: 'Jaggery', c: '#c9862c', line: '#8f5714' }]
function Wall({ onRight }: { onRight: () => void }) {
  const [id, setId] = useState<Stuff | ''>('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const b = BLOCKS.find((x) => x.id === id)
  const good = id === 'brick'
  const t = useClock((dt) => {
    if (!id || s >= 3) return
    setS(s + dt)
    if (s + dt < 3) return
    if (good) { cheer(); return onRight() }
    thud()
    miss('The block got smaller in the rain, because it dissolves in water. Choose one that does not dissolve.')
  })
  const melt = good ? 0 : ease(s, 0.5, 3)
  return (
    <>
      <Stage w={460} h={230} label={b ? `Rain falls on a wall of ${b.name.toLowerCase()}` : 'An empty place for the wall'}>
        <Room floor={190} shelf={false}>
          <rect width={460} height={190} fill="#6f8aa3" opacity="0.85" />
          {b ? <g>{Array.from({ length: 12 }, (_, i) => { const row = Math.floor(i / 4); const w = 66 * (1 - melt * 0.45); const h = 34 * (1 - melt * 0.55); return <rect key={i} x={96 + (i % 4) * 68 + (row % 2) * 14 + (66 - w) / 2} y={196 - (row + 1) * h} width={w} height={h - 3} rx={3 + melt * 12} fill={b.c} stroke={b.line} strokeWidth="2.4" /> })}<path d={`M60 202Q230 ${202 - melt * 12} 410 202Z`} fill={b.c} opacity={melt} /></g> : <rect x={96} y={94} width={280} height={102} rx={6} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="12 9" />}
          {b && s < 3 && <Rain t={t} n={50} bottom={196} />}
        </Room>
      </Stage>
      <Cards ask={{ right: 'brick' }} disabled={!!id && (s < 3 || good)} items={BLOCKS.map((x) => ({ id: x.id, name: x.name, art: <Thing id={x.id} />, on: id === x.id }))} onPick={(x) => { sfx('rain'); setId(x as Stuff); setS(0) }} />
    </>
  )
}
export default function Walls({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('stir')
  return (
    <>
      <SchoolStrip at={2} />
      <Coach meet={{ 0: MEETS.melt }} step={step} steps={2} todo={step === 0 ? TODO[part] : 'Choose a block for the walls. Then the rain falls on it.'} hint={step === 0 ? 'Tap the dashed circles.' : 'Salt and jaggery taste in water because they dissolve.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Stir pick={part === 'pick'} onAll={() => setPart('pick')} onFound={() => setTimeout(() => setPart('clip'), 1300)} />}
        {step === 0 && part === 'clip' && <MeltClip onEnd={() => finish(0)} />}
        {step === 1 && <Wall onRight={() => finish(1)} />}
      </Coach>
    </>
  )
}
