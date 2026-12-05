import { useState } from 'react'
import { INK, LOOP, VIEW } from './sceneGeometry'
import { Battery, Dots, GlowBulb, Pulse, Wire } from './ScenePieces'
import type { InteractProps } from './InteractiveScenes'

// Lesson scenes for motors, transistors, microcontrollers, code, sensors and the internet.

const svgClass = 'mx-auto h-48 w-full max-w-sm select-none'
const label = (x: number, y: number, text: string, size = 13, fill = '#334155') => (
  <text x={x} y={y} fontSize={size} fontWeight="bold" textAnchor="middle" fill={fill}>
    {text}
  </text>
)
const emoji = (x: number, y: number, e: string, size = 26) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle">
    {e}
  </text>
)

// ---------- pieces ----------

function Fan({ cx, cy, spin = true, dur = 0.6 }: { cx: number; cy: number; spin?: boolean; dur?: number }) {
  return (
    <g>
      <rect x={cx - 16} y={cy + 4} width="32" height="18" rx="5" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
      <g>
        {spin && <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur={`${dur}s`} repeatCount="indefinite" />}
        {[0, 120, 240].map((a) => (
          <ellipse key={a} cx={cx} cy={cy - 11} rx="5" ry="11" fill="#38bdf8" stroke={INK} strokeWidth="2" transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
        <circle cx={cx} cy={cy} r="4" fill={INK} />
      </g>
    </g>
  )
}

function MiniBoard({ x, y, w = 120, h = 70, esp = false, led = false }: { x: number; y: number; w?: number; h?: number; esp?: boolean; led?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill={esp ? '#1e293b' : '#0e7490'} stroke={INK} strokeWidth="3" />
      {Array.from({ length: Math.floor(w / 12) }).map((_, i) => (
        <rect key={i} x={x + 6 + i * 12} y={y + 4} width="7" height="7" fill="#111827" />
      ))}
      <rect x={x + w / 2 - 20} y={y + h / 2 - 12} width="40" height="22" rx="3" fill={esp ? '#64748b' : '#111827'} />
      <text x={x + w / 2} y={y + h - 8} fontSize="10" fontWeight="bold" textAnchor="middle" fill="#e2e8f0">
        {esp ? 'ESP32' : 'ARDUINO'}
      </text>
      {led && (
        <circle cx={x + w - 14} cy={y + 22} r="5" fill="#fbbf24">
          <animate attributeName="opacity" values="1;0.15" dur="2s" calcMode="discrete" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  )
}

function Block({ x, y, w, text, color }: { x: number; y: number; w: number; text: string; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="24" rx="7" fill={color} stroke={INK} strokeWidth="2" />
      <text x={x + 10} y={y + 16} fontSize="12" fontWeight="bold" fill={INK}>
        {text}
      </text>
    </g>
  )
}

// ---------- Phase 1: motors and transistors ----------

export function MotorScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery volts="9V" />
      <Fan cx={150} cy={34} />
      <Dots paths={[LOOP]} count={12} dur={2.5} />
      {label(150, 172, 'electricity in → spinning out!', 14, '#0369a1')}
    </svg>
  )
}

// a little current into B lets a big current flow through C → E
export function TransistorScene() {
  const big = 'M 50 40 H 250 V 130 H 50 Z'
  const small = 'M 50 60 H 110 V 110 H 140'
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={big} />
      <path d={small} fill="none" stroke={INK} strokeWidth="6" />
      <path d={small} fill="none" stroke="#c4b5fd" strokeWidth="3" />
      <Battery volts="9V" />
      <Fan cx={200} cy={34} />
      {/* the transistor sits on the bottom wire */}
      <path d="M 140 130 V 104 A 18 18 0 0 1 176 104 V 130 Z" fill="#111827" stroke={INK} strokeWidth="3" />
      {label(158, 118, 'NPN', 9, '#e2e8f0')}
      <Dots paths={[small]} count={2} dur={2} fill="#c4b5fd" stroke="#7c3aed" />
      <Dots paths={[big]} count={14} dur={2.5} />
      {label(96, 100, 'tiny', 11, '#7c3aed')}
      {label(150, 165, 'tiny current into B → BIG current flows', 13, '#7c3aed')}
    </svg>
  )
}

// tap the small button: its tiny current switches the transistor on, and the fan spins
export function TransistorTapScene({ waiting, onDone }: InteractProps) {
  const [on, setOn] = useState(false)
  const [done, setDone] = useState(false)
  const big = 'M 50 40 H 250 V 130 H 50 Z'
  const small = 'M 50 60 H 110 V 110 H 140'
  const tap = () => {
    setOn(!on)
    if (!on && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={big} />
      <path d={small} fill="none" stroke={INK} strokeWidth="6" />
      <path d={small} fill="none" stroke="#c4b5fd" strokeWidth="3" />
      <Battery volts="9V" />
      <Fan cx={200} cy={34} spin={on} />
      <path d="M 140 130 V 104 A 18 18 0 0 1 176 104 V 130 Z" fill={on ? '#166534' : '#111827'} stroke={INK} strokeWidth="3" />
      {label(158, 118, on ? 'ON' : 'OFF', 9, '#e2e8f0')}
      <g onClick={tap} style={{ cursor: 'pointer' }}>
        <rect x={86} y={70} width="48" height="48" fill="transparent" />
        <circle cx={110} cy={86} r="12" fill={on ? '#16a34a' : '#ef4444'} stroke={INK} strokeWidth="3" />
      </g>
      {on && <Dots paths={[small]} count={2} dur={2} fill="#c4b5fd" stroke="#7c3aed" />}
      {on && <Dots paths={[big]} count={14} dur={2.5} />}
      {label(150, 172, on ? 'a tiny push switched on the big current!' : 'tap the small red button', 13, on ? '#15803d' : '#64748b')}
      {waiting && !done && <Pulse cx={110} cy={86} r={20} />}
    </svg>
  )
}

// ---------- Phase 2: microcontrollers and code ----------

export function ArduinoScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <MiniBoard x={40} y={50} w={160} h={84} led />
      {label(120, 40, 'a tiny computer!', 14, '#0e7490')}
      {/* USB cable to a laptop */}
      <path d="M 40 92 H 18 V 160 H 220" fill="none" stroke={INK} strokeWidth="4" />
      {emoji(250, 170, '💻', 34)}
      {label(232, 70, 'pins', 12, '#475569')}
      <path d="M 224 72 L 198 60" stroke="#475569" strokeWidth="2" />
      {label(130, 152, 'USB: power + your code', 11, '#64748b')}
    </svg>
  )
}

export function BlocksScene() {
  const rows = [
    { t: 'turn pin 13 ON', c: '#bae6fd' },
    { t: 'wait 1 second', c: '#fde68a' },
    { t: 'turn pin 13 OFF', c: '#bae6fd' },
    { t: 'wait 1 second', c: '#fde68a' },
  ]
  return (
    <svg viewBox={VIEW} className={svgClass}>
      {label(90, 22, '🔁 forever', 13, '#4338ca')}
      {rows.map((r, i) => (
        <Block key={i} x={20} y={30 + i * 30} w={150} text={r.t} color={r.c} />
      ))}
      {/* the "now running" arrow walks down the blocks */}
      <text x={8} y={47} fontSize="16" fill="#16a34a">
        ▶
        <animateTransform attributeName="transform" type="translate" values="0 0;0 30;0 60;0 90" dur="4s" calcMode="discrete" repeatCount="indefinite" />
      </text>
      <circle cx={240} cy={90} r="22" fill="#e5e7eb" stroke={INK} strokeWidth="3" />
      <circle cx={240} cy={90} r="22" fill="#fde047" stroke={INK} strokeWidth="3">
        <animate attributeName="opacity" values="1;1;0;0" dur="4s" calcMode="discrete" repeatCount="indefinite" />
      </circle>
      {label(240, 135, 'the LED blinks', 12, '#475569')}
    </svg>
  )
}

export function LoopFlowScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x={20} y={30} width={110} height={44} rx="10" fill="#e0e7ff" stroke="#4338ca" strokeWidth="3" />
      {label(75, 50, '▶ setup', 14, '#3730a3')}
      {label(75, 66, 'runs ONCE', 11, '#4338ca')}
      <path d="M 130 52 H 160" stroke={INK} strokeWidth="3" markerEnd="url(#arrow)" />
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M 0 0 L 8 4 L 0 8 Z" fill={INK} />
        </marker>
      </defs>
      <circle cx={220} cy={92} r="54" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
      {label(220, 88, '🔁 loop', 15, '#92400e')}
      {label(220, 106, 'again & again', 11, '#b45309')}
      <circle r="6" fill="#16a34a">
        <animateMotion dur="2.5s" repeatCount="indefinite" path="M 220 38 A 54 54 0 1 1 219.9 38" />
      </circle>
    </svg>
  )
}

