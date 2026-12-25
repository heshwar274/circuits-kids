import { useRef, useState } from 'react'
import { Bar, useFrames } from '../../components/MagnetParts'
import { Button, Guide, ShowMe, Stage, Txt } from '../kit'
import type { Found } from '../kit'
import type { LabProps } from '../types'
import { clamp, useDrag } from '../useDrag'
import Outside, { Bar3D, spot } from './Outside'
import { useSpin } from './useSpin'

// 🧭 Lab 3: spin a magnet, spin an iron bar, make a needle into a magnet, float it, and steer a ship home.
const RED: [string, string] = ['#dc2626', '#991b1b']
const BLUE: [string, string] = ['#2563eb', '#1e3a8a']
const GREY: [string, string] = ['#94a3b8', '#475569']
const EARTH = 'The Earth is itself a giant magnet. It turns every free magnet until one end points north.'

type Part = { done: boolean; onDone: () => void }

const IRON_TURNS = [835, 925, 615] // it stops somewhere else each time
function Spin({ iron, done, onDone }: Part & { iron?: boolean }) {
  const [stops, setStops] = useState<number[]>([])
  const { angle, turning, spin } = useSpin(!iron, 0, (a) => {
    const all = [...stops, a]
    setStops(all)
    if (all.length === 3) onDone()
  })
  const [x, y] = spot(0, 0, 0, 62)
  const shadow = [spot(angle, 80), spot(angle, -80)]
  return (
    <>
      <Outside label={iron ? 'A plain iron bar hangs on a thread in a field' : 'A magnet hangs on a thread in a field'} names={!iron && done} stops={stops} side={!iron}>
        <path d={`M${shadow[0].join(' ')}L${shadow[1].join(' ')}`} stroke="#166534" strokeWidth="14" strokeLinecap="round" opacity="0.25" />
        <path d={`M${x} 6V${y}`} stroke="#78350f" strokeWidth="2.5" />
        <Bar3D angle={angle} long={80} wide={15} tall={13} h={62} front={iron ? GREY : RED} back={iron ? GREY : BLUE} letters={!iron} />
        <circle cx={x} cy={y} r={4} fill="#78350f" />
      </Outside>
      {stops.length < 3 && <Button disabled={turning} onClick={() => spin(iron ? IRON_TURNS[stops.length] - (stops.at(-1) ?? 0) : 500 + Math.random() * 300)}>{turning ? 'Wait until it stops…' : `🌀 Spin it (${stops.length + 1} of 3)`}</Button>}
    </>
  )
}

const STROKES = 5
const [EYE, TIP] = [70, 372]
const TINY = [130, 250, 35, 200, 300, 80, 160, 330, 110, 225, 275, 60, 190, 145] // which way the tiny magnets point at first
function Rub({ done, onDone }: Part) {
  const [strokes, setStrokes] = useState(0)
  const [x, setX] = useState(EYE)
  const [fly, setFly] = useState(0) // 1 → 0: the magnet goes back through the air
  const tired = useRef(false) // this drag has made its stroke: let go before the next one
  useFrames((dt) => {
    if (fly > 0) setFly(Math.max(0, fly - dt * 2.2))
  })
  const drag = useDrag({ x, y: 0 }, (to) => {
    if (tired.current || fly > 0 || done) return
    const next = clamp(Math.max(x, to), EYE, TIP)
    if (next < TIP - 12) return setX(next)
    tired.current = true
    setX(EYE)
    setFly(1)
    setStrokes(strokes + 1)
    if (strokes + 1 === STROKES) onDone()
  }, { end: () => { tired.current = false }, step: 60 })
  const order = strokes / STROKES
  const at = fly > 0 ? { x: EYE + (TIP - EYE) * fly, y: 118 - 45 * Math.sin(Math.PI * fly) } : { x, y: 118 }
  return (
    <>
      <Stage w={440} h={235} label="A big sewing needle and a magnet to rub it with">
        <rect y={150} width={440} height={85} fill="#d6b48a" />
        <path d={`M${EYE} 122H330L392 141L330 160H${EYE}A19 19 0 0 1 ${EYE} 122Z`} fill="#e2e8f0" stroke="#475569" strokeWidth="2.5" />
        <ellipse cx={68} cy={141} rx={9} ry={4} fill="#d6b48a" stroke="#475569" strokeWidth="2" />
        {TINY.map((turn, i) => {
          const a = (turn > 180 ? turn - 360 : turn) * (1 - order)
          return <g key={i} transform={`translate(${97 + (i % 7) * 35} ${i < 7 ? 132 : 150}) rotate(${a})`} style={{ transition: 'transform 400ms' }}><path d="M0 -3.5L12 0L0 3.5Z" fill="#dc2626" /><path d="M0 -3.5L-12 0L0 3.5Z" fill="#2563eb" /></g>
        })}
        <Txt x={EYE} y={182}>eye</Txt><Txt x={380} y={182}>tip</Txt>
        <Txt x={220} y={212} size={13}>Inside the iron: tiny magnets (a model, drawn very big)</Txt>
        {!done && (
          <g {...drag} role="button" aria-label="Magnet. Drag it from the eye to the tip">
            <rect x={at.x - 32} y={at.y - 95} width={64} height={110} fill="transparent" />
            <Bar x={at.x} y={at.y - 42} angle={-90} length={84} width={28} />
          </g>
        )}
        {strokes === 0 && x === EYE && <ShowMe path="M85 80H365" />}
      </Stage>
      {!done && <p className="text-lg font-extrabold text-slate-700">Strokes: {strokes} of {STROKES}. <span className="font-bold text-slate-500">(With a real needle: 30 to 40.)</span></p>}
    </>
  )
}

