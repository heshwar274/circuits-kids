import { useEffect, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import HandPath from './HandPath'
import type { InteractProps } from './InteractiveScenes'
import { Label, Lamp, Row, Svg } from './MagnetParts'
import { INK } from './sceneGeometry'

// ======================================================================
// 👆 Scenes for the two wiring lessons: a hand shows how, and the kid copies it.
//   "Let's connect wires!" (before Mission 1): press a dot, drag, let go. And why: no loop, no light.
//   "Plus, minus and GND" (after Mission 1): which dot is which.
// ======================================================================

type Dot = { id: string; x: number; y: number; color: string }
type Pair = [string, string]
const RED = '#dc2626'
const BLACK = '#111827'
const GREY = '#64748b'

const curve = (a: Dot, b: Dot) => `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + (Math.abs(a.y - b.y) < 8 ? 12 : 0)} ${b.x} ${b.y}`
const same = (p: Pair, q: Pair) => (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0])

// dots to join with wires: press, drag and let go (or tap one dot, then the other), like on the real board
function WireBoard({
  label,
  dots,
  wires,
  next,
  onWire,
  onWireTap,
  tapWire,
  children,
}: {
  label: string
  dots: Dot[]
  wires: Pair[]
  next: Pair | null // the hand shows this wire
  onWire: (wire: Pair) => void
  onWireTap?: (wire: Pair) => void
  tapWire?: Pair | null // the hand taps this wire
  children: ReactNode
}) {
  const [from, setFrom] = useState<{ dot: Dot; x: number; y: number; moved: boolean } | null>(null)
  const dot = (id: string) => dots.find((d) => d.id === id)!
  const spot = (e: ReactPointerEvent<SVGElement>) => {
    const box = e.currentTarget.ownerSVGElement?.getScreenCTM()
    return box ? new DOMPoint(e.clientX, e.clientY).matrixTransform(box.inverse()) : new DOMPoint()
  }
  const nearest = (p: { x: number; y: number }, not?: Dot) =>
    dots.filter((d) => d !== not && Math.hypot(d.x - p.x, d.y - p.y) < 24).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]
  const join = (a: Dot, b: Dot) => {
    setFrom(null)
    if (!wires.some((w) => same(w, [a.id, b.id]))) onWire([a.id, b.id])
  }

  const press = (e: ReactPointerEvent<SVGElement>) => {
    const p = spot(e)
    const d = nearest(p)
    if (from && d && d !== from.dot) return join(from.dot, d) // the second tap
    if (!d) return setFrom(null)
    e.currentTarget.setPointerCapture(e.pointerId)
    setFrom({ dot: d, x: p.x, y: p.y, moved: false })
  }
  const move = (e: ReactPointerEvent<SVGElement>) => {
    if (!from) return
    const p = spot(e)
    setFrom({ ...from, x: p.x, y: p.y, moved: from.moved || Math.hypot(p.x - from.dot.x, p.y - from.dot.y) > 26 })
  }
  const letGo = (e: ReactPointerEvent<SVGElement>) => {
    if (!from?.moved) return // only a tap: the wire waits for the second tap
    const d = nearest(spot(e), from.dot)
    if (d) join(from.dot, d)
    else setFrom(null)
  }

  const target = from && nearest(from, from.dot)
  return (
    <Svg label={label} drag>
      {children}
      {wires.map((w) => {
        const d = curve(dot(w[0]), dot(w[1]))
        const color = [w[0], w[1]].map((id) => dot(id).color).find((c) => c === RED) ?? [w[0], w[1]].map((id) => dot(id).color).find((c) => c === BLACK) ?? '#16a34a'
        return <path key={w.join()} d={d} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      })}
      {from && <path d={`M ${from.dot.x} ${from.dot.y} L ${from.x} ${from.y}`} stroke="#22c55e" strokeWidth="5" strokeDasharray="8 6" strokeLinecap="round" pointerEvents="none" />}
      {dots.map((d) => (
        <g key={d.id}>
          {(next?.includes(d.id) || from?.dot === d || target === d) && (
            <circle cx={d.x} cy={d.y} r={target === d ? 15 : 12} fill={target === d || from?.dot === d ? '#22c55e66' : '#facc1566'} stroke={target === d || from?.dot === d ? '#16a34a' : '#f59e0b'} strokeWidth="2.5" />
          )}
          <circle cx={d.x} cy={d.y} r="6.5" fill="white" stroke={d.color} strokeWidth="3.5" />
        </g>
      ))}
      {/* one big sheet catches the finger, so small dots are easy to hit */}
      <rect width="300" height="170" fill="transparent" style={{ touchAction: 'none', cursor: 'crosshair' }} onPointerDown={press} onPointerMove={move} onPointerUp={letGo} onPointerCancel={() => setFrom(null)} />
      {onWireTap &&
        wires.map((w) => {
          // not over the dots: those start a wire
          const [a, b] = [dot(w[0]), dot(w[1])]
          const at = (k: number) => `${a.x + (b.x - a.x) * k} ${a.y + (b.y - a.y) * k + (Math.abs(a.y - b.y) < 8 ? 5 : 0)}`
          return <path key={`tap-${w.join()}`} d={`M ${at(0.25)} L ${at(0.75)}`} stroke="transparent" strokeWidth="30" style={{ cursor: 'pointer' }} onPointerDown={() => onWireTap(w)} />
        })}
      {next && !from && <HandPath d={curve(dot(next[0]), dot(next[1]))} size={26} />}
      {tapWire && !from && (
        <g pointerEvents="none" className="animate-bounce">
          <text x={(dot(tapWire[0]).x + dot(tapWire[1]).x) / 2} y={(dot(tapWire[0]).y + dot(tapWire[1]).y) / 2 + 34} fontSize="26" textAnchor="middle">
            👆
          </text>
        </g>
      )}
    </Svg>
  )
}

