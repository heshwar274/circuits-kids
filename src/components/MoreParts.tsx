import type { CSSProperties } from 'react'
import { BOARDS, boardTerminals, pinLabel } from '../board'
import type { BoardType } from '../board'
import { Ball, MetalLeg, MetalPath, Rim, SheenPath, SheenRect, Slab, Term } from './shade3d'

// Drawings of the bigger parts, made to look like the real ones in an electronics kit:
// motor, pump, transistor, Arduino Uno, ESP32, sensor modules, servo, RGB LED, LCD, relay and robot car.
// Each is drawn at (x, y) = its top-left corner, matching TERMINALS in store.ts.

const INK = '#1f2937'
const METAL = '#cbd5e1'
const COPPER = '#d97706'

// an upright label that stays readable when the part is rotated
export function Label({ x, y, text, rotation = 0, size = 11, fill = '#334155', halo = true }: { x: number; y: number; text: string; rotation?: number; size?: number; fill?: string; halo?: boolean | string }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight="bold"
      fill={fill}
      stroke={typeof halo === 'string' ? halo : halo ? 'white' : 'none'}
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

// silkscreen text printed on a circuit board (white, no halo)
export const Print = (props: { x: number; y: number; text: string; rotation?: number; size?: number; fill?: string }) => (
  <Label {...props} size={props.size ?? 8} fill={props.fill ?? '#f8fafc'} halo={false} />
)

const Terminal = Term

// a straight metal leg from a part down to its terminal
const Leg = ({ x, y1, y2, color = '#8b95a5' }: { x: number; y1: number; y2: number; color?: string }) => (
  <MetalLeg x1={x} y1={y1} x2={x} y2={y2} width={3.5} color={color === '#e5e7eb' ? '#a8b2c0' : color} />
)

// a coloured wire with a darker edge, curving from (x1,y1) to (x2,y2)
const Cable = ({ d, color }: { d: string; color: string }) => (
  <>
    <path d={d} fill="none" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" opacity="0.5" />
    <path d={d} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    <path d={d} fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
  </>
)

// a row of male header pins on the bottom edge of a module, with their names printed above
export function HeaderPins({ pins, y, rotation = 0, board = '#1d4ed8' }: { pins: { x: number; name: string; color?: string }[]; y: number; rotation?: number; board?: string }) {
  return (
    <g>
      {pins.map((p) => (
        <g key={p.name}>
          <rect x={p.x - 5} y={y - 22} width="10" height="9" fill="#111827" />
          <rect x={p.x - 5} y={y - 22} width="10" height="2" fill="#475569" />
          <Leg x={p.x} y1={y - 14} y2={y} color="#e5e7eb" />
          <Label x={p.x} y={y - 28} text={p.name} rotation={rotation} size={7.5} fill={board === 'light' ? '#1f2937' : '#f8fafc'} halo={board === 'light' ? 'white' : '#0f172a'} />
        </g>
      ))}
      {pins.map((p) => (
        <Terminal key={`t-${p.name}`} x={p.x} y={y} color={p.color ?? '#2563eb'} />
      ))}
    </g>
  )
}

// smooth turning (CSS) around a point inside the shape's own box
const pivot = (deg: number, ox = '50%', oy = '50%', ms = 400): CSSProperties => ({
  transform: `rotate(${deg}deg)`,
  transformBox: 'fill-box',
  transformOrigin: `${ox} ${oy}`,
  transition: `transform ${ms}ms ease-out`,
})

// ======================================================================
// Motor: a silver "130" DC motor with a propeller
// ======================================================================
export function Motor({ x, y, speed = 0, rotation = 0 }: { x: number; y: number; speed?: number; rotation?: number }) {
  const spinning = Math.abs(speed) > 0
  const dur = spinning ? `${(0.5 / Math.abs(speed)).toFixed(2)}s` : '0s'
  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <linearGradient id="motor-can" x1="0" x2="1">
          <stop offset="0" stopColor="#94a3b8" />
          <stop offset="0.45" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
      </defs>
      {/* red and black wires from the copper tabs */}
      <Cable d="M 42 80 C 42 86, 30 84, 30 94" color="#dc2626" />
      <Cable d="M 58 80 C 58 86, 70 84, 70 94" color="#111827" />
      {/* the motor can */}
      <rect x="30" y="38" width="40" height="38" rx="5" fill="url(#motor-can)" stroke={INK} strokeWidth="2" />
      {/* the can's round top, seen from a little above */}
      <ellipse cx="50" cy="39" rx="19" ry="4" fill="#e2e8f0" stroke={INK} strokeWidth="1.5" />
      <rect x="30" y="68" width="40" height="10" rx="2" fill="#111827" />
      <rect x="39" y="76" width="6" height="5" fill={COPPER} />
      <rect x="55" y="76" width="6" height="5" fill={COPPER} />
      <rect x="35" y="44" width="4" height="22" rx="2" fill="white" opacity="0.6" />
      <rect x="46" y="30" width="8" height="9" rx="2" fill="#94a3b8" stroke={INK} strokeWidth="1.5" />
      <SheenRect x={46} y={30} w={8} h={9} rx={2} tube />
      <line x1="50" y1="30" x2="50" y2="20" stroke="#475569" strokeWidth="3" />
      {/* motion blur disc when fast */}
      {spinning && <ellipse cx="50" cy="20" rx="34" ry="9" fill="#7dd3fc" opacity={0.25 * Math.abs(speed)} />}
      {/* propeller, seen from slightly above */}
      <g>
        {spinning && (
          <animateTransform attributeName="transform" type="rotate" from="0 50 20" to={`${speed > 0 ? 360 : -360} 50 20`} dur={dur} repeatCount="indefinite" />
        )}
        <path d="M 50 20 C 60 10, 82 12, 84 19 C 80 24, 60 24, 50 20 Z" fill="#0ea5e9" stroke={INK} strokeWidth="1.5" />
        <path d="M 50 20 C 40 30, 18 28, 16 21 C 20 16, 40 16, 50 20 Z" fill="#0284c7" stroke={INK} strokeWidth="1.5" />
        <path d="M 50 20 C 60 13, 76 13, 80 17" fill="none" stroke="white" strokeWidth="1.5" opacity="0.6" />
        <path d="M 50 20 C 40 17, 26 17, 20 19" fill="none" stroke="white" strokeWidth="1.5" opacity="0.45" />
        <circle cx="50" cy="20" r="4" fill="#f8fafc" stroke={INK} strokeWidth="1.5" />
        <Ball cx={50} cy={20} r={4} />
      </g>
      {spinning && <Label x={90} y={44} text="💨" rotation={rotation} size={15} halo={false} />}
      <Terminal x={30} y={94} color="#dc2626" />
      <Terminal x={70} y={94} color="#111827" />
    </g>
  )
}