export function AnalogDigitalScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      {label(75, 24, 'DIGITAL', 14, '#0369a1')}
      <rect x={30} y={40} width={90} height={70} rx="8" fill="#f1f5f9" stroke={INK} strokeWidth="2" />
      <path d="M 40 95 H 60 V 55 H 85 V 95 H 110" fill="none" stroke="#0284c7" strokeWidth="4" />
      {label(75, 132, 'only 0 or 1', 13)}
      {label(75, 150, 'OFF or ON', 11, '#64748b')}
      {label(225, 24, 'ANALOG', 14, '#7c3aed')}
      <rect x={180} y={40} width={90} height={70} rx="8" fill="#f1f5f9" stroke={INK} strokeWidth="2" />
      <path d="M 190 95 C 205 40, 220 40, 230 70 S 255 100, 262 50" fill="none" stroke="#7c3aed" strokeWidth="4" />
      {label(225, 132, '0 … 1023', 13)}
      {label(225, 150, 'any amount in between', 11, '#64748b')}
    </svg>
  )
}

// a square wave: the pin flicks ON and OFF; more time ON = brighter
export function PwmScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      {[0, 1].map((row) => {
        const y = 30 + row * 70
        const duty = row === 0 ? 0.2 : 0.8
        const period = 50
        let d = `M 20 ${y + 40}`
        for (let i = 0; i < 4; i++) {
          const x0 = 20 + i * period
          d += ` V ${y} H ${x0 + period * duty} V ${y + 40} H ${x0 + period}`
        }
        return (
          <g key={row}>
            <path d={d} fill="none" stroke="#0284c7" strokeWidth="3.5" />
            <GlowBulb cx={258} cy={y + 20} r={16} level={duty} />
            {label(258, y + 54, row === 0 ? '20% ON: dim' : '80% ON: bright', 11)}
          </g>
        )
      })}
    </svg>
  )
}

