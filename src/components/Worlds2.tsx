import { Bubble, Cloud, Fan, Frame, Lamp, Person, Screen, Siren, Sun, Tappable } from './worldKit'
import { clamp01, mix } from '../worlds'
import type { WorldAction, WorldLive } from '../worlds'

// More worlds: kitchen, house, front door, museum, park and greenhouse.
// Each has a Backdrop (the picture, reacting live) and Props (things to tap).

type B = { live: WorldLive }
type P = { live: WorldLive; onAct: (a: WorldAction) => void }
const has = (live: WorldLive, t: string) => live.types.includes(t) // only show what the circuit really has

const wallStripes = (h = 720) =>
  Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 80} y="0" width="40" height={h} fill="#ffffff" opacity="0.12" />)

const floor = (y = 720, color = '#c2884f', line = '#a16b3a') => (
  <g>
    <rect x="0" y={y} width="1600" height={900 - y} fill={color} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1="0" x2="1600" y1={y + 20 + i * 20} y2={y + 20 + i * 20} stroke={line} strokeWidth="3" />
    ))}
    <rect x="0" y={y - 10} width="1600" height="16" fill="#f8fafc" />
  </g>
)

// ======================================================================
// 🍳 KITCHEN: flame sensor and gas sensor
// ======================================================================
export function KitchenBackdrop({ live }: B) {
  const { room } = live
  const fire = room.flame > 0.3
  const gas = clamp01(room.gas)
  const says = fire ? (live.sounding ? 'Fire! The alarm works! 🚒' : 'FIRE! Where is the alarm?!') : gas > 0.5 ? (live.sounding ? 'Gas! Open the window!' : 'I smell gas… 😨') : 'Cooking dinner 🍲'
  return (
    <Frame>
      <rect width="1600" height="900" fill="#fef9c3" />
      {wallStripes()}
      {/* tiles behind the stove */}
      {Array.from({ length: 8 }, (_, c) =>
        Array.from({ length: 4 }, (_, r) => <rect key={`${c}-${r}`} x={420 + c * 70} y={380 + r * 70} width="66" height="66" fill="#e0f2fe" stroke="#bae6fd" strokeWidth="3" />),
      )}
      {/* window with an exhaust fan */}
      <rect x="1040" y="120" width="300" height="240" rx="10" fill="#bae6fd" stroke="#f8fafc" strokeWidth="16" />
      {has(live, 'motor') && <Fan x={1190} y={240} speed={live.fan} s={1.2} />}
      {/* cupboards */}
      <rect x="380" y="100" width="600" height="200" rx="10" fill="#a16207" stroke="#713f12" strokeWidth="6" />
      <line x1="680" y1="100" x2="680" y2="300" stroke="#713f12" strokeWidth="6" />
      <circle cx="660" cy="200" r="8" fill="#fde68a" />
      <circle cx="700" cy="200" r="8" fill="#fde68a" />
      {floor()}
      {/* counter + stove */}
      <rect x="340" y="560" width="900" height="170" fill="#78350f" stroke="#451a03" strokeWidth="6" />
      <rect x="320" y="540" width="940" height="30" rx="8" fill="#e5e7eb" stroke="#64748b" strokeWidth="5" />
      <rect x="560" y="500" width="320" height="44" rx="8" fill="#334155" />
      {[640, 800].map((x) => (
        <ellipse key={x} cx={x} cy="502" rx="56" ry="10" fill="#111827" />
      ))}
      {/* the pan */}
      <ellipse cx="640" cy="480" rx="70" ry="22" fill="#475569" stroke="#1e293b" strokeWidth="5" />
      <rect x="700" y="472" width="110" height="14" rx="7" fill="#1e293b" />
      {fire && (
        <g>
          {[600, 640, 680].map((x, i) => (
            <path key={x} d={`M ${x - 26} 470 Q ${x - 30} ${400 - i * 10} ${x} ${370 - i * 20} Q ${x + 30} ${400 - i * 10} ${x + 26} 470 Z`} fill={i === 1 ? '#facc15' : '#f97316'} stroke="#dc2626" strokeWidth="4">
              <animateTransform attributeName="transform" type="scale" values="1 1;1.05 0.9;1 1" dur={`${0.4 + i * 0.1}s`} repeatCount="indefinite" additive="sum" />
            </path>
          ))}
          <ellipse cx="640" cy="380" rx="160" ry="90" fill="#475569" opacity="0.25" />
        </g>
      )}
      {/* gas cylinder */}
      <g transform="translate(1100 600)">
        <rect x="-50" y="-40" width="100" height="160" rx="40" fill="#dc2626" stroke="#7f1d1d" strokeWidth="6" />
        <rect x="-18" y="-70" width="36" height="34" rx="6" fill="#64748b" stroke="#1e293b" strokeWidth="5" />
        <text x="0" y="60" fontSize="30" fontWeight="900" textAnchor="middle" fill="white">GAS</text>
      </g>
      {gas > 0.15 && (
        <g fill="#a8a29e">
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={1100 - i * 120} cy={520 - i * 40} r={50 + gas * 60}>
              <animate attributeName="opacity" values={`0;${0.25 + gas * 0.4};0`} dur="3s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}
      {/* sprinkler on the ceiling */}
      {has(live, 'pump') && <g transform="translate(640 40)">
        <rect x="-10" y="0" width="20" height="40" fill="#94a3b8" />
        <circle cx="0" cy="48" r="16" fill="#cbd5e1" stroke="#475569" strokeWidth="4" />
        {live.pumping &&
          [-1, 0, 1].map((d) => (
            <path key={d} d={`M 0 60 L ${d * 140} 420`} stroke="#38bdf8" strokeWidth="8" strokeDasharray="12 18" strokeLinecap="round">
              <animate attributeName="stroke-dashoffset" from="60" to="0" dur="0.4s" repeatCount="indefinite" />
            </path>
          ))}
      </g>}
      {has(live, 'buzzer') && <Siren x={1000} y={360} on={live.sounding} />}
      {live.lights.length > 0 && <circle cx="300" cy="420" r="26" fill={live.lights[0]} stroke="#334155" strokeWidth="5" />}
      <Person x={420} y={840} emoji={fire || gas > 0.5 ? '😱' : '👩‍🍳'} />
      <Bubble x={460} y={720} text={says} w={400} />
    </Frame>
  )
}
export function KitchenProps({ live, onAct }: P) {
  return (
    <Frame interactive>
      {has(live, 'flame') && <Tappable cx={640} cy={440} r={90} label={live.room.flame > 0.3 ? 'Put out 💧' : 'Light 🔥'} onTap={() => onAct({ room: { flame: live.room.flame > 0.3 ? 0 : 1 } })} />}
      {has(live, 'gas') && <Tappable cx={1100} cy={530} r={60} label={live.room.gas > 0.2 ? 'Close gas' : 'Gas leak 💨'} onTap={() => onAct({ room: { gas: live.room.gas > 0.2 ? 0 : 0.85 } })} />}
    </Frame>
  )
}

// ======================================================================
// 🏠 HOUSE: rain sensor closes the window (servo)
// ======================================================================
export function HouseBackdrop({ live }: B) {
  const raining = live.room.rain > 0.2
  // servo 90° or more = window open; 0° = shut
  const open = live.servo === null ? 1 : clamp01(live.servo / 90)
  const wet = raining && open > 0.3
  return (
    <Frame>
      <rect width="1600" height="900" fill={raining ? '#94a3b8' : '#7dd3fc'} />
      {!raining && <Sun cx={1300} cy={160} r={60} />}
      <path d="M 0 700 Q 400 640 800 690 Q 1200 740 1600 680 L 1600 900 L 0 900 Z" fill={raining ? '#4d7c0f' : '#4ade80'} />
      {/* the house */}
      <rect x="380" y="330" width="640" height="420" fill="#fde68a" stroke="#92400e" strokeWidth="8" />
      <path d="M 340 340 L 700 120 L 1060 340 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="8" strokeLinejoin="round" />
      <rect x="640" y="560" width="120" height="190" rx="8" fill="#92400e" />
      {/* the window: two panes that swing shut */}
      <rect x="440" y="420" width="160" height="140" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="10" />
      <rect x="440" y="420" width={80 * (1 - open) + 4} height="140" fill="#bae6fd" stroke="#f8fafc" strokeWidth="6" style={{ transition: 'width 0.5s' }} />
      <rect x={600 - 80 * (1 - open) - 4} y="420" width={80 * (1 - open) + 4} height="140" fill="#bae6fd" stroke="#f8fafc" strokeWidth="6" style={{ transition: 'all 0.5s' }} />
      <text x="520" y="610" fontSize="24" fontWeight="900" textAnchor="middle" fill="#7c2d12">{open > 0.3 ? 'window OPEN' : 'window SHUT'}</text>
      {/* the rain sensor on the sill */}
      {has(live, 'rain') && <rect x="610" y="566" width="60" height="16" rx="3" fill="#1e3a8a" />}
      {/* second window + clothes line */}
      <rect x="820" y="420" width="140" height="120" fill="#bae6fd" stroke="#f8fafc" strokeWidth="10" />
      <line x1="1080" y1="520" x2="1440" y2="500" stroke="#475569" strokeWidth="4" />
      {['#f472b6', '#60a5fa', '#facc15'].map((c, i) => (
        <rect key={c} x={1120 + i * 110} y={515 - i * 6} width="70" height="80" rx="6" fill={c} opacity={raining && !live.servo ? 0.7 : 1} />
      ))}
      <Bubble x={720} y={300} text={wet ? 'Oh no, rain is coming in! 💦' : raining ? 'Dry inside. Good job! 😊' : 'Sunny day ☀️'} w={400} />
      {/* rain */}
      {raining && (
        <g stroke="#e0f2fe" strokeWidth="5" strokeLinecap="round" opacity="0.8">
          {Array.from({ length: 40 }, (_, i) => (
            <line key={i} x1={i * 42} y1="0" x2={i * 42 - 12} y2="34">
              <animateTransform attributeName="transform" type="translate" values="0 -40; -60 900" dur={`${0.8 + (i % 5) * 0.1}s`} begin={`${(i % 7) * 0.1}s`} repeatCount="indefinite" />
            </line>
          ))}
        </g>
      )}
      {wet && (
        <ellipse cx="520" cy="740" rx="120" ry="14" fill="#38bdf8" opacity="0.7" />
      )}
    </Frame>
  )
}
export function HouseProps({ live, onAct }: P) {
  const raining = live.room.rain > 0.2
  if (!has(live, 'rain')) return null
  return (
    <Frame interactive>
      <Tappable cx={1150} cy={300} r={110} label={raining ? 'Stop rain ☀️' : 'Make rain 🌧️'} onTap={() => onAct({ room: { rain: raining ? 0 : 1 } })}>
        <Cloud cx={1150} cy={320} s={0.9} fill={raining ? '#64748b' : '#ffffff'} stroke="#475569" />
      </Tappable>
    </Frame>
  )
}

// ======================================================================
// 🚪 FRONT DOOR: magnet switch, keypad lock, doorbell
// ======================================================================
export function DoorBackdrop({ live }: B) {
  const { room } = live
  // the door is open when the kid opens it, or when a servo lock turns past 45°
  const servoOpen = live.servo !== null && live.servo >= 45
  const open = room.doorOpen || servoOpen
  const visitor = live.sounding ? 'Ding dong! 🔔' : servoOpen ? 'It opened! Thank you!' : room.keypadTyping ? 'Typing the code…' : 'Hello? Anyone home?'
  return (
    <Frame>
      <rect width="1600" height="900" fill="#bae6fd" />
      <rect x="0" y="0" width="1600" height="760" fill="#fcd34d" />
      {Array.from({ length: 16 }, (_, r) => (
        <line key={r} x1="0" x2="1600" y1={r * 48} y2={r * 48} stroke="#f59e0b" strokeWidth="3" opacity="0.5" />
      ))}
      <rect x="0" y="760" width="1600" height="140" fill="#a8a29e" />
      {/* door frame + door (swings open) */}
      <rect x="560" y="200" width="300" height="560" fill="#1e293b" stroke="#78350f" strokeWidth="18" />
      <g style={{ transform: `perspective(1200px) rotateY(${open ? -70 : 0}deg)`, transformOrigin: '569px 480px', transformBox: 'view-box', transition: 'transform 0.6s' }}>
        <rect x="569" y="209" width="282" height="542" fill="#b45309" stroke="#78350f" strokeWidth="6" />
        <rect x="610" y="250" width="200" height="200" rx="10" fill="#92400e" />
        <rect x="610" y="490" width="200" height="220" rx="10" fill="#92400e" />
        <circle cx="820" cy="490" r="14" fill="#facc15" stroke="#a16207" strokeWidth="4" />
        {/* the magnet on the door */}
        {has(live, 'reed') && <rect x="830" y="300" width="18" height="40" fill="#dc2626" />}
      </g>
      {/* the magnet switch on the frame */}
      {has(live, 'reed') && <rect x="866" y="300" width="22" height="40" fill="#2563eb" />}
      <text x="1000" y="160" fontSize="36" fontWeight="900" textAnchor="middle" fill="#78350f">{open ? '🚪 OPEN' : '🚪 shut'}</text>
      {/* porch light: glows with the LEDs */}
      <Lamp x={440} y={260} color={live.lights[0] ?? null} level={live.lightLevel} hang={0} />
      {/* doorbell + keypad on the wall */}
      {has(live, 'keypad') && <g>
        <rect x="930" y="420" width="70" height="110" rx="10" fill="#334155" />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}-${c}`} cx={948 + c * 17} cy={445 + r * 22} r="7" fill={room.keypadCode ? '#4ade80' : '#cbd5e1'} />))}
      </g>}
      {has(live, 'buzzer') && <Siren x={1060} y={300} on={live.sounding} s={0.8} />}
      {/* doormat + plant */}
      <rect x="590" y="770" width="240" height="40" rx="10" fill="#7c2d12" />
      <text x="1300" y="760" fontSize="120" textAnchor="middle">🌵</text>
      <Person x={1180} y={760} emoji="🧒" size={150} />
      <Bubble x={1080} y={560} text={visitor} w={380} right />
    </Frame>
  )
}
export function DoorProps({ live, onAct }: P) {
  if (!has(live, 'reed')) return null // opening the door by hand is for the magnet switch
  return (
    <Frame interactive>
      <Tappable cx={710} cy={480} r={130} label={live.room.doorOpen ? 'Close door' : 'Open door'} onTap={() => onAct({ room: { doorOpen: !live.room.doorOpen } })} />
    </Frame>
  )
}

// ======================================================================
// 🏛️ MUSEUM: tilt sensor guards the treasure
// ======================================================================
export function MuseumBackdrop({ live }: B) {
  const lifted = live.room.tilted
  return (
    <Frame>
      <rect width="1600" height="900" fill="#ede9fe" />
      {[260, 560, 1040, 1340].map((x) => (
        <g key={x}>
          <rect x={x - 40} y="80" width="80" height="640" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="5" />
          <rect x={x - 60} y="60" width="120" height="30" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="5" />
        </g>
      ))}
      {floor(720, '#d6d3d1', '#a8a29e')}
      {/* paintings */}
      <rect x="360" y="180" width="120" height="150" fill="#fde68a" stroke="#a16207" strokeWidth="10" />
      <text x="420" y="275" fontSize="60" textAnchor="middle">🖼️</text>
      <rect x="1120" y="180" width="140" height="150" fill="#bfdbfe" stroke="#a16207" strokeWidth="10" />
      <text x="1190" y="275" fontSize="60" textAnchor="middle">🗿</text>
      {/* pedestal + treasure box */}
      <rect x="700" y="520" width="200" height="200" fill="#e7e5e4" stroke="#78716c" strokeWidth="6" />
      <g style={{ transform: `translate(${lifted ? 40 : 0}px, ${lifted ? -90 : 0}px) rotate(${lifted ? -18 : 0}deg)`, transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 0.5s' }}>
        <rect x="720" y="420" width="160" height="100" rx="10" fill="#b45309" stroke="#78350f" strokeWidth="6" />
        <rect x="720" y="420" width="160" height="34" rx="10" fill="#d97706" stroke="#78350f" strokeWidth="6" />
        <circle cx="800" cy="470" r="12" fill="#facc15" />
        <text x="800" y="410" fontSize="50" textAnchor="middle">💎</text>
      </g>
      {/* laser beams */}
      {[600, 650].map((y) => (
        <line key={y} x1="560" y1={y} x2="1040" y2={y} stroke="#ef4444" strokeWidth="3" opacity={live.running ? 0.6 : 0.2} />
      ))}
      {lifted && <Person x={980} y={520} emoji="🦹" size={150} bob={false} />}
      {live.sounding && lifted && (
        <text x="980" y="360" fontSize="60" textAnchor="middle">
          💨🏃
          <animateTransform attributeName="transform" type="translate" values="0 0; 300 0" dur="1.5s" repeatCount="indefinite" />
        </text>
      )}
      {has(live, 'buzzer') && <Siren x={800} y={160} on={live.sounding} />}
      {live.lights.length > 0 && <circle cx="660" cy="160" r="26" fill={live.lights[0]} stroke="#334155" strokeWidth="5" />}
      <Person x={1320} y={840} emoji="👮" />
      <Bubble x={1080} y={720} text={lifted ? (live.sounding ? 'Got you, thief! 🚨' : 'Hey! The treasure!') : 'All safe tonight.'} w={360} right />
    </Frame>
  )
}
export function MuseumProps({ live, onAct }: P) {
  if (!has(live, 'tilt')) return null
  return (
    <Frame interactive>
      <Tappable cx={800} cy={460} r={110} label={live.room.tilted ? 'Put it back' : 'Lift the box'} onTap={() => onAct({ room: { tilted: !live.room.tilted } })} />
    </Frame>
  )
}

// ======================================================================
// 🌳 PARK: IR sensor opens the smart dustbin (servo)
// ======================================================================
export function ParkBackdrop({ live }: B) {
  const near = live.room.obstacle
  const lid = live.servo === null ? 0 : clamp01(live.servo / 90) // 90° = wide open
  return (
    <Frame>
      <rect width="1600" height="900" fill="#bae6fd" />
      <Sun cx={1320} cy={150} r={55} />
      <path d="M 0 600 Q 400 520 800 580 Q 1200 640 1600 560 L 1600 900 L 0 900 Z" fill="#4ade80" />
      {[300, 1180, 1420].map((x) => (
        <g key={x}>
          <rect x={x - 16} y="420" width="32" height="200" fill="#92400e" />
          <circle cx={x} cy="400" r="100" fill="#16a34a" stroke="#14532d" strokeWidth="6" />
        </g>
      ))}
      <path d="M 0 760 Q 800 700 1600 760 L 1600 820 Q 800 760 0 820 Z" fill="#d6d3d1" />
      {/* the smart bin */}
      <g transform="translate(800 520)">
        <rect x="-90" y="0" width="180" height="230" rx="16" fill="#16a34a" stroke="#14532d" strokeWidth="6" />
        <text x="0" y="140" fontSize="70" textAnchor="middle">♻️</text>
        <g style={{ transform: `rotate(${-lid * 75}deg)`, transformOrigin: '-100px 0px', transformBox: 'view-box', transition: 'transform 0.5s' }}>
          <rect x="-100" y="-26" width="200" height="30" rx="10" fill="#15803d" stroke="#14532d" strokeWidth="6" />
        </g>
        {/* the IR sensor's eyes on the front */}
        {has(live, 'irsensor') && <g>
          <rect x="-40" y="30" width="80" height="30" rx="8" fill="#1e3a8a" />
          <circle cx="-18" cy="45" r="9" fill="#e2e8f0" />
          <circle cx="18" cy="45" r="9" fill="#111827" />
        </g>}
      </g>
      <text x="800" y="450" fontSize="30" fontWeight="900" textAnchor="middle" fill="#14532d">{lid > 0.3 ? 'lid OPEN' : 'lid shut'}</text>
      {/* kid with rubbish */}
      <g style={{ transform: `translateX(${near ? 0 : 260}px)`, transition: 'transform 0.6s' }}>
        <Person x={1010} y={760} emoji="🧒" size={140} />
        <text x="930" y="640" fontSize="60" textAnchor="middle">🥤</text>
      </g>
      <Bubble x={1060} y={520} text={near ? (lid > 0.3 ? 'In you go! 🗑️' : 'Open up, bin!') : 'Keep the park clean!'} w={340} />
    </Frame>
  )
}
export function ParkProps({ live, onAct }: P) {
  if (!has(live, 'irsensor')) return null
  return (
    <Frame interactive>
      <Tappable cx={live.room.obstacle ? 960 : 1220} cy={680} r={90} label={live.room.obstacle ? 'Walk away' : 'Bring rubbish'} onTap={() => onAct({ room: { obstacle: !live.room.obstacle } })} />
    </Frame>
  )
}

// ======================================================================
// 🌿 GREENHOUSE: DHT11 temperature + humidity
// ======================================================================
export function GreenhouseBackdrop({ live }: B) {
  const { room } = live
  const hum = clamp01(room.humidity / 100)
  const hot = clamp01((room.temp - 26) / 12)
  return (
    <Frame>
      <rect width="1600" height="900" fill={mix('#bae6fd', '#fde68a', hot)} />
      {/* glass house */}
      <path d="M 260 760 L 260 360 L 800 120 L 1340 360 L 1340 760 Z" fill="#ecfeff" opacity="0.7" stroke="#0e7490" strokeWidth="10" strokeLinejoin="round" />
      {[400, 540, 680, 920, 1060, 1200].map((x) => (
        <line key={x} x1={x} y1={x < 800 ? 360 - (x - 260) * 0.44 : 360 - (1340 - x) * 0.44} x2={x} y2="760" stroke="#0e7490" strokeWidth="5" opacity="0.6" />
      ))}
      <line x1="260" y1="360" x2="1340" y2="360" stroke="#0e7490" strokeWidth="6" />
      {/* plant beds */}
      <rect x="300" y="640" width="1000" height="120" fill="#78350f" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${350 + i * 112} 640)`}>
          <path d="M 0 0 Q -6 -60 0 -110" stroke="#15803d" strokeWidth="8" fill="none" />
          {[-30, -60, -90].map((y) => (
            <g key={y}>
              <ellipse cx="-22" cy={y} rx="24" ry="10" fill={mix('#22c55e', '#a16207', hot)} transform={`rotate(-25 -22 ${y})`} />
              <ellipse cx="22" cy={y} rx="24" ry="10" fill={mix('#22c55e', '#a16207', hot)} transform={`rotate(25 22 ${y})`} />
            </g>
          ))}
          {i % 2 === 0 && <text x="0" y="-110" fontSize="34" textAnchor="middle">🌸</text>}
        </g>
      ))}
      {/* mist when it is humid */}
      {hum > 0.55 && (
        <g fill="white">
          {[420, 700, 980, 1200].map((x, i) => (
            <ellipse key={x} cx={x} cy={460 + (i % 2) * 40} rx="160" ry="50" opacity={(hum - 0.55) * 1.5}>
              <animateTransform attributeName="transform" type="translate" values="-30 0; 30 0; -30 0" dur={`${6 + i}s`} repeatCount="indefinite" />
            </ellipse>
          ))}
        </g>
      )}
      {/* hygrometer on the wall */}
      {has(live, 'dht') && <g transform="translate(1180 430)">
        <circle r="62" fill="white" stroke="#0e7490" strokeWidth="8" />
        <text y="-8" fontSize="34" fontWeight="900" textAnchor="middle" fill="#0e7490">{Math.round(room.humidity)}%</text>
        <text y="28" fontSize="26" fontWeight="900" textAnchor="middle" fill="#be123c">{Math.round(room.temp)}°C</text>
      </g>}
      {has(live, 'motor') && <Fan x={430} y={460} speed={live.fan} s={0.8} />}
      <Screen x={650} y={400} lines={live.lcd} />
      {live.lights.length > 0 && <circle cx="600" cy="300" r="22" fill={live.lights[0]} stroke="#334155" strokeWidth="5" />}
      {has(live, 'buzzer') && <Siren x={1000} y={300} on={live.sounding} s={0.7} />}
      <Person x={1420} y={840} emoji="👩‍🌾" />
      <Bubble x={1080} y={720} text={hum >= 0.7 ? 'Too damp! Plants get mouldy.' : hot > 0.5 ? 'Too hot in here!' : 'Perfect for my flowers 🌸'} w={380} right />
    </Frame>
  )
}
export function GreenhouseProps({ live, onAct }: P) {
  const humid = live.room.humidity >= 70
  const hot = live.room.temp >= 30
  if (!has(live, 'dht')) return null
  return (
    <Frame interactive>
      <Tappable cx={520} cy={240} r={70} label={humid ? 'Dry air' : 'Mist 🌫️'} onTap={() => onAct({ room: { humidity: humid ? 45 : 85 } })}>
        <Cloud cx={520} cy={255} s={0.45} fill="#f1f5f9" stroke="#64748b" />
      </Tappable>
      <Tappable cx={1080} cy={240} r={70} label={hot ? 'Cool it' : 'Heat ☀️'} onTap={() => onAct({ room: { temp: hot ? 22 : 34 } })}>
        <Sun cx={1080} cy={240} r={34} />
      </Tappable>
    </Frame>
  )
}
