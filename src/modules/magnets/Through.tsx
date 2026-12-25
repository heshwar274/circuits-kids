import { useState } from 'react'
import type { ReactNode } from 'react'
import { Bar, useFrames } from '../../components/MagnetParts'
import { Guide, ShowMe, Stage, Txt } from '../kit'
import type { Found } from '../kit'
import type { LabProps } from '../types'
import { clamp, useDrag } from '../useDrag'

// 🧱 Lab 5: a paper clip on a thread floats under a magnet. Does a sheet in the gap stop the pull? Then rescue a key.
const CLIP = 150 // the clip's height while the thread holds it up
const FLOOR = 238
const GAP = 46 // the magnet can hold the clip up to this gap
const SHEETS = [{ name: 'Wood', color: '#b45309' }, { name: 'Cardboard', color: '#d6b48a' }, { name: 'Plastic', color: '#f472b6' }, { name: 'Glass', color: '#bae6fd' }]

// up: the clip is in the air. low = the lower end of the magnet
function Scene({ low, up, sheet, drag, children }: { low: number; up: boolean; sheet: number | null; drag?: ReturnType<typeof useDrag>; children?: ReactNode }) {
  const [y, setY] = useState(up ? CLIP : FLOOR)
  const goal = up ? CLIP : FLOOR
  useFrames((dt) => {
    if (y !== goal) setY(Math.abs(goal - y) < 1 ? goal : y + (goal - y) * Math.min(1, dt * 10))
  })
  const side = ((FLOOR - y) / (FLOOR - CLIP)) // 0 = lying, 1 = the thread is tight
  return (
    <Stage w={440} h={275} label="A paper clip on a thread, and a magnet above it">
      <rect y={252} width={440} height={23} fill="#d6b48a" />
      <path d={`M220 250Q${220 + (1 - side) * 70} ${(250 + y) / 2 + 8} ${220 + (1 - side) * 34} ${y + 8}`} stroke="#334155" strokeWidth="2" fill="none" />
      <rect x={205} y={246} width={30} height={10} rx={2} fill="#64748b" /><Txt x={285} y={269} size={13}>thread, fixed here</Txt>
      <g transform={`translate(${220 + (1 - side) * 34} ${y}) rotate(${(1 - side) * 90})`}><path d="M-6 8V-8A6 6 0 0 1 6 -8V10A9 9 0 0 1 -11 10V-4" stroke="#475569" strokeWidth="3.5" fill="none" /></g>
      <rect x={sheet === null ? 470 : 110} y={117} width={220} height={11} rx={2} fill={SHEETS[sheet ?? 0].color} stroke="#334155" strokeWidth="2" style={{ transition: 'x 450ms' }} />
      {sheet !== null && <Txt x={75} y={128} size={15}>{SHEETS[sheet].name}</Txt>}
      <g {...drag} role={drag ? 'button' : undefined} tabIndex={drag ? 0 : undefined} aria-label="Magnet. Drag it up or down">
        <rect x={180} y={low - 90} width={80} height={100} fill="transparent" />
        <Bar x={220} y={low - 38} angle={90} length={76} width={34} />
        <text x={252} y={low - 35} fontSize={32}>✋</text>
      </g>
      {children}
    </Stage>
  )
}