// ======================================================================
// Water pump: a small black submersible pump with a clear tube
// ======================================================================
export function Pump({ x, y, speed = 0 }: { x: number; y: number; speed?: number }) {
  const on = Math.abs(speed) > 0
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Cable d="M 34 62 C 34 70, 30 72, 30 84" color="#dc2626" />
      <Cable d="M 44 62 C 44 72, 70 70, 70 84" color="#111827" />
      {/* body: black cylinder with a white top */}
      <rect x="18" y="34" width="46" height="34" rx="8" fill="#000" />
      <rect x="18" y="30" width="46" height="34" rx="8" fill="#1f2937" stroke={INK} strokeWidth="2" />
      <SheenRect x={18} y={30} w={46} h={34} rx={8} tube opacity={0.9} />
      <rect x="18" y="30" width="46" height="10" rx="5" fill="#f8fafc" stroke={INK} strokeWidth="2" />
      {[24, 32, 40, 48, 56].map((gx) => (
        <rect key={gx} x={gx} y="48" width="3" height="12" rx="1" fill="#475569" />
      ))}
      <SheenRect x={18} y={30} w={46} h={10} rx={5} />
      <rect x="64" y="33" width="10" height="7" rx="2" fill="#f8fafc" stroke={INK} strokeWidth="1.5" />
      {/* the clear tube */}
      <path d="M 74 36 C 92 36, 92 30, 92 6" fill="none" stroke="#bae6fd" strokeWidth="8" strokeLinecap="round" opacity="0.9" />
      <path d="M 74 36 C 92 36, 92 30, 92 6" fill="none" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
      {on && (
        <path d="M 74 36 C 92 36, 92 30, 92 6" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeDasharray="5 6" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" from="22" to="0" dur={`${(0.6 / Math.abs(speed)).toFixed(2)}s`} repeatCount="indefinite" />
        </path>
      )}
      {on &&
        [0, 1].map((i) => (
          <circle key={i} cx="92" r="3" fill="#38bdf8">
            <animate attributeName="cy" values="4;-14" dur="0.6s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0" dur="0.6s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <Terminal x={30} y={84} color="#dc2626" />
      <Terminal x={70} y={84} color="#111827" />
    </g>
  )
}

// ======================================================================
// Electromagnet: a copper coil around an iron nail, with paper clips it lifts while it is ON
// ======================================================================
export function Electromagnet({ x, y, on = false }: { x: number; y: number; on?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Cable d="M 26 22 C 4 30, 10 70, 30 84" color="#dc2626" />
      <Cable d="M 74 22 C 96 30, 90 70, 70 84" color="#111827" />
      {/* the nail: a flat head on the left, its point on the right */}
      <rect x="8" y="8" width="6" height="26" rx="2" fill="#94a3b8" stroke={INK} strokeWidth="1.5" />
      <path d="M 14 16 H 84 L 94 21 L 84 26 H 14 Z" fill={METAL} stroke={INK} strokeWidth="1.5" />
      {/* the turns of copper wire */}
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={i} cx={28 + i * 5} cy="21" rx="3" ry="11" fill="none" stroke={COPPER} strokeWidth="3" />
      ))}
      {on &&
        [16, 24].map((r) => (
          <ellipse key={r} cx="50" cy="21" rx={40 + r / 2} ry={r} fill="none" stroke="#f472b6" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.7">
            <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1s" repeatCount="indefinite" />
          </ellipse>
        ))}
      {/* paper clips: stuck to the nail while the current flows, on the table when it stops */}
      {[38, 50, 62].map((cx) => (
        <path
          key={cx}
          d={`M ${cx - 3} 0 V 14 A 3 3 0 0 0 ${cx + 3} 14 V 3 A 2 2 0 0 0 ${cx - 1} 3 V 12`}
          fill="none"
          stroke="#475569"
          strokeWidth="1.6"
          style={{ transform: `translateY(${on ? 33 : 62}px)`, transition: 'transform 0.25s' }}
        />
      ))}
      <Terminal x={30} y={84} color="#dc2626" />
      <Terminal x={70} y={84} color="#111827" />
    </g>
  )
}

