import { useMemo, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { barMagnet, clipsLifted, needleAngle } from '../magnets'
import { Btn } from './CodeScenes'
import type { InteractProps } from './InteractiveScenes'
import { Bar, Compass, CompassGrid, FieldLines, Label, Lamp, Row, Slider, Svg, useFrames } from './MagnetParts'
import { INK } from './sceneGeometry'

// ======================================================================
// 🧲 Scenes for the three magnet lessons: the field, electromagnets, motors and generators.
// The field lines and compass needles are calculated (magnets.ts), not drawn by hand.
// ======================================================================

// ---------- 1. what is a magnetic field? ----------

const THINGS = [
  { id: 'clip', emoji: '📎', name: 'steel paper clip', sticks: true, stuckAt: 92 },
  { id: 'ring', emoji: '💍', name: 'gold ring', sticks: false, stuckAt: 0 },
  { id: 'bolt', emoji: '🔩', name: 'iron bolt', sticks: true, stuckAt: 208 },
  { id: 'ruler', emoji: '📏', name: 'plastic ruler', sticks: false, stuckAt: 0 },
  { id: 'pencil', emoji: '✏️', name: 'wooden pencil', sticks: false, stuckAt: 0 },
]

// tap things to find the two that stick
export function MagStickScene({ waiting, onDone, onTry }: InteractProps) {
  const [tried, setTried] = useState<string[]>([])
  const test = (t: (typeof THINGS)[number]) => {
    if (tried.includes(t.id)) return
    const all = [...tried, t.id]
    setTried(all)
    if (!t.sticks) onTry(`The ${t.name} does not stick. ${t.id === 'ring' ? 'Gold is a metal, but not every metal is magnetic!' : 'Try something made of iron or steel.'}`)
    else if (THINGS.filter((x) => x.sticks).every((x) => all.includes(x.id))) onDone()
  }
  return (
    <div className="w-full">
      <Svg label="A magnet and five things to test">
        <Bar x={150} y={30} length={150} width={34} />
        {THINGS.map((t, i) => {
          const tested = tried.includes(t.id)
          const up = t.sticks && tested
          return (
            <g key={t.id} style={{ transform: `translate(${up ? t.stuckAt : 34 + i * 58}px, ${up ? 62 : 130}px)`, transition: 'transform 0.35s ease-in' }} opacity={tested && !t.sticks ? 0.4 : 1}>
              <text fontSize="30" textAnchor="middle" dominantBaseline="central">
                {t.emoji}
              </text>
            </g>
          )
        })}
      </Svg>
      <Row>
        {THINGS.map((t) => {
          const tested = tried.includes(t.id)
          const look = !tested
            ? `bg-white text-slate-700 ring-sky-300 hover:bg-sky-50 ${waiting ? 'animate-pulse' : ''}`
            : t.sticks
              ? 'bg-emerald-100 text-emerald-800 ring-emerald-300'
              : 'bg-slate-100 text-slate-500 ring-slate-200'
          return (
            <button key={t.id} onClick={() => test(t)} className={`rounded-full px-3 py-1.5 text-sm font-extrabold ring-2 ${look}`}>
              {t.emoji} {t.name} {tested && (t.sticks ? '✓ sticks' : '✗')}
            </button>
          )
        })}
      </Row>
    </div>
  )
}

// drag the magnet: the compasses and the lines follow
export function MagFieldScene({ waiting, onDone }: InteractProps) {
  const [at, setAt] = useState({ x: 150, y: 85 })
  const [angle, setAngle] = useState(0)
  const [grab, setGrab] = useState<{ dx: number; dy: number } | null>(null)
  const [moved, setMoved] = useState(0)
  const [lines, setLines] = useState(true)
  const poles = useMemo(() => barMagnet(at.x, at.y, angle, 62), [at, angle])

  const spot = (e: ReactPointerEvent<SVGGElement>) => {
    const box = e.currentTarget.ownerSVGElement?.getScreenCTM()
    return box ? new DOMPoint(e.clientX, e.clientY).matrixTransform(box.inverse()) : null
  }
  const count = (by: number) => {
    const total = moved + by
    if (moved < 60 && total >= 60) onDone()
    setMoved(total)
  }
  return (
    <div className="w-full">
      <Svg label="A bar magnet with its field lines and many small compasses" drag>
        {lines && <FieldLines poles={poles} />}
        <CompassGrid poles={poles} hide={(x, y) => Math.hypot(x - at.x, y - at.y) < 42} />
        <g
          style={{ cursor: grab ? 'grabbing' : 'grab', touchAction: 'none' }}
          onPointerDown={(e) => {
            const p = spot(e)
            if (!p) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setGrab({ dx: p.x - at.x, dy: p.y - at.y })
          }}
          onPointerMove={(e) => {
            const p = grab && spot(e)
            if (!p) return
            const next = { x: Math.max(40, Math.min(260, p.x - grab.dx)), y: Math.max(30, Math.min(140, p.y - grab.dy)) }
            count(Math.hypot(next.x - at.x, next.y - at.y))
            setAt(next)
          }}
          onPointerUp={() => setGrab(null)}
          onPointerCancel={() => setGrab(null)}
        >
          <circle cx={at.x} cy={at.y} r="42" fill="transparent" />
          <Bar x={at.x} y={at.y} angle={angle} />
          {waiting && moved < 60 && <circle cx={at.x} cy={at.y} r="42" fill="none" stroke="#f59e0b" strokeWidth="4" className="animate-pulse" />}
        </g>
      </Svg>
      <Row>
        <Btn
          onClick={() => {
            setAngle((angle + 45) % 360)
            count(30)
          }}
        >
          🔄 Turn the magnet
        </Btn>
        <Btn onClick={() => setLines(!lines)}>{lines ? '🙈 Hide the lines' : '👁️ Show the lines'}</Btn>
      </Row>
    </div>
  )
}

// two magnets: turn one round and they push instead of pull
export function MagPolesScene({ waiting, onDone }: InteractProps) {
  const [turned, setTurned] = useState(false)
  const [gap, setGap] = useState(50) // between the two magnets
  useFrames((dt) => {
    const target = turned ? 92 : 8
    if (Math.abs(target - gap) > 0.5) setGap(gap + (target - gap) * Math.min(1, dt * 3))
  })
  const left = 150 - gap / 2 - 33
  const right = 150 + gap / 2 + 33
  const poles = useMemo(() => [...barMagnet(left, 85, 0, 58), ...barMagnet(right, 85, turned ? 180 : 0, 58)], [left, right, turned])
  return (
    <div className="w-full">
      <Svg label={turned ? 'Two north poles push each other away' : 'A north and a south pole pull together'}>
        <FieldLines poles={poles} perPole={12} />
        <Bar x={left} y={85} length={66} />
        <Bar x={right} y={85} length={66} angle={turned ? 180 : 0} />
        <rect x="50" y="3" width="200" height="21" rx="10" fill="white" opacity="0.92" />
        <Label x={150} y={18} size={13} fill={turned ? '#b91c1c' : '#047857'}>
          {turned ? '← N and N push apart →' : '→ N and S pull together ←'}
        </Label>
      </Svg>
      <Row>
        <Btn
          pulse={waiting}
          onClick={() => {
            if (!turned) onDone()
            setTurned(!turned)
          }}
        >
          🔄 Turn the right magnet round
        </Btn>
      </Row>
    </div>
  )
}

// bring the magnet closer until the paper clip jumps
export function MagDistanceScene({ waiting, onDone }: InteractProps) {
  const [cm, setCm] = useState(10)
  const [jumped, setJumped] = useState(false)
  const strength = Math.min(1, (2 / cm) ** 3) // twice as far = about 8 times weaker
  const x = 50 + cm * 18 // the near end of the magnet
  const change = (v: number) => {
    setCm(v)
    if (v <= 3 && !jumped) {
      setJumped(true)
      onDone()
    }
    if (v >= 6) setJumped(false)
  }
  return (
    <div className="w-full">
      <Svg label={`The magnet is ${cm} centimetres from the paper clip`}>
        <Bar x={x + 30} y={70} length={60} angle={180} />
        <text x={jumped ? x - 10 : 36} y="72" fontSize="26" textAnchor="middle" dominantBaseline="central">
          📎
        </text>
        {!jumped && (
          <>
            <line x1="50" y1="98" x2={x} y2="98" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />
            <Label x={(50 + x) / 2} y={113}>
              {cm} cm
            </Label>
          </>
        )}
        <Label x={58} y={151}>
          Pull:
        </Label>
        <rect x="84" y="138" width="180" height="16" rx="8" fill="#e2e8f0" />
        <rect x="84" y="138" width={Math.max(3, 180 * strength)} height="16" rx="8" fill="#7c3aed" />
        <Label x={150} y={24} size={13} fill={jumped ? '#047857' : '#475569'}>
          {jumped ? 'Snap! The clip jumped to the magnet.' : 'The field is too weak here.'}
        </Label>
      </Svg>
      <Slider label="🧲 close" min={2} max={10} value={cm} glow={waiting && !jumped} onChange={change} />
    </div>
  )
}

// the Earth is a giant magnet: its S pole sits near the North Pole, so compasses point north
const EARTH = barMagnet(150, 85, 80, 34)
const EARTH_SPOTS = [
  [80, 85],
  [220, 85],
  [100, 35],
  [200, 135],
]
export function MagEarthScene() {
  return (
    <Svg label="The Earth with its magnetic field and compasses">
      <rect width="300" height="170" rx="12" fill="#0f172a" />
      <FieldLines poles={EARTH} color="#a78bfa" perPole={16} />
      <circle cx="150" cy="85" r="34" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
      <path d="M 132 72 q 12 -10 20 0 q 6 12 -6 14 q -14 4 -14 -14 M 156 92 q 14 -6 16 6 q -2 10 -10 8 q -10 -4 -6 -14" fill="#22c55e" />
      {EARTH_SPOTS.map(([x, y]) => (
        <Compass key={x} x={x} y={y} r={13} angle={needleAngle(EARTH, x, y)} />
      ))}
      <rect x="112" y="30" width="76" height="16" rx="8" fill="#0f172a" />
      <Label x={150} y={42} size={11} fill="#e0f2fe">
        North Pole
      </Label>
      <rect x="112" y="124" width="76" height="16" rx="8" fill="#0f172a" />
      <Label x={150} y={136} size={11} fill="#e0f2fe">
        South Pole
      </Label>
    </Svg>
  )
}

// ---------- 2. a magnet made with electricity ----------

// a wire over a compass: switch on, and the needle swings
const WIRE_LOOP = 'M 85 25 H 235 V 140 H 85 Z'
export function MagWireScene({ waiting, onDone }: InteractProps) {
  const [on, setOn] = useState(false)
  return (
    <div className="w-full">
      <Svg label={on ? 'Current flows and the compass needle has turned' : 'No current: the compass points north'}>
        <path d={WIRE_LOOP} fill="none" stroke={INK} strokeWidth="9" strokeLinejoin="round" />
        <path d={WIRE_LOOP} fill="none" stroke={on ? '#facc15' : '#86efac'} strokeWidth="5" strokeLinejoin="round" strokeDasharray={on ? '10 6' : undefined}>
          {on && <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.6s" repeatCount="indefinite" />}
        </path>
        {/* the compass lies under the left wire */}
        <circle cx="85" cy="82" r="32" fill="white" stroke="#94a3b8" strokeWidth="4" />
        <Label x={97} y={64} size={10}>
          N
        </Label>
        <g style={{ transform: `rotate(${on ? -135 : -90}deg)`, transformOrigin: '85px 82px', transition: 'transform 0.5s ease-out' }}>
          <polygon points="109,82 85,88 85,76" fill="#dc2626" />
          <polygon points="61,82 85,88 85,76" fill="#2563eb" />
        </g>
        <line x1="85" y1="46" x2="85" y2="118" stroke={on ? '#facc15' : '#86efac'} strokeWidth="5" opacity="0.5" />
        {on && <polygon points="85,33 78,46 92,46" fill="#ea580c" />}
        {/* battery: + on the left, so the current goes up the left wire */}
        <rect x="130" y="126" width="60" height="28" rx="5" fill="#f59e0b" stroke={INK} strokeWidth="2.5" />
        <Label x={141} y={145} size={16}>
          +
        </Label>
        <Label x={179} y={145} size={16}>
          −
        </Label>
        <Lamp x={235} y={82} level={on ? 1 : 0} />
      </Svg>
      <Row>
        <Btn
          pulse={waiting && !on}
          onClick={() => {
            if (!on) onDone()
            setOn(!on)
          }}
        >
          {on ? '⏹ Switch off' : '⚡ Switch on the current'}
        </Btn>
      </Row>
    </div>
  )
}

// a coil has a field just like a bar magnet; swap the battery and it flips
export function MagCoilScene({ waiting, onDone }: InteractProps) {
  const [state, setState] = useState<'off' | 'on' | 'swapped'>('off')
  const flip = state === 'swapped'
  const on = state !== 'off'
  const poles = useMemo(() => barMagnet(150, 85, flip ? 180 : 0, 110), [flip])
  return (
    <div className="w-full">
      <Svg label={on ? 'A coil with current: its field looks like a bar magnet’s' : 'A coil with no current'}>
        {on && <FieldLines poles={poles} />}
        {[30, 270].map((x) => (
          <Compass key={x} x={x} y={85} r={15} angle={on ? (flip ? 180 : 0) : -90} />
        ))}
        {/* inside the coil the field runs straight on, from S back to N */}
        <rect x="95" y="61" width="110" height="48" fill="#fff7ed" />
        {on &&
          [73, 85, 97].map((y) => (
            <g key={y} transform={flip ? `rotate(180 150 ${y})` : undefined}>
              <line x1="97" x2="203" y1={y} y2={y} stroke="#a78bfa" strokeWidth="1.5" />
              <polygon points={`158,${y} 149,${y - 4} 149,${y + 4}`} fill="#a78bfa" />
            </g>
          ))}
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={102 + i * 12} cy="85" rx="7" ry="24" fill="none" stroke="#b45309" strokeWidth="4" />
        ))}
        {on &&
          [
            { x: flip ? 80 : 220, text: 'N', fill: '#dc2626' },
            { x: flip ? 220 : 80, text: 'S', fill: '#2563eb' },
          ].map((p) => (
            <g key={p.text}>
              <circle cx={p.x} cy="55" r="11" fill={p.fill} />
              <Label x={p.x} y={60} size={14} fill="white">
                {p.text}
              </Label>
            </g>
          ))}
      </Svg>
      <Row>
        <Btn pulse={waiting && !on} onClick={() => setState(on ? 'off' : 'on')}>
          {on ? '⏹ Switch off' : '⚡ Switch on'}
        </Btn>
        {on && (
          <Btn
            pulse={waiting}
            onClick={() => {
              setState(flip ? 'on' : 'swapped')
              onDone()
            }}
          >
            🔁 Swap the battery round
          </Btn>
        )}
      </Row>
    </div>
  )
}