// ---------- a battery and a bulb ----------

const LOOP_DOTS: Dot[] = [
  { id: 'plus', x: 70, y: 38, color: RED },
  { id: 'minus', x: 70, y: 138, color: BLACK },
  { id: 'top', x: 205, y: 38, color: GREY },
  { id: 'bottom', x: 205, y: 138, color: GREY },
]
const TOP: Pair = ['plus', 'top']
const BOTTOM: Pair = ['minus', 'bottom']
const fromBattery = (id: string) => id === 'plus' || id === 'minus'

const Battery = () => (
  <g stroke={INK} strokeWidth="2.5">
    <rect x="61" y="43" width="18" height="8" fill="#cbd5e1" />
    <rect x="48" y="51" width="44" height="80" rx="6" fill="#1f2937" />
    <rect x="48" y="51" width="44" height="26" rx="6" fill="#f59e0b" />
    <g stroke="none" fill="white" fontSize="20" fontWeight="bold" textAnchor="middle">
      <text x="70" y="71">+</text>
      <text x="70" y="121">−</text>
    </g>
  </g>
)

function BatteryAndBulb({ lit }: { lit: boolean }) {
  return (
    <>
      <Battery />
      <path d="M 205 38 H 250 V 70 M 250 106 V 138 H 205" fill="none" stroke="#94a3b8" strokeWidth="4" />
      <Lamp x={250} y={88} r={18} level={lit ? 1 : 0} />
      {lit &&
        [0, 1, 2, 3].map((i) => (
          <circle key={i} r="4" fill="#facc15" stroke="#b45309" strokeWidth="1">
            <animateMotion dur="3s" begin={`${-i * 0.75}s`} repeatCount="indefinite" path="M 70 38 H 250 V 138 H 70 V 38" />
          </circle>
        ))}
    </>
  )
}

// each battery dot goes to its own bulb dot: both wires on one dot is no loop
const closed = (wires: Pair[]) => new Set(wires.flat()).size === 4

// watch: no wires, one wire, two wires
export function WireWhyScene() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setN((x) => (x + 1) % 4), 1600)
    return () => clearInterval(t)
  }, [])
  const wires = [TOP, BOTTOM].slice(0, Math.min(2, n))
  return (
    <Svg label="Electricity needs two wires between the battery and the bulb">
      <BatteryAndBulb lit={n >= 2} />
      {wires.map((w) => {
        const [a, b] = w.map((id) => LOOP_DOTS.find((d) => d.id === id)!)
        return <path key={w[0]} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={a.color} strokeWidth="5" strokeLinecap="round" />
      })}
      {LOOP_DOTS.map((d) => (
        <circle key={d.id} cx={d.x} cy={d.y} r="6.5" fill="white" stroke={d.color} strokeWidth="3.5" />
      ))}
      <Label x={138} y={92} size={13} fill={n >= 2 ? '#047857' : '#b91c1c'}>
        {n === 0 ? 'No road' : n === 1 ? 'Half a road' : 'Full road!'}
      </Label>
    </Svg>
  )
}

