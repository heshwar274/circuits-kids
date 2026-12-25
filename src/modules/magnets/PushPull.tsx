import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Bar, useFrames } from '../../components/MagnetParts'
import { Button, Guide, Results, ShowMe, Stage, Txt } from '../kit'
import type { Found } from '../kit'
import type { LabProps } from '../types'
import { clamp, useDrag } from '../useDrag'

// ↔️ Lab 4: a toy car with a magnet on it. Push it and pull it without touching. Then find a hidden magnet.
type Pole = 'N' | 'S'
type Effect = 'pull' | 'push' | 'nothing'
const LEN = 92
const CAR = 220 // where the car starts
const GARAGE = 360
const WORDS: Record<Effect, string> = { pull: 'comes closer', push: 'runs away', nothing: 'nothing happens' }

type RoadProps = {
  pole: Pole // the end of your magnet that looks at the car
  near: Effect // what that does to the car (or the grey bar)
  load: ReactNode // what stands on the road, drawn from 0 to LEN
  garage?: boolean
  hand?: boolean // show the moving hand
  onEffect?: (e: Effect) => void
  onPlace?: (x: number) => void
}
function Road({ pole, near, load, garage, hand, onEffect, onPlace }: RoadProps) {
  const [b, setB] = useState(8)
  const [a, setA] = useState(CAR)
  const sim = useRef({ a: CAR, b: 8, want: 8, v: 0, told: false }) // want: where the finger is
  useFrames((dt) => {
    const s = sim.current
    const to = clamp(s.want, 8, s.a - LEN - (near === 'push' ? 9 : 1))
    const holds = near === 'pull' && s.a - (s.b + LEN) <= 25 // they hold on to each other: your hand takes the car along
    s.b = holds ? Math.max(to, s.a - LEN - 25) : to
    setB(s.b)
    const gap = Math.max(4, s.a - (s.b + LEN))
    // a quick hand may already touch the car before it can roll
    if (!s.told && (near === 'nothing' ? gap < 30 : Math.abs(s.a - CAR) > 20 || (near === 'pull' && gap < 6))) {
      s.told = true
      onEffect?.(near)
    }
    if (near === 'nothing') return
    const force = gap < 110 ? 900000 / (gap + 12) ** 2 : 0
    s.v = (s.v + (near === 'push' ? force : -force) * dt) * Math.exp(-3.5 * dt)
    if (Math.abs(s.v) < 1) return
    const free = s.a + s.v * dt
    const next = clamp(free, s.b + LEN + 1, 480 - LEN - 6)
    if (next !== free) s.v = 0
    s.a = next
    setA(next)
    onPlace?.(next)
  })
  const drag = useDrag({ x: b, y: 0 }, (x) => { sim.current.want = x }, { end: () => { sim.current.want = sim.current.b } })
  return (
    <Stage w={480} h={165} label="Your magnet on the left, and a road">
      <rect y={118} width={480} height={47} fill="#94a3b8" /><path d="M0 142H480" stroke="#fff" strokeWidth="3" strokeDasharray="18 14" />
      {garage && <g><path d="M352 118V42L416 14L480 42V118Z" fill="#fecaca" stroke="#991b1b" strokeWidth="3" /><Txt x={416} y={42} size={13}>garage</Txt></g>}
      <g transform={`translate(${a} 0)`}>{load}</g>
      <g {...drag} role="button" aria-label="Your magnet. Drag it, or use the arrow keys">
        <rect x={b} y={30} width={LEN} height={85} fill="transparent" />
        <Bar x={b + LEN / 2} y={75} length={LEN} width={30} angle={pole === 'N' ? 0 : 180} />
        <text x={b + 14} y={56} fontSize={30} textAnchor="middle">✋</text>
      </g>
      {hand && b === 8 && <ShowMe path="M60 92H165" />}
    </Stage>
  )
}

// the car: end = the pole that looks at you
const Car = ({ end, at }: { end: Pole; at: number }) => (
  <g>
    <Bar x={LEN / 2} y={75} length={LEN} width={26} angle={end === 'N' ? 180 : 0} />
    <path d={`M2 89H${LEN - 2}L${LEN - 6} 110H6Z`} fill="#facc15" stroke="#1f2937" strokeWidth="2.5" />
    {[20, LEN - 20].map((x) => <g key={x} transform={`translate(${x} 110) rotate(${at})`}><circle r={10} fill="#1f2937" /><path d="M-6 0H6M0 -6V6" stroke="#fff" strokeWidth="2" /></g>)}
  </g>
)
const pair = (mine: Pole, car: Pole): Effect => (mine === car ? 'push' : 'pull')

function Try({ mine, car, hand, onDone }: { mine: Pole; car: Pole; hand?: boolean; onDone: () => void }) {
  const [x, setX] = useState(0)
  return <Road pole={mine} near={pair(mine, car)} hand={hand} load={<Car end={car} at={x} />} onPlace={setX} onEffect={onDone} />
}

