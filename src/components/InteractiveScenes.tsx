import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { BRANCH, CODE, INK, LANE, LOOP, VIEW } from './sceneGeometry'
import { Battery, Break, Dots, GhostRes, GhostWire, GlowBulb, Pulse, PulseBox, Res, Wire } from './ScenePieces'

// Scenes where the video pauses and the kid has to do something.
//   waiting: true while Volt is asking them to act (show the pulsing hint)
//   onDone:  call once when they have done the right thing
//   onTry:   call with a friendly message when they try something else
export type InteractProps = {
  waiting: boolean
  onDone: () => void
  onTry: (message: string) => void
}

const svgClass = 'mx-auto h-48 w-full max-w-sm select-none'
const label = (x: number, y: number, text: string, size = 13, fill = '#334155') => (
  <text x={x} y={y} fontSize={size} fontWeight="bold" textAnchor="middle" fill={fill}>
    {text}
  </text>
)

// ---------- Voltage & current ----------

// tap the pump to get the water flowing
export function PumpTapScene({ waiting, onDone }: InteractProps) {
  const [on, setOn] = useState(false)
  const start = () => {
    if (on) return
    setOn(true)
    onDone()
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <path d={LOOP} fill="none" stroke="#475569" strokeWidth="16" strokeLinejoin="round" />
      <path d={LOOP} fill="none" stroke="#bae6fd" strokeWidth="11" strokeLinejoin="round" />
      {on && <Dots paths={[LOOP]} count={14} dur={5} fill="#38bdf8" stroke="#0369a1" />}

      {/* pump */}
      <g onClick={start} style={{ cursor: on ? 'default' : 'pointer' }}>
        <circle cx="50" cy="85" r="26" fill="#0ea5e9" stroke={INK} strokeWidth="3" />
        <g>
          <line x1="50" y1="67" x2="50" y2="103" stroke="white" strokeWidth="5" strokeLinecap="round" />
          <line x1="32" y1="85" x2="68" y2="85" stroke="white" strokeWidth="5" strokeLinecap="round" />
          {on && (
            <animateTransform attributeName="transform" type="rotate" from="0 50 85" to="360 50 85" dur="2s" repeatCount="indefinite" />
          )}
        </g>
      </g>

      {/* water wheel */}
      <circle cx="150" cy="40" r="22" fill="white" stroke={INK} strokeWidth="3" />
      <g>
        {[0, 45, 90, 135].map((a) => (
          <line key={a} x1="150" y1="20" x2="150" y2="60" stroke="#0369a1" strokeWidth="4" transform={`rotate(${a} 150 40)`} />
        ))}
        {on && (
          <animateTransform attributeName="transform" type="rotate" from="0 150 40" to="360 150 40" dur="3s" repeatCount="indefinite" />
        )}
      </g>

      {label(150, 162, 'pump = battery · water = electrons · wheel = bulb')}
      {waiting && !on && <Pulse cx={50} cy={85} r={32} />}
    </svg>
  )
}

// drag the slider from 3 V to 9 V
export function VoltSliderScene({ waiting, onDone }: InteractProps) {
  const [volts, setVolts] = useState(3)
  const done = useRef(false)
  const change = (v: number) => {
    setVolts(v)
    if (v >= 9 && !done.current) {
      done.current = true
      onDone()
    }
  }
  return (
    <div className="w-full">
      <svg viewBox={VIEW} className={svgClass}>
        <Wire d={LOOP} />
        <Battery volts={`${volts}V`} />
        <GlowBulb level={(volts - 2) / 7} />
        <Dots key={volts} paths={[LOOP]} count={volts + 1} dur={27 / volts} />
      </svg>
      <label
        className={`mx-auto flex max-w-xs items-center gap-3 rounded-full px-4 py-2 font-extrabold text-amber-700 ${
          waiting && volts < 9 ? 'bg-amber-100 ring-4 ring-amber-400' : 'bg-amber-50'
        }`}
      >
        🔋 3V
        <input
          type="range"
          min={3}
          max={9}
          step={1}
          value={volts}
          onChange={(e) => change(Number(e.target.value))}
          className="w-full cursor-pointer accent-amber-500"
        />
        9V
      </label>
    </div>
  )
}