// ======================================================================
// Transistor: a black TO-92 "2N2222"
// ======================================================================
export function Transistor({ x, y, on = false, rotation = 0 }: { x: number; y: number; on?: boolean; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {on && (
        <circle cx="35" cy="36" r="32" fill="#4ade80" opacity="0.25">
          <animate attributeName="opacity" values="0.15;0.35;0.15" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}
      {/* legs: E, B, C (bent out at the bottom) */}
      <MetalPath d="M 27 58 V 72 L 15 86 V 104" />
      <MetalPath d="M 35 58 V 104" />
      <MetalPath d="M 43 58 V 72 L 55 86 V 104" />
      {/* body: flat face towards us, round back */}
      <path d="M 14 62 V 32 A 21 21 0 0 1 56 32 V 62 Z" fill="#000" />
      <path d="M 14 58 V 28 A 21 21 0 0 1 56 28 V 58 Z" fill="#1f2937" stroke="#000" strokeWidth="2" />
      <SheenPath d="M 14 58 V 28 A 21 21 0 0 1 56 28 V 58 Z" opacity={0.9} />
      <path d="M 18 30 A 17 17 0 0 1 30 14" fill="none" stroke="white" strokeWidth="2" opacity="0.35" />
      <Print x={35} y={36} text="2N" size={9} fill="#cbd5e1" />
      <Print x={35} y={47} text="2222" size={8} fill="#cbd5e1" />
      {on && (
        <circle cx="35" cy="80" r="3" fill="#fde047">
          <animate attributeName="cy" values="104;60" dur="0.8s" repeatCount="indefinite" />
        </circle>
      )}
      <Label x={9} y={94} text="E" rotation={rotation} size={10} />
      <Label x={35} y={74} text="B" rotation={rotation} size={10} fill="#7c3aed" />
      <Label x={62} y={94} text="C" rotation={rotation} size={10} />
      <Label x={35} y={6} text={on ? 'ON' : 'OFF'} rotation={rotation} size={10} fill={on ? '#15803d' : '#64748b'} />
      <Terminal x={15} y={104} />
      <Terminal x={35} y={104} color="#7c3aed" />
      <Terminal x={55} y={104} />
    </g>
  )
}

// ======================================================================
// The boards: Arduino Uno and ESP32 DevKit
// ======================================================================
type BoardProps = {
  x: number
  y: number
  type: BoardType
  running?: boolean
  pinHigh?: (pin: string) => number // 0 … 1, how ON each pin is (to light the little pin dots)
  talking?: boolean // printing to the Serial Monitor: the TX light flickers
  wireless?: boolean // using the phone: radio waves from the ESP32 antenna
  rotation?: number
}

function PinRow({ type, rotation, pinHigh }: { type: BoardType; rotation: number; pinHigh?: (pin: string) => number }) {
  const def = BOARDS[type]
  const pins = boardTerminals(type)
  return (
    <>
      {/* black female headers */}
      {[def.top, def.bottom].map((row, r) => {
        const first = pins.find((p) => p.name === row[0])!
        return (
          <rect
            key={r}
            x={first.dx - 11}
            y={r === 0 ? 2 : def.h - 18}
            width={(row.length - 1) * 22 + 22}
            height="16"
            rx="2"
            fill="#111827"
            stroke="#000"
            strokeWidth="1"
          />
        )
      })}
      {pins.map((p) => {
        const top = p.dy < def.h / 2
        const high = pinHigh?.(p.name) ?? 0
        const power = p.name === def.power
        const gnd = p.name.startsWith('GND')
        const ly = top ? 27 : def.h - 27
        return (
          <g key={p.name}>
            <text
              x={p.dx}
              y={ly}
              fontSize="8.5"
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="central"
              fill={power ? '#fecaca' : '#f8fafc'}
              transform={rotation ? `rotate(${-rotation} ${p.dx} ${ly})` : undefined}
            >
              {pinLabel(type, p.name)}
            </text>
            {high > 0 && <circle cx={p.dx} cy={p.dy} r="11" fill="#fde047" opacity={0.3 + 0.5 * high} />}
            <Terminal x={p.dx} y={p.dy} color={power ? '#dc2626' : gnd ? '#111827' : '#2563eb'} />
          </g>
        )
      })}
    </>
  )
}

// a tiny surface-mount LED with a printed name
function SmdLed({ x, y, on, color, name, rotation }: { x: number; y: number; on: boolean | number; color: string; name: string; rotation: number }) {
  const level = typeof on === 'number' ? on : on ? 1 : 0
  return (
    <g>
      {level > 0 && <circle cx={x} cy={y} r="7" fill={color} opacity={0.35 * level} />}
      <rect x={x - 3.5} y={y - 2.5} width="7" height="5" rx="1" fill={level > 0 ? color : '#e2e8f0'} opacity={level > 0 ? 0.5 + 0.5 * level : 0.7} />
      <Print x={x + 12} y={y} text={name} rotation={rotation} size={6.5} />
    </g>
  )
}

function ArduinoUno({ running, pinHigh, talking, rotation }: Omit<BoardProps, 'x' | 'y' | 'type'> & { rotation: number }) {
  const w = 320
  const h = 170
  return (
    <>
      {/* the teal board, with mounting holes */}
      <Slab x={0} y={0} w={w} h={h} rx={10} fill="#00878f" edge="#005f63" sw={2.5} depth={7} sheen={0.45} />
      {[
        [14, 40],
        [14, 140],
        [306, 40],
        [306, 140],
      ].map(([hx, hy]) => (
        <circle key={`${hx}-${hy}`} cx={hx} cy={hy} r="5" fill="#f8fafc" stroke="#d1d5db" strokeWidth="2" />
      ))}
      {/* silver USB-B port and black power jack, sticking out on the left */}
      <Slab x={-14} y={44} w={52} h={40} rx={3} fill="#d1d5db" edge="#64748b" depth={5} />
      <rect x="-10" y="52" width="16" height="24" rx="2" fill="#94a3b8" />
      <Slab x={-10} y={100} w={44} h={34} rx={4} fill="#1f2937" edge="#000" sw={1.5} depth={5} />
      <circle cx="4" cy="117" r="7" fill="#0f172a" stroke="#475569" strokeWidth="2" />
      {/* reset button */}
      <Slab x={50} y={40} w={18} h={18} rx={2} fill="#e2e8f0" edge="#64748b" sw={1.5} depth={3} />
      <circle cx="59" cy="49" r="5" fill="#dc2626" />
      <Ball cx={59} cy={49} r={5} />
      <Print x={59} y={66} text="RESET" rotation={rotation} size={6} />
      {/* crystal and capacitors */}
      <rect x="80" y="96" width="26" height="12" rx="6" fill="#e5e7eb" stroke="#64748b" strokeWidth="1.5" />
      <SheenRect x={80} y={96} w={26} h={12} rx={6} opacity={0.9} />
      {[58, 80].map((cx) => (
        <g key={cx}>
          <Rim cx={cx} cy={128} r={9} fill="#1f2937" depth={3} />
          <circle cx={cx} cy={128} r="9" fill="#475569" stroke="#1f2937" strokeWidth="1.5" />
          <Ball cx={cx} cy={128} r={9} />
        </g>
      ))}
      {/* the ATmega328P chip, with its legs */}
      {Array.from({ length: 14 }).map((_, i) => (
        <g key={i}>
          <rect x={136 + i * 10.5} y="92" width="4" height="5" fill={METAL} />
          <rect x={136 + i * 10.5} y="125" width="4" height="5" fill={METAL} />
        </g>
      ))}
      <Slab x={130} y={96} w={152} h={30} rx={2} fill="#1f2937" edge="#000" sw={1.5} depth={4} sheen={0.5} />
      <circle cx="137" cy="111" r="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
      <Print x={206} y={111} text="ATMEGA328P" rotation={rotation} size={8} fill="#94a3b8" />
      {/* status LEDs: L (pin 13), TX, RX, ON */}
      <SmdLed x={118} y={46} on={pinHigh?.('D13') ?? 0} color="#f59e0b" name="L" rotation={rotation} />
      <g>
        {talking && running ? (
          <g>
            <SmdLed x={118} y={58} on color="#facc15" name="TX" rotation={rotation} />
            <rect x="114.5" y="55.5" width="7" height="5" fill="#00878f">
              <animate attributeName="opacity" values="0;1;0;0;1" dur="0.35s" repeatCount="indefinite" />
            </rect>
          </g>
        ) : (
          <SmdLed x={118} y={58} on={false} color="#facc15" name="TX" rotation={rotation} />
        )}
      </g>
      <SmdLed x={118} y={70} on={false} color="#facc15" name="RX" rotation={rotation} />
      <SmdLed x={266} y={74} on={!!running} color="#22c55e" name="ON" rotation={rotation} />
      {/* the logo */}
      <text x="196" y="60" fontSize="22" fontWeight="bold" fill="white" textAnchor="middle" fontStyle="italic" transform={rotation ? `rotate(${-rotation} 196 56)` : undefined}>
        ∞ UNO
      </text>
      <Print x={196} y={78} text="ARDUINO" rotation={rotation} size={8} />
    </>
  )
}

function Esp32DevKit({ running, pinHigh, wireless, rotation }: Omit<BoardProps, 'x' | 'y' | 'type'> & { rotation: number }) {
  const w = 260
  const h = 150
  return (
    <>
      <Slab x={0} y={0} w={w} h={h} rx={8} fill="#1e293b" edge="#000" sw={2.5} depth={7} sheen={0.45} />
      {/* micro-USB on the left, EN and BOOT buttons */}
      <Slab x={-10} y={60} w={26} h={30} rx={3} fill="#d1d5db" edge="#64748b" depth={4} />
      <rect x="-6" y="68" width="10" height="14" rx="2" fill="#94a3b8" />
      {[
        [30, 46, 'EN'],
        [30, 104, 'BOOT'],
      ].map(([bx, by, name]) => (
        <g key={name as string}>
          <rect x={(bx as number) - 8} y={(by as number) - 7} width="16" height="14" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
          <circle cx={bx as number} cy={by as number} r="4" fill="#334155" />
          <Print x={(bx as number) + 20} y={by as number} text={name as string} rotation={rotation} size={6.5} />
        </g>
      ))}
      {/* power LED (red) and the blue LED on pin 2 */}
      <SmdLed x={66} y={52} on={!!running} color="#ef4444" name="PWR" rotation={rotation} />
      <SmdLed x={66} y={98} on={pinHigh?.('D2') ?? 0} color="#3b82f6" name="IO2" rotation={rotation} />
      {/* ESP-WROOM-32 module: metal shield + PCB antenna */}
      <Slab x={104} y={34} w={150} h={82} rx={3} fill="#0f172a" edge="#334155" sw={1.5} depth={4} sheen={0.4} />
      <rect x="110" y="40" width="104" height="70" rx="3" fill="url(#esp-shield)" stroke="#64748b" strokeWidth="1.5" />
      <defs>
        <linearGradient id="esp-shield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1f5f9" />
          <stop offset="0.5" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <Print x={162} y={64} text="ESP-WROOM-32" rotation={rotation} size={9} fill="#334155" />
      <Print x={162} y={80} text="WiFi · Bluetooth" rotation={rotation} size={7} fill="#475569" />
      <path d="M 222 46 h 24 v 8 h -20 v 8 h 20 v 8 h -20 v 8 h 20 v 8 h -20 v 8 h 20" fill="none" stroke="#eab308" strokeWidth="2.5" />
      {/* radio waves while talking to the phone */}
      {wireless && running &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${262 + i * 9} ${58 - i * 6} Q ${272 + i * 11} 76 ${262 + i * 9} ${94 + i * 6}`}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0"
          >
            <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </path>
        ))}
      <Print x={60} y={76} text="ESP32" rotation={rotation} size={11} />
    </>
  )
}

export function Board({ x, y, type, running = false, pinHigh, talking, wireless, rotation = 0 }: BoardProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {type === 'arduino' ? (
        <ArduinoUno running={running} pinHigh={pinHigh} talking={talking} rotation={rotation} />
      ) : (
        <Esp32DevKit running={running} pinHigh={pinHigh} wireless={wireless} rotation={rotation} />
      )}
      <PinRow type={type} rotation={rotation} pinHigh={pinHigh} />
    </g>
  )
}

// ======================================================================
// Sensor modules
// ======================================================================
type SensorProps = {
  x: number
  y: number
  type: string
  powered?: boolean
  reading?: string // e.g. "24 °C", shown under the module while powered
  level?: number // 0 … 1: how much it senses (temperature, closeness, loudness, wetness, motion)
  rotation?: number
}

const PINS3 = (rot: number) => (
  <HeaderPins
    rotation={rot}
    y={84}
    pins={[
      { x: 25, name: 'VCC', color: '#dc2626' },
      { x: 55, name: 'GND', color: '#111827' },
      { x: 85, name: 'OUT' },
    ]}
  />
)

// reading bubble shown above a module while it works
const Reading = ({ x, text, rotation }: { x: number; text?: string; rotation: number }) =>
  text ? <Label x={x} y={-8} text={text} rotation={rotation} size={11} fill="#0f172a" /> : null

function TempSensor({ powered, level = 0.5, reading, rotation = 0 }: SensorProps) {
  const hot = level >= 30 / 45
  return (
    <>
      <Slab x={6} y={6} w={98} h={56} rx={6} fill="#7e22ce" edge="#581c87" depth={6} sheen={0.5} />
      {/* the TMP36 chip (black TO-92) */}
      <path d="M 40 50 V 30 A 15 15 0 0 1 70 30 V 50 Z" fill="#111827" stroke="#000" strokeWidth="1.5" />
      <Print x={55} y={40} text="TMP36" size={7} fill="#cbd5e1" />
      {/* a little thermometer showing the temperature */}
      <rect x="84" y="12" width="8" height="34" rx="4" fill="white" stroke="#581c87" strokeWidth="1.5" />
      <circle cx="88" cy="48" r="6" fill="#ef4444" stroke="#581c87" strokeWidth="1.5" />
      <rect x="86" y={44 - 30 * level} width="4" height={30 * level + 2} rx="2" fill="#ef4444" style={{ transition: 'all 0.4s' }} />
      {/* heat shimmer when hot */}
      {powered &&
        hot &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M ${44 + i * 10} 22 q 4 -5 0 -10 q -4 -5 0 -10`} fill="none" stroke="#fb923c" strokeWidth="2" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0.9;0" dur="1.4s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 4;0 -4" dur="1.4s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
          </path>
        ))}
      <circle cx="16" cy="16" r="3" fill={powered ? '#4ade80' : '#3b0764'} />
      <Print x={34} y={17} text="TEMP" rotation={rotation} size={7} />
      {PINS3(rotation)}
      {powered && <Reading x={55} text={reading} rotation={rotation} />}
    </>
  )
}