function ConnectScene({ start, goal, waiting, onDone, onTry }: InteractProps & { start: Pair[]; goal: number }) {
  const [wires, setWires] = useState<Pair[]>(start)
  const add = (w: Pair) => {
    if (fromBattery(w[0]) === fromBattery(w[1]))
      return onTry(fromBattery(w[0]) ? 'That wire goes from the battery back to the battery. Take it to the bulb!' : 'That wire goes from the bulb back to the bulb. Start at the battery!')
    if (wires.flat().some((id) => w.includes(id))) return onTry('This dot has a wire already. Use the two empty dots.')
    const all = [...wires, w]
    setWires(all)
    if (all.length >= goal) onDone()
  }
  const used = new Set(wires.flat())
  const free = LOOP_DOTS.filter((d) => !used.has(d.id)).map((d) => d.id)
  const next: Pair | null = waiting && wires.length < goal ? [free.find(fromBattery)!, free.find((id) => !fromBattery(id))!] : null
  return (
    <WireBoard label="A battery and a bulb to join with wires" dots={LOOP_DOTS} wires={wires} next={next} onWire={add}>
      <BatteryAndBulb lit={closed(wires)} />
    </WireBoard>
  )
}
export const WireOneScene = (p: InteractProps) => <ConnectScene {...p} start={[]} goal={1} />
export const WireTwoScene = (p: InteractProps) => <ConnectScene {...p} start={[TOP]} goal={2} />

// take a wire away: the light goes off. Put it back: on again
export function WireBreakScene({ waiting, onDone, onTry }: InteractProps) {
  const [wires, setWires] = useState<Pair[]>([TOP, BOTTOM])
  const free = LOOP_DOTS.filter((d) => !wires.flat().includes(d.id)).map((d) => d.id) as Pair
  return (
    <WireBoard
      label="A glowing bulb with two wires"
      dots={LOOP_DOTS}
      wires={wires}
      next={waiting && wires.length === 1 ? free : null}
      tapWire={waiting && wires.length === 2 ? TOP : null}
      onWireTap={(w) => {
        if (wires.length < 2) return
        setWires(wires.filter((x) => x !== w))
        onTry('The light went off! One wire is missing, so the road is broken. Now put the wire back.')
      }}
      onWire={(w) => {
        if (wires.length !== 1) return
        if (!same(w, free)) return onTry('Join the two empty dots.')
        setWires([...wires, w])
        onDone()
      }}
    >
      <BatteryAndBulb lit={closed(wires)} />
    </WireBoard>
  )
}

// ---------- after Mission 1: which dot is which ----------

type TapDot = Dot & { text?: string; tx?: number; ty?: number; wrong?: string }

// tap the right dots, one after the other
function TapScene({ label, dots, order, waiting, onDone, onTry, children }: InteractProps & { label: string; dots: TapDot[]; order: string[][]; children: ReactNode }) {
  const [step, setStep] = useState(0)
  const [found, setFound] = useState<string[]>([])
  const tap = (d: TapDot) => {
    if (step >= order.length || found.includes(d.id)) return
    if (!order[step].includes(d.id)) return onTry(d.wrong ?? 'Not this one. Look at the signs.')
    setFound([...found, d.id])
    setStep(step + 1)
    if (step + 1 === order.length) onDone()
  }
  return (
    <Svg label={label}>
      {children}
      {dots.map((d) => {
        const ok = found.includes(d.id)
        return (
          <g key={d.id} onPointerDown={() => tap(d)} style={{ cursor: 'pointer' }}>
            <circle cx={d.x} cy={d.y} r="17" fill={ok ? '#22c55e55' : 'transparent'} stroke={ok ? '#16a34a' : waiting ? '#f59e0b' : 'none'} strokeWidth="2.5" strokeDasharray={ok ? undefined : '5 4'} />
            <circle cx={d.x} cy={d.y} r="7" fill="white" stroke={d.color} strokeWidth="4" />
            {d.text && (
              <Label x={d.tx ?? d.x} y={d.ty ?? d.y - 22} size={13} fill={d.color}>
                {d.text}
              </Label>
            )}
          </g>
        )
      })}
    </Svg>
  )
}