function Float({ done, onDone }: Part) {
  const [stops, setStops] = useState<number[]>([])
  const { angle, turning, spin } = useSpin(true, 110, (a) => {
    const all = [...stops, a]
    setStops(all)
    if (all.length === 2) onDone()
  })
  const [x, y] = spot(0, 0)
  return (
    <>
      <Outside label="The needle floats on a piece of cork in a bowl of water" names={done} stops={stops} side>
        <ellipse cx={x} cy={y + 12} rx={102} ry={52} fill="#475569" /><ellipse cx={x} cy={y} rx={102} ry={52} fill="#e2e8f0" /><ellipse cx={x} cy={y + 2} rx={94} ry={46} fill="#38bdf8" />
        <ellipse cx={x} cy={y + 2} rx={24} ry={13} fill="#92400e" /><ellipse cx={x} cy={y - 4} rx={24} ry={13} fill="#d6a76c" />
        <Bar3D angle={angle} long={76} wide={4} tall={4} h={9} front={RED} back={['#e2e8f0', '#64748b']} />
      </Outside>
      {!done && <Button disabled={turning} onClick={() => spin(stops.length ? 620 : 120)}>{turning ? 'Wait until it stops…' : stops.length ? '🌀 Spin it once more' : '💧 Put it on the water'}</Button>}
    </>
  )
}

