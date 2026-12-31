import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { crew } from './cast'
import { VeinClip } from './clips'
import { Buddy } from '../art/Creatures'
import { IslandStrip } from './Island'
import { Leaf, Paint, Roots } from '../art/Nature'
import { MEETS } from './meet'

// 🍃 Level 3, one idea: the lines on a leaf tell you its roots. The wind has buried the plants in sand; you dig under two
// leaves and compare. Then you read three leaves and choose the right hole.

const RESULTS: Result[] = [
  { rule: 'Web: one long root · Lines: many thin roots', saw: 'You looked under two leaves. The leaf with a web had one long root. The leaf with lines had many thin roots.', means: 'The lines on a leaf are called veins. A web is called reticulate venation. Lines side by side are called parallel venation.' },
  { rule: 'The leaf tells you the roots', saw: 'You looked at three leaves and saved all three plants.', means: 'Look at a leaf, and you know the roots without digging.' },
]

const G = 146
const Sand = ({ h, t }: { h: number; t: number }) => (
  <g>
    <Paint />
    <rect width={460} height={G + 8} fill="url(#i2-day)" /><circle cx={420} cy={34} r={18} fill="url(#i2-sun)" />
    <path d={`M0 ${G - 18}Q100 ${G - 44} 210 ${G - 14}T460 ${G - 26}V${G + 10}H0Z`} fill="#f6d795" opacity="0.7" />
    <path d={`M0 ${G}Q115 ${G - 7} 230 ${G}T460 ${G}V${h}H0Z`} fill="url(#i2-sand)" />
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 71 + 20) % 460} cy={G + 16 + ((i * 37) % (h - G - 20))} r={1.8} fill="#c9974a" opacity="0.6" />)}
    {[0, 1, 2].map((i) => { const x = ((t * 60 + i * 190) % 560) - 60; return <path key={i} d={`M${x} ${G - 10 - i * 12}q16 -5 32 0`} stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" /> })}
  </g>
)
// an open hole; d: how far it is dug, 0 to 1
const Hole = ({ x, kind, d }: { x: number; kind: 'deep' | 'wide'; d: number }) => (
  <path d={kind === 'deep' ? `M${x - 34} ${G - 1}H${x + 34}L${x + 20} ${G + 96 * d}Q${x} ${G + 112 * d} ${x - 20} ${G + 96 * d}Z` : `M${x - 92} ${G - 1}H${x + 92}Q${x + 78} ${G + 60 * d} ${x + 40} ${G + 62 * d}H${x - 40}Q${x - 78} ${G + 60 * d} ${x - 92} ${G - 1}Z`} fill="#8a5a2f" opacity="0.92" />
)

const TWO = [{ kind: 'net' as const, x: 122, leaf: 'a web', root: 'one long root' }, { kind: 'lines' as const, x: 338, leaf: 'lines', root: 'many thin roots' }]
function Dig({ onBoth }: { onBoth: () => void }) {
  const [open, setOpen] = useState([0, 0]) // seconds since it was opened; 0 = closed
  const [t, setT] = useState(0)
  useFrames((dt) => {
    setT(t + dt)
    if (open.some((o) => o > 0 && o < 2)) setOpen(open.map((o) => (o > 0 ? o + dt : 0)))
  })
  const dig = (i: number) => {
    if (open[i]) return
    sfx('dig')
    const all = open.map((o, k) => (k === i ? 0.01 : o))
    setOpen(all)
    if (all.every((o) => o > 0)) onBoth()
  }
  return (
    <Stage w={460} h={270} label="Two leaves in the sand. Dig to see their roots">
      <Sand h={270} t={t} />
      {TWO.map((p, i) => {
        const d = ease(open[i], 0, 0.7)
        return (
          <g key={p.kind}>
            {open[i] > 0 && <><Hole x={p.x} kind={i ? 'wide' : 'deep'} d={d} /><Roots x={p.x} y={G} kind={i ? 'fibrous' : 'tap'} s={i ? 1.4 : 0.9} grow={ease(open[i], 0.4, 1.4)} color="#fbe5bf" /></>}
            <path d={`M${p.x} ${G + 2}V${G - 26}`} stroke="#3f9f3c" strokeWidth="4.5" />
            <Leaf x={p.x} y={G - 76} kind={p.kind} s={1.05} />
            <Txt x={p.x + (i ? -34 : 42)} y={48} size={20} anchor={i ? 'end' : 'start'} fill="#14532d">{p.leaf}</Txt>
            {open[i] > 1 ? <g><rect x={p.x - 82} y={234} width={164} height={32} rx={16} fill="#fff" /><Txt x={p.x} y={256} size={18} fill="#7a4418">{p.root}</Txt></g>
              : !open[i] && <><Txt x={p.x} y={G + 46} size={19} fill="#7a4418">dig</Txt><Hot x={p.x} y={G + 40} r={34} label={`Dig under leaf ${i + 1}`} onTap={() => dig(i)} /></>}
          </g>
        )
      })}
    </Stage>
  )
}

type HoleKind = 'deep' | 'wide'
const BURIED: { name: string; kind: 'net' | 'lines' }[] = [{ name: 'Maize', kind: 'lines' }, { name: 'Mango', kind: 'net' }, { name: 'Banana', kind: 'lines' }]
const FITS = { net: 'deep', lines: 'wide' } as const
const WHY = { net: 'This leaf has a web. It has one long root, so it needs a deep hole.', lines: 'This leaf has lines side by side. It has many thin roots, so it needs a wide hole.' }
function Rescue({ onAll }: { onAll: () => void }) {
  const [now, setNow] = useState(0)
  const [hole, setHole] = useState<HoleKind | null>(null)
  const [k, setK] = useState(0) // seconds since the digging began
  const [t, setT] = useState(0)
  const { miss } = useScore()
  const plant = BURIED[now]
  const right = hole === FITS[plant.kind]
  useFrames((dt) => {
    setT(t + dt)
    if (!hole || k >= 2.6) return
    const n = k + dt
    setK(n)
    if (k < 0.9 && n >= 0.9) {
      if (right) cheer()
      else {
        thud()
        miss(WHY[plant.kind])
        setHole(null)
      }
    }
    if (n < 2.6) return
    if (now + 1 >= BURIED.length) return onAll()
    setNow(now + 1)
    setHole(null)
    setK(0)
  })
  const dig = (h: HoleKind) => {
    click()
    setK(0)
    setHole(h)
  }
  const up = right ? ease(k, 1.1, 1.9) * 16 : 0
  return (
    <>
      <Stage w={460} h={270} label={`Plant ${now + 1} of ${BURIED.length}: its leaf has ${plant.kind === 'net' ? 'a web' : 'lines side by side'}`}>
        <Sand h={270} t={t} />
        {hole && <Hole x={230} kind={hole} d={ease(k, 0, 0.8)} />}
        <g transform={`translate(0 ${-up})`}>
          {right && k > 0.7 && <Roots x={230} y={G} kind={plant.kind === 'net' ? 'tap' : 'fibrous'} s={plant.kind === 'net' ? 0.95 : 1.5} color="#fbe5bf" />}
          <path d={`M230 ${G + 2}V${G - 24}`} stroke="#3f9f3c" strokeWidth="5" />
          <Leaf x={230} y={G - 66} kind={plant.kind} s={0.98} />
        </g>
        <Buddy p={crew(['asha', 'rohan', 'priya'][now])} x={398} y={G + 30} s={1} t={t} flip feel={right && k > 1 ? 'happy' : 'think'} point={!hole} />
        <g><rect x={14} y={14} width={106} height={36} rx={18} fill="#fff" /><Txt x={67} y={39} size={20}>{plant.name}</Txt></g>
        {BURIED.map((b, i) => <circle key={b.name} cx={30 + i * 22} cy={68} r={7} fill={i < now || (i === now && right && k > 1) ? '#16a34a' : '#fff'} />)}
      </Stage>
      <div className="grid grid-cols-2 gap-2">
        {([['deep', 'Deep hole'], ['wide', 'Wide hole']] as const).map(([id, name]) => (
          <button key={id} disabled={!!hole} onClick={() => dig(id)} className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 border-white bg-white px-2 py-1 text-xl font-extrabold text-slate-800 shadow active:scale-95 disabled:opacity-50">
            <svg viewBox="0 0 100 46" className="h-12" aria-hidden="true"><rect width={100} height={46} rx={8} fill="#f3cf85" /><path d={id === 'deep' ? 'M38 0H62L57 38Q50 44 43 38Z' : 'M10 0H90Q84 20 70 20H30Q16 20 10 0Z'} fill="#7a4a24" /></svg>
            {name}
          </button>
        ))}
      </div>
    </>
  )
}

export default function Veins({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(RESULTS.length, onDone)
  const [dug, setDug] = useState(false)
  const todo = [
    dug ? 'Watch: why does the leaf show it?' : 'Dig under both leaves! Look at the leaf and at the roots.',
    'Look at the leaf. Which hole do its roots need?',
  ][step]
  return (
    <>
      <IslandStrip at={2} />
      <Coach
      meet={{ 0: MEETS.leaf }}
        step={step}
        steps={RESULTS.length}
        todo={todo}
        hint={['Tap the sand under each leaf.', 'A web needs a deep hole. Lines need a wide hole.'][step]}
        result={done ? RESULTS[step] : null}
        last="⭐ Finish the level"
        onNext={next}
      >
        {step === 0 && !dug && <Dig onBoth={() => setTimeout(() => setDug(true), 3400)} />}
        {step === 0 && dug && <VeinClip onEnd={() => finish(0)} />}
        {step === 1 && <Rescue onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
