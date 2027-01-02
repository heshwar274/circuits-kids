import type { ReactNode } from 'react'
import { HeaderPins, Label, Print } from './MoreParts'
import { Slab } from './shade3d'
import { MATERIALS, SENSOR_INFO } from '../sensors'
import type { NewSensor, SensorRoom } from '../sensors'

// ======================================================================
// Drawings of the 14 "Sensors in real life" modules, in the same style as the other kit parts.
// ======================================================================

type Props = {
  type: NewSensor
  x: number
  y: number
  powered: boolean
  room: SensorRoom & { temp: number }
  rotation?: number
}

const PIN_COLORS: Record<string, string> = { vcc: '#dc2626', gnd: '#111827' }

// the board every module sits on: a coloured PCB with its name and a power LED
function Pcb({ w, fill, edge, name, powered, rotation, children }: { w: number; fill: string; edge: string; name: string; powered: boolean; rotation: number; children: ReactNode }) {
  return (
    <>
      <Slab x={4} y={4} w={w - 8} h={58} rx={6} fill={fill} edge={edge} depth={6} sheen={0.5} />
      {children}
      <circle cx={w - 14} cy="14" r="3" fill={powered ? '#4ade80' : '#0f172a'} />
      {powered && <circle cx={w - 14} cy="14" r="6" fill="#4ade80" opacity="0.35" />}
      <Print x={22} y={13} text={name} rotation={rotation} size={6.5} />
    </>
  )
}