// drag the slider to change how much of the time the pin is ON
export function PwmSliderScene({ waiting, onDone }: InteractProps) {
  const [duty, setDuty] = useState(1)
  const [done, setDone] = useState(false)
  const change = (v: number) => {
    setDuty(v)
    if (v <= 0.3 && !done) {
      setDone(true)
      onDone()
    }
  }
  const period = 50
  let d = 'M 20 110'
  for (let i = 0; i < 4; i++) {
    const x0 = 20 + i * period
    d += ` V 60 H ${x0 + period * duty} V 110 H ${x0 + period}`
  }
  return (
    <div className="mx-auto w-full max-w-sm">
      <svg viewBox="0 0 300 150" className="h-36 w-full select-none">
        <path d={d} fill="none" stroke="#0284c7" strokeWidth="3.5" />
        <GlowBulb cx={258} cy={85} r={18} level={duty} />
        {label(130, 40, `ON ${Math.round(duty * 100)}% of the time`, 14, '#0369a1')}
        {label(130, 140, `analogWrite(9, ${Math.round(duty * 255)})`, 12, '#475569')}
      </svg>
      <input
        type="range"
        min={0.05}
        max={1}
        step={0.01}
        value={duty}
        onChange={(e) => change(Number(e.target.value))}
        className={`w-full cursor-pointer accent-sky-500 ${waiting && !done ? 'animate-pulse' : ''}`}
      />
    </div>
  )
}

export function SerialScene() {
  const lines = ['knob: 12', 'knob: 240', 'knob: 512', 'knob: 830', 'knob: 1023']
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x={30} y={20} width={240} height={130} rx="10" fill="#0f172a" stroke={INK} strokeWidth="3" />
      {label(150, 40, 'Serial Monitor', 12, '#94a3b8')}
      {lines.map((l, i) => (
        <text key={i} x={50} y={64 + i * 18} fontSize="14" fontFamily="monospace" fill="#86efac" opacity="0">
          {l}
          <animate attributeName="opacity" values="0;1" dur="0.01s" begin={`${i * 0.7}s`} fill="freeze" />
        </text>
      ))}
      {label(150, 172, 'the board tells you its numbers', 13)}
    </svg>
  )
}

// ---------- Phase 3: variables, sensors, outputs ----------