const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
const HOMES = [0, 2] // first the harbour is north, then east
const SHIP_TODO = (round: number) => (round === 0 ? 'Fog! Your harbour is NORTH. Turn the ship until the red needle points to the front. Then sail.' : 'New trip: this harbour is EAST. Which way must the red needle point now? Turn the ship, then sail.')
function Ship({ round, done, onDone, onRound }: Part & { round: number; onRound: () => void }) {
  const [turn, setTurn] = useState(3) // eighths of a circle, clockwise from north
  const [sailed, setSailed] = useState(false)
  const way = ((turn % 8) + 8) % 8
  const right = way === HOMES[round]
  const sail = () => {
    setSailed(true)
    if (right && round === HOMES.length - 1) onDone()
  }
  const [hx, hy] = [Math.sin((HOMES[round] * Math.PI) / 4), -Math.cos((HOMES[round] * Math.PI) / 4)]
  const [sx, sy] = [Math.sin((way * Math.PI) / 4), -Math.cos((way * Math.PI) / 4)]
  return (
    <>
      <Stage w={460} h={270} label="Your ship in the fog, and your compass">
        <rect width={460} height={270} fill={sailed ? '#7dd3fc' : '#94a3b8'} />
        {sailed ? (
          <g>
            <Txt x={115} y={24} size={15} fill="#b91c1c">north</Txt>
            <text x={115 + hx * 88} y={150 + hy * 88} fontSize={32} textAnchor="middle">⚓</text>
            <path d={`M115 140L${115 + sx * 78} ${140 + sy * 78}`} stroke="#b45309" strokeWidth="5" strokeDasharray="9 6" />
            <circle cx={115} cy={140} r={6} fill="#334155" />
            <text x={115 + sx * 70} y={150 + sy * 70} fontSize={28} textAnchor="middle">⛵</text>
            <Txt x={115} y={258} size={14}>the map of your trip</Txt>
          </g>
        ) : (
          <g>
            <path d="M115 55C150 95 150 150 140 205H90C80 150 80 95 115 55Z" fill="#92400e" stroke="#451a03" strokeWidth="4" /><path d="M115 85C135 110 135 150 130 190H100C95 150 95 110 115 85Z" fill="#d6a76c" />
            <Txt x={115} y={40} size={15}>⬆ front of the ship</Txt>
            <g fill="#e2e8f0" opacity="0.75"><ellipse cx={40} cy={90} rx={60} ry={17} /><ellipse cx={195} cy={130} rx={50} ry={14} /><ellipse cx={70} cy={225} rx={85} ry={20} /></g>
          </g>
        )}
        <circle cx={340} cy={148} r={98} fill="#b45309" /><circle cx={340} cy={148} r={86} fill="#fff" />
        <path d="M340 66l11 17h-22z" fill="#334155" /><Txt x={340} y={38} size={15}>⬆ front of the ship</Txt>
        <g transform="translate(340 148)"><g style={{ transform: `rotate(${-turn * 45}deg)`, transition: 'transform 500ms' }}><path d="M0 -60L12 0H-12Z" fill="#dc2626" /><path d="M0 60L12 0H-12Z" fill="#2563eb" /></g><circle r={5} fill="#1f2937" /></g>
      </Stage>
      {!sailed ? (
        <div className="flex flex-wrap gap-2">
          <Button soft onClick={() => setTurn(turn - 1)}>↩️ Turn left</Button>
          <Button soft onClick={() => setTurn(turn + 1)}>↪️ Turn right</Button>
          <Button onClick={sail}>⛵ Sail!</Button>
        </div>
      ) : !done && (
        <div className="space-y-2 rounded-2xl bg-white p-4 text-lg font-bold text-slate-700">
          {right ? <p>⚓ Home! The needle pointed to the front, so you sailed north.</p> : <p>You sailed {WAYS[way]}, but the harbour is {WAYS[HOMES[round]]}. {round === 0 ? 'The red needle shows north. Bring it to the front of the ship.' : 'Think: when you look north, east is on your right. So when you look east, north is on your left.'}</p>}
          <Button onClick={() => { setSailed(false); if (right) { setTurn(turn + 4); onRound() } }}>{right ? 'One more trip ➜' : '🔁 Try again'}</Button>
        </div>
      )}
    </>
  )
}

const NAMES = ['Spin a magnet', 'Spin plain iron', 'Make a magnet', 'Float your needle', 'Sail home']
const FOUND: Found[] = [
  { saw: 'Three spins, and the red end (N) stopped at the mountain every time.', means: `The mountain is in the north. ${EARTH}` },
  { saw: 'The iron bar stopped in a different place each time.', means: 'Plain iron is not a magnet, so it has no favourite direction. Only a magnet can show you north.' },
  { saw: 'The tiny magnets in the needle were mixed up. With every stroke, more of them turned the same way.', means: 'Now they all pull together: your needle has become a magnet. That is why you must rub in one direction only.' },
  { saw: 'You spun the needle, and its red tip came back to the mountain.', means: 'A magnet that can turn freely and shows north is a compass. You have just made one!' },
  { saw: 'There was no land, no Sun and no stars, but the needle showed north. From north you found east.', means: 'This is how sailors found their way. If you know north, you know all the directions.' },
]
export default function CompassLab({ onGoal }: LabProps) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [round, setRound] = useState(0)
  const part = { done, onDone: () => { setDone(true); onGoal(step) } }
  const todo = [
    'A magnet hangs on a thread. Press Spin. Watch the red end: where does it stop?',
    'Now plain iron hangs on the thread. Spin it 3 times. Does it also stop at the mountain?',
    'Pull the magnet along the needle, from the eye to the tip. Do it 5 times, and watch the tiny magnets inside.',
    'Put the needle on water, so that it can turn. Where does the red tip point?',
    SHIP_TODO(round),
  ][step]
  return (
    <Guide step={step} names={NAMES} todo={todo} found={done ? FOUND[step] : null} onNext={() => { setStep(step + 1); setDone(false) }}>
      {step < 2 ? <Spin key={step} iron={step === 1} {...part} /> : step === 2 ? <Rub {...part} /> : step === 3 ? <Float {...part} /> : <Ship round={round} onRound={() => setRound(1)} {...part} />}
    </Guide>
  )
}