function Lower({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [low, setLow] = useState(40)
  const up = done || CLIP - 14 - low < GAP - 10
  const drag = useDrag({ x: 0, y: low }, (_, y) => {
    if (done) return
    const next = clamp(y, 40, 108)
    setLow(next)
    if (CLIP - 14 - next < GAP - 10) onDone()
  })
  return <Scene low={low} up={up} sheet={null} drag={drag}>{low === 40 && <ShowMe path="M200 30V100" />}</Scene>
}

function Slide({ onDone }: { onDone: () => void }) {
  const [sheet, setSheet] = useState<number | null>(null)
  const [seen, setSeen] = useState<number[]>([])
  const put = (i: number) => {
    setSheet(i)
    const all = seen.includes(i) ? seen : [...seen, i]
    setSeen(all)
    if (all.length === SHEETS.length) onDone()
  }
  return (
    <>
      <Scene low={102} up sheet={sheet} />
      <div className="flex flex-wrap gap-2">
        {SHEETS.map((s, i) => (
          <button key={s.name} onClick={() => put(i)} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-4 font-extrabold text-slate-700 active:scale-95">
            {s.name}{seen.includes(i) ? ': clip still floats ✓' : ''}
          </button>
        ))}
      </div>
    </>
  )
}

function Away({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [low, setLow] = useState(106)
  const drag = useDrag({ x: 0, y: low }, (_, y) => {
    if (done) return
    const next = clamp(y, 40, 106)
    setLow(next)
    if (CLIP - 14 - next > GAP) onDone()
  })
  return <Scene low={low} up={!done} sheet={null} drag={drag}>{low === 106 && <ShowMe path="M200 85V25" />}</Scene>
}

// the key follows the magnet along the outside of the glass
function Rescue({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [at, setAt] = useState({ x: 390, y: 60 })
  const [caught, setCaught] = useState(false)
  const keyY = caught ? clamp(at.y, 30, 225) : 225
  const drag = useDrag(at, (x, y) => {
    if (done) return
    const next = { x: clamp(x, 320, 400), y: clamp(y, 30, 225) }
    const near = next.x < 345
    const holds = near && (caught || next.y > 200)
    setAt(next)
    setCaught(holds)
    if (holds && next.y < 45) onDone()
  })
  return (
    <Stage w={440} h={275} label="A deep glass of water with a steel key at the bottom">
      <rect y={252} width={440} height={23} fill="#d6b48a" />
      <path d="M130 60H292V248H130Z" fill="#7dd3fc" opacity="0.7" /><path d="M126 40V250H296V40" fill="none" stroke="#475569" strokeWidth="5" />
      <g style={{ transition: caught ? undefined : 'transform 400ms ease-in' }} transform={`translate(${caught ? 268 : 215} ${done ? 24 : keyY})`}>
        <circle cx={-2} r={12} fill="none" stroke="#64748b" strokeWidth="7" /><path d="M-14 0H-58M-52 0v13M-41 0v10" stroke="#64748b" strokeWidth="7" fill="none" />
      </g>
      <g {...drag} role="button" aria-label="Magnet. Drag it along the outside of the glass">
        <rect x={at.x - 26} y={at.y - 26} width={100} height={56} fill="transparent" />
        <Bar x={at.x + 12} y={at.y} angle={180} length={70} width={30} /><text x={at.x + 10} y={at.y - 8} fontSize={28}>✋</text>
      </g>
      {at.x === 390 && at.y === 60 && <ShowMe path="M395 70V215H335V50" />}
    </Stage>
  )
}

const NAMES = ['Make a clip float', 'Put things in the gap', 'How far does it reach?', 'Rescue the key']
const TODO = [
  'The clip is tied to the table. Pull the magnet down slowly, but do not touch the clip.',
  'The clip floats in the air! Put each sheet in the gap. Which one makes the clip fall?',
  'Take the sheets away. Now pull the magnet up, slowly. What happens to the clip?',
  'A steel key lies in deep water. Hold the magnet to the bottom of the glass, then pull it up along the glass.',
]
const FOUND: Found[] = [
  { saw: 'The clip jumped up and floats. The magnet does not touch it.', means: 'A magnet pulls from a distance, through the air.' },
  { saw: 'Wood, cardboard, plastic, glass: the clip floated every time.', means: 'The pull of a magnet goes through non-magnetic things. You never moved the magnet and changed only the sheet. That is a fair test.' },
  { saw: 'When the gap became too big, the clip fell down.', means: 'A magnet gets weaker with distance.' },
  { saw: 'The key came up, and your hand and the magnet stayed dry.', means: 'The pull goes through glass and water.' },
]
export default function Through({ onGoal }: LabProps) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const part = { done, onDone: () => { setDone(true); onGoal(step) } }
  return (
    <Guide step={step} names={NAMES} todo={TODO[step]} found={done ? FOUND[step] : null} onNext={() => { setStep(step + 1); setDone(false) }}>
      {step === 0 ? <Lower {...part} /> : step === 1 ? <Slide {...part} /> : step === 2 ? <Away {...part} /> : <Rescue {...part} />}
    </Guide>
  )
}
