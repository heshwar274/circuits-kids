import { useState } from 'react'
import { BRANCH, INK, LANE, LOOP, VIEW } from './sceneGeometry'
import { Battery, Dots, GlowBulb, LdrPiece, Pulse, Res, SwitchPiece, Wire } from './ScenePieces'
import type { InteractProps } from './InteractiveScenes'
import { ldrOhms } from '../sim'

// Lesson scenes for switches, the multimeter, potentiometers and sensors.

const svgClass = 'mx-auto h-48 w-full max-w-sm select-none'
const label = (x: number, y: number, text: string, size = 13, fill = '#334155') => (
  <text x={x} y={y} fontSize={size} fontWeight="bold" textAnchor="middle" fill={fill}>
    {text}
  </text>
)

// ---------- switches ----------

// a loop with a switch on the bottom wire (static)
function SwitchLoop({ closed }: { closed: boolean }) {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <SwitchPiece cx={150} cy={130} closed={closed} />
      <GlowBulb level={closed ? 1 : 0} />
      {closed && <Dots paths={[LOOP]} count={8} dur={4} />}
      {label(150, 172, closed ? 'switch ON = loop closed = flow!' : 'switch OFF = a gap = no flow', 14, closed ? '#15803d' : '#b91c1c')}
    </svg>
  )
}

export const SwitchOpenScene = () => <SwitchLoop closed={false} />
export const SwitchClosedScene = () => <SwitchLoop closed />