// tap the gap to fix the broken loop
export function FixGapScene({ waiting, onDone }: InteractProps) {
  const [fixed, setFixed] = useState(false)
  const fix = () => {
    if (fixed) return
    setFixed(true)
    onDone()
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <GlowBulb level={fixed ? 1 : 0} />
      {fixed ? (
        <Dots paths={[LOOP]} count={8} dur={4} />
      ) : (
        <g onClick={fix} style={{ cursor: 'pointer' }}>
          <rect x="120" y="110" width="60" height="40" fill="transparent" />
          <Break x={150} y={130} />
        </g>
      )}
      {waiting && !fixed && <Pulse cx={150} cy={130} r={22} />}
    </svg>
  )
}

// ---------- What is a resistor? ----------

const RESISTOR_CHOICES = [
  {
    text: '100 Ω',
    level: 1,
    dots: 10,
    dur: 3,
    message: 'That is a small squeeze, so lots of current flows and the bulb is very bright. Try another one!',
  },
  {
    text: '1 kΩ',
    level: 0.45,
    dots: 5,
    dur: 7,
    message: 'Dimmer! But one of the others squeezes even harder. Try again!',
  },
  { text: '10 kΩ', level: 0.1, dots: 2, dur: 14, message: '' },
]

// put one of three resistors into the loop; the biggest one makes it dimmest
export function PickResistorScene({ waiting, onDone, onTry }: InteractProps) {
  const [pick, setPick] = useState<number | null>(null)
  const [found, setFound] = useState(false)
  const choose = (i: number) => {
    setPick(i)
    if (i === 2) {
      if (!found) {
        setFound(true)
        onDone()
      }
    } else {
      onTry(RESISTOR_CHOICES[i].message)
    }
  }
  const chosen = pick === null ? null : RESISTOR_CHOICES[pick]
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      {chosen ? (
        <>
          <Res cx={150} cy={130} />
          {label(150, 108, chosen.text, 15, '#365314')}
          <Dots key={pick} paths={[LOOP]} count={chosen.dots} dur={chosen.dur} />
        </>
      ) : (
        <GhostRes cx={150} cy={130} label="?" />
      )}
      <GlowBulb level={chosen ? chosen.level : 0} />

      {RESISTOR_CHOICES.map((c, i) => (
        <g key={c.text} onClick={() => choose(i)} style={{ cursor: 'pointer' }}>
          <rect
            x={38 + i * 80}
            y="150"
            width="64"
            height="28"
            rx="8"
            fill={pick === i ? '#fef9c3' : 'white'}
            stroke={pick === i ? '#ca8a04' : INK}
            strokeWidth={pick === i ? 4 : 2}
          />
          {label(70 + i * 80, 169, c.text, 14, INK)}
        </g>
      ))}
      {waiting && !found && <PulseBox x={32} y={144} w={236} h={40} />}
    </svg>
  )
}