export function PlusMinusScene(p: InteractProps) {
  const dots: TapDot[] = [
    { id: 'neg', x: 48, y: 85, color: BLACK, wrong: 'That is −, the way back. Find the + first.' },
    { id: 'pos', x: 252, y: 85, color: RED, wrong: 'That is +, the way out. Now find the −.' },
  ]
  return (
    <TapScene {...p} label="A battery with a plus side and a minus side" dots={dots} order={[['pos'], ['neg']]}>
      <rect x="70" y="50" width="160" height="70" rx="10" fill="#1f2937" stroke={INK} strokeWidth="3" />
      <path d="M 180 50 H 220 a 10 10 0 0 1 10 10 V 110 a 10 10 0 0 1 -10 10 H 180 z" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      <rect x="230" y="70" width="10" height="30" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
      <g fill="white" fontWeight="bold" textAnchor="middle">
        <text x="100" y="98" fontSize="36">−</text>
        <text x="206" y="98" fontSize="36">+</text>
      </g>
      <Label x={250} y={30} size={12} fill={RED}>way out</Label>
      <Label x={50} y={30} size={12} fill={BLACK}>way back</Label>
    </TapScene>
  )
}

export function LedLegsScene(p: InteractProps) {
  const dots: TapDot[] = [
    { id: 'long', x: 136, y: 148, color: RED, text: 'long leg', tx: 92, ty: 152, wrong: 'That is the long leg, the + side. Now tap the short one.' },
    { id: 'short', x: 164, y: 122, color: BLACK, text: 'short leg', tx: 212, ty: 127, wrong: 'That leg is shorter. Tap the longer one first.' },
  ]
  return (
    <TapScene {...p} label="An LED with a long leg and a short leg" dots={dots} order={[['long'], ['short']]}>
      <path d="M 136 84 V 142 M 164 84 V 116" stroke="#94a3b8" strokeWidth="5" />
      <path d="M 120 76 V 44 a 30 30 0 0 1 60 0 V 76 z" fill="#f87171" stroke={INK} strokeWidth="3" />
      <rect x="114" y="76" width="72" height="10" rx="3" fill="#dc2626" stroke={INK} strokeWidth="3" />
    </TapScene>
  )
}

function UnoBoard({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0e7490" stroke={INK} strokeWidth="3" />
      <rect x={x - 6} y={y + 10} width="24" height="22" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
      <text x={x + w / 2 + 6} y={y + 26} fontSize="13" fontWeight="bold" textAnchor="middle" fill="white">
        Arduino
      </text>
    </g>
  )
}

export function FindGndScene(p: InteractProps) {
  const pins: [string, string, string, string?][] = [
    ['3V3', '3.3V', GREY, 'That gives 3.3 volts. Look for 5V.'],
    ['5V', '5V', RED, 'That is 5V, the + side. Now find a GND.'],
    ['GND', 'GND', BLACK, 'That is GND, the − side. Find the 5V first.'],
    ['GND2', 'GND', BLACK, 'That is GND, the − side. Find the 5V first.'],
    ['A0', 'A0', GREY, 'A0 is a pin for sensors.'],
  ]
  const dots = pins.map(([id, text, color, wrong], i): TapDot => ({ id, x: 58 + i * 46, y: 138, color, text, ty: 112, wrong }))
  return (
    <TapScene {...p} label="An Arduino with its 5V and GND pins" dots={dots} order={[['5V'], ['GND', 'GND2']]}>
      <UnoBoard x={30} y={22} w={240} h={132} />
      <rect x="38" y="97" width="224" height="22" rx="4" fill="white" opacity="0.92" />
    </TapScene>
  )
}

// the three legs of a sensor
const SENSOR_DOTS: Dot[] = [
  { id: 'vcc', x: 88, y: 45, color: RED },
  { id: 'gnd', x: 88, y: 85, color: BLACK },
  { id: 'out', x: 88, y: 125, color: '#16a34a' },
  { id: '5V', x: 200, y: 60, color: RED },
  { id: 'GND', x: 200, y: 95, color: BLACK },
  { id: 'pin', x: 200, y: 130, color: '#16a34a' },
]
const SENSOR_GOALS: Pair[] = [['vcc', '5V'], ['gnd', 'GND'], ['out', 'pin']]
export function WireSensorScene({ waiting, onDone, onTry }: InteractProps) {
  const [wires, setWires] = useState<Pair[]>([])
  const next = SENSOR_GOALS.find((g) => !wires.some((w) => same(w, g)))
  return (
    <WireBoard
      label="A sensor to join to an Arduino"
      dots={SENSOR_DOTS}
      wires={wires}
      next={waiting ? (next ?? null) : null}
      onWire={(w) => {
        if (!SENSOR_GOALS.some((g) => same(g, w))) {
          if (w.some((x) => x === 'vcc' || x === '5V') && w.some((x) => x === 'gnd' || x === 'GND')) return onTry('Careful! That joins + straight to −. Join + to + and − to −.')
          return onTry('Not these two. VCC goes to 5V, GND goes to GND, and OUT goes to a pin.')
        }
        const all = [...wires, w]
        setWires(all)
        if (all.length === 3) onDone()
      }}
    >
      <rect x="12" y="22" width="72" height="126" rx="8" fill="#1d4ed8" stroke={INK} strokeWidth="3" />
      <UnoBoard x={204} y={14} w={90} h={142} />
      <g fill="white" fontSize="13" fontWeight="bold">
        <text x="76" y="50" textAnchor="end">VCC</text>
        <text x="76" y="90" textAnchor="end">GND</text>
        <text x="76" y="130" textAnchor="end">OUT</text>
        <text x="214" y="65">5V</text>
        <text x="214" y="100">GND</text>
        <text x="214" y="135">pin 2</text>
      </g>
    </WireBoard>
  )
}

