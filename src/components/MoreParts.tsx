import { BOARDS, boardTerminals, pinLabel } from '../board'
import type { BoardType } from '../board'

// Cartoon drawings for the bigger parts: motor, pump, transistor, the two boards,
// sensor modules, servo, RGB LED, screen, relay and the robot car.
// Each is drawn at (x, y) = its top-left corner, matching TERMINALS in store.ts.

const INK = '#1f2937'

// an upright label that stays readable when the part is rotated
function Label({ x, y, text, rotation = 0, size = 11, fill = '#334155' }: { x: number; y: number; text: string; rotation?: number; size?: number; fill?: string }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight="bold"
      fill={fill}
      stroke="white"
      strokeWidth="3"
      paintOrder="stroke"
      textAnchor="middle"
      dominantBaseline="central"
      transform={rotation ? `rotate(${-rotation} ${x} ${y})` : undefined}
    >
      {text}
    </text>
  )
}

const Terminal = ({ x, y, color = '#2563eb' }: { x: number; y: number; color?: string }) => (
  <circle cx={x} cy={y} r="7" fill="white" stroke={color} strokeWidth="3" />
)

// ---------- motor (with a fan on top) ----------
export function Motor({ x, y, speed = 0, rotation = 0 }: { x: number; y: number; speed?: number; rotation?: number }) {
  const spinning = Math.abs(speed) > 0
  const dur = spinning ? `${(0.6 / Math.abs(speed)).toFixed(2)}s` : '0s'
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="30" y1="66" x2="30" y2="94" stroke="#6b7280" strokeWidth="4" />
      <line x1="70" y1="66" x2="70" y2="94" stroke="#6b7280" strokeWidth="4" />
      {/* the motor can */}
      <rect x="22" y="40" width="56" height="30" rx="8" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
      <rect x="22" y="58" width="56" height="12" rx="4" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      <line x1="50" y1="40" x2="50" y2="30" stroke={INK} strokeWidth="4" />
      {/* fan blades */}
      <g>
        {spinning && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 50 28`}
            to={`${speed > 0 ? 360 : -360} 50 28`}
            dur={dur}
            repeatCount="indefinite"
          />
        )}
        {[0, 120, 240].map((a) => (
          <ellipse key={a} cx="50" cy="15" rx="7" ry="14" fill="#38bdf8" stroke={INK} strokeWidth="2.5" transform={`rotate(${a} 50 28)`} />
        ))}
        <circle cx="50" cy="28" r="5" fill={INK} />
      </g>
      {spinning && <Label x={88} y={22} text="💨" rotation={rotation} size={16} />}
      <Terminal x={30} y={94} />
      <Terminal x={70} y={94} />
    </g>
  )
}

// ---------- water pump ----------
export function Pump({ x, y, speed = 0 }: { x: number; y: number; speed?: number }) {
  const on = Math.abs(speed) > 0
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="30" y1="60" x2="30" y2="84" stroke="#6b7280" strokeWidth="4" />
      <line x1="70" y1="60" x2="70" y2="84" stroke="#6b7280" strokeWidth="4" />
      <rect x="20" y="28" width="60" height="36" rx="10" fill="#0ea5e9" stroke={INK} strokeWidth="3" />
      <text x="50" y="52" fontSize="14" fontWeight="bold" textAnchor="middle" fill="white">PUMP</text>
      {/* outlet pipe */}
      <path d="M 80 38 H 92 V 14" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M 80 38 H 92 V 14" fill="none" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" />
      {on &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx="92" r="3.5" fill="#38bdf8">
            <animate attributeName="cy" values="12;-10" dur="0.7s" begin={`${i * 0.23}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0" dur="0.7s" begin={`${i * 0.23}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <Terminal x={30} y={84} />
      <Terminal x={70} y={84} />
    </g>
  )
}