export function VariableScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <path d="M 95 70 L 150 50 L 205 70 L 205 140 L 95 140 Z" fill="#fed7aa" stroke={INK} strokeWidth="3" />
      <path d="M 95 70 L 150 90 L 205 70" fill="none" stroke={INK} strokeWidth="3" />
      {label(150, 125, 'score', 14, '#9a3412')}
      <text x={150} y={42} fontSize="26" fontWeight="bold" textAnchor="middle" fill="#ea580c">
        <tspan>
          0
          <animate attributeName="opacity" values="1;0;0;0" dur="4s" calcMode="discrete" repeatCount="indefinite" />
        </tspan>
      </text>
      {[1, 2, 3].map((n) => (
        <text key={n} x={150} y={42} fontSize="26" fontWeight="bold" textAnchor="middle" fill="#ea580c" opacity="0">
          {n}
          <animate attributeName="opacity" values={[0, 1, 2, 3].map((k) => (k === n ? 1 : 0)).join(';')} dur="4s" calcMode="discrete" repeatCount="indefinite" />
        </text>
      ))}
      {label(150, 168, 'a box with a name that holds a number', 13)}
    </svg>
  )
}

export function SensorNumberScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      {emoji(50, 100, '🌡️', 50)}
      <path d="M 85 85 H 120" stroke={INK} strokeWidth="3" />
      <MiniBoard x={120} y={55} w={90} h={60} />
      <path d="M 210 85 H 232" stroke={INK} strokeWidth="3" />
      <rect x={232} y={66} width={56} height={38} rx="8" fill="#0f172a" />
      <text x={260} y={92} fontSize="18" fontWeight="bold" fontFamily="monospace" textAnchor="middle" fill="#86efac">
        24°
      </text>
      {label(150, 150, 'the world → a voltage → a number', 14, '#be123c')}
    </svg>
  )
}

export function RelayScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <MiniBoard x={14} y={60} w={80} h={56} />
      <path d="M 94 88 H 120" stroke="#2563eb" strokeWidth="3" />
      <rect x={120} y={60} width={70} height={56} rx="8" fill="#1d4ed8" stroke={INK} strokeWidth="3" />
      {label(155, 82, 'RELAY', 11, 'white')}
      {/* the switch inside clicks closed */}
      <line x1={140} y1={100} x2={170} y2={100} stroke="#4ade80" strokeWidth="4" strokeLinecap="round">
        <animate attributeName="x2" values="162;170" dur="2s" calcMode="discrete" repeatCount="indefinite" />
        <animate attributeName="y2" values="92;100" dur="2s" calcMode="discrete" repeatCount="indefinite" />
      </line>
      <path d="M 190 88 H 214" stroke={INK} strokeWidth="5" />
      {emoji(250, 100, '💧', 38)}
      {label(54, 140, 'small signal', 11, '#2563eb')}
      {label(250, 140, 'big machine', 11, '#0369a1')}
      {label(150, 30, 'click! a little magnet flips a big switch', 13)}
    </svg>
  )
}

export function ServoScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x={90} y={90} width={120} height={50} rx="8" fill="#2563eb" stroke={INK} strokeWidth="3" />
      <circle cx={130} cy={92} r="14" fill="#e2e8f0" stroke={INK} strokeWidth="3" />
      <rect x={126} y={42} width="8" height="50" rx="4" fill="white" stroke={INK} strokeWidth="2.5">
        <animateTransform attributeName="transform" type="rotate" values="-90 130 92;0 130 92;90 130 92;0 130 92;-90 130 92" dur="4s" repeatCount="indefinite" />
      </rect>
      {label(60, 96, '0°', 13)}
      {label(130, 30, '90°', 13)}
      {label(200, 96, '180°', 13)}
      {label(150, 168, 'a servo turns to the angle you choose', 13)}
    </svg>
  )
}