// HC-SR04: blue board with two silver "eyes"
function Ultrasonic({ powered, level = 0, reading, rotation = 0 }: SensorProps) {
  const eye = (cx: number) => (
    <g key={cx}>
      <Rim cx={cx} cy={29} r={20} fill="#64748b" depth={6} />
      <circle cx={cx} cy="29" r="20" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.5" />
      <SheenRect x={cx - 20} y={9} w={40} h={40} rx={20} tube />
      <circle cx={cx} cy="29" r="14" fill="#1f2937" />
      {[-7, 0, 7].flatMap((dx) => [-7, 0, 7].map((dy) => <circle key={`${dx}-${dy}`} cx={cx + dx} cy={29 + dy} r="1.8" fill="#475569" />))}
    </g>
  )
  // pings fly faster when something is close
  const dur = `${(0.5 + 1.5 * (1 - level)).toFixed(2)}s`
  return (
    <>
      <Slab x={4} y={4} w={132} h={60} rx={5} fill="#1d4ed8" edge="#1e3a8a" depth={6} sheen={0.5} />
      {eye(34)}
      {eye(106)}
      <rect x="62" y="12" width="16" height="9" rx="4" fill="#e5e7eb" stroke="#64748b" strokeWidth="1" />
      <Print x={70} y={36} text="HC-SR04" rotation={rotation} size={6} />
      {powered &&
        [0, 1, 2].map((i) => (
          <path key={i} d="M 22 0 Q 34 -8 46 0" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;1;0" dur={dur} begin={`${i * 0.25}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -14" dur={dur} begin={`${i * 0.25}s`} repeatCount="indefinite" />
          </path>
        ))}
      {powered &&
        [0, 1].map((i) => (
          <path key={`e${i}`} d="M 94 -14 Q 106 -6 118 -14" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;1;0" dur={dur} begin={`${0.4 + i * 0.25}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 -2;0 12" dur={dur} begin={`${0.4 + i * 0.25}s`} repeatCount="indefinite" />
          </path>
        ))}
      <HeaderPins
        rotation={rotation}
        y={84}
        pins={[
          { x: 25, name: 'VCC', color: '#dc2626' },
          { x: 55, name: 'TRIG' },
          { x: 85, name: 'ECHO' },
          { x: 115, name: 'GND', color: '#111827' },
        ]}
      />
      {powered && <Reading x={70} text={reading} rotation={rotation} />}
    </>
  )
}

