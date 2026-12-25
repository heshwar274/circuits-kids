import { useState } from 'react'
import type { ReactNode } from 'react'
import { Bar } from '../../components/MagnetParts'
import { Button, Guide, ShowMe, Stage, Txt } from '../kit'
import type { Found } from '../kit'
import type { LabProps } from '../types'
import { clamp, useDrag } from '../useDrag'

// 🧲 Lab 1: which things does a magnet pull? Guess for all of them first, then test.
const INK = '#334155'
type Thing = { name: string; of: string; sticks: boolean; draw: ReactNode }
const THINGS: Thing[] = [
  { name: 'Nail', of: 'iron', sticks: true, draw: <path d="M-27 -8H-22V-3H17L28 0L17 3H-22V8H-27Z" fill="#64748b" /> },
  { name: 'Copper wire', of: 'copper', sticks: false, draw: <path d="M-26 8C-20 -22 -8 -22 -8 4S4 -22 8 4S20 -22 26 8" stroke="#c2651b" strokeWidth="4" fill="none" /> },
  { name: 'Eraser', of: 'rubber', sticks: false, draw: <g><rect x="-22" y="-11" width="44" height="22" rx="5" fill="#f9a8d4" stroke={INK} strokeWidth="2" /><rect x="-6" y="-11" width="28" height="22" rx="3" fill="#60a5fa" stroke={INK} strokeWidth="2" /></g> },
  { name: 'Paper clip', of: 'steel (mostly iron)', sticks: true, draw: <path d="M-14 6H16A9 9 0 0 0 16 -12H-16A12 12 0 0 0 -16 12H12" transform="scale(.9)" stroke="#64748b" strokeWidth="3.5" fill="none" /> },
  { name: 'Ring', of: 'gold', sticks: false, draw: <circle r="16" stroke="#eab308" strokeWidth="6" fill="none" /> },
  { name: 'Pencil', of: 'wood', sticks: false, draw: <g><rect x="-27" y="-6" width="40" height="12" fill="#facc15" stroke={INK} strokeWidth="2" /><path d="M13 -6L28 0L13 6Z" fill="#fde9c8" stroke={INK} strokeWidth="2" /><path d="M23 -2L28 0L23 2Z" fill={INK} /></g> },
  { name: 'Foil', of: 'aluminium', sticks: false, draw: <path d="M-20 -8L-8 -17L9 -15L20 -4L15 12L-3 17L-18 9Z M-8 -17L-2 2L15 12M9 -15L-2 2L-18 9" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" /> },
  { name: 'Scissors', of: 'steel (mostly iron)', sticks: true, draw: <g fill="none" strokeWidth="4"><path d="M-11 -5L27 10M-11 5L27 -10" stroke="#64748b" /><circle cx="-16" cy="-9" r="8" stroke="#dc2626" /><circle cx="-16" cy="9" r="8" stroke="#dc2626" /></g> },
  { name: 'Scale', of: 'plastic', sticks: false, draw: <g><rect x="-28" y="-9" width="56" height="18" rx="2" fill="#a7f3d0" stroke={INK} strokeWidth="2" /><path d="M-20 -9v8M-12 -9v5M-4 -9v8M4 -9v5M12 -9v8M20 -9v5" stroke={INK} strokeWidth="1.5" /></g> },
  { name: 'Marble', of: 'glass', sticks: false, draw: <g><circle r="15" fill="#bae6fd" stroke={INK} strokeWidth="2" /><path d="M-9 4Q0 -12 9 2" stroke="#2563eb" strokeWidth="4" fill="none" /></g> },
]
const HOME = (i: number) => ({ x: 55 + (i % 5) * 92, y: i < 5 ? 130 : 220 })
const START = { x: 239, y: 62 } // the lower end of the magnet

const NAMES = ['Guess', 'Test']
const TODO = ['Tap everything that you think a magnet will pull. Then press Ready.', 'Pull the magnet over the box. Touch all ten things with its red end.']
const list = (sticks: boolean) => THINGS.filter((t) => t.sticks === sticks)

export default function Sticks({ onGoal }: LabProps) {
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState<number[]>([])
  const [tested, setTested] = useState<number[]>([])
  const [tip, setTip] = useState(START)
  const all = tested.length === THINGS.length
  const held = tested.filter((i) => THINGS[i].sticks)
  const right = THINGS.filter((t, i) => chosen.includes(i) === t.sticks).length
  const drag = useDrag(tip, (px, py) => {
    const at = { x: clamp(px, 15, 463), y: clamp(py, 62, 245) }
    setTip(at)
    const near = THINGS.findIndex((t, i) => !tested.includes(i) && Math.hypot(HOME(i).x - at.x, HOME(i).y - at.y) < (t.sticks ? 42 : 30))
    if (near === -1) return
    setTested([...tested, near])
    if (tested.length + 1 === THINGS.length) onGoal(1)
  })
  const found: Found = {
    saw: `The nail, the paper clip and the scissors jumped to the magnet. Seven things stayed in the box. ${right} of your 10 guesses were right.`,
    means: 'Look at what they are made of, just below. Not everything made of metal is pulled!',
  }
  return (
    <Guide step={step} names={NAMES} todo={TODO[step]} found={step === 1 && all ? found : null} onNext={() => {}}>
      <Stage w={478} h={272} top={step === 0 ? 88 : 0} label="The captain's box with ten things">
        {THINGS.map((t, i) => {
          const at = HOME(i)
          const place = held.indexOf(i)
          const hangs = place !== -1
          const picked = chosen.includes(i)
          const tap = () => setChosen(picked ? chosen.filter((x) => x !== i) : [...chosen, i])
          return (
            <g key={t.name} {...(step === 0 && { role: 'button', tabIndex: 0, 'aria-label': `${t.name}, ${t.of}`, 'aria-pressed': picked, onClick: tap, onKeyDown: (e) => e.key === 'Enter' && tap(), style: { cursor: 'pointer' } })}>
              {!hangs && <rect x={at.x - 42} y={at.y - 32} width={84} height={76} rx={12} fill={picked ? '#bae6fd' : '#fff'} stroke={picked ? '#0284c7' : '#cbd5e1'} strokeWidth={picked ? 4 : 2} />}
              {!hangs && <Txt x={at.x} y={at.y + 35} size={13}>{t.name}</Txt>}
              <g style={{ transition: 'transform 120ms ease-out' }} transform={hangs ? `translate(${tip.x + (place - (held.length - 1) / 2) * 15} ${tip.y + 24}) rotate(90)` : `translate(${at.x} ${at.y})`}>{t.draw}</g>
              {!hangs && tested.includes(i) && <Txt x={at.x + 30} y={at.y - 14} size={20} fill="#be123c">✗</Txt>}
            </g>
          )
        })}
        {step === 1 && (
          <g {...drag} role="button" aria-label="Magnet. Drag it, or use the arrow keys">
            <rect x={tip.x - 30} y={tip.y - 82} width="60" height="95" fill="transparent" />
            <Bar x={tip.x} y={tip.y - 34} angle={90} length={68} width={28} />
          </g>
        )}
        {step === 0 && chosen.length === 0 && <g transform="translate(55 125)"><ShowMe tap path="" /></g>}
        {step === 1 && tested.length === 0 && <ShowMe path="M239 40L60 115H420" />}
      </Stage>
      {step === 0 ? (
        <Button disabled={chosen.length === 0} onClick={() => { setStep(1); onGoal(0) }}>Ready: test my guesses ➜</Button>
      ) : !all ? (
        <p className="text-lg font-extrabold text-slate-700">Tested: {tested.length} of {THINGS.length}</p>
      ) : (
        <div className="grid gap-2 text-lg font-bold text-slate-700 sm:grid-cols-2">
          {[true, false].map((yes) => (
            <div key={String(yes)} className="rounded-2xl bg-white p-3">
              <p className="font-extrabold">{yes ? '🧲 Pulled' : '✗ Not pulled'}</p>
              <ul>{list(yes).map((t) => <li key={t.name}>{t.name}: {t.of}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </Guide>
  )
}