// the car is turned: its S end looks at you. Both ends of your magnet, then the whole table
function Turned({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [mine, setMine] = useState<Pole>('N')
  const [seen, setSeen] = useState<Pole[]>([])
  const see = () => {
    const all = seen.includes(mine) ? seen : [...seen, mine]
    setSeen(all)
    if (all.length === 2) onDone()
  }
  const row = (a: Pole, b: Pole, known: boolean) => [a, b, known ? `The car ${WORDS[pair(a, b)]}` : '…']
  return (
    <>
      <Try key={mine} mine={mine} car="S" onDone={see} />
      {!done && seen.length === 1 && seen[0] === mine && <Button onClick={() => setMine(mine === 'N' ? 'S' : 'N')}>🔄 Good! Now turn your magnet</Button>}
      <Results title="Which ends looked at each other?" head={['My end', 'Car end', 'What happened']} rows={[row('N', 'N', true), row('S', 'N', true), row('N', 'S', seen.includes('N')), row('S', 'S', seen.includes('S'))]} />
    </>
  )
}

function Park({ parked, onParked, done, onDone }: { parked: boolean; onParked: () => void; done: boolean; onDone: () => void }) {
  const [mine, setMine] = useState<Pole>('S')
  const [x, setX] = useState(CAR)
  const place = (to: number) => {
    setX(to)
    if (!parked && to > GARAGE) onParked()
    if (parked && !done && to < 170) onDone()
  }
  return (
    <>
      <Road pole={mine} near={pair(mine, 'N')} garage load={<Car end="N" at={x} />} onPlace={place} />
      <Button onClick={() => setMine(mine === 'N' ? 'S' : 'N')}>🔄 Turn your magnet (now {mine} looks at the car)</Button>
    </>
  )
}

const BARS = [{ name: 'A', ends: ['pull', 'pull'] }, { name: 'B', ends: ['nothing', 'nothing'] }, { name: 'C', ends: ['pull', 'push'] }] as const
const HINTS = ['Bar A came closer at both ends. Plain iron does that too. What can only a magnet do?', 'Bar B did nothing at all. A magnet would feel your magnet.']
function Hidden({ done, onDone }: { done: boolean; onDone: () => void }) {
  const [test, setTest] = useState(0) // 0 to 5: bar A end 1, bar A end 2, bar B …
  const [seen, setSeen] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const bar = Math.floor(test / 2)
  const all = seen === 6
  return (
    <>
      <Road
        key={test}
        pole="N"
        near={BARS[bar].ends[test % 2]}
        onEffect={() => setSeen(Math.max(seen, test + 1))}
        load={<g><rect y={62} width={LEN} height={28} rx={3} fill="#a3a3a3" stroke="#1f2937" strokeWidth="2.5" /><Txt x={LEN / 2} y={82} size={17}>{BARS[bar].name}</Txt><Txt x={14} y={81} size={12}>{(test % 2) + 1}</Txt><Txt x={LEN - 14} y={81} size={12}>{2 - (test % 2)}</Txt>{[20, LEN - 20].map((x) => <circle key={x} cx={x} cy={105} r={13} fill="#facc15" stroke="#92400e" strokeWidth="2" />)}</g>}
      />
      {!all && <Button disabled={seen <= test} onClick={() => setTest(test + 1)}>{test % 2 ? 'Next bar ➜' : '🔄 Turn the grey bar'}</Button>}
      <Results title="My N end looked at…" head={['Bar', 'End 1', 'End 2']} rows={BARS.map((x, i) => [x.name, ...[0, 1].map((k) => (seen > i * 2 + k ? WORDS[x.ends[k]] : '…'))])} />
      {all && !done && (
        <div className="space-y-2 rounded-2xl bg-white p-4 text-lg font-bold text-slate-700">
          <p className="font-extrabold">Which bar is the magnet?</p>
          <div className="flex gap-2">{BARS.map((x, i) => <Button key={x.name} soft onClick={() => (i === 2 ? onDone() : setWrong(i))}>Bar {x.name}</Button>)}</div>
          {wrong !== null && <p className="text-rose-700">Not this one. {HINTS[wrong]}</p>}
        </div>
      )}
    </>
  )
}

const NAMES = ['N looks at N', 'S looks at N', 'Turn the car', 'Park the car', 'Find the hidden magnet']
const FOUND: Found[] = [
  { saw: 'The car ran away, and you never touched it!', means: 'N and N push each other away.' },
  { saw: 'You turned your magnet round, and now the car came to you.', means: 'S and N pull each other.' },
  { saw: 'N with S: the car came. S with S: it ran away.', means: 'Same letters push, different letters pull. It is always like this, with every magnet.' },
  { saw: 'You pushed the car in with N, and pulled it out with S.', means: 'You used the rule: same ends push, different ends pull. You can move a magnet without touching it.' },
  { saw: 'Bar C came closer at one end and ran away at the other.', means: 'Only a magnet can be pushed away. Bar A was plain iron: pulled at both ends. Bar B was wood: nothing at all.' },
]
export default function PushPull({ onGoal }: LabProps) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [parked, setParked] = useState(false)
  const part = { done, onDone: () => { if (!done) { setDone(true); onGoal(step) } } }
  const todo = [
    'The car has a magnet on it. Its N end looks at you. Pull your magnet towards the car, with N in front.',
    'Your magnet is turned round. Now S is in front. Pull it towards the car again.',
    'Now the car is turned: its S end looks at you. Try your N end, then your S end.',
    parked ? 'Parked! Now get the car out of the garage again. Which end do you need?' : 'Put the car in the garage without touching it. Which end must look at the car: N or S?',
    'One of three grey bars is a magnet. Bring your N end to both ends of every bar.',
  ][step]
  return (
    <Guide step={step} names={NAMES} todo={todo} found={done ? FOUND[step] : null} onNext={() => { setStep(step + 1); setDone(false) }}>
      {step < 2 ? <Try key={step} mine={step ? 'S' : 'N'} car="N" hand={step === 0} onDone={part.onDone} /> : step === 2 ? <Turned {...part} /> : step === 3 ? <Park parked={parked} onParked={() => setParked(true)} {...part} /> : <Hidden {...part} />}
    </Guide>
  )
}