// HC-SR501 PIR: green board with a white dimpled dome
function MotionSensor({ powered, level = 0, reading, rotation = 0 }: SensorProps) {
  const seen = powered && level > 0
  return (
    <>
      <Slab x={6} y={4} w={98} h={58} rx={5} fill="#15803d" edge="#14532d" depth={6} sheen={0.5} />
      <rect x="12" y="40" width="10" height="10" rx="2" fill="#f97316" />
      <rect x="88" y="40" width="10" height="10" rx="2" fill="#f97316" />
      {seen &&
        [0, 1].map((i) => (
          <circle key={i} cx="55" cy="30" r="24" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0">
            <animate attributeName="r" values="24;40" dur="1s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0" dur="1s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <Rim cx={55} cy={30} r={24} fill="#94a3b8" depth={4} />
      <circle cx="55" cy="30" r="24" fill={seen ? '#fee2e2' : '#f8fafc'} stroke="#cbd5e1" strokeWidth="2" />
      {/* the Fresnel lens's little facets */}
      {[8, 15].map((r) => (
        <circle key={r} cx="55" cy="30" r={r} fill="none" stroke="#d1d5db" strokeWidth="1.5" />
      ))}
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1="55" y1="6" x2="55" y2="54" stroke="#e5e7eb" strokeWidth="1.2" transform={`rotate(${a} 55 30)`} />
      ))}
      <circle cx="96" cy="12" r="3" fill={seen ? '#ef4444' : '#14532d'} />
      <Print x={28} y={14} text="PIR" rotation={rotation} size={7} />
      {PINS3(rotation)}
      {powered && <Reading x={55} text={reading} rotation={rotation} />}
    </>
  )
}

// KY-038: microphone capsule, blue trimmer, two LEDs
function SoundSensor({ powered, level = 0, reading, rotation = 0 }: SensorProps) {
  const loud = powered && level >= 0.5
  return (
    <>
      <Slab x={6} y={6} w={98} h={56} rx={5} fill="#1e3a8a" edge="#172554" depth={6} sheen={0.5} />
      {loud &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx="28" cy="32" r="30" fill="none" stroke="#c084fc" strokeWidth="3" opacity="0">
            <animate attributeName="r" values="34;16" dur="0.5s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="0.5s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
          </circle>
        ))}
      {/* silver microphone with black mesh */}
      <circle cx="28" cy="32" r="16" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
      <circle cx="28" cy="32" r="11" fill="#111827" />
      <circle cx="28" cy="32" r="7" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="2 2" />
      {/* blue trimmer potentiometer with a brass screw */}
      <rect x="56" y="16" width="22" height="22" rx="2" fill="#2563eb" stroke="#1e40af" strokeWidth="1.5" />
      <circle cx="67" cy="22" r="4" fill="#facc15" stroke="#a16207" strokeWidth="1" />
      <line x1="64" y1="22" x2="70" y2="22" stroke="#a16207" strokeWidth="1.5" />
      <SmdLed x={64} y={50} on={!!powered} color="#ef4444" name="" rotation={rotation} />
      <SmdLed x={84} y={50} on={!!loud} color="#22c55e" name="" rotation={rotation} />
      <Print x={88} y={14} text="MIC" rotation={rotation} size={7} />
      {PINS3(rotation)}
      {powered && <Reading x={55} text={reading} rotation={rotation} />}
    </>
  )
}

