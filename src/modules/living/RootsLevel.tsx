import { Grip } from '../game/RealParts'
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
import { CREW } from './cast'
import { RootClip } from './clips'
import { Buddy } from '../art/Creatures'
import { IslandStrip } from './Island'
import { Herb, Meadow, Paint, Roots, Tree } from '../art/Nature'

// 🌧️ Level 2, one idea: roots hold the soil. You pull up two plants and see two kinds of roots. Then four hills in the
// rain, side by side, each planted by one of the friends: which one holds?

const RESULTS: Result[] = [
  { rule: 'Many thin roots · One long root', saw: 'You pulled up two plants. Under one were many thin roots, under the other one long root.', means: 'Many thin roots are called fibrous roots. They hold the soil. One long main root is called a taproot. It reaches deep water.' },
  { rule: 'Roots hold the soil', saw: 'Asha put grass on the whole hill. Its many roots held the soil in the rain.', means: 'Few roots: the rain takes the soil. Many roots: the soil stays.' },
]

const PLANTS = [{ kind: 'fibrous' as const, x: 128, name: 'many thin roots' }, { kind: 'tap' as const, x: 332, name: 'one long root' }]
const TUGS = 3
const G = 170
// three tugs, and the roots come out of the soil
function Pull({ onBoth }: { onBoth: () => void }) {
  const [tugs, setTugs] = useState([0, 0])
  const [up, setUp] = useState([0, 0]) // follows the tugs smoothly
  const [t, setT] = useState(0)
  useFrames((dt) => {
    setT(t + dt)
    setUp(up.map((u, i) => u + (tugs[i] / TUGS - u) * Math.min(1, dt * 8)))
  })
  const pull = (i: number) => {
    if (tugs[i] >= TUGS) return
    const all = tugs.map((n, k) => (k === i ? n + 1 : n))
    setTugs(all)
    if (all[i] === TUGS) cheer()
    else sfx('creak')
    if (all.every((n) => n >= TUGS)) onBoth()
  }
  return (
    <Stage w={460} h={270} label="Two plants in the soil. Pull them up and look at their roots">
      <Meadow g={G} h={270}>
        {PLANTS.map((p, i) => (
          <g key={p.kind}>
            <path d={`M${p.x - 34} ${G - 3}H${p.x + 34}L${p.x + 14} ${G + 34 + up[i] * 44}Q${p.x} ${G + 44 + up[i] * 48} ${p.x - 14} ${G + 34 + up[i] * 44}Z`} fill="#2f1a0b" opacity={0.3 + up[i] * 0.5} />
            <g transform={`translate(0 ${-up[i] * 84}) rotate(${Math.sin(t * 2 + i) * 2} ${p.x} ${G})`}>
              <Roots x={p.x} y={G} kind={p.kind} s={p.kind === 'tap' ? 0.88 : 1.5} />
              {p.kind === 'fibrous' ? <Herb x={p.x} y={G} grow={1.25} /> : <Tree x={p.x} y={G} grow={0.5} neem />}
              {tugs[i] > 0 && <Grip x={p.x + 2} y={G - 12} a={i ? 24 : 156} s={0.8} len={190} />}
            </g>
            {up[i] > 0.95 && <g><rect x={p.x - 84} y={226} width={168} height={34} rx={17} fill="#fff" /><Txt x={p.x} y={249} size={19} fill="#7a4418">{p.name}</Txt></g>}
            {tugs[i] < TUGS && <><path d={`M${p.x + 48} ${G - 26}v-26M${p.x + 39} ${G - 42}l9 -11l9 11`} stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Hot x={p.x} y={G - 22 - up[i] * 84} r={36} label={`Pull plant ${i + 1}`} onTap={() => pull(i)} /></>}
          </g>
        ))}
      </Meadow>
    </Stage>
  )
}