// ---------- transistor (NPN) ----------
export function Transistor({ x, y, on = false, rotation = 0 }: { x: number; y: number; on?: boolean; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[15, 35, 55].map((lx) => (
        <line key={lx} x1={lx} y1="56" x2={lx} y2="104" stroke="#6b7280" strokeWidth="4" />
      ))}
      {on && <circle cx="35" cy="34" r="30" fill="#4ade80" opacity="0.3" />}
      <path d="M 10 56 V 26 A 25 25 0 0 1 60 26 V 56 Z" fill="#111827" stroke={INK} strokeWidth="3" />
      <text x="35" y="40" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#e2e8f0">NPN</text>
      <Label x={15} y={70} text="E" rotation={rotation} size={11} />
      <Label x={35} y={70} text="B" rotation={rotation} size={11} fill="#7c3aed" />
      <Label x={55} y={70} text="C" rotation={rotation} size={11} />
      <Label x={35} y={8} text={on ? 'ON' : 'OFF'} rotation={rotation} size={10} fill={on ? '#15803d' : '#64748b'} />
      <Terminal x={15} y={104} />
      <Terminal x={35} y={104} color="#7c3aed" />
      <Terminal x={55} y={104} />
    </g>
  )
}

// ---------- the boards ----------
export function Board({
  x,
  y,
  type,
  running = false,
  pinHigh,
  rotation = 0,
}: {
  x: number
  y: number
  type: BoardType
  running?: boolean
  pinHigh?: (pin: string) => number // 0 … 1, how ON each pin is (to light the little pin dots)
  rotation?: number
}) {
  const def = BOARDS[type]
  const esp = type === 'esp32'
  const pins = boardTerminals(type)
  const l13 = pinHigh?.('D13') ?? 0
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="18" width={def.w} height={def.h - 36} rx="10" fill={esp ? '#1e293b' : '#0e7490'} stroke={INK} strokeWidth="3" />
      {/* header strips */}
      <rect x={pins[0].dx - 12} y="2" width={(def.top.length - 1) * 22 + 24} height="18" rx="4" fill="#111827" />
      <rect x={pins[def.top.length].dx - 12} y={def.h - 20} width={(def.bottom.length - 1) * 22 + 24} height="18" rx="4" fill="#111827" />
      {/* USB plug and chip */}
      <rect x="-10" y={def.h / 2 - 15} width="30" height="30" rx="3" fill="#94a3b8" stroke={INK} strokeWidth="2" />
      <rect x={def.w / 2 - 34} y={def.h / 2 - 22} width="68" height="34" rx="4" fill={esp ? '#64748b' : '#111827'} stroke="#334155" strokeWidth="2" />
      {esp && <path d={`M ${def.w - 56} 30 h 36 v 6 h -30 v 6 h 30 v 6 h -30`} fill="none" stroke="#fbbf24" strokeWidth="2.5" />}
      <Label x={def.w / 2} y={def.h / 2 + 24} text={def.name} rotation={rotation} size={13} fill={esp ? '#0f172a' : '#0e7490'} />
      {/* power light, and the built-in LED on pin 13 ("L") */}
      <circle cx={def.w - 30} cy={def.h / 2 - 6} r="4" fill={running ? '#22c55e' : '#14532d'} />
      {!esp && (
        <>
          <circle cx={def.w - 50} cy={def.h / 2 - 6} r="4" fill={l13 > 0 ? '#fbbf24' : '#78350f'} opacity={0.4 + 0.6 * l13} />
          <text x={def.w - 50} y={def.h / 2 + 8} fontSize="8" fontWeight="bold" textAnchor="middle" fill="#e2e8f0">L</text>
        </>
      )}
      {/* pins and their labels */}
      {pins.map((p) => {
        const top = p.dy < def.h / 2
        const high = pinHigh?.(p.name) ?? 0
        const power = p.name === def.power
        const gnd = p.name.startsWith('GND')
        return (
          <g key={p.name}>
            <text
              x={p.dx}
              y={top ? 30 : def.h - 30}
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="central"
              fill={power ? '#fca5a5' : gnd ? '#cbd5e1' : '#f8fafc'}
              transform={rotation ? `rotate(${-rotation} ${p.dx} ${top ? 30 : def.h - 30})` : undefined}
            >
              {pinLabel(type, p.name)}
            </text>
            {high > 0 && <circle cx={p.dx} cy={p.dy} r="10" fill="#fde047" opacity={0.3 + 0.5 * high} />}
            <Terminal x={p.dx} y={p.dy} color={power ? '#dc2626' : gnd ? '#111827' : '#2563eb'} />
          </g>
        )
      })}
    </g>
  )
}