// a two-pronged soil probe stuck in the soil
function SoilSensor({ powered, level = 0.5, reading, rotation = 0 }: SensorProps) {
  const wet = level
  const soil = `rgb(${Math.round(146 - 70 * wet)}, ${Math.round(98 - 50 * wet)}, ${Math.round(60 - 35 * wet)})`
  return (
    <>
      {/* the gold-edged fork */}
      <path d="M 26 62 V 18 Q 26 8 34 8 Q 42 8 42 18 V 46 H 68 V 18 Q 68 8 76 8 Q 84 8 84 18 V 62 Z" fill="#7f1d1d" stroke="#450a0a" strokeWidth="2" />
      <path d="M 31 58 V 18 Q 31 13 34 13 Q 37 13 37 18 V 52" fill="none" stroke="#eab308" strokeWidth="3" />
      <path d="M 73 52 V 18 Q 73 13 76 13 Q 79 13 79 18 V 58" fill="none" stroke="#eab308" strokeWidth="3" />
      {/* the soil it is pushed into */}
      <path d="M 4 4 Q 55 -6 106 4 V 30 Q 55 38 4 30 Z" fill={soil} stroke="#57534e" strokeWidth="1.5" style={{ transition: 'fill 0.6s' }} />
      {wet < 0.3 && <path d="M 30 10 l 6 6 l -4 4 M 70 14 l -5 5 l 5 4" fill="none" stroke="#44403c" strokeWidth="1.5" />}
      {wet > 0.6 &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={30 + i * 25} r="2.5" fill="#38bdf8">
            <animate attributeName="cy" values="0;24" dur="1.4s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0" dur="1.4s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <circle cx="55" cy="54" r="3" fill={powered ? '#4ade80' : '#450a0a'} />
      <Print x={55} y={40} text="SOIL" rotation={rotation} size={7} />
      {PINS3(rotation)}
      {powered && <Reading x={55} text={reading} rotation={rotation} />}
    </>
  )
}

export function SensorModule(props: SensorProps) {
  const inner =
    props.type === 'temp' ? (
      <TempSensor {...props} />
    ) : props.type === 'distance' ? (
      <Ultrasonic {...props} />
    ) : props.type === 'pir' ? (
      <MotionSensor {...props} />
    ) : props.type === 'sound' ? (
      <SoundSensor {...props} />
    ) : (
      <SoilSensor {...props} />
    )
  return <g transform={`translate(${props.x}, ${props.y})`}>{inner}</g>
}

// 🧪 a sensor the student invented: its picture and name on a small board
export function OwnSensor({ x, y, design, powered, reading, rotation = 0 }: { x: number; y: number; design?: { name: string; emoji: string }; powered: boolean; reading?: string; rotation?: number }) {
  const name = design?.name ?? ''
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Slab x={6} y={6} w={98} h={56} rx={6} fill="#0e7490" edge="#164e63" depth={6} sheen={0.5} />
      <text x="55" y="29" fontSize="21" textAnchor="middle" transform={`rotate(${-rotation} 55 22)`}>{design?.emoji}</text>
      <Print x={55} y={43} text={name.length > 16 ? `${name.slice(0, 15)}…` : name} rotation={rotation} size={9} />
      <circle cx="96" cy="14" r="3" fill={powered ? '#4ade80' : '#450a0a'} />
      {PINS3(rotation)}
      {powered && <Reading x={55} text={reading} rotation={rotation} />}
    </g>
  )
}

// ======================================================================
// Servo: an SG90 micro servo (translucent blue) with a white arm
// ======================================================================
export function Servo({ x, y, angle, powered = false, rotation = 0 }: { x: number; y: number; angle: number; powered?: boolean; rotation?: number }) {
  // 0° points left, 90° up, 180° right
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* brown, red and orange wires */}
      <Cable d="M 82 66 C 82 74, 30 70, 30 78 V 94" color="#dc2626" />
      <Cable d="M 86 66 C 86 74, 60 72, 60 78 V 94" color="#78350f" />
      <Cable d="M 90 66 V 94" color="#f97316" />
      {/* mounting tabs and the see-through blue case */}
      <rect x="4" y="36" width="112" height="10" rx="3" fill="#2563eb" opacity="0.9" stroke="#1e40af" strokeWidth="1.5" />
      <circle cx="10" cy="41" r="2.5" fill="white" />
      <circle cx="110" cy="41" r="2.5" fill="white" />
      <Slab x={16} y={26} w={88} h={42} rx={4} fill="#3b82f6" edge="#1e40af" depth={7} opacity={0.9} />
      {/* gears you can just see inside */}
      <circle cx="40" cy="48" r="11" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeDasharray="3 2" opacity="0.8" />
      <circle cx="62" cy="54" r="7" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeDasharray="3 2" opacity="0.8" />
      <Print x={84} y={50} text="SG90" rotation={rotation} size={9} />
      {/* the output shaft and white arm (horn) */}
      <Slab x={28} y={16} w={24} h={12} rx={3} fill="#3b82f6" edge="#1e40af" sw={1.5} depth={3} />
      <g style={pivot(angle - 90, '50%', '86%', 450)}>
        <path d="M 36 22 L 37.5 -6 Q 40 -10 42.5 -6 L 44 22 Z" fill="white" stroke="#94a3b8" strokeWidth="1.5" />
        {[0, 6, 12].map((dy) => (
          <circle key={dy} cx="40" cy={dy - 2} r="1.2" fill="#94a3b8" />
        ))}
        <circle cx="40" cy="22" r="6" fill="white" stroke="#94a3b8" strokeWidth="1.5" />
        <Ball cx={40} cy={22} r={6} opacity={0.7} />
      </g>
      <circle cx="40" cy="22" r="2" fill="#64748b" />
      <Label x={100} y={12} text={powered ? `${Math.round(angle)}°` : 'no power'} rotation={rotation} size={11} fill={powered ? '#1d4ed8' : '#64748b'} />
      <Label x={44} y={86} text="VCC" rotation={rotation} size={7.5} fill="#b91c1c" />
      <Label x={74} y={86} text="GND" rotation={rotation} size={7.5} fill="#78350f" />
      <Label x={104} y={86} text="SIG" rotation={rotation} size={7.5} fill="#c2410c" />
      <Terminal x={30} y={94} color="#dc2626" />
      <Terminal x={60} y={94} color="#78350f" />
      <Terminal x={90} y={94} color="#f97316" />
    </g>
  )
}