// a fading ring (something is being sensed)
const Pulse = ({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) => (
  <>
    {[0, 1].map((i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="3" opacity="0">
        <animate attributeName="r" values={`${r};${r * 1.8}`} dur="1s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0" dur="1s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
      </circle>
    ))}
  </>
)

function Body({ type, powered, room, rotation }: Omit<Props, 'x' | 'y'> & { rotation: number }) {
  const info = SENSOR_INFO[type]
  const w = info.w
  const on = powered && info.level(room) > 0.3
  switch (type) {
    case 'touch':
      return (
        <Pcb w={w} fill="#be123c" edge="#881337" name="TOUCH" powered={powered} rotation={rotation}>
          {on && <Pulse cx={55} cy={34} r={18} color="#fda4af" />}
          <circle cx="55" cy="34" r="18" fill={on ? '#fecdd3' : '#fda4af'} stroke="#881337" strokeWidth="2" />
          {/* a fingerprint on the pad */}
          {[5, 9, 13].map((r) => (
            <path key={r} d={`M ${55 - r} 36 A ${r} ${r} 0 0 1 ${55 + r} 36`} fill="none" stroke="#9f1239" strokeWidth="1.5" opacity="0.7" />
          ))}
        </Pcb>
      )
    case 'flame':
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="FLAME" powered={powered} rotation={rotation}>
          {/* the dark infrared "eye" on its legs */}
          <path d="M 50 28 V 12 M 60 28 V 12" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 45 14 V 2 A 10 10 0 0 1 65 2 V 14 Z" fill="#111827" stroke="#000" strokeWidth="1" transform="translate(0 6)" />
          <rect x="74" y="34" width="18" height="18" rx="2" fill="#2563eb" stroke="#1e40af" />
          <circle cx="83" cy="40" r="3.5" fill="#facc15" />
          {powered && room.flame > 0.3 && (
            <text x="28" y="44" fontSize="22" textAnchor="middle">
              🔥
              <animate attributeName="opacity" values="1;0.6;1" dur="0.4s" repeatCount="indefinite" />
            </text>
          )}
        </Pcb>
      )
    case 'rain':
      return (
        <>
          {/* the rain plate with its zig-zag metal lines */}
          <rect x="4" y="4" width="102" height="30" rx="3" fill="#1e3a8a" stroke="#172554" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${12 + i * 18} 8 V 30 M ${21 + i * 18} 8 V 30`} stroke={i % 2 ? '#cbd5e1' : '#94a3b8'} strokeWidth="2.5" />
          ))}
          <rect x="30" y="35" width="50" height="11" rx="3" fill="#2563eb" stroke="#1e40af" strokeWidth="1.5" />
          <circle cx="73" cy="40.5" r="2.5" fill={powered ? '#4ade80' : '#0f172a'} />
          <Print x={50} y={41} text="RAIN" rotation={rotation} size={5.5} />
          {room.rain > 0.2 &&
            [0, 1, 2, 3].map((i) => (
              <circle key={i} cx={18 + i * 24} r="3" fill="#7dd3fc">
                <animate attributeName="cy" values="-6;30" dur="0.9s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="0.9s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
              </circle>
            ))}
        </>
      )
    case 'reed': {
      const away = room.doorOpen
      return (
        <Pcb w={w} fill="#0f766e" edge="#134e4a" name="REED" powered={powered} rotation={rotation}>
          {/* the glass tube with two metal reeds inside */}
          <rect x="22" y="26" width="52" height="14" rx="7" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="1.5" opacity="0.9" />
          <path d={`M 26 33 H 46 M 70 33 H ${away ? 51 : 47}`} stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          {/* the magnet (on the door) */}
          <g style={{ transform: `translateX(${away ? 14 : 0}px)`, transition: 'transform 0.4s' }}>
            <rect x="80" y="22" width="10" height="22" fill="#dc2626" />
            <rect x="90" y="22" width="10" height="22" fill="#2563eb" />
          </g>
        </Pcb>
      )
    }
    case 'tilt':
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="TILT" powered={powered} rotation={rotation}>
          <g style={{ transform: `rotate(${room.tilted ? 35 : 0}deg)`, transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 0.4s' }}>
            <rect x="42" y="18" width="26" height="34" rx="6" fill="#111827" stroke="#000" strokeWidth="1" />
            <circle cx="55" cy={room.tilted ? 24 : 44} r="5" fill="#cbd5e1" style={{ transition: 'cy 0.4s' }} />
          </g>
          {on && <Pulse cx={55} cy={35} r={20} color="#fbbf24" />}
        </Pcb>
      )
    case 'irsensor':
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="IR" powered={powered} rotation={rotation}>
          <rect x="70" y="28" width="16" height="16" rx="2" fill="#2563eb" stroke="#1e40af" />
          <circle cx="78" cy="36" r="3.5" fill="#facc15" />
          {/* the two "eyes": one shines invisible light, one sees it bounce back */}
          <circle cx="34" cy="36" r="9" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="54" cy="36" r="9" fill="#111827" stroke="#000" strokeWidth="1.5" />
          {powered && (
            <path d="M 30 22 Q 34 14 38 22" fill="none" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
              <animate attributeName="opacity" values="0;0.8;0" dur="1.2s" repeatCount="indefinite" />
            </path>
          )}
          {on && <circle cx="96" cy="44" r="4" fill="#ef4444" />}
        </Pcb>
      )
    case 'line':
      return (
        <Pcb w={w} fill="#111827" edge="#000" name="LINE" powered={powered} rotation={rotation}>
          <circle cx="44" cy="30" r="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="64" cy="30" r="8" fill="#1f2937" stroke="#475569" strokeWidth="1.5" />
          {/* what it sees below */}
          <rect x="80" y="22" width="18" height="18" rx="2" fill={room.onLine ? '#000' : '#f8fafc'} stroke="#64748b" />
          {on && <circle cx="24" cy="30" r="4" fill="#ef4444" />}
        </Pcb>
      )
    case 'gas':
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="MQ-2" powered={powered} rotation={rotation}>
          {/* the steel mesh can */}
          <circle cx="50" cy="35" r="20" fill="#d4d4d8" stroke="#71717a" strokeWidth="2" />
          <circle cx="50" cy="35" r="13" fill="#a1a1aa" stroke="#71717a" strokeWidth="1.5" strokeDasharray="2 2" />
          {room.gas > 0.2 &&
            [0, 1, 2].map((i) => (
              <circle key={i} cx={40 + i * 10} r="6" fill="#a8a29e" opacity="0">
                <animate attributeName="cy" values="20;-10" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
              </circle>
            ))}
        </Pcb>
      )
    case 'joystick': {
      const kx = 65 + room.joyX * 10
      const ky = 32 - room.joyY * 10
      return (
        <Pcb w={w} fill="#1e293b" edge="#0f172a" name="JOY" powered={powered} rotation={rotation}>
          <rect x="44" y="12" width="42" height="42" rx="6" fill="#334155" stroke="#0f172a" />
          <circle cx={kx} cy={ky} r="15" fill="#111827" stroke="#475569" strokeWidth="2" style={{ transition: 'cx 0.2s, cy 0.2s' }} />
          <circle cx={kx} cy={ky} r={room.joyPress ? 8 : 10} fill="#374151" style={{ transition: 'cx 0.2s, cy 0.2s' }} />
        </Pcb>
      )
    }
    case 'dht':
      return (
        <Pcb w={w} fill="#0f766e" edge="#134e4a" name="DHT11" powered={powered} rotation={rotation}>
          {/* the blue grille box */}
          <rect x="34" y="8" width="40" height="38" rx="3" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={40 + c * 11} y={13 + r * 8} width="7" height="5" rx="1" fill="#0c4a6e" />),
          )}
        </Pcb>
      )
    case 'accel':
      return (
        <Pcb w={w} fill="#6d28d9" edge="#4c1d95" name="MPU-6050" powered={powered} rotation={rotation}>
          <g>
            <rect x="52" y="14" width="28" height="28" rx="2" fill="#111827" />
            <Print x={66} y={28} text="MPU" rotation={rotation} size={6} fill="#cbd5e1" />
            {powered && room.walking && <animateTransform attributeName="transform" type="translate" values="-2 0;2 0;-2 0" dur="0.3s" repeatCount="indefinite" />}
          </g>
          <path d="M 20 30 h 12 M 26 24 v 12" stroke="#e9d5ff" strokeWidth="2" />
          <text x="106" y="36" fontSize="16" textAnchor="middle">👟</text>
        </Pcb>
      )
    case 'irrecv':
      return (
        <Pcb w={w} fill="#111827" edge="#000" name="IR RX" powered={powered} rotation={rotation}>
          {/* the black receiver with its round window */}
          <rect x="38" y="16" width="34" height="38" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <circle cx="55" cy="32" r="9" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          {on && <Pulse cx={55} cy={32} r={10} color="#f87171" />}
        </Pcb>
      )
    case 'probes': {
      const thing = MATERIALS[room.material]
      return (
        <Pcb w={w} fill="#a16207" edge="#713f12" name="PROBES" powered={powered} rotation={rotation}>
          {/* two metal tips, touching the thing to test */}
          <path d="M 36 56 V 34 M 74 56 V 34" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          <path d="M 36 34 V 26 M 74 34 V 26" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          {room.material > 0 && (
            <>
              <rect x="26" y="17" width="58" height="22" rx="8" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.5" />
              <text x="55" y="33.5" fontSize="15" textAnchor="middle">
                {thing.emoji}
              </text>
            </>
          )}
          {powered && thing.level > 0.1 && <Pulse cx={55} cy={28} r={14} color="#fde047" />}
        </Pcb>
      )
    }
    case 'hall':
      return (
        <Pcb w={w} fill="#b91c1c" edge="#7f1d1d" name="HALL" powered={powered} rotation={rotation}>
          {/* the small black chip that feels the magnet */}
          <rect x="22" y="26" width="18" height="20" rx="2" fill="#111827" stroke="#000" />
          {powered && room.magnet > 0.1 && <Pulse cx={31} cy={36} r={8 + 8 * room.magnet} color="#fca5a5" />}
          <g style={{ transform: `translateX(${(1 - room.magnet) * 22}px)`, transition: 'transform 0.2s' }}>
            <rect x="46" y="28" width="16" height="16" fill="#dc2626" stroke="#fff" />
            <rect x="62" y="28" width="16" height="16" fill="#2563eb" stroke="#fff" />
          </g>
        </Pcb>
      )
    case 'pulse':
      return (
        <Pcb w={w} fill="#9f1239" edge="#4c0519" name="PULSE" powered={powered} rotation={rotation}>
          <circle cx="55" cy="34" r="17" fill="#111827" stroke="#fda4af" strokeWidth="2" />
          <path d="M55 45L45 34a6 6 0 0 1 10 -7a6 6 0 0 1 10 7Z" fill={on ? '#f43f5e' : '#881337'}>{on && <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur={`${60 / Math.max(30, room.heart)}s`} repeatCount="indefinite" />}</path>
        </Pcb>
      )
    case 'weight': {
      const bend = (room.kilos / 5) * 5
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="LOAD" powered={powered} rotation={rotation}>
          <path d={`M18 46H50L92 ${40 + bend}`} stroke="#e2e8f0" strokeWidth="9" fill="none" />
          <rect x="68" y={27 + bend} width="30" height="6" rx="2" fill="#94a3b8" />
          {room.kilos > 0.02 && <circle cx="83" cy={20 + bend} r={5 + room.kilos} fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />}
        </Pcb>
      )
    }
    case 'pressure':
      return (
        <Pcb w={w} fill="#0369a1" edge="#0c4a6e" name="AIR" powered={powered} rotation={rotation}>
          <rect x="36" y="18" width="38" height="36" rx="4" fill="#111827" />
          <circle cx="55" cy="36" r="9" fill="#334155" stroke="#94a3b8" strokeWidth="2" /><circle cx="55" cy="36" r="3" fill="#000" />
        </Pcb>
      )
    case 'compass':
      return (
        <Pcb w={w} fill="#0f766e" edge="#134e4a" name="COMPASS" powered={powered} rotation={rotation}>
          <circle cx="70" cy="35" r="20" fill="#f8fafc" stroke="#111827" strokeWidth="2" />
          <text x="70" y="23" fontSize="7" fontWeight="bold" textAnchor="middle" fill="#111827">N</text>
          <g transform={`rotate(${-room.heading} 70 36)`}><path d="M70 22L75 36H65Z" fill="#dc2626" /><path d="M70 50L75 36H65Z" fill="#94a3b8" /></g>
        </Pcb>
      )
    case 'gps':
      return (
        <Pcb w={w} fill="#3730a3" edge="#1e1b4b" name="GPS" powered={powered} rotation={rotation}>
          <rect x="35" y="16" width="40" height="38" rx="3" fill="#d6c7a1" stroke="#78716c" strokeWidth="2" /><circle cx="55" cy="35" r="5" fill="#a8a29e" />
          {powered && room.gpsFix && <Pulse cx={55} cy={35} r={10} color="#818cf8" />}
        </Pcb>
      )
    case 'wheel':
      return (
        <Pcb w={w} fill="#44403c" edge="#1c1917" name="WHEEL" powered={powered} rotation={rotation}>
          <rect x="18" y="26" width="12" height="18" rx="2" fill="#111827" stroke="#78716c" />
          <g>{room.spin > 0 && <animateTransform attributeName="transform" type="rotate" from="0 68 35" to="360 68 35" dur={`${1 / Math.max(0.1, room.spin)}s`} repeatCount="indefinite" />}<circle cx="68" cy="35" r="20" fill="#1f2937" stroke="#9ca3af" strokeWidth="3" /><path d="M68 17V53M50 35H86" stroke="#9ca3af" strokeWidth="2" /><rect x="50" y="31" width="7" height="8" fill="#ef4444" stroke="#fff" /></g>
        </Pcb>
      )
    case 'current':
      return (
        <Pcb w={w} fill="#a16207" edge="#713f12" name="CURRENT" powered={powered} rotation={rotation}>
          <path d="M14 36H96" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" />
          <rect x="40" y="20" width="30" height="32" rx="3" fill="#111827" />
          <text x="55" y="42" fontSize="17" textAnchor="middle" opacity={0.25 + 0.75 * info.level(room)}>⚡</text>
        </Pcb>
      )
    case 'flow':
      return (
        <Pcb w={w} fill="#0e7490" edge="#164e63" name="FLOW" powered={powered} rotation={rotation}>
          <rect x="8" y="28" width="94" height="16" fill={room.flow > 0.05 ? '#38bdf8' : '#cbd5e1'} stroke="#0f172a" strokeWidth="2" />
          <g>{room.flow > 0.05 && <animateTransform attributeName="transform" type="rotate" from="0 55 36" to="360 55 36" dur={`${6 / Math.max(1, room.flow)}s`} repeatCount="indefinite" />}<circle cx="55" cy="36" r="16" fill="#1f2937" /><path d="M55 23V49M42 36H68M46 27L64 45M64 27L46 45" stroke="#e2e8f0" strokeWidth="3" /></g>
        </Pcb>
      )
    case 'keypad':
      return (
        <Pcb w={w} fill="#1e293b" edge="#0f172a" name="KEYPAD" powered={powered} rotation={rotation}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k, i) => (
            <g key={k}>
              <rect x={40 + (i % 4) * 17} y={7 + Math.floor(i / 4) * 12} width="14" height="10" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
              <text x={47 + (i % 4) * 17} y={14.5 + Math.floor(i / 4) * 12} fontSize="6.5" fontWeight="bold" textAnchor="middle" fill="#334155">
                {k}
              </text>
            </g>
          ))}
          {on && <circle cx="120" cy="24" r="5" fill="#22c55e" />}
        </Pcb>
      )
    case 'rfid':
      return (
        <Pcb w={w} fill="#1d4ed8" edge="#1e3a8a" name="RFID" powered={powered} rotation={rotation}>
          {/* the antenna coil */}
          <rect x="44" y="8" width="60" height="36" rx="6" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <rect x="50" y="13" width="48" height="26" rx="4" fill="none" stroke="#fbbf24" strokeWidth="2" />
          {room.card > 0 && (
            <g>
              <rect x="56" y="15" width="36" height="22" rx="3" fill="white" stroke="#64748b" transform="rotate(-8 74 26)" />
              <text x="74" y="31" fontSize="12" textAnchor="middle">💳</text>
            </g>
          )}
          {on && <Pulse cx={74} cy={26} r={16} color="#fde047" />}
        </Pcb>
      )
  }
}

export function NewSensorPart({ type, x, y, powered, room, rotation = 0 }: Props) {
  const info = SENSOR_INFO[type]
  return (
    <g transform={`translate(${x}, ${y})`}>
      <Body type={type} powered={powered} room={room} rotation={rotation} />
      <HeaderPins rotation={rotation} y={84} pins={info.pins.map((p) => ({ x: p.dx, name: p.label, color: PIN_COLORS[p.name] }))} />
      {powered && <Label x={info.w / 2} y={-8} text={info.reading(room)} rotation={rotation} size={11} fill="#0f172a" />}
    </g>
  )
}