// tap the colour chip that means 4
export function ColorPickScene({ waiting, onDone, onTry }: InteractProps) {
  const [found, setFound] = useState(false)
  const tap = (i: number) => {
    if (found) return
    if (i === 4) {
      setFound(true)
      onDone()
    } else {
      onTry(`That is ${CODE[i].name}, which means ${i}. We are looking for 4!`)
    }
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <line x1="20" y1="60" x2="280" y2="60" stroke={INK} strokeWidth="6" />
      <rect x="70" y="35" width="160" height="50" rx="25" fill="#fde68a" stroke={INK} strokeWidth="3" />
      <rect x="98" y="37" width="14" height="46" fill="#f97316" />
      <rect x="124" y="37" width="14" height="46" fill="#f97316" />
      <rect x="150" y="37" width="14" height="46" fill="#92400e" />
      <rect x="196" y="37" width="10" height="46" fill="#ca8a04" />
      {label(105, 25, '3', 16, INK)}
      {label(131, 25, '3', 16, INK)}
      {label(157, 25, '+0', 14, INK)}
      {label(150, 112, '= 330 Ω', 20, '#b45309')}

      {CODE.map((k, i) => (
        <g key={k.name} onClick={() => tap(i)} style={{ cursor: found ? 'default' : 'pointer' }}>
          <rect
            x={10 + i * 28.5}
            y="135"
            width="24"
            height="24"
            rx="5"
            fill={k.c}
            stroke={found && i === 4 ? '#16a34a' : INK}
            strokeWidth={found && i === 4 ? 4 : 1.5}
          />
          {label(22 + i * 28.5, 152, String(i), 13, k.t)}
        </g>
      ))}
      {found
        ? label(150, 178, '✅ yellow = 4', 13, '#15803d')
        : label(150, 178, 'the colour code: tap a colour', 12, '#64748b')}
      {waiting && !found && <PulseBox x={5} y={130} w={290} h={34} />}
    </svg>
  )
}