// ======================================================================
// RGB LED: a milky 5 mm LED with four legs (common cathode = the longest)
// ======================================================================
export function RgbLed({ x, y, levels, burnt = false, rotation = 0 }: { x: number; y: number; levels?: [number, number, number]; burnt?: boolean; rotation?: number }) {
  const [r, g, b] = levels ?? [0, 0, 0]
  const on = (r > 0 || g > 0 || b > 0) && !burnt
  const max = Math.max(r, g, b, 0.001)
  const colour = `rgb(${Math.round((r / max) * 255)}, ${Math.round((g / max) * 255)}, ${Math.round((b / max) * 255)})`
  return (
    <g transform={`translate(${x}, ${y})`}>
      {on && (
        <circle cx="50" cy="40" r="52" fill={colour} opacity={0.12 + 0.25 * max}>
          <animate attributeName="r" values="48;54;48" dur="2s" repeatCount="indefinite" />
        </circle>
      )}
      {/* legs, the − leg is the longest */}
      <MetalPath d="M 42 70 L 20 96 V 144" />
      <MetalPath d="M 47 70 L 40 96 V 144" />
      <MetalPath d="M 53 70 L 60 96 V 144" />
      <MetalPath d="M 58 70 L 80 96 V 144" />
      <rect x="26" y="62" width="48" height="7" rx="2" fill={on ? colour : '#f1f5f9'} opacity="0.9" stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M 30 64 V 40 A 20 20 0 0 1 70 40 V 64 Z" fill={burnt ? '#4b5563' : on ? colour : '#f8fafc'} opacity={on ? 0.9 : 0.85} stroke="#94a3b8" strokeWidth="2" />
      {/* the three tiny chips inside */}
      {!burnt && (
        <g>
          <rect x="41" y="48" width="5" height="5" fill="#ef4444" opacity={0.4 + 0.6 * r} />
          <rect x="48" y="48" width="5" height="5" fill="#22c55e" opacity={0.4 + 0.6 * g} />
          <rect x="55" y="48" width="5" height="5" fill="#3b82f6" opacity={0.4 + 0.6 * b} />
        </g>
      )}
      <path d="M 30 64 V 40 A 20 20 0 0 1 70 40 V 64 Z" fill="url(#g3-ball)" opacity={on ? 0.5 : 0.8} pointerEvents="none" />
      <ellipse cx="39" cy="40" rx="4" ry="10" fill="white" opacity="0.6" />
      <circle cx="41" cy="28" r="2.3" fill="white" opacity="0.9" />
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

// ======================================================================
// LCD 1602 with a blue backlight; letters are made of little pixel blocks
// ======================================================================
export function Display({ x, y, lines, status, rotation = 0 }: { x: number; y: number; lines: [string, string]; status: 'off' | 'nodata' | 'on'; rotation?: number }) {
  const lit = status !== 'off'
  const cellW = 10
  const cellH = 17
  const x0 = 20
  const y0 = 20
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Slab x={2} y={0} w={196} h={74} rx={4} fill="#15803d" edge="#14532d" depth={6} sheen={0.45} />
      {[
        [9, 7],
        [191, 7],
        [9, 67],
        [191, 67],
      ].map(([hx, hy]) => (
        <circle key={`${hx}-${hy}`} cx={hx} cy={hy} r="3.5" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1" />
      ))}
      {/* black frame and the glass */}
      <rect x="10" y="10" width="180" height="54" rx="3" fill="#475569" />
      <rect x="12" y="12" width="176" height="50" rx="2" fill="#0f172a" />
      <rect x="16" y="16" width="168" height="42" fill={lit ? '#2563eb' : '#1e293b'} style={{ transition: 'fill 0.3s' }} />
      {lit && <rect x="16" y="16" width="168" height="42" fill="white" opacity="0.08" />}
      {/* the 16 × 2 character cells */}
      {[0, 1].map((row) =>
        Array.from({ length: 16 }).map((_, col) => {
          const ch = status === 'on' ? (lines[row] ?? '')[col] ?? ' ' : ' '
          const block = status === 'nodata' && row === 0
          return (
            <g key={`${row}-${col}`}>
              <rect x={x0 + col * cellW} y={y0 + row * (cellH + 2)} width={cellW - 1.5} height={cellH} fill={block ? '#e0f2fe' : lit ? '#3b82f6' : '#1e293b'} />
              {ch !== ' ' && (
                <text x={x0 + col * cellW + 4.2} y={y0 + row * (cellH + 2) + 13} fontSize="13.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fill="#f8fafc">
                  {ch}
                </text>
              )}
            </g>
          )
        })
      )}
      {/* blinking cursor after the text */}
      {status === 'on' && (
        <rect x={x0 + Math.min(15, (lines[1] || lines[0]).length) * cellW} y={y0 + (lines[1] ? 1 : 0) * (cellH + 2) + cellH - 3} width={cellW - 1.5} height="2.5" fill="#f8fafc">
          <animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite" />
        </rect>
      )}
      <HeaderPins
        rotation={rotation}
        y={94}
        pins={[
          { x: 40, name: 'VCC', color: '#dc2626' },
          { x: 80, name: 'GND', color: '#111827' },
          { x: 120, name: 'SDA' },
          { x: 160, name: 'SCL' },
        ]}
      />
    </g>
  )
}

// ======================================================================
// Relay module: blue relay cube, green screw terminals, red LED
// ======================================================================
export function Relay({ x, y, on = false, powered = false, rotation = 0 }: { x: number; y: number; on?: boolean; powered?: boolean; rotation?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Slab x={2} y={20} w={136} h={52} rx={4} fill="#1e3a8a" edge="#172554" depth={6} sheen={0.5} />
      {/* green screw terminal for COM and NO */}
      <Slab x={82} y={8} w={56} h={22} rx={2} fill="#16a34a" edge="#14532d" sw={1.5} depth={4} />
      {[95, 125].map((sx) => (
        <g key={sx}>
          <circle cx={sx} cy="19" r="6" fill="#d1d5db" stroke="#64748b" strokeWidth="1.5" />
          <line x1={sx - 4} y1="19" x2={sx + 4} y2="19" stroke="#475569" strokeWidth="2" />
        </g>
      ))}
      <Leg x={95} y1={8} y2={6} />
      <Leg x={125} y1={8} y2={6} />
      {/* the relay cube */}
      <Slab x={10} y={26} w={64} h={40} rx={2} fill="#2563eb" edge="#1e40af" sw={1.5} depth={6} />
      <Print x={42} y={38} text="SRD-05VDC" rotation={rotation} size={6.5} />
      <Print x={42} y={48} text="SL-C" rotation={rotation} size={6.5} />
      {/* a little window showing the switch inside: COM ↔ NO */}
      <rect x="84" y="36" width="50" height="22" rx="3" fill="#0f172a" />
      <circle cx="92" cy="47" r="2.5" fill="#e2e8f0" />
      <circle cx="126" cy="47" r="2.5" fill="#e2e8f0" />
      <g style={pivot(on ? 0 : -24, '0%', '50%', 120)}>
        <rect x="92" y="45.5" width="32" height="3" rx="1.5" fill={on ? '#4ade80' : '#f87171'} />
      </g>
      {/* status LED */}
      {on && <circle cx="22" cy="62" r="6" fill="#ef4444" opacity="0.4" />}
      <circle cx="22" cy="62" r="2.5" fill={on ? '#ef4444' : powered ? '#7f1d1d' : '#334155'} />
      {/* "click!" pops up each time it switches */}
      <text key={on ? 'on' : 'off'} x="110" y="76" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#ea580c" opacity="0">
        click!
        <animate attributeName="opacity" values="1;0" dur="0.8s" fill="freeze" />
      </text>
      <Label x={95} y={-11} text="COM" rotation={rotation} size={7.5} />
      <Label x={125} y={-11} text="NO" rotation={rotation} size={7.5} />
      <HeaderPins
        rotation={rotation}
        y={94}
        pins={[
          { x: 15, name: 'VCC', color: '#dc2626' },
          { x: 40, name: 'GND', color: '#111827' },
          { x: 65, name: 'IN' },
        ]}
      />
      <Terminal x={95} y={6} color="#f59e0b" />
      <Terminal x={125} y={6} color="#f59e0b" />
    </g>
  )
}

// ======================================================================
// Robot car kit: clear acrylic chassis, yellow gear motors, black wheels, HC-SR04 at the front
// ======================================================================
function Wheel({ x, speed }: { x: number; speed: number }) {
  const dur = speed > 0.02 ? `${(0.5 / speed).toFixed(2)}s` : '0s'
  return (
    <g>
      <rect x={x} y="38" width="16" height="46" rx="5" fill="#000" />
      <rect x={x} y="34" width="16" height="46" rx="5" fill="#111827" />
      <rect x={x + 2} y="34" width="12" height="46" fill="none" stroke="#475569" strokeWidth="12" strokeDasharray="2 5">
        {speed > 0.02 && <animate attributeName="stroke-dashoffset" from="0" to="-14" dur={dur} repeatCount="indefinite" />}
      </rect>
      <SheenRect x={x} y={34} w={16} h={46} rx={5} tube />
    </g>
  )
}

export function RobotCar({
  x,
  y,
  powered = false,
  left = 0,
  right = 0,
  rotation = 0,
}: {
  x: number
  y: number
  powered?: boolean
  left?: number // 0 … 1, left wheel speed
  right?: number
  rotation?: number
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* the clear chassis plate */}
      <Slab x={22} y={22} w={126} h={76} rx={14} fill="#bae6fd" edge="#0284c7" depth={5} opacity={0.6} />
      {/* HC-SR04 at the front */}
      <Slab x={50} y={2} w={70} h={24} rx={3} fill="#1d4ed8" edge="#1e3a8a" sw={1.5} depth={4} />
      {[66, 104].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="14" r="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <circle cx={cx} cy="14" r="6" fill="#1f2937" />
          <Ball cx={cx} cy={14} r={10} opacity={0.7} />
        </g>
      ))}
      {/* yellow gear motors and wheels */}
      <Slab x={22} y={44} w={30} h={24} rx={3} fill="#facc15" edge="#a16207" sw={1.5} depth={4} />
      <Slab x={118} y={44} w={30} h={24} rx={3} fill="#facc15" edge="#a16207" sw={1.5} depth={4} />
      <Wheel x={4} speed={powered ? left : 0} />
      <Wheel x={150} speed={powered ? right : 0} />
      {/* battery pack, a little board, caster wheel */}
      <Slab x={62} y={40} w={46} h={26} rx={3} fill="#1f2937" edge="#000" sw={1} depth={4} />
      <rect x="66" y="44" width="18" height="18" rx="2" fill="#f59e0b" />
      <rect x="86" y="44" width="18" height="18" rx="2" fill="#f59e0b" />
      <circle cx="85" cy="88" r="6" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
      <Ball cx={85} cy={88} r={6} />
      <circle cx="140" cy="88" r="3.5" fill={powered ? '#4ade80' : '#334155'} />
      <HeaderPins
        rotation={rotation}
        y={124}
        pins={[
          { x: 20, name: 'VCC', color: '#dc2626' },
          { x: 46, name: 'GND', color: '#111827' },
          { x: 72, name: 'LEFT' },
          { x: 98, name: 'RIGHT' },
          { x: 124, name: 'TRIG' },
          { x: 150, name: 'ECHO' },
        ]}
        board="light"
      />
    </g>
  )
}