// ---------- sensor modules (3 pins: VCC, GND, OUT) ----------
const MODULE_LOOK: Record<string, { name: string; icon: string; color: string }> = {
  temp: { name: 'TEMP', icon: '🌡️', color: '#be123c' },
  distance: { name: 'DISTANCE', icon: '📏', color: '#0369a1' },
  pir: { name: 'MOTION', icon: '🚶', color: '#4d7c0f' },
  sound: { name: 'SOUND', icon: '👂', color: '#7e22ce' },
  soil: { name: 'SOIL', icon: '🌱', color: '#a16207' },
}

export function SensorModule({
  x,
  y,
  type,
  powered = false,
  reading,
  rotation = 0,
}: {
  x: number
  y: number
  type: string
  powered?: boolean
  reading?: string // e.g. "24 °C", shown on the module while powered
  rotation?: number
}) {
  const look = MODULE_LOOK[type]
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[25, 55, 85].map((lx) => (
        <line key={lx} x1={lx} y1="62" x2={lx} y2="84" stroke="#6b7280" strokeWidth="4" />
      ))}
      <rect x="6" y="4" width="98" height="62" rx="8" fill={look.color} stroke={INK} strokeWidth="3" />
      {type === 'pir' && <path d="M 30 30 A 25 25 0 0 1 80 30 Z" fill="white" opacity="0.85" stroke={INK} strokeWidth="2" />}
      <text x="22" y="30" fontSize="18" textAnchor="middle" transform={rotation ? `rotate(${-rotation} 22 26)` : undefined}>
        {look.icon}
      </text>
      <Label x={64} y={20} text={look.name} rotation={rotation} size={10} fill={look.color} />
      <circle cx="92" cy="14" r="3.5" fill={powered ? '#4ade80' : '#334155'} />
      {powered && reading && <Label x={60} y={44} text={reading} rotation={rotation} size={12} fill="#0f172a" />}
      <Label x={25} y={76} text="VCC" rotation={rotation} size={8} fill="#b91c1c" />
      <Label x={55} y={76} text="GND" rotation={rotation} size={8} fill="#111827" />
      <Label x={85} y={76} text="OUT" rotation={rotation} size={8} fill="#1d4ed8" />
      <Terminal x={25} y={84} color="#dc2626" />
      <Terminal x={55} y={84} color="#111827" />
      <Terminal x={85} y={84} />
    </g>
  )
}

// ---------- servo motor ----------
export function Servo({ x, y, angle, powered = false, rotation = 0 }: { x: number; y: number; angle: number; powered?: boolean; rotation?: number }) {
  // 0° points left, 90° up, 180° right
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[30, 60, 90].map((lx) => (
        <line key={lx} x1={lx} y1="72" x2={lx} y2="94" stroke="#6b7280" strokeWidth="4" />
      ))}
      <rect x="14" y="34" width="92" height="40" rx="6" fill="#2563eb" stroke={INK} strokeWidth="3" />
      <text x="72" y="60" fontSize="11" fontWeight="bold" textAnchor="middle" fill="white">SERVO</text>
      <circle cx="40" cy="40" r="12" fill="#e2e8f0" stroke={INK} strokeWidth="3" />
      <g style={{ transition: 'transform 0.4s' }} transform={`rotate(${angle - 90} 40 40)`}>
        <rect x="36" y="2" width="8" height="40" rx="4" fill="white" stroke={INK} strokeWidth="2.5" />
      </g>
      <circle cx="40" cy="40" r="4" fill={INK} />
      <Label x={86} y={22} text={powered ? `${Math.round(angle)}°` : 'no power'} rotation={rotation} size={11} fill={powered ? '#1d4ed8' : '#64748b'} />
      <Label x={30} y={84} text="VCC" rotation={rotation} size={8} fill="#b91c1c" />
      <Label x={60} y={84} text="GND" rotation={rotation} size={8} fill="#111827" />
      <Label x={90} y={84} text="SIG" rotation={rotation} size={8} fill="#c2410c" />
      <Terminal x={30} y={94} color="#dc2626" />
      <Terminal x={60} y={94} color="#111827" />
      <Terminal x={90} y={94} color="#f97316" />
    </g>
  )
}