const W = 226
const H = 148
const LAND = 'M0 74Q60 78 112 98T226 128V148H0Z' // a slope from the left down to the right
const TOP_SOIL = 'M0 74Q60 78 112 98T226 128V141Q160 128 108 113T0 90Z'
const at = (x: number) => 74 + (x / W) * 48 + Math.sin((x / W) * Math.PI) * -2 // the height of the slope
const GRASS = [18, 48, 78, 108, 138, 168, 200]
const HILLS = [
  { id: 'rohan', what: 'one tree', w: 92, why: 'One tree holds only the soil around it.' },
  { id: 'priya', what: 'no plants', w: 104, why: 'No plants, no roots: nothing holds the soil.' },
  { id: 'bablu', what: 'grass on top', w: 122, why: 'Only the top has roots. The lower soil runs away.' },
  { id: 'asha', what: 'grass everywhere', w: 156, why: '' },
]
const LAST = HILLS.length - 1
const RAIN = 4
function Hills({ onHeld, onRained }: { onHeld: () => void; onRained: () => void }) {
  const [pick, setPick] = useState(-1)
  const [rain, setRain] = useState(-1) // seconds
  const [t, setT] = useState(0)
  const { miss } = useScore()
  const over = rain >= RAIN
  const wrong = (i: number) => {
    thud()
    miss(HILLS[i].why)
  }
  useFrames((dt) => {
    setT(t + dt)
    if (rain < 0 || over) return
    setRain(rain + dt)
    if (rain + dt < RAIN) return
    onRained()
    if (pick === LAST) {
      cheer()
      onHeld()
    } else wrong(pick)
  })
  const tap = (i: number) => {
    if (rain < 0) {
      click()
      setPick(i)
      return setRain(0)
    }
    if (!over) return
    setPick(i)
    if (i === LAST) {
      cheer()
      onHeld()
    } else wrong(i)
  }
  const wet = rain >= 0 && !over
  return (
    <>
      <Stage w={460} h={304} label="Four hills, planted by the four friends">
        <Paint />
        <defs><clipPath id="i2-hill"><rect width={W} height={H} rx={14} /></clipPath></defs>
        <rect width={460} height={304} fill="#dff1fb" />
        {HILLS.map((h, i) => {
          const p = CREW[i]
          const lost = i === LAST ? 0 : ease(rain, 0.6, RAIN - 0.3)
          const ok = i === LAST
          return (
            <g key={h.id} transform={`translate(${2 + (i % 2) * 230} ${2 + Math.floor(i / 2) * 152})`}>
              <g clipPath="url(#i2-hill)">
                <rect width={W} height={H} fill={`url(#i2-${wet ? 'storm' : 'day'})`} />
                <path d={LAND} fill="url(#i2-soil)" />
                {i === 2 && <path d={`M226 128V141Q160 128 108 113L70 100L74 82Q100 92 112 98T226 128Z`} fill="#c98d52" transform={`translate(${lost * 170} ${lost * 48})`} />}
                {i === 2 && <path d="M0 74Q40 76 74 84L70 101Q40 94 0 90Z" fill="#a56a38" />}
                {i !== 2 && <path d={TOP_SOIL} fill={ok ? '#a56a38' : '#c98d52'} transform={`translate(${lost * 230} ${lost * 60})`} />}
                {i === 0 && <><circle cx={136} cy={114} r={22} fill="#a56a38" /><Roots x={136} y={103} kind="tap" s={0.4} /><Tree x={136} y={103} grow={0.56} sway={wet ? 6 * Math.sin(t * 8) : 0} /></>}
                {i >= 2 && GRASS.filter((x) => i === 3 || x < 70).map((x) => <g key={x}><Roots x={x} y={at(x) + 1} kind="fibrous" s={0.62} /><Herb x={x} y={at(x) + 2} grow={0.5} sway={wet ? 8 * Math.sin(t * 9 + x) : 0} /></g>)}
                {[0, 1, 2, 3, 4, 5].map((k) => { const f = (t * 0.8 + k / 6) % 1; return wet && i !== LAST && rain > 0.6 && <circle key={k} cx={70 + f * 160} cy={at(70 + f * 160) + 3} r={6 - f * 2} fill="#9b6431" /> })}
                <Buddy p={p} x={200} y={136} s={0.6} t={t} flip feel={over ? (ok ? 'happy' : 'sad') : wet ? 'wow' : 'happy'} />
                {wet && Array.from({ length: 12 }, (_, k) => { const y = (t * 320 + k * 47) % (H + 20); return <path key={k} d={`M${(k * 41 + 14) % W} ${y - 16}l-3 13`} stroke="#cfe9ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" /> })}
                <rect x={6} y={6} width={h.w} height={42} rx={12} fill="#fff" opacity="0.95" /><rect x={6} y={6} width={6} height={42} rx={3} fill={p.jersey} />
                <Txt x={20} y={25} size={17} anchor="start" fill={p.jersey}>{p.name}</Txt><Txt x={20} y={42} size={16} anchor="start">{h.what}</Txt>
                {over && <g transform={`translate(${h.w + 24} 27)`}><circle r={13} fill={ok ? '#16a34a' : '#e11d48'} /><path d={ok ? 'M-6 0l4 5l8 -9' : 'M-5 -5L5 5M5 -5L-5 5'} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
              </g>
              {pick === i && <rect width={W} height={H} rx={14} fill="none" stroke="#f59e0b" strokeWidth="5" />}
              {!wet && <rect role="button" tabIndex={0} aria-label={`The hill of ${p.name}: ${h.what}`} width={W} height={H} rx={14} fill="#fff" opacity="0" style={{ cursor: 'pointer' }} onClick={() => tap(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tap(i)} />}
            </g>
          )
        })}
      </Stage>
    </>
  )
}

export default function RootsLevel({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(RESULTS.length, onDone)
  const [out, setOut] = useState(false)
  const [rained, setRained] = useState(false)
  const todo = [
    out ? 'Watch: what do roots do?' : 'Pull up both plants! What do you see under them?',
    rained ? 'The rain is over. Tap the hill that kept its soil.' : 'Four friends, four hills. Rain is coming! Which hill will keep its soil? Tap it.',
  ][step]
  return (
    <>
      <IslandStrip at={1} />
      <Coach
        step={step}
        steps={RESULTS.length}
        todo={todo}
        hint={['Tap each plant three times.', 'Where do you see the most roots?'][step]}
        result={done ? RESULTS[step] : null}
        last="⭐ Finish the level"
        onNext={next}
      >
        {step === 0 && !out && <Pull onBoth={() => setTimeout(() => setOut(true), 2400)} />}
        {step === 0 && out && <RootClip onEnd={() => finish(0)} />}
        {step === 1 && <Hills onRained={() => setRained(true)} onHeld={() => setTimeout(() => finish(1), 1600)} />}
      </Coach>
    </>
  )
}