// slide red, green and blue to mix a colour
export function RgbMixScene({ waiting, onDone }: InteractProps) {
  const [c, setC] = useState([1, 0, 0])
  const [done, setDone] = useState(false)
  const set = (i: number, v: number) => {
    const next = c.map((x, k) => (k === i ? v : x))
    setC(next)
    if (!done && next.filter((x) => x >= 0.5).length >= 2) {
      setDone(true)
      onDone()
    }
  }
  const colour = `rgb(${c.map((x) => Math.round(x * 255)).join(',')})`
  return (
    <div className="mx-auto flex w-full max-w-sm items-center gap-4">
      <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0">
        <circle cx="60" cy="60" r="55" fill={colour} opacity="0.35" />
        <path d="M 35 95 V 55 A 25 25 0 0 1 85 55 V 95 Z" fill={colour} stroke={INK} strokeWidth="3" />
      </svg>
      <div className={`flex flex-1 flex-col gap-2 ${waiting && !done ? 'animate-pulse' : ''}`}>
        {(['Red', 'Green', 'Blue'] as const).map((name, i) => (
          <label key={name} className="text-sm font-extrabold text-slate-700">
            {name}
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={c[i]}
              onChange={(e) => set(i, Number(e.target.value))}
              className={`w-full cursor-pointer ${['accent-red-500', 'accent-green-500', 'accent-blue-500'][i]}`}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

export function LcdScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x={40} y={40} width={220} height={90} rx="10" fill="#15803d" stroke={INK} strokeWidth="3" />
      <rect x={56} y={54} width={188} height={60} rx="5" fill="#a3e635" />
      <text x={66} y={78} fontSize="17" fontFamily="monospace" fontWeight="bold" fill="#14532d">
        Hello, Volt!
      </text>
      <text x={66} y={102} fontSize="17" fontFamily="monospace" fontWeight="bold" fill="#14532d">
        Temp: 24 C
        <animate attributeName="opacity" values="1;0.4;1" dur="1.5s" repeatCount="indefinite" />
      </text>
      {label(150, 160, '16 letters × 2 lines, sent down 2 wires', 13)}
    </svg>
  )
}

// ---------- Phase 4: projects ----------

export function RobotScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <rect x={10} y={10} width={280} height={150} rx="6" fill="#fff7ed" stroke="#9a3412" strokeWidth="3" />
      <rect x={200} y={50} width={40} height={50} rx="4" fill="#a8a29e" stroke="#57534e" strokeWidth="2" />
      <g>
        <animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path="M 40 75 H 160 C 185 75, 185 140, 160 140 H 60 C 30 140, 30 75, 40 75" />
        <rect x="-12" y="-9" width="24" height="18" rx="4" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
        <circle cx="9" cy="-4" r="2" fill="white" />
        <circle cx="9" cy="4" r="2" fill="white" />
      </g>
      {label(150, 178, 'sense → think → move', 14, '#c2410c')}
    </svg>
  )
}

export function SmartHomeScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <path d="M 60 80 L 150 20 L 240 80 V 160 H 60 Z" fill="#fef3c7" stroke={INK} strokeWidth="3" />
      {emoji(105, 110, '💡', 28)}
      {emoji(150, 110, '🌀', 28)}
      {emoji(195, 110, '🌡️', 28)}
      {emoji(105, 148, '🚶', 24)}
      {emoji(195, 148, '📺', 24)}
      {label(150, 178, 'sensors + code + outputs = a smart room', 13)}
    </svg>
  )
}

// ---------- Phase 5: ESP32 and the internet ----------

function Waves({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={flip ? `M ${x - i * 12} ${y - 14 - i * 6} Q ${x - 10 - i * 12} ${y} ${x - i * 12} ${y + 14 + i * 6}` : `M ${x + i * 12} ${y - 14 - i * 6} Q ${x + 10 + i * 12} ${y} ${x + i * 12} ${y + 14 + i * 6}`}
          fill="none"
          stroke="#06b6d4"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0"
        >
          <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
        </path>
      ))}
    </g>
  )
}

export function Esp32Scene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <MiniBoard x={70} y={60} w={140} h={74} esp />
      <path d="M 180 70 h 18 v 5 h -14 v 5 h 14 v 5 h -14" fill="none" stroke="#fbbf24" strokeWidth="2" />
      <Waves x={218} y={80} />
      {label(140, 40, 'an Arduino with WiFi + Bluetooth', 13, '#0f172a')}
      {label(140, 160, 'pins give 3.3 V (not 5 V)', 12, '#b45309')}
    </svg>
  )
}

export function WifiScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <MiniBoard x={20} y={60} w={100} h={60} esp />
      <Waves x={126} y={90} />
      <Waves x={204} y={90} flip />
      <rect x={220} y={40} width={56} height={100} rx="10" fill="#1e293b" />
      <rect x={226} y={50} width={44} height={80} rx="4" fill="white" />
      <rect x={232} y={60} width={32} height="14" rx="7" fill="#22c55e" />
      {label(248, 98, '24°', 14, '#0891b2')}
      {label(150, 168, 'invisible radio waves carry the data', 13)}
    </svg>
  )
}

export function CloudScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      {emoji(36, 100, '🌱', 34)}
      <path d="M 56 90 H 80" stroke={INK} strokeWidth="3" />
      <MiniBoard x={80} y={66} w={70} h={48} esp />
      <Waves x={154} y={90} />
      {emoji(205, 80, '☁️', 36)}
      <path d="M 232 86 H 248" stroke="#06b6d4" strokeWidth="3" strokeDasharray="4 3" />
      {emoji(268, 100, '📱', 34)}
      {label(150, 160, 'sensor → ESP32 → internet → phone', 13, '#0e7490')}
    </svg>
  )
}