// ---------- RGB LED (common cathode) ----------
export function RgbLed({ x, y, levels, burnt = false, rotation = 0 }: { x: number; y: number; levels?: [number, number, number]; burnt?: boolean; rotation?: number }) {
  const [r, g, b] = levels ?? [0, 0, 0]
  const on = (r > 0 || g > 0 || b > 0) && !burnt
  const max = Math.max(r, g, b, 0.001)
  const color = `rgb(${Math.round((r / max) * 255)}, ${Math.round((g / max) * 255)}, ${Math.round((b / max) * 255)})`
  return (
    <g transform={`translate(${x}, ${y})`}>
      {on && <circle cx="50" cy="40" r="50" fill={color} opacity={0.15 + 0.3 * max} />}
      {[20, 40, 60, 80].map((lx) => (
        <line key={lx} x1={lx} y1="70" x2={lx} y2={lx === 40 ? 144 : 132} stroke="#9ca3af" strokeWidth="4" />
      ))}
      <rect x="22" y="62" width="56" height="8" rx="3" fill="#e5e7eb" stroke={INK} strokeWidth="2.5" />
      <path d="M 26 64 V 40 A 24 24 0 0 1 74 40 V 64 Z" fill={burnt ? '#4b5563' : on ? color : '#f1f5f9'} opacity={on ? 0.95 : 0.8} stroke={INK} strokeWidth="3" />
      {burnt && <text x="50" y="50" fontSize="22" textAnchor="middle">💥</text>}
      <Label x={20} y={124} text="R" rotation={rotation} size={10} fill="#dc2626" />
      <Label x={40} y={112} text="−" rotation={rotation} size={12} fill="#111827" />
      <Label x={60} y={124} text="G" rotation={rotation} size={10} fill="#16a34a" />
      <Label x={80} y={124} text="B" rotation={rotation} size={10} fill="#2563eb" />
      <Terminal x={20} y={144} color="#dc2626" />
      <Terminal x={40} y={144} color="#111827" />
      <Terminal x={60} y={144} color="#16a34a" />
      <Terminal x={80} y={144} color="#2563eb" />
    </g>
  )
}

// ---------- 16×2 LCD screen ----------
export function Display({ x, y, lines, status, rotation = 0 }: { x: number; y: number; lines: [string, string]; status: 'off' | 'nodata' | 'on'; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[40, 80, 120, 160].map((lx) => (
        <line key={lx} x1={lx} y1="72" x2={lx} y2="94" stroke="#6b7280" strokeWidth="4" />
      ))}
      <rect x="4" y="4" width="192" height="70" rx="8" fill="#15803d" stroke={INK} strokeWidth="3" />
      <rect x="16" y="14" width="168" height="48" rx="4" fill={status === 'off' ? '#3f6212' : '#a3e635'} stroke="#14532d" strokeWidth="2" />
      {status === 'on' &&
        lines.map((text, i) => (
          <text key={i} x="22" y={32 + i * 20} fontSize="15" fontFamily="monospace" fontWeight="bold" fill="#14532d">
            {text}
          </text>
        ))}
      {status === 'nodata' && (
        <text x="100" y="42" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#3f6212">
          powered · no data on SDA/SCL
        </text>
      )}
      {(['VCC', 'GND', 'SDA', 'SCL'] as const).map((t, i) => (
        <Label key={t} x={40 + i * 40} y={84} text={t} rotation={rotation} size={8} fill={i === 0 ? '#b91c1c' : '#111827'} />
      ))}
      <Terminal x={40} y={94} color="#dc2626" />
      <Terminal x={80} y={94} color="#111827" />
      <Terminal x={120} y={94} />
      <Terminal x={160} y={94} />
    </g>
  )
}