const KNOB = { x: 210, y: 75 }
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// drag the knob (a potentiometer) until the bulb is dim
export function KnobTurnScene({ waiting, onDone }: InteractProps) {
  const [angle, setAngle] = useState(120) // -135 (dim) … 135 (bright)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const [finished, setFinished] = useState(false)
  const level = (angle + 135) / 270

  const angleAt = (e: ReactPointerEvent) => {
    const svg = svgRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    return clamp((Math.atan2(p.x - KNOB.x, -(p.y - KNOB.y)) * 180) / Math.PI, -135, 135)
  }

  const turnTo = (e: ReactPointerEvent) => {
    const a = angleAt(e)
    if (a === null) return
    setAngle((prev) => (Math.abs(a - prev) > 150 ? prev : a)) // ignore jumps across the bottom
    if ((a + 135) / 270 < 0.2 && !finished) {
      setFinished(true)
      onDone()
    }
  }

  return (
    <svg
      ref={svgRef}
      viewBox={VIEW}
      className={svgClass}
      style={{ touchAction: 'none' }}
      onPointerMove={(e) => dragging.current && turnTo(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <path d="M 90 70 H 210" stroke={INK} strokeWidth="6" />
      <path d="M 90 70 V 150 H 210 V 80" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="130" y="135" width="40" height="30" rx="8" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      {label(150, 156, '+ −', 12, INK)}

      <GlowBulb level={level} cx={90} cy={70} r={22} />

      {/* the dial and its scale */}
      <path d="M 181.7 103.3 A 40 40 0 1 1 238.3 103.3" fill="none" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
      <g
        style={{ cursor: 'grab' }}
        onPointerDown={(e) => {
          dragging.current = true
          svgRef.current?.setPointerCapture(e.pointerId)
          turnTo(e)
        }}
      >
        <circle cx={KNOB.x} cy={KNOB.y} r="32" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
        <line
          x1={KNOB.x}
          y1={KNOB.y}
          x2={KNOB.x}
          y2={KNOB.y - 26}
          stroke="#dc2626"
          strokeWidth="6"
          strokeLinecap="round"
          transform={`rotate(${angle} ${KNOB.x} ${KNOB.y})`}
        />
        <circle cx={KNOB.x} cy={KNOB.y} r="6" fill={INK} />
      </g>
      {label(178, 128, 'dim', 12, '#64748b')}
      {label(244, 128, 'bright', 12, '#64748b')}
      {waiting && !finished && <Pulse cx={KNOB.x} cy={KNOB.y} r={40} />}
    </svg>
  )
}

// ---------- Series & parallel ----------

// tap the empty slot to add a second resistor in series
export function AddSeriesScene({ waiting, onDone }: InteractProps) {
  const [added, setAdded] = useState(false)
  const add = () => {
    if (added) return
    setAdded(true)
    onDone()
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <Res cx={105} cy={130} />
      {label(105, 160, '330 Ω', 13, '#365314')}
      {added ? (
        <>
          <Res cx={195} cy={130} />
          {label(195, 160, '330 Ω', 13, '#365314')}
        </>
      ) : (
        <g onClick={add} style={{ cursor: 'pointer' }}>
          <rect x="160" y="110" width="70" height="40" fill="transparent" />
          <GhostRes cx={195} cy={130} />
        </g>
      )}
      {label(150, 102, `Total: ${added ? '660' : '330'} Ω`, 16, '#b45309')}
      <GlowBulb level={added ? 0.4 : 0.85} />
      <Dots key={String(added)} paths={[LOOP]} count={added ? 3 : 6} dur={added ? 10 : 5} />
      {waiting && !added && <Pulse cx={195} cy={130} r={34} />}
    </svg>
  )
}

// tap the empty lane to add a second resistor in parallel
export function AddParallelScene({ waiting, onDone }: InteractProps) {
  const [added, setAdded] = useState(false)
  const add = () => {
    if (added) return
    setAdded(true)
    onDone()
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      {added ? (
        <>
          <Wire d={LANE} />
          <Res cx={150} cy={165} />
          {label(252, 170, '1 kΩ', 13, '#365314')}
        </>
      ) : (
        <g onClick={add} style={{ cursor: 'pointer' }}>
          <rect x="75" y="138" width="150" height="42" fill="transparent" />
          <GhostWire d={LANE} />
          <GhostRes cx={150} cy={165} />
        </g>
      )}
      <Battery />
      <Res cx={150} cy={130} />
      {label(150, 108, '1 kΩ', 13, '#365314')}
      {label(150, 88, `Total: ${added ? '500 Ω' : '1 kΩ'}`, 16, '#b45309')}
      <GlowBulb level={added ? 0.9 : 0.4} />
      <Dots key={String(added)} paths={added ? [LOOP, BRANCH] : [LOOP]} count={added ? 8 : 3} dur={added ? 5 : 10} />
      {waiting && !added && <Pulse cx={150} cy={165} r={30} />}
    </svg>
  )
}

// tap a resistor in series to break it: everything stops
export function BreakSeriesScene({ waiting, onDone }: InteractProps) {
  const [broken, setBroken] = useState<number | null>(null)
  const breakOne = (i: number) => {
    if (broken !== null) return
    setBroken(i)
    onDone()
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <Res cx={105} cy={130} broken={broken === 0} onClick={() => breakOne(0)} />
      <Res cx={195} cy={130} broken={broken === 1} onClick={() => breakOne(1)} />
      <GlowBulb level={broken === null ? 0.45 : 0} />
      {broken === null && <Dots paths={[LOOP]} count={4} dur={9} />}
      {broken !== null && label(150, 100, 'everything stopped!', 15, '#dc2626')}
      {waiting && broken === null && (
        <>
          <Pulse cx={105} cy={130} r={34} />
          <Pulse cx={195} cy={130} r={34} />
        </>
      )}
    </svg>
  )
}

// tap a resistor in parallel to break it: the other lane keeps going
export function BreakParallelScene({ waiting, onDone }: InteractProps) {
  const [broken, setBroken] = useState<'top' | 'bottom' | null>(null)
  const breakOne = (which: 'top' | 'bottom') => {
    if (broken !== null) return
    setBroken(which)
    onDone()
  }
  const paths = broken === null ? [LOOP, BRANCH] : broken === 'top' ? [BRANCH] : [LOOP]
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Wire d={LANE} />
      <Battery />
      <Res cx={150} cy={130} broken={broken === 'top'} onClick={() => breakOne('top')} />
      <Res cx={150} cy={165} broken={broken === 'bottom'} onClick={() => breakOne('bottom')} />
      <GlowBulb level={broken === null ? 0.9 : 0.45} />
      <Dots key={broken ?? 'none'} paths={paths} count={broken === null ? 8 : 4} dur={broken === null ? 5 : 8} />
      {broken !== null && label(150, 100, 'still glowing!', 15, '#15803d')}
      {waiting && broken === null && <PulseBox x={108} y={110} w={84} h={74} />}
    </svg>
  )
}