// tap the switch to close the loop
export function SwitchTapScene({ waiting, onDone }: InteractProps) {
  const [closed, setClosed] = useState(false)
  const [done, setDone] = useState(false)
  const flip = () => {
    setClosed(!closed)
    if (!closed && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <SwitchPiece cx={150} cy={130} closed={closed} onClick={flip} />
      <GlowBulb level={closed ? 1 : 0} />
      {closed && <Dots paths={[LOOP]} count={8} dur={4} />}
      {label(150, 172, closed ? 'ON: the loop is complete' : 'OFF: tap the switch', 14, closed ? '#15803d' : '#64748b')}
      {waiting && !done && <Pulse cx={150} cy={124} r={30} />}
    </svg>
  )
}

// two switches in a row (series): both must be ON — an AND
export function AndGateScene({ waiting, onDone }: InteractProps) {
  const [on, setOn] = useState([false, false])
  const [done, setDone] = useState(false)
  const lit = on[0] && on[1]
  const flip = (i: number) => {
    const next = on.map((v, k) => (k === i ? !v : v))
    setOn(next)
    if (next[0] && next[1] && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <SwitchPiece cx={105} cy={130} closed={on[0]} onClick={() => flip(0)} />
      <SwitchPiece cx={195} cy={130} closed={on[1]} onClick={() => flip(1)} />
      {label(105, 165, `A: ${on[0] ? 'ON' : 'OFF'}`, 13, on[0] ? '#15803d' : '#b91c1c')}
      {label(195, 165, `B: ${on[1] ? 'ON' : 'OFF'}`, 13, on[1] ? '#15803d' : '#b91c1c')}
      <GlowBulb level={lit ? 1 : 0} />
      {lit && <Dots paths={[LOOP]} count={8} dur={4} />}
      {label(150, 100, 'A AND B', 15, '#7c3aed')}
      {waiting && !done && (
        <>
          {!on[0] && <Pulse cx={105} cy={124} r={28} />}
          {!on[1] && <Pulse cx={195} cy={124} r={28} />}
        </>
      )}
    </svg>
  )
}

// two switches side by side (parallel): either one works — an OR
export function OrGateScene({ waiting, onDone, onTry }: InteractProps) {
  const [on, setOn] = useState([false, false])
  const [done, setDone] = useState(false)
  const lit = on[0] || on[1]
  const flip = (i: number) => {
    const next = on.map((v, k) => (k === i ? !v : v))
    setOn(next)
    if (done) return
    if (next[0] !== next[1]) {
      setDone(true)
      onDone()
    } else if (next[0] && next[1]) {
      onTry('That works! But can you light it with only ONE switch on?')
    }
  }
  const paths = on[0] && on[1] ? [LOOP, BRANCH] : on[0] ? [LOOP] : [BRANCH]
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Wire d={LANE} />
      <Battery />
      <SwitchPiece cx={150} cy={130} closed={on[0]} onClick={() => flip(0)} />
      <SwitchPiece cx={150} cy={165} closed={on[1]} onClick={() => flip(1)} />
      {label(205, 122, `A: ${on[0] ? 'ON' : 'OFF'}`, 12, on[0] ? '#15803d' : '#b91c1c')}
      {label(250, 170, `B: ${on[1] ? 'ON' : 'OFF'}`, 12, on[1] ? '#15803d' : '#b91c1c')}
      <GlowBulb level={lit ? 1 : 0} />
      {lit && <Dots key={paths.length + String(on[0])} paths={paths} count={8} dur={4.5} />}
      {label(150, 95, 'A OR B', 15, '#7c3aed')}
      {waiting && !done && (
        <rect x="108" y="98" width="84" height="84" rx="10" fill="none" stroke="#f59e0b" strokeWidth="4" pointerEvents="none">
          <animate attributeName="opacity" values="1;0.25;1" dur="1.2s" repeatCount="indefinite" />
        </rect>
      )}
    </svg>
  )
}

// ---------- the multimeter ----------

function Meter({ x, y, reading }: { x: number; y: number; reading: string }) {
  return (
    <g>
      <rect x={x} y={y} width="90" height="112" rx="12" fill="#facc15" stroke={INK} strokeWidth="3" />
      <rect x={x + 10} y={y + 10} width="70" height="30" rx="4" fill="#d9f99d" stroke={INK} strokeWidth="2" />
      <text x={x + 45} y={y + 31} fontSize="16" fontWeight="bold" fontFamily="monospace" textAnchor="middle" fill={INK}>
        {reading}
      </text>
      <circle cx={x + 45} cy={y + 70} r="16" fill="#e5e7eb" stroke={INK} strokeWidth="3" />
      <line x1={x + 45} y1={y + 70} x2={x + 45} y2={y + 57} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <text x={x + 45} y={y + 52} fontSize="9" fontWeight="bold" textAnchor="middle" fill={INK}>V</text>
      <circle cx={x + 25} cy={y + 100} r="5" fill="#111827" />
      <circle cx={x + 65} cy={y + 100} r="5" fill="#dc2626" />
    </g>
  )
}

// a meter measuring a battery: red probe on +, black on −
export function MeterScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x="30" y="64" width="100" height="34" rx="9" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      <rect x="130" y="73" width="8" height="16" rx="2" fill="#9ca3af" stroke={INK} strokeWidth="2" />
      {label(48, 86, '−', 18, INK)}
      {label(115, 86, '+', 18, INK)}
      {label(80, 56, 'battery', 12)}
      <Meter x={190} y={25} reading="9.00 V" />
      <path d="M 255 125 C 255 170, 160 160, 140 82" fill="none" stroke="#dc2626" strokeWidth="4" />
      <path d="M 215 125 C 215 180, 25 175, 28 82" fill="none" stroke="#111827" strokeWidth="4" />
      <circle cx="140" cy="81" r="5" fill="#dc2626" />
      <circle cx="28" cy="81" r="5" fill="#111827" />
      {label(95, 178, 'red probe on +, black probe on −', 12)}
    </svg>
  )
}

const TARGETS = {
  battery: { name: 'battery', reading: '9.0 V', red: [50, 62], black: [50, 108], pulse: [50, 85] },
  led: { name: 'LED', reading: '2.0 V', red: [128, 40], black: [172, 40], pulse: [150, 40] },
  resistor: { name: 'resistor', reading: '7.0 V', red: [118, 130], black: [182, 130], pulse: [150, 130] },
} as const
type Target = keyof typeof TARGETS