// ---------- relay module ----------
export function Relay({ x, y, on = false, powered = false, rotation = 0 }: { x: number; y: number; on?: boolean; powered?: boolean; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[15, 40, 65].map((lx) => (
        <line key={lx} x1={lx} y1="72" x2={lx} y2="94" stroke="#6b7280" strokeWidth="4" />
      ))}
      {[95, 125].map((lx) => (
        <line key={lx} x1={lx} y1="6" x2={lx} y2="26" stroke="#6b7280" strokeWidth="4" />
      ))}
      <rect x="4" y="22" width="132" height="52" rx="8" fill="#1d4ed8" stroke={INK} strokeWidth="3" />
      <rect x="14" y="30" width="58" height="36" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2" />
      <text x="43" y="52" fontSize="10" fontWeight="bold" textAnchor="middle" fill="white">RELAY</text>
      {/* the switch inside: COM to NO */}
      <circle cx="95" cy="40" r="4" fill="#e2e8f0" />
      <circle cx="125" cy="40" r="4" fill="#e2e8f0" />
      <line x1="95" y1="40" x2={on ? 125 : 118} y2={on ? 40 : 56} stroke={on ? '#4ade80' : '#f87171'} strokeWidth="4" strokeLinecap="round" />
      <circle cx="122" cy="64" r="4" fill={on ? '#ef4444' : powered ? '#7f1d1d' : '#334155'} />
      <Label x={110} y={64} text={on ? 'ON' : 'OFF'} rotation={rotation} size={9} fill={on ? '#15803d' : '#475569'} />
      {(['VCC', 'GND', 'IN'] as const).map((t, i) => (
        <Label key={t} x={15 + i * 25} y={84} text={t} rotation={rotation} size={8} fill={i === 0 ? '#b91c1c' : '#111827'} />
      ))}
      <Label x={95} y={14} text="COM" rotation={rotation} size={8} />
      <Label x={125} y={14} text="NO" rotation={rotation} size={8} />
      <Terminal x={15} y={94} color="#dc2626" />
      <Terminal x={40} y={94} color="#111827" />
      <Terminal x={65} y={94} />
      <Terminal x={95} y={6} color="#f59e0b" />
      <Terminal x={125} y={6} color="#f59e0b" />
    </g>
  )
}

// ---------- robot car kit (the moving car is drawn in its own arena box) ----------
export function RobotCar({ x, y, powered = false, rotation = 0 }: { x: number; y: number; powered?: boolean; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[25, 55, 85, 115, 145].map((lx) => (
        <line key={lx} x1={lx} y1="88" x2={lx} y2="114" stroke="#6b7280" strokeWidth="4" />
      ))}
      <rect x="20" y="14" width="130" height="76" rx="14" fill="#f97316" stroke={INK} strokeWidth="3" />
      <rect x="6" y="18" width="16" height="28" rx="4" fill={INK} />
      <rect x="6" y="58" width="16" height="28" rx="4" fill={INK} />
      <rect x="148" y="18" width="16" height="28" rx="4" fill={INK} />
      <rect x="148" y="58" width="16" height="28" rx="4" fill={INK} />
      {/* the distance "eyes" at the front */}
      <circle cx="70" cy="22" r="8" fill="#e2e8f0" stroke={INK} strokeWidth="2" />
      <circle cx="100" cy="22" r="8" fill="#e2e8f0" stroke={INK} strokeWidth="2" />
      <Label x={85} y={52} text="ROBOT CAR" rotation={rotation} size={11} fill="#c2410c" />
      <circle cx="136" cy="78" r="4" fill={powered ? '#4ade80' : '#334155'} />
      {(['VCC', 'GND', 'LEFT', 'RIGHT', 'DIST'] as const).map((t, i) => (
        <Label key={t} x={25 + i * 30} y={102} text={t} rotation={rotation} size={7} fill={i === 0 ? '#b91c1c' : '#111827'} />
      ))}
      <Terminal x={25} y={114} color="#dc2626" />
      <Terminal x={55} y={114} color="#111827" />
      <Terminal x={85} y={114} />
      <Terminal x={115} y={114} />
      <Terminal x={145} y={114} />
    </g>
  )
}
