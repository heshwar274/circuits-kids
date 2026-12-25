import { useMemo, useState } from 'react'
import { Bar, useFrames } from '../../components/MagnetParts'
import { barMagnet, fieldAt } from '../../magnets'
import type { Pole } from '../../magnets'
import { Button, Guide, Pills, ShowMe, Stage, Txt } from '../kit'
import type { Found } from '../kit'
import type { LabProps } from '../types'

// 🧲 Lab 2: where is a magnet strongest? Iron filings, hanging clips, and cutting a magnet.
const W = 460
const H = 250

// the same "random" numbers every time, so the picture stays still
function dice(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

// Filings start anywhere. With every tap they creep to where the magnet pulls most, and turn along the field.
function Filings({ poles, taps, count = 1100 }: { poles: Pole[]; taps: number; count?: number }) {
  const [t, setT] = useState(taps)
  useFrames((dt) => {
    if (t !== taps) setT(Math.abs(taps - t) < 0.02 ? taps : t + (taps - t) * Math.min(1, dt * 7))
  })
  const grains = useMemo(() => {
    const next = dice(4242)
    const list: { from: number[]; to: number[]; turn: number }[] = []
    while (list.length < count) {
      const from = [6 + next() * (W - 12), 6 + next() * (H - 12)]
      let to = from
      for (let tries = 0; tries < 60; tries++) {
        const p = [from[0] + (next() - 0.5) * 190, from[1] + (next() - 0.5) * 190]
        if (p[0] < 6 || p[0] > W - 6 || p[1] < 6 || p[1] > H - 6) continue
        const [fx, fy] = fieldAt(poles, p[0], p[1])
        if (next() < Math.min(1, Math.hypot(fx, fy) * 260)) {
          to = p
          break
        }
      }
      list.push({ from, to, turn: next() * Math.PI })
    }
    return list
  }, [poles, count])
  const part = Math.min(1, t / 3)
  const d = grains
    .map(({ from, to, turn }) => {
      const x = from[0] + (to[0] - from[0]) * part
      const y = from[1] + (to[1] - from[1]) * part
      const [fx, fy] = fieldAt(poles, x, y)
      const a = t > 0.3 ? Math.atan2(fy, fx) : turn
      const [dx, dy] = [Math.cos(a) * 3.5, Math.sin(a) * 3.5]
      return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`
    })
    .join('')
  return <path d={d} stroke="#1e293b" strokeWidth="1.3" strokeLinecap="round" />
}

const spread = (x: number, y: number, q: number, dx: number, dy: number): Pole[] => Array.from({ length: 21 }, (_, k) => k / 10 - 1).map((i) => ({ x: x + dx * i, y: y + dy * i, q: q / 21 }))
const SHAPES = [
  { name: 'Bar', poles: [...spread(318, 125, 1, 0, 17), ...spread(142, 125, -1, 0, 17)], draw: <Bar x={230} y={125} length={200} width={46} /> },
  {
    name: 'U-shaped',
    poles: [...spread(170, 168, 1, 15, 0), ...spread(290, 168, -1, 15, 0)],
    draw: (
      <g fill="none" strokeWidth="38">
        <path d="M170 180V110A60 60 0 0 1 230 50" stroke="#dc2626" />
        <path d="M290 180V110A60 60 0 0 0 230 50" stroke="#2563eb" />
        <g stroke="none"><Txt x={170} y={174} size={18} fill="#fff">N</Txt><Txt x={290} y={174} size={18} fill="#fff">S</Txt></g>
      </g>
    ),
  },
  {
    name: 'Ring (on its edge)',
    poles: [...spread(250, 125, 1, 0, 55), ...spread(210, 125, -1, 0, 55)],
    draw: (
      <g>
        <rect x={208} y={62} width={22} height={126} fill="#2563eb" /><rect x={230} y={62} width={22} height={126} fill="#dc2626" />
        <Txt x={219} y={130} size={16} fill="#fff">S</Txt><Txt x={241} y={130} size={16} fill="#fff">N</Txt>
      </g>
    ),
  },
]

type Part = { done: boolean; onDone: () => void }

// tap the paper itself. The bar magnet needs three taps, to see how the filings creep
function Sprinkle({ shape, need, hand, onDone }: { shape: number; need: number; hand?: boolean; onDone: () => void }) {
  const [taps, setTaps] = useState(0)
  const s = SHAPES[shape]
  const tap = () => {
    if (taps === need) return
    setTaps(taps + 1)
    if (taps + 1 === need) onDone()
  }
  return (
    <>
      <Stage w={W} h={H} label={`Iron filings on paper, with a ${s.name} magnet under it`}>
        <g role="button" tabIndex={0} aria-label="Tap the paper" onClick={tap} onKeyDown={(e) => e.key === 'Enter' && tap()} style={{ cursor: 'pointer' }}>
          <rect width={W} height={H} fill="#f8fafc" />
          <g opacity={0.5}>{s.draw}</g>
          <Filings poles={s.poles} taps={(taps * 3) / need} />
        </g>
        {hand && taps === 0 && <g transform="translate(230 60)"><ShowMe tap path="" /></g>}
      </Stage>
      {taps < need && <p className="text-lg font-extrabold text-slate-700">Taps: {taps} of {need}</p>}
    </>
  )
}

function Others({ onDone }: Part) {
  const [shape, setShape] = useState(1)
  const [seen, setSeen] = useState<number[]>([])
  const see = () => {
    const all = [...new Set([...seen, shape])]
    setSeen(all)
    if (all.length === 2) onDone()
  }
  return (
    <>
      <Pills label="Magnet:" value={shape} onPick={setShape} options={[1, 2].map((i) => ({ value: i, name: SHAPES[i].name, done: seen.includes(i) }))} />
      <Sprinkle key={shape} shape={shape} need={1} onDone={see} />
    </>
  )
}

const SPOTS = ['A', 'B', 'C', 'D', 'E']
const CLIPS = [6, 2, 0, 2, 6]
function Hang({ onDone }: Part) {
  const [seen, setSeen] = useState<number[]>([])
  const hang = (i: number) => {
    if (seen.includes(i)) return
    setSeen([...seen, i])
    if (seen.length === 4) onDone()
  }
  const spotX = (i: number) => 70 + i * 80
  return (
    <Stage w={W} h={H} label="A bar magnet with five places for paper clips">
      <Bar x={230} y={45} length={370} width={44} />
      {SPOTS.map((name, i) => (
        <g key={name} role="button" tabIndex={0} aria-label={`Hang clips at ${name}`} onClick={() => hang(i)} onKeyDown={(e) => e.key === 'Enter' && hang(i)} style={{ cursor: 'pointer' }}>
          <rect x={spotX(i) - 36} y={4} width={72} height={240} fill="transparent" />
          <circle cx={spotX(i)} cy={72} r={17} fill={seen.includes(i) ? 'none' : '#fde68a'} stroke={seen.includes(i) ? 'none' : '#b45309'} strokeWidth="2.5" />
          {!seen.includes(i) && <Txt x={spotX(i)} y={78} size={16}>{name}</Txt>}
          {seen.includes(i) && Array.from({ length: CLIPS[i] }, (_, n) => <rect key={n} x={spotX(i) - 6} y={66 + n * 24} width="12" height="27" rx="6" fill="none" stroke="#475569" strokeWidth="3" />)}
          {seen.includes(i) && <Txt x={spotX(i) + (CLIPS[i] ? 22 : 0)} y={92} size={22} fill="#b45309">{CLIPS[i]}</Txt>}
        </g>
      ))}
      {seen.length === 0 && <g transform="translate(70 72)"><ShowMe tap path="" /></g>}
    </Stage>
  )
}

function Cut({ done, onDone }: Part) {
  const [cuts, setCuts] = useState(0)
  const pieces = 2 ** cuts
  const length = 320 / pieces
  const at = (i: number) => 230 + (i - (pieces - 1) / 2) * (length + 24)
  const poles = useMemo(() => Array.from({ length: pieces }, (_, i) => barMagnet(230 + (i - (pieces - 1) / 2) * (length + 24), 125, 0, length * 0.86)).flat(), [pieces, length])
  return (
    <>
      <Stage w={W} h={H} label={`The magnet in ${pieces} pieces`}>
        <Filings key={cuts} poles={poles} taps={3} count={900} />
        {Array.from({ length: pieces }, (_, i) => <Bar key={i} x={at(i)} y={125} length={length} width={48} />)}
      </Stage>
      {!done && <Button onClick={() => { setCuts(cuts + 1); if (cuts === 1) onDone() }}>✂️ Cut {cuts ? 'both pieces again' : 'the magnet in the middle'}</Button>}
    </>
  )
}

const NAMES = ['Iron dust', 'Other magnets', 'Hang paper clips', 'Cut the magnet']
const TODO = [
  'A magnet lies under the paper, with iron dust on top. Tap the paper 3 times. Where does the dust go?',
  'Now try a U-shaped magnet and a ring magnet. Tap the paper once for each.',
  'How many paper clips can hang at each place? Tap A, B, C, D and E.',
  'Can you get a magnet with only N? Cut it, and look at the letters on every piece.',
]
const FOUND: Found[] = [
  { saw: 'The dust gathered at the two ends. Almost nothing stayed in the middle.', means: 'A magnet is strongest at two places. They are called poles: N and S.' },
  { saw: 'The U-shaped magnet held the dust at its two ends, and the ring at its two flat faces.', means: 'Every magnet has two poles. They are not always in the same place.' },
  { saw: 'The ends held 6 clips each. The middle held none.', means: 'The poles pull hard, and the middle does not pull at all. So use an end when you rub your needle!' },
  { saw: 'One magnet, then two, then four. Every piece has its own N and its own S.', means: 'Poles always come in pairs. You can never get only N or only S.' },
]
export default function Strongest({ onGoal }: LabProps) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const part = { done, onDone: () => { setDone(true); onGoal(step) } }
  return (
    <Guide step={step} names={NAMES} todo={TODO[step]} found={done ? FOUND[step] : null} onNext={() => { setStep(step + 1); setDone(false) }}>
      {step === 0 ? <Sprinkle shape={0} need={3} hand onDone={part.onDone} /> : step === 1 ? <Others {...part} /> : step === 2 ? <Hang {...part} /> : <Cut {...part} />}
    </Guide>
  )
}