// tap each part to measure the voltage across it
export function MeterProbeScene({ waiting, onDone, onTry }: InteractProps) {
  const [current, setCurrent] = useState<Target | null>(null)
  const [measured, setMeasured] = useState<Target[]>([])
  const measure = (t: Target) => {
    setCurrent(t)
    if (measured.includes(t)) return
    const next = [...measured, t]
    setMeasured(next)
    if (next.length === 3) onDone()
    else onTry(`The ${TARGETS[t].name} has ${TARGETS[t].reading.replace('V', 'volts')}. Now measure the others!`)
  }
  const sel = current ? TARGETS[current] : null
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <g onClick={() => measure('battery')} style={{ cursor: 'pointer' }}>
        <rect x="26" y="56" width="48" height="58" fill="transparent" />
        <Battery />
      </g>
      <g onClick={() => measure('led')} style={{ cursor: 'pointer' }}>
        <GlowBulb level={0.6} />
      </g>
      <Res cx={150} cy={130} onClick={() => measure('resistor')} />
      <Dots paths={[LOOP]} count={5} dur={6} />

      {/* the meter's screen */}
      <rect x="100" y="76" width="100" height="36" rx="8" fill="#facc15" stroke={INK} strokeWidth="3" />
      <rect x="107" y="81" width="86" height="18" rx="3" fill="#d9f99d" />
      <text x="150" y="95" fontSize="14" fontWeight="bold" fontFamily="monospace" textAnchor="middle" fill={INK}>
        {sel ? sel.reading : '--.- V'}
      </text>
      {label(150, 109, sel ? `across the ${sel.name}` : 'tap a part', 9, INK)}

      {sel && (
        <>
          <circle cx={sel.red[0]} cy={sel.red[1]} r="6" fill="#dc2626" stroke="white" strokeWidth="2" />
          <circle cx={sel.black[0]} cy={sel.black[1]} r="6" fill="#111827" stroke="white" strokeWidth="2" />
        </>
      )}
      {label(150, 172, `measured: ${measured.length} of 3`, 13, measured.length === 3 ? '#15803d' : '#64748b')}
      {waiting &&
        (Object.keys(TARGETS) as Target[])
          .filter((t) => !measured.includes(t))
          .map((t) => <Pulse key={t} cx={TARGETS[t].pulse[0]} cy={TARGETS[t].pulse[1]} r={26} />)}
    </svg>
  )
}

// ---------- potentiometers ----------

// inside a potentiometer: a curved track and a sliding wiper
export function PotInsideScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <circle cx="150" cy="92" r="72" fill="#ede9fe" stroke={INK} strokeWidth="3" />
      <path d="M 111.1 130.9 A 55 55 0 1 1 188.9 130.9" fill="none" stroke="#92400e" strokeWidth="12" strokeLinecap="round" />
      <g>
        <line x1="150" y1="92" x2="150" y2="44" stroke="#7c3aed" strokeWidth="6" strokeLinecap="round" />
        <circle cx="150" cy="40" r="6" fill="#7c3aed" />
        <animateTransform attributeName="transform" type="rotate" values="-110 150 92;110 150 92;-110 150 92" dur="6s" repeatCount="indefinite" />
      </g>
      <circle cx="150" cy="92" r="8" fill={INK} />
      <line x1="111" y1="131" x2="111" y2="170" stroke="#6b7280" strokeWidth="4" />
      <line x1="150" y1="100" x2="150" y2="170" stroke="#7c3aed" strokeWidth="4" />
      <line x1="189" y1="131" x2="189" y2="170" stroke="#6b7280" strokeWidth="4" />
      {label(100, 182, 'end A', 12)}
      {label(150, 182, 'wiper', 12, '#7c3aed')}
      {label(200, 182, 'end B', 12)}
    </svg>
  )
}

// slide the wiper along a resistor to split 9 V; aim for about half
export function DividerScene({ waiting, onDone }: InteractProps) {
  const [pos, setPos] = useState(0.1) // 0 = at the +9 V end, 1 = at the 0 V end
  const [done, setDone] = useState(false)
  const volts = 9 * (1 - pos)
  const wx = 40 + 220 * pos
  const change = (p: number) => {
    setPos(p)
    if (!done && Math.abs(9 * (1 - p) - 4.5) <= 0.4) {
      setDone(true)
      onDone()
    }
  }
  return (
    <div className="w-full">
      <svg viewBox={VIEW} className={svgClass}>
        {label(40, 42, '+9 V', 14, '#b91c1c')}
        {label(260, 42, '0 V', 14, INK)}
        <rect x="40" y="60" width="220" height="16" rx="8" fill="#b45309" stroke={INK} strokeWidth="2" />
        <path d={`M ${wx} 56 L ${wx - 9} 40 L ${wx + 9} 40 Z`} fill="#7c3aed" stroke={INK} strokeWidth="2" />
        <path d={`M ${wx} 40 V 28 H 150 V 105`} fill="none" stroke="#7c3aed" strokeWidth="3" strokeDasharray="5 4" />
        <rect x="95" y="105" width="110" height="46" rx="8" fill="#facc15" stroke={INK} strokeWidth="3" />
        <rect x="103" y="111" width="94" height="22" rx="3" fill="#d9f99d" />
        <text x="150" y="128" fontSize="16" fontWeight="bold" fontFamily="monospace" textAnchor="middle" fill={INK}>
          {volts.toFixed(1)} V
        </text>
        {label(150, 146, 'voltage at the wiper', 10, INK)}
        {done && label(150, 175, '✅ half way = half the voltage!', 13, '#15803d')}
      </svg>
      <label
        className={`mx-auto flex max-w-xs items-center gap-3 rounded-full px-4 py-2 font-extrabold text-violet-700 ${
          waiting && !done ? 'bg-violet-100 ring-4 ring-amber-400' : 'bg-violet-50'
        }`}
      >
        +9V
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={pos}
          onChange={(e) => change(Number(e.target.value))}
          className="w-full cursor-pointer accent-violet-500"
        />
        0V
      </label>
    </div>
  )
}