const SIDES = [
  { id: 'battery', name: '🔋 battery', sides: true, why: '' },
  { id: 'resistor', name: '〰️ resistor', sides: false, why: 'A resistor has no + and −. Both ways round are fine!' },
  { id: 'led', name: '💡 LED', sides: true, why: '' },
  { id: 'switch', name: '🔘 switch', sides: false, why: 'A switch has no + and −. Both ways round are fine!' },
  { id: 'buzzer', name: '🔔 buzzer', sides: true, why: '' },
  { id: 'button', name: '🔴 button', sides: false, why: 'A button has no + and −. Both ways round are fine!' },
]
export function WhichSidesScene({ waiting, onDone, onTry }: InteractProps) {
  const [tried, setTried] = useState<string[]>([])
  const left = SIDES.filter((s) => s.sides && !tried.includes(s.id)).length
  return (
    <div className="flex min-h-48 w-full flex-col justify-center gap-4 py-3">
      <p className="text-center text-lg font-extrabold text-slate-700">{left ? `Find the parts with a + and a − side (${left} left)` : 'You found all three!'}</p>
      <Row>
        {SIDES.map((s) => {
          const t = tried.includes(s.id)
          return (
            <button
              key={s.id}
              onClick={() => {
                if (t) return
                const all = [...tried, s.id]
                setTried(all)
                if (!s.sides) onTry(s.why)
                else if (SIDES.every((x) => !x.sides || all.includes(x.id))) onDone()
              }}
              className={`rounded-2xl px-4 py-2.5 text-base font-extrabold ring-2 ${
                !t ? `bg-white text-slate-700 ring-sky-300 hover:bg-sky-50 ${waiting ? 'animate-pulse' : ''}` : s.sides ? 'bg-emerald-100 text-emerald-800 ring-emerald-300' : 'bg-slate-100 text-slate-500 ring-slate-200'
              }`}
            >
              {s.name} {t && (s.sides ? '+ and −' : 'any way')}
            </button>
          )
        })}
      </Row>
    </div>
  )
}

// one wire goes from + straight to −: find it
export function ShortWireScene({ waiting, onDone, onTry }: InteractProps) {
  const [gone, setGone] = useState(false)
  const line = (d: string, color: string, onTap: () => void) => (
    <g onPointerDown={onTap} style={{ cursor: 'pointer' }}>
      <path d={d} fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="transparent" strokeWidth="24" />
    </g>
  )
  const good = () => onTry('This wire is good: it goes through the bulb. Find the wire that goes from + straight to −.')
  return (
    <Svg label="A battery and a bulb with one dangerous wire">
      <BatteryAndBulb lit={gone} />
      {line('M 70 38 H 205', RED, good)}
      {line('M 70 138 H 205', BLACK, good)}
      {!gone &&
        line('M 70 38 C 10 20 10 156 70 138', '#ea580c', () => {
          setGone(true)
          onDone()
        })}
      {!gone && (
        <text x="27" y="62" fontSize="20" textAnchor="middle" className={waiting ? 'animate-pulse' : ''} pointerEvents="none">
          🔥
        </text>
      )}
      {LOOP_DOTS.map((d) => (
        <circle key={d.id} cx={d.x} cy={d.y} r="6.5" fill="white" stroke={d.color} strokeWidth="3.5" pointerEvents="none" />
      ))}
    </Svg>
  )
}