// more turns, more batteries: lift 8 clips, then let them go
export function MagCraneScene({ waiting, onDone }: InteractProps) {
  const [turns, setTurns] = useState(10)
  const [batteries, setBatteries] = useState(1)
  const [on, setOn] = useState(false)
  const [best, setBest] = useState(false) // 8 clips were lifted
  const [done, setDone] = useState(false)
  const clips = on ? clipsLifted(turns, batteries) : 0
  const look = (t: number, b: number, o: boolean) => {
    if (o && clipsLifted(t, b) >= 8) setBest(true)
    if (!o && best && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <div className="w-full">
      <Svg label={`An electromagnet lifting ${clips} paper clips`}>
        <rect x="138" y="14" width="24" height="72" rx="4" fill="#94a3b8" stroke={INK} strokeWidth="2.5" />
        {Array.from({ length: turns / 5 }, (_, i) => (
          <line key={i} x1="134" x2="166" y1={24 + i * 5.5} y2={21 + i * 5.5} stroke={on ? '#f97316' : '#b45309'} strokeWidth="4" strokeLinecap="round" />
        ))}
        {Array.from({ length: 15 }, (_, i) => {
          const place = i < clips ? `translate(${118 + (i % 5) * 16}px, ${102 + Math.floor(i / 5) * 14}px)` : `translate(${45 + i * 15}px, 162px)`
          return (
            <text key={i} fontSize="17" textAnchor="middle" style={{ transform: place, transition: 'transform 0.3s ease-in' }}>
              📎
            </text>
          )
        })}
        {Array.from({ length: batteries }, (_, i) => (
          <text key={i} x={30 + i * 24} y="40" fontSize="24">
            🔋
          </text>
        ))}
        <Label x={235} y={48} size={30} fill={clips >= 8 ? '#047857' : '#334155'}>
          {clips}
        </Label>
        <Label x={235} y={66}>
          clips lifted
        </Label>
      </Svg>
      <Slider
        label={`${turns} turns`}
        min={10}
        max={50}
        step={5}
        value={turns}
        glow={waiting && !best}
        onChange={(v) => {
          setTurns(v)
          look(v, batteries, on)
        }}
      />
      <Slider
        label={`${batteries} 🔋`}
        min={1}
        max={3}
        value={batteries}
        glow={waiting && !best}
        onChange={(v) => {
          setBatteries(v)
          look(turns, v, on)
        }}
      />
      <Row>
        <Btn
          pulse={waiting && (!on || best)}
          onClick={() => {
            setOn(!on)
            look(turns, batteries, !on)
          }}
        >
          {on ? '⏹ Switch off' : '⚡ Switch on'}
        </Btn>
      </Row>
    </div>
  )
}

// ---------- 3. motor and generator ----------

// a coil between two magnets; its poles swap every half turn, so it keeps going
export function MagMotorScene({ waiting, onDone }: InteractProps) {
  const [volts, setVolts] = useState(0)
  const [swapped, setSwapped] = useState(false)
  const [angle, setAngle] = useState(250)
  useFrames((dt) => {
    if (volts) setAngle((angle + (swapped ? -1 : 1) * volts * 45 * dt + 360) % 360)
  })
  // this end is N on its way to the S magnet, and S on the way back
  const north = angle > 180 !== swapped
  const a = (angle * Math.PI) / 180
  const [dx, dy] = [Math.cos(a) * 42, Math.sin(a) * 42]
  const ends = [
    { x: 150 + dx, y: 85 + dy, north },
    { x: 150 - dx, y: 85 - dy, north: !north },
  ]
  return (
    <div className="w-full">
      <Svg label={volts ? 'The motor is spinning' : 'The motor is still'}>
        <rect x="14" y="45" width="60" height="80" rx="6" fill="#dc2626" stroke={INK} strokeWidth="2.5" />
        <rect x="226" y="45" width="60" height="80" rx="6" fill="#2563eb" stroke={INK} strokeWidth="2.5" />
        <Label x={44} y={93} size={24} fill="white">
          N
        </Label>
        <Label x={256} y={93} size={24} fill="white">
          S
        </Label>
        <line x1={150 - dx} y1={85 - dy} x2={150 + dx} y2={85 + dy} stroke="#b45309" strokeWidth="14" />
        {ends.map((e, i) => (
          <g key={i}>
            <circle cx={e.x} cy={e.y} r="15" fill={!volts ? '#cbd5e1' : e.north ? '#dc2626' : '#2563eb'} stroke={INK} strokeWidth="2.5" />
            {volts > 0 && (
              <Label x={e.x} y={e.y + 5} size={14} fill="white">
                {e.north ? 'N' : 'S'}
              </Label>
            )}
          </g>
        ))}
        <circle cx="150" cy="85" r="8" fill="#475569" stroke={INK} strokeWidth="2" />
        <Label x={150} y={164}>
          {volts ? `${volts} V → spinning ${swapped ? 'anticlockwise ↺' : 'clockwise ↻'}` : 'no current, no magnet, no spin'}
        </Label>
      </Svg>
      <Slider label={`🔋 ${volts} V`} min={0} max={9} value={volts} glow={waiting && !volts} onChange={setVolts} />
      <Row>
        <Btn
          pulse={waiting && volts > 0}
          onClick={() => {
            setSwapped(!swapped)
            if (volts) onDone()
          }}
        >
          🔁 Swap the wires
        </Btn>
      </Row>
    </div>
  )
}

// push the handle: a magnet spins inside a coil and the bulb lights
export function MagGeneratorScene({ waiting, onDone }: InteractProps) {
  const [spin, setSpin] = useState({ angle: 0, speed: 0 }) // speed 0 to 1
  const [done, setDone] = useState(false)
  useFrames((dt) => {
    if (spin.speed > 0.01) setSpin({ angle: (spin.angle + spin.speed * 700 * dt) % 360, speed: spin.speed * (1 - 0.45 * dt) })
    else if (spin.speed) setSpin({ ...spin, speed: 0 })
  })
  const push = () => {
    const speed = Math.min(1, spin.speed + 0.16)
    setSpin({ ...spin, speed })
    if (speed > 0.6 && !done) {
      setDone(true)
      onDone()
    }
  }
  const a = (spin.angle * Math.PI) / 180
  const [hx, hy] = [50 + Math.cos(a) * 28, 85 + Math.sin(a) * 28]
  const needle = Math.sin(a) * spin.speed * 1.2 // the push changes direction every half turn
  return (
    <div className="w-full">
      <Svg label={`A generator. The bulb is ${spin.speed > 0.6 ? 'bright' : spin.speed > 0.1 ? 'dim' : 'off'}`}>
        <line x1="50" y1="85" x2="130" y2="85" stroke="#64748b" strokeWidth="6" />
        <line x1="50" y1="85" x2={hx} y2={hy} stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="9" fill="#f59e0b" stroke={INK} strokeWidth="2.5" />
        {/* the coil, above and below the magnet */}
        {[34, 136].map((y) =>
          Array.from({ length: 6 }, (_, i) => <ellipse key={`${y}${i}`} cx={118 + i * 10} cy={y} rx="6" ry="13" fill="none" stroke="#b45309" strokeWidth="4" />),
        )}
        <path d="M 174 34 H 258 V 66 M 174 136 H 258 V 102" fill="none" stroke="#b45309" strokeWidth="4" />
        <Bar x={143} y={85} angle={spin.angle} length={66} width={22} />
        <Lamp x={258} y={84} level={spin.speed} r={18} />
        {/* the voltage swings between + and − */}
        <path d="M 190 94 a 19 19 0 0 1 38 0 Z" fill="white" stroke="#94a3b8" strokeWidth="2" />
        <line x1="209" y1="94" x2={209 + Math.sin(needle) * 16} y2={94 - Math.cos(needle) * 16} stroke="#dc2626" strokeWidth="2.5" />
        <Label x={195} y={107}>
          −
        </Label>
        <Label x={223} y={107}>
          +
        </Label>
      </Svg>
      <Row>
        <Btn pulse={waiting && !done} onClick={push}>
          🔄 Push the handle
        </Btn>
        <span className="text-sm font-extrabold text-slate-600">{spin.speed > 0.6 ? '💡 Bright!' : spin.speed > 0.1 ? 'Dim… push faster!' : 'Not turning: no electricity'}</span>
      </Row>
    </div>
  )
}

// wind turns the generator, the generator lights the houses
export function MagWindScene({ waiting, onDone }: InteractProps) {
  const [wind, setWind] = useState(0)
  const [angle, setAngle] = useState(15)
  useFrames((dt) => {
    if (wind) setAngle((angle + wind * 32 * dt) % 360)
  })
  return (
    <div className="w-full">
      <Svg label={`Wind ${wind} of 10: ${Math.floor(wind / 2)} houses have light`}>
        <rect width="300" height="170" rx="12" fill="#1e3a5f" />
        <rect y="145" width="300" height="25" fill="#14532d" />
        <polygon points="72,145 80,145 78,62 74,62" fill="#e2e8f0" />
        <rect x="68" y="53" width="26" height="14" rx="5" fill="#94a3b8" stroke={INK} strokeWidth="2" />
        <g transform={`rotate(${angle} 76 60)`}>
          {[0, 120, 240].map((r) => (
            <ellipse key={r} cx="76" cy="34" rx="5" ry="26" fill="white" transform={`rotate(${r} 76 60)`} />
          ))}
        </g>
        <path d="M 94 60 H 112 V 152 H 290" fill="none" stroke="#f59e0b" strokeWidth="3" />
        <Label x={200} y={34} size={13} fill="#e2e8f0">
          ← magnets and coils inside:
        </Label>
        <Label x={200} y={51} size={13} fill="#e2e8f0">
          a giant generator
        </Label>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={`translate(${122 + i * 34} 108)`}>
            <polygon points="0,14 13,0 26,14" fill="#b91c1c" />
            <rect x="2" y="14" width="22" height="24" fill="#cbd5e1" />
            <rect x="8" y="19" width="10" height="10" fill={wind >= (i + 1) * 2 ? '#fde047' : '#334155'} />
          </g>
        ))}
      </Svg>
      <Slider
        label="🌬️ Wind"
        min={0}
        max={10}
        value={wind}
        glow={waiting && wind < 10}
        onChange={(v) => {
          setWind(v)
          if (v >= 10 && wind < 10) onDone()
        }}
      />
    </div>
  )
}