// ---------- sensors ----------

// a light sensor with the sun shining on it
export function LdrScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <g>
        <circle cx="70" cy="50" r="22" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1="70" y1="20" x2="70" y2="10" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} 70 50)`} />
        ))}
        <animateTransform attributeName="transform" type="rotate" from="0 70 50" to="360 70 50" dur="20s" repeatCount="indefinite" />
      </g>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={95 + i * 8} y1={70 + i * 4} x2={150 + i * 8} y2={98 + i * 4} stroke="#facc15" strokeWidth="3" strokeDasharray="6 5">
          <animate attributeName="stroke-dashoffset" from="0" to="-22" dur="0.8s" repeatCount="indefinite" />
        </line>
      ))}
      <line x1="120" y1="120" x2="260" y2="120" stroke="#6b7280" strokeWidth="5" />
      <g transform="translate(190 120) scale(2) translate(-190 -120)">
        <LdrPiece cx={190} cy={120} />
      </g>
      {label(190, 172, 'LDR: light dependent resistor', 13)}
    </svg>
  )
}

// drag the sun up and watch the bulb respond
export function LdrSunScene({ waiting, onDone }: InteractProps) {
  const [light, setLight] = useState(0.15)
  const [done, setDone] = useState(false)
  const ohms = ldrOhms(light)
  const level = Math.min(1, 7 / ohms / 0.02)
  const visible = level >= 0.05
  const change = (v: number) => {
    setLight(v)
    if (!done && v >= 0.9) {
      setDone(true)
      onDone()
    }
  }
  return (
    <div className="w-full">
      <svg viewBox={VIEW} className={svgClass}>
        <rect x="0" y="0" width="300" height="185" fill="#0f172a" opacity={(1 - light) * 0.35} rx="16" />
        <Wire d={LOOP} />
        <Battery />
        <LdrPiece cx={150} cy={130} />
        <GlowBulb level={visible ? level : 0} />
        {visible && <Dots key={Math.round(level * 5)} paths={[LOOP]} count={2 + Math.round(level * 8)} dur={12 - level * 8} />}
        <g opacity={0.25 + light * 0.75}>
          <circle cx="272" cy="28" r="14" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
        </g>
        {label(150, 168, `sensor: ${ohms >= 1000 ? `${(ohms / 1000).toFixed(1)} kΩ` : `${Math.round(ohms)} Ω`}`, 14, '#9a3412')}
      </svg>
      <label
        className={`mx-auto flex max-w-xs items-center gap-3 rounded-full px-4 py-2 font-extrabold text-amber-700 ${
          waiting && !done ? 'bg-amber-100 ring-4 ring-amber-400' : 'bg-amber-50'
        }`}
      >
        🌑
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={light}
          onChange={(e) => change(Number(e.target.value))}
          className="w-full cursor-pointer accent-amber-500"
        />
        ☀️
      </label>
    </div>
  )
}

// ---------- the light divider: a light sensor and a resistor share the voltage ----------

// 9 V → 47 kΩ → middle → light sensor → 0 V. The middle feeds a transistor that lights a lamp.
// Drag the moon down: the sensor's resistance rises, the middle rises, the lamp comes on.
export function LightDividerScene({ waiting, onDone }: InteractProps) {
  const [light, setLight] = useState(0.9)
  const [done, setDone] = useState(false)
  const top = 47000
  const sensor = ldrOhms(light)
  const middle = (9 * sensor) / (top + sensor) // what the divider gives the B leg
  const shared = (top * sensor) / (top + sensor)
  const on = middle > 0.7 && (middle - 0.7) / shared > 0.00005 // enough to switch the transistor on
  const change = (v: number) => {
    setLight(v)
    const s = ldrOhms(v)
    const m = (9 * s) / (top + s)
    if (!done && m > 0.7 && (m - 0.7) / ((top * s) / (top + s)) > 0.00005) {
      setDone(true)
      onDone()
    }
  }
  const glow = on ? '#fde047' : '#e5e7eb'
  return (
    <div className="w-full">
      <svg viewBox={VIEW} className={svgClass}>
        <rect x="0" y="0" width="300" height="185" rx="16" fill="#0f172a" style={{ opacity: (1 - light) * 0.4, transition: 'opacity 0.3s' }} />
        {/* rails */}
        <path d="M 40 22 H 230" stroke={INK} strokeWidth="3" fill="none" />
        <path d="M 40 168 H 230" stroke={INK} strokeWidth="3" fill="none" />
        {/* battery */}
        <rect x="22" y="70" width="36" height="56" rx="6" fill="#f59e0b" stroke={INK} strokeWidth="3" />
        <path d="M 40 22 V 70 M 40 126 V 168" stroke={INK} strokeWidth="3" />
        {label(40, 102, '9 V', 13, INK)}
        {/* the divider */}
        <path d="M 110 22 V 40 M 110 76 V 104 M 110 140 V 168" stroke={INK} strokeWidth="3" />
        <rect x="98" y="40" width="24" height="36" rx="4" fill="#fde68a" stroke={INK} strokeWidth="2.5" />
        {label(78, 62, '47kΩ', 11, INK)}
        <circle cx="110" cy="122" r="17" fill="#fb923c" stroke={INK} strokeWidth="2.5" />
        <path d="M 100 116 h 6 v 6 h 8 v 6 h 6" stroke="#7c2d12" strokeWidth="2.5" fill="none" />
        {label(150, 140, 'sensor', 11, '#9a3412')}
        {/* the middle point → B leg */}
        <circle cx="110" cy="90" r="5" fill="#7c3aed" />
        <path d="M 110 90 H 176" stroke="#7c3aed" strokeWidth="3" strokeDasharray="5 4" />
        {/* transistor + lamp */}
        <circle cx="196" cy="108" r="20" fill="white" stroke={INK} strokeWidth="2.5" />
        <path d="M 176 90 L 186 100 V 118 M 186 104 L 204 92 V 70 M 186 112 L 204 124 V 168" stroke={INK} strokeWidth="2.5" fill="none" />
        {label(170, 84, 'B', 10, '#7c3aed')}
        <path d="M 204 22 V 36" stroke={INK} strokeWidth="3" />
        <circle cx="204" cy="52" r="26" fill="#fde047" style={{ opacity: on ? 0.35 : 0, transition: 'opacity 0.3s' }} />
        <circle cx="204" cy="52" r="14" stroke={INK} strokeWidth="2.5" style={{ fill: glow, transition: 'fill 0.3s' }} />
        {/* meter on the middle point */}
        <rect x="232" y="118" width="62" height="44" rx="8" fill="#facc15" stroke={INK} strokeWidth="2.5" />
        <rect x="238" y="123" width="50" height="20" rx="3" fill="#d9f99d" />
        <text x="263" y="138" fontSize="13" fontWeight="bold" fontFamily="monospace" textAnchor="middle" fill={INK}>
          {middle.toFixed(1)} V
        </text>
        {label(263, 156, 'middle', 10, INK)}
        {label(150, 182, on ? '🌙 dark: middle HIGH → lamp ON' : '☀️ light: middle LOW → lamp OFF', 12, on ? '#15803d' : '#475569')}
      </svg>
      <label
        className={`mx-auto flex max-w-xs items-center gap-3 rounded-full px-4 py-2 font-extrabold text-amber-700 ${
          waiting && !done ? 'bg-amber-100 ring-4 ring-amber-400' : 'bg-amber-50'
        }`}
      >
        🌑
        <input type="range" min={0} max={1} step={0.01} value={light} onChange={(e) => change(Number(e.target.value))} className="w-full cursor-pointer accent-amber-500" />
        ☀️
      </label>
    </div>
  )
}
