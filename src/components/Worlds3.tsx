import { EASY_START } from '../extras'
import { Bubble, Cloud, Fan, Frame, Lamp, Notes, Person, Screen, Siren, Sun, Tappable } from './worldKit'
import { clamp01, mix } from '../worlds'
import type { WorldAction, WorldLive } from '../worlds'
import { LED_COLORS } from '../store'

// Even more worlds: running track, factory, living room, school gate, garden,
// street, garage, house at night and the lighthouse by the sea.

type B = { live: WorldLive }
type P = { live: WorldLive; onAct: (a: WorldAction) => void }
const has = (live: WorldLive, t: string) => live.types.includes(t) // only show what the circuit really has

const grass = (y: number, c = '#4ade80') => <path d={`M 0 ${y} Q 400 ${y - 60} 800 ${y - 10} Q 1200 ${y + 40} 1600 ${y - 30} L 1600 900 L 0 900 Z`} fill={c} />

// ======================================================================
// 🏃 RUNNING TRACK: step counter
// ======================================================================
export function TrackBackdrop({ live }: B) {
  const { room } = live
  return (
    <Frame>
      <rect width="1600" height="900" fill="#bae6fd" />
      <Sun cx={1300} cy={140} r={55} />
      {/* stands with a crowd */}
      <rect x="0" y="300" width="1600" height="200" fill="#94a3b8" />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 22 }, (_, c) => (
          <circle key={`${r}-${c}`} cx={40 + c * 72 + (r % 2) * 36} cy={330 + r * 45} r="16" fill={['#f472b6', '#facc15', '#60a5fa', '#a78bfa'][(r + c) % 4]} />
        )),
      )}
      {/* the track */}
      <rect x="0" y="500" width="1600" height="400" fill="#dc2626" />
      {[560, 640, 720, 800].map((y) => (
        <line key={y} x1="0" x2="1600" y1={y} y2={y} stroke="white" strokeWidth="5" />
      ))}
      {/* lane markings move while walking */}
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 180} y="676" width="80" height="8" fill="white" opacity="0.7" />
        ))}
        {room.walking && <animateTransform attributeName="transform" type="translate" values="0 0; -180 0" dur="0.8s" repeatCount="indefinite" />}
      </g>
      {/* scoreboard */}
      <rect x="560" y="60" width="480" height="200" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="8" />
      <text x="800" y="120" fontSize="34" fontWeight="900" textAnchor="middle" fill="#facc15">STEPS</text>
      <text x="800" y="210" fontSize="80" fontWeight="900" textAnchor="middle" fill="#4ade80" fontFamily="monospace">{room.steps}</text>
      <Screen x={1120} y={540} lines={live.lcd} />
      <g style={{ transform: `translateX(${room.walking ? 0 : 0}px)` }}>
        <text x="560" y="740" fontSize="170" textAnchor="middle">
          {room.walking ? '🏃' : '🧍'}
        </text>
        {room.walking && <animateTransform attributeName="transform" type="translate" values="0 0; 0 -14; 0 0" dur="0.5s" repeatCount="indefinite" />}
      </g>
      {live.lights.length > 0 && <circle cx="430" cy="560" r="20" fill={live.lights[0]} stroke="#334155" strokeWidth="4" />}
      <Bubble x={640} y={540} text={room.walking ? 'Counting my steps! 👟' : room.steps >= 10 ? `${room.steps} steps, nice!` : 'Ready… go!'} w={340} />
      {live.sounding && <Siren x={1460} y={420} on s={0.7} />}
    </Frame>
  )
}
export function TrackProps({ live, onAct }: P) {
  if (!has(live, 'accel')) return null
  return (
    <Frame interactive>
      <Tappable cx={560} cy={680} r={100} label={live.room.walking ? 'Stop' : 'Start running'} onTap={() => onAct({ room: { walking: !live.room.walking } })} />
    </Frame>
  )
}

// ======================================================================
// 🏭 FACTORY: line sensor sorts boxes (servo arm); also waving servos
// ======================================================================
export function FactoryBackdrop({ live }: B) {
  const { room } = live
  const angle = live.servo ?? 90
  const dark = room.onLine
  return (
    <Frame>
      <rect width="1600" height="900" fill="#e2e8f0" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M ${i * 200} 120 L ${i * 200 + 100} 40 L ${i * 200 + 200} 120`} fill="#cbd5e1" stroke="#94a3b8" strokeWidth="5" />
      ))}
      <rect x="0" y="120" width="1600" height="12" fill="#94a3b8" />
      <rect x="0" y="780" width="1600" height="120" fill="#64748b" />
      {/* conveyor belt */}
      <rect x="180" y="560" width="1000" height="60" rx="30" fill="#334155" stroke="#0f172a" strokeWidth="6" />
      <g>
        {Array.from({ length: 18 }, (_, i) => (
          <line key={i} x1={200 + i * 60} y1="566" x2={200 + i * 60} y2="614" stroke="#64748b" strokeWidth="5" />
        ))}
        {live.running && <animateTransform attributeName="transform" type="translate" values="0 0; 60 0" dur="0.6s" repeatCount="indefinite" />}
      </g>
      {[300, 1060].map((x) => (
        <rect key={x} x={x - 14} y="620" width="28" height="160" fill="#475569" />
      ))}
      {/* the box under the sensor */}
      <g>
        <rect x="620" y="470" width="110" height="90" rx="6" fill={dark ? '#1f2937' : '#f8fafc'} stroke="#78350f" strokeWidth="6" />
        <text x="675" y="530" fontSize="34" fontWeight="900" textAnchor="middle" fill={dark ? 'white' : '#1f2937'}>{dark ? 'BLACK' : 'WHITE'}</text>
      </g>
      {/* line sensor above the belt */}
      {has(live, 'line') && <g>
        <rect x="640" y="380" width="70" height="30" rx="6" fill="#1e3a8a" />
        <line x1="675" y1="410" x2="675" y2="470" stroke="#ef4444" strokeWidth="4" strokeDasharray="6 6" style={{ opacity: live.sensorOn ? 1 : 0.2, transition: 'opacity 0.6s' }} />
      </g>}
      {/* bins */}
      <rect x="1220" y="620" width="160" height="160" rx="10" fill="#1f2937" stroke="#0f172a" strokeWidth="6" />
      <text x="1300" y="720" fontSize="28" fontWeight="900" textAnchor="middle" fill="white">BLACK</text>
      <rect x="1220" y="400" width="160" height="140" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="6" />
      <text x="1300" y="480" fontSize="28" fontWeight="900" textAnchor="middle" fill="#1f2937">WHITE</text>
      {/* robot arm (servo) */}
      {has(live, 'servo') && <g transform="translate(1160 580)">
        <rect x="-40" y="0" width="80" height="200" fill="#f59e0b" stroke="#92400e" strokeWidth="6" />
        <circle r="30" fill="#334155" />
        <g style={{ transform: `rotate(${135 - angle / 2}deg)`, transition: 'transform 0.4s' }}>
          <rect x="-12" y="-170" width="24" height="170" rx="10" fill="#fbbf24" stroke="#92400e" strokeWidth="5" />
          <path d="M -30 -170 L 30 -170 L 20 -200 L -20 -200 Z" fill="#475569" />
        </g>
        <text x="0" y="250" fontSize="26" fontWeight="900" textAnchor="middle" fill="white">{live.servo === null ? 'arm off' : `${Math.round(angle)}°`}</text>
      </g>}
      {live.lights.length > 0 && <Lamp x={300} y={250} color={live.lights[0]} level={live.lightLevel} />}
      {has(live, 'buzzer') && <Siren x={1460} y={260} on={live.sounding} s={0.7} />}
      <Person x={260} y={540} emoji="👷" />
      <Bubble x={300} y={420} text={live.servo === null ? 'Our robot arm needs code!' : dark ? 'Black box → down!' : 'White box → up!'} w={360} />
    </Frame>
  )
}
export function FactoryProps({ live, onAct }: P) {
  if (!has(live, 'line')) return null
  return (
    <Frame interactive>
      <Tappable cx={675} cy={515} r={80} label="Next box" onTap={() => onAct({ room: { onLine: !live.room.onLine } })} />
    </Frame>
  )
}

// ======================================================================
// 🛋️ LIVING ROOM: TV remote, clap, music, mood lamp, dimmer, message
// ======================================================================
export function LivingBackdrop({ live }: B) {
  const { room } = live
  const glow = live.rgb ?? live.lights[0] ?? null
  return (
    <Frame>
      <rect width="1600" height="900" fill={mix('#1e1b4b', '#fde7d2', 0.25 + 0.75 * Math.max(live.lightLevel, glow ? 0.3 : 0))} style={{ transition: 'fill 0.4s' }} />
      {/* window at night */}
      <rect x="160" y="120" width="260" height="260" rx="10" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="14" />
      <circle cx="350" cy="190" r="34" fill="#fef9c3" />
      {[200, 260, 300].map((x, i) => (
        <circle key={x} cx={x} cy={170 + i * 50} r="4" fill="white" />
      ))}
      <rect x="0" y="740" width="1600" height="160" fill="#a16207" />
      <rect x="400" y="770" width="800" height="40" rx="20" fill="#7c3aed" opacity="0.4" />
      {/* TV */}
      <rect x="600" y="160" width="400" height="250" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="10" />
      <rect x="620" y="180" width="360" height="210" fill={room.irButton ? '#38bdf8' : '#1e293b'} />
      {room.irButton > 0 && (
        <text x="800" y="310" fontSize="90" fontWeight="900" textAnchor="middle" fill="white">
          {room.irButton}
        </text>
      )}
      <rect x="760" y="410" width="80" height="40" fill="#334155" />
      <rect x="600" y="450" width="400" height="30" rx="8" fill="#78350f" />
      <Screen x={650} y={490} lines={live.lcd} />
      {/* sofa */}
      <rect x="440" y="600" width="720" height="150" rx="40" fill="#0d9488" stroke="#115e59" strokeWidth="8" />
      <rect x="400" y="560" width="100" height="190" rx="40" fill="#14b8a6" stroke="#115e59" strokeWidth="8" />
      <rect x="1100" y="560" width="100" height="190" rx="40" fill="#14b8a6" stroke="#115e59" strokeWidth="8" />
      {/* mood lamp */}
      <g transform="translate(1320 500)">
        <circle r={200 + 140 * live.lightLevel} fill={glow ?? '#fef9c3'} style={{ opacity: glow ? 0.25 + 0.3 * live.lightLevel : 0, transition: 'opacity 0.4s, r 0.4s' }} />
        <path d="M -70 -40 L 70 -40 L 40 -140 L -40 -140 Z" style={{ fill: glow ?? '#e2e8f0', transition: 'fill 0.4s' }} stroke="#334155" strokeWidth="6" />
        <rect x="-8" y="-40" width="16" height="230" fill="#334155" />
        <ellipse cx="0" cy="200" rx="60" ry="16" fill="#334155" />
      </g>
      {has(live, 'motor') && <Fan x={240} y={560} speed={live.fan} s={0.9} />}
      <Notes x={900} y={560} on={live.toning} />
      {live.sounding && !live.toning && <Siren x={240} y={480} on s={0.7} />}
      <Person x={720} y={650} emoji={room.irButton ? '😃' : room.sound > 0.5 ? '👏' : '🧒'} size={130} />
      <Person x={900} y={650} emoji="🐶" size={100} />
      <Bubble x={760} y={530} text={live.toning ? 'I love this song! 🎶' : glow ? 'So cosy! ✨' : room.irButton ? `Pressed ${room.irButton}!` : 'It is dark in here…'} w={320} />
    </Frame>
  )
}
export function LivingProps({ live, onAct }: P) {
  const clap = () => {
    onAct({ room: { sound: 1 } })
    window.setTimeout(() => onAct({ room: { sound: 0 } }), 400)
  }
  if (!has(live, 'sound')) return null // clapping is for the sound sensor
  return (
    <Frame interactive>
      <Tappable cx={1460} cy={300} r={70} label="Clap 👏" onTap={clap}>
        <text x="1460" y="320" fontSize="70" textAnchor="middle">
          👏
        </text>
      </Tappable>
    </Frame>
  )
}

// ======================================================================
// 🏫 SCHOOL GATE: RFID card opens the barrier (servo) and greets on the LCD
// ======================================================================
export function GateBackdrop({ live }: B) {
  const { room } = live
  const up = live.servo !== null && live.servo >= 45
  const who = room.card === 101 ? '🧒' : room.card === 102 ? '👦' : room.card === 999 ? '🦹' : null
  return (
    <Frame>
      <rect width="1600" height="900" fill="#bae6fd" />
      <Sun cx={260} cy={140} r={55} />
      <Cloud cx={1200} cy={130} s={0.8} />
      {/* school */}
      <rect x="820" y="220" width="700" height="440" fill="#fca5a5" stroke="#7f1d1d" strokeWidth="8" />
      <path d="M 800 230 L 1170 80 L 1540 230 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="8" />
      <text x="1170" y="200" fontSize="40" fontWeight="900" textAnchor="middle" fill="white">SCHOOL</text>
      {[900, 1060, 1280, 1420].map((x) => (
        <rect key={x} x={x - 40} y="300" width="80" height="80" fill="#e0f2fe" stroke="#f8fafc" strokeWidth="8" />
      ))}
      <rect x="1120" y="480" width="110" height="180" fill="#92400e" />
      {grass(680)}
      <rect x="0" y="700" width="1600" height="80" fill="#a8a29e" />
      {/* gate post + reader + barrier */}
      <rect x="560" y="440" width="60" height="280" fill="#475569" />
      {has(live, 'rfid') && <g>
        <rect x="566" y="500" width="48" height="70" rx="8" fill="#1e3a8a" />
        <text x="590" y="546" fontSize="32" textAnchor="middle">📶</text>
      </g>}
      <g style={{ transform: `rotate(${up ? -80 : 0}deg)`, transformOrigin: '620px 470px', transformBox: 'view-box', transition: 'transform 0.6s' }}>
        <rect x="620" y="455" width="420" height="30" rx="10" fill="#f8fafc" stroke="#334155" strokeWidth="5" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={660 + i * 90} y="455" width="45" height="30" fill="#ef4444" />
        ))}
      </g>
      <Screen x={300} y={300} lines={live.lcd} w={250} />
      {live.lights.length > 0 && <circle cx="590" cy="420" r="18" fill={live.lights[0]} stroke="#334155" strokeWidth="4" />}
      {has(live, 'buzzer') && <Siren x={480} y={470} on={live.sounding} s={0.6} />}
      {who && <Person x={460} y={760} emoji={who} size={140} />}
      <Bubble x={420} y={600} text={who ? (up ? (room.card === 999 ? 'Oops, it let me in!' : 'Good morning! 🎒') : room.card === 999 ? 'Let me in…' : 'Beep! Open please!') : 'Show your school card'} w={320} right />
    </Frame>
  )
}

// ======================================================================
// 🏡 GARDEN: joystick moves a camera (servo) to find the cat
// ======================================================================
export function GardenBackdrop({ live }: B) {
  const angle = live.servo ?? 90 // 0 … 180, 90 = straight ahead
  const look = (angle - 90) / 90 // −1 left … 1 right
  const catX = 400 // the cat hides on the left
  const seen = look < -0.5
  return (
    <Frame>
      <rect width="1600" height="900" fill="#bae6fd" />
      <Sun cx={1360} cy={140} r={55} />
      {grass(640)}
      {[260, 640, 1100, 1400].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="620" r={70 + (i % 2) * 20} fill="#16a34a" stroke="#14532d" strokeWidth="6" />
          {i === 0 && <text x={catX} y="660" fontSize="80" textAnchor="middle">🐱</text>}
        </g>
      ))}
      {['🌷', '🌻', '🌼', '🌷'].map((f, i) => (
        <text key={i} x={800 + i * 90} y="780" fontSize="60" textAnchor="middle">
          {f}
        </text>
      ))}
      {/* camera on a pole: turns with the servo */}
      <rect x="790" y="360" width="20" height="300" fill="#475569" />
      <g transform="translate(800 340)">
        <g style={{ transform: `scaleX(${look < 0 ? -1 : 1}) rotate(${20 + (1 - Math.abs(look)) * 50}deg)`, transition: 'transform 0.3s' }}>
          <rect x="-20" y="-30" width="110" height="60" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="6" />
          <circle cx="90" cy="0" r="18" fill="#1e293b" />
          <circle cx="-8" cy="-14" r="6" fill={live.running ? '#ef4444' : '#94a3b8'} />
        </g>
      </g>
      {/* view cone: where the camera looks */}
      {live.servo !== null && <path d={`M 800 340 L ${800 + look * 520 - 160} 720 L ${800 + look * 520 + 160} 720 Z`} fill="#facc15" opacity="0.18" />}
      {/* the phone screen showing the camera */}
      <rect x="1180" y="240" width="220" height="160" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="6" />
      <text x="1290" y="345" fontSize="70" textAnchor="middle">
        {seen ? '🐱' : live.servo === null ? '⬛' : '🌳'}
      </text>
      <text x="1290" y="430" fontSize="26" fontWeight="900" textAnchor="middle" fill="#14532d">{live.servo === null ? 'camera off' : `camera ${Math.round(angle)}°`}</text>
      <Person x={1060} y={860} emoji="🧒" />
      <Bubble x={1100} y={740} text={seen ? 'Found the cat! 📸' : 'Where is my cat? 🐱'} w={320} />
    </Frame>
  )
}

// ======================================================================
// 🏙️ STREET: light sensor street lamp, traffic lights, dimmer
// ======================================================================
export function StreetBackdrop({ live }: B) {
  const day = clamp01(live.light)
  // 2+ LEDs = traffic lights; 1 LED = the street lamp
  const traffic = live.ledCount >= 2
  const red = traffic && live.lights.includes(LED_COLORS.red.glow)
  const green = traffic && live.lights.includes(LED_COLORS.green.glow)
  const yellow = traffic && live.lights.includes(LED_COLORS.yellow.glow)
  const lampColor = traffic ? null : live.lights[0] ?? null
  return (
    <Frame>
      <rect width="1600" height="900" fill={mix('#0f172a', '#7dd3fc', day)} style={{ transition: 'fill 0.4s' }} />
      {day > 0.4 ? <Sun cx={1320} cy={150} r={60} /> : <circle cx={1320} cy={150} r={50} fill="#fef9c3" />}
      {/* buildings */}
      {[[120, 280, 220], [360, 200, 180], [560, 320, 160], [1000, 240, 200], [1220, 300, 160], [1400, 220, 200]].map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={720 - y} fill={mix('#1e293b', '#94a3b8', day)} />
          {Array.from({ length: Math.floor((720 - y - 40) / 70) }, (_, r) =>
            [0, 1].map((c) => <rect key={`${r}-${c}`} x={x + 30 + c * (w / 2)} y={y + 30 + r * 70} width="40" height="40" fill={day < 0.4 && (r + c + x) % 3 ? '#fde68a' : mix('#334155', '#e0f2fe', day)} />),
          )}
        </g>
      ))}
      <rect x="0" y="720" width="1600" height="180" fill="#334155" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={i * 220} y="800" width="110" height="12" fill="#facc15" />
      ))}
      {/* street lamp */}
      <rect x="770" y="300" width="16" height="420" fill="#1e293b" />
      <path d="M 778 300 Q 778 260 840 260" stroke="#1e293b" strokeWidth="14" fill="none" />
      <path d="M 840 280 L 700 720 L 980 720 Z" fill={lampColor ?? '#fef9c3'} style={{ opacity: lampColor ? 0.15 + 0.3 * live.lightLevel : 0, transition: 'opacity 0.4s' }} />
      <ellipse cx="850" cy="275" rx="40" ry="16" style={{ fill: lampColor ?? '#64748b', transition: 'fill 0.4s' }} stroke="#1e293b" strokeWidth="5" />
      {/* traffic light (only for 2 or more LEDs) */}
      {traffic && <g>
      <rect x="1100" y="430" width="16" height="290" fill="#1e293b" />
      <rect x="1060" y="280" width="96" height="220" rx="16" fill="#111827" />
      {[
        ['#ef4444', red, 320],
        ['#facc15', yellow, 390],
        ['#22c55e', green, 460],
      ].map(([c, on, y]) => (
        <circle key={c as string} cx="1108" cy={y as number} r="26" style={{ fill: on ? (c as string) : '#374151', transition: 'fill 0.4s' }} />
      ))}
      </g>}
      {/* car stops on red */}
      <g style={{ transform: `translateX(${red ? 0 : green ? 700 : 300}px)`, transition: 'transform 2s' }}>
        <text x="760" y="790" fontSize="110" textAnchor="middle">
          🚗
        </text>
      </g>
      <Person x={1250} y={860} emoji={red ? '🚶' : '🧍'} size={110} />
      <Bubble x={300} y={620} text={day < 0.4 ? (lampColor ? 'The lamp lights my way 💡' : 'Too dark to walk!') : red ? 'Red: cars stop!' : green ? 'Green: cars go!' : 'Nice sunny street'} w={360} />
    </Frame>
  )
}
export function StreetProps({ live, onAct }: P) {
  const day = live.light > 0.4
  if (!has(live, 'ldr')) return null // day and night only matter to a light sensor
  return (
    <Frame interactive>
      <Tappable cx={1320} cy={150} r={80} label={day ? 'Make night 🌙' : 'Make day ☀️'} onTap={() => onAct({ light: day ? 0.1 : 0.9 })} />
    </Frame>
  )
}

// ======================================================================
// 🚗 GARAGE: ultrasonic parking helper
// ======================================================================
export function GarageBackdrop({ live }: B) {
  const d = live.room.distance // cm
  const carX = 180 + (1 - clamp01(d / 200)) * 620
  const close = d < 20
  return (
    <Frame>
      <rect width="1600" height="900" fill="#e7e5e4" />
      {Array.from({ length: 12 }, (_, r) => (
        <line key={r} x1="0" x2="1600" y1={r * 64} y2={r * 64} stroke="#d6d3d1" strokeWidth="4" />
      ))}
      <rect x="0" y="720" width="1600" height="180" fill="#78716c" />
      {/* the wall + sensor */}
      <rect x="1180" y="160" width="60" height="560" fill="#57534e" />
      {has(live, 'distance') && <g>
        <rect x="1140" y="520" width="44" height="80" rx="8" fill="#1e3a8a" />
        <circle cx="1162" cy="545" r="12" fill="#cbd5e1" />
        <circle cx="1162" cy="578" r="12" fill="#cbd5e1" />
      </g>}
      {live.sensorOn && has(live, 'distance') &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M 1120 ${560 - 30 - i * 14} q -20 ${30 + i * 14} 0 ${60 + i * 28}`} fill="none" stroke="#38bdf8" strokeWidth="5">
            <animate attributeName="opacity" values="0;1;0" dur="1s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </path>
        ))}
      {/* shelves + tools */}
      <rect x="1300" y="300" width="240" height="20" fill="#92400e" />
      <text x="1420" y="290" fontSize="60" textAnchor="middle">🧰🪣</text>
      {/* the car */}
      <g style={{ transform: `translateX(${carX}px)`, transition: 'transform 0.4s' }}>
        <text x="0" y="740" fontSize="300" style={{ transform: 'scaleX(-1)', transformBox: 'fill-box', transformOrigin: 'center' }}>
          🚙
        </text>
      </g>
      <text x="900" y="140" fontSize="44" fontWeight="900" textAnchor="middle" fill="#44403c">{Math.round(d)} cm to the wall</text>
      {live.lights.map((c, i) => (
        <circle key={i} cx={1300 + i * 60} cy="420" r="22" fill={c} stroke="#334155" strokeWidth="4" />
      ))}
      {has(live, 'buzzer') && <Siren x={1420} y={540} on={live.sounding} s={0.7} />}
      <Bubble x={500} y={260} text={close ? (live.sounding ? 'Beep beep! Stop!' : 'Am I too close?!') : 'Backing in slowly…'} w={320} />
    </Frame>
  )
}
export function GarageProps({ live, onAct }: P) {
  const d = live.room.distance
  if (!has(live, 'distance')) return null
  return (
    <Frame interactive>
      <Tappable cx={560} cy={470} r={60} label="Closer ➡️" onTap={() => onAct({ room: { distance: Math.max(5, d - 30) } })} />
      <Tappable cx={380} cy={470} r={60} label="⬅️ Away" onTap={() => onAct({ room: { distance: Math.min(200, d + 40) } })} />
    </Frame>
  )
}

// ======================================================================
// 🌙 HOUSE AT NIGHT: motion sensor burglar alarm
// ======================================================================
// no motion sensor, but a button: it lies under the door mat, and the thief steps on it
const matOf = (live: B['live']) => (!EASY_START || has(live, 'pir') ? undefined : live.buttons[0])

export function NightBackdrop({ live }: B) {
  const mat = matOf(live)
  const thief = mat ? true : live.room.motion
  return (
    <Frame>
      <rect width="1600" height="900" fill="#0f172a" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 397) % 1600} cy={(i * 131) % 380} r={i % 3 ? 2 : 3} fill="white" opacity="0.8" />
      ))}
      <circle cx="1300" cy="140" r="56" fill="#fef9c3" />
      {grass(700, '#14532d')}
      <rect x="480" y="320" width="640" height="420" fill="#1e3a8a" stroke="#0f172a" strokeWidth="8" />
      <path d="M 440 330 L 800 120 L 1160 330 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="8" />
      <rect x="560" y="420" width="140" height="120" fill={live.lights.length ? '#fde68a' : '#1e293b'} stroke="#334155" strokeWidth="8" />
      <rect x="900" y="420" width="140" height="120" fill="#1e293b" stroke="#334155" strokeWidth="8" />
      <rect x="740" y="560" width="120" height="180" fill="#78350f" />
      {mat && <rect x="710" y={mat.pressed ? 744 : 736} width="180" height={mat.pressed ? 12 : 20} rx="8" fill="#b45309" stroke="#451a03" strokeWidth="5" />}
      {/* security light */}
      {live.lights.length > 0 && <path d="M 820 320 L 560 740 L 1100 740 Z" fill={live.lights[0]} opacity="0.2" />}
      <circle cx="820" cy="320" r="18" fill={live.lights[0] ?? '#334155'} />
      {has(live, 'buzzer') && <Siren x={1060} y={360} on={live.sounding} s={0.8} />}
      {thief && (
        <g>
          <text x="0" y="0" fontSize="150" textAnchor="middle">
            {live.sounding ? '😱' : '🦹'}
          </text>
          <animateTransform attributeName="transform" type="translate" values={live.sounding ? (mat ? '800 730; 1700 760' : '1250 760; 1700 760') : mat?.pressed ? '800 730; 804 730; 800 730' : '1300 760; 1240 760; 1300 760'} dur={live.sounding ? '1.4s' : '3s'} repeatCount="indefinite" />
        </g>
      )}
      <Person x={630} y={510} emoji={live.sounding ? '😠' : '😴'} size={80} bob={false} />
      <Bubble x={1060} y={250} text={thief ? (live.sounding ? 'Run! The alarm! 🏃' : mat && !mat.pressed ? 'Hehe, an open door!' : 'Shhh… nobody is awake') : 'All quiet. Zzz…'} w={340} right />
    </Frame>
  )
}
export function NightProps({ live, onAct }: P) {
  const mat = matOf(live)
  if (mat)
    return (
      <Frame interactive>
        <Tappable cx={mat.pressed ? 800 : 1280} cy={690} r={100} label={mat.pressed ? 'Thief goes away' : 'Tap the burglar!'} onTap={() => onAct({ part: mat.id, patch: { pressed: !mat.pressed } })} />
      </Frame>
    )
  if (!has(live, 'pir')) return null
  return (
    <Frame interactive>
      <Tappable cx={1300} cy={690} r={90} label={live.room.motion ? 'Thief leaves' : 'Sneaky thief'} onTap={() => onAct({ room: { motion: !live.room.motion } })} />
    </Frame>
  )
}

// ======================================================================
// 🌊 LIGHTHOUSE: blink and SOS
// ======================================================================
export function SeaBackdrop({ live }: B) {
  const on = live.lights.length > 0
  return (
    <Frame>
      <rect width="1600" height="900" fill="#1e1b4b" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={(i * 523) % 1600} cy={(i * 97) % 360} r="2.5" fill="white" />
      ))}
      <rect x="0" y="560" width="1600" height="340" fill="#1e40af" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M 0 ${600 + i * 90} q 100 -26 200 0 t 200 0 t 200 0 t 200 0 t 200 0 t 200 0 t 200 0 t 200 0`} fill="none" stroke="#60a5fa" strokeWidth="5" opacity="0.6">
          <animateTransform attributeName="transform" type="translate" values="0 0; -200 0" dur={`${4 + i}s`} repeatCount="indefinite" />
        </path>
      ))}
      {/* rocks + lighthouse */}
      <path d="M 300 620 Q 420 520 560 560 Q 660 520 720 620 Z" fill="#44403c" />
      <path d="M 420 580 L 450 240 L 550 240 L 580 580 Z" fill="#f8fafc" stroke="#334155" strokeWidth="6" />
      {[320, 420, 500].map((y) => (
        <rect key={y} x={445 - (y - 240) * 0.07} y={y} width={110 + (y - 240) * 0.14} height="36" fill="#dc2626" />
      ))}
      <rect x="440" y="170" width="120" height="70" fill={on ? live.lights[0] : '#334155'} stroke="#334155" strokeWidth="6" />
      <path d="M 430 170 L 500 120 L 570 170 Z" fill="#dc2626" stroke="#334155" strokeWidth="6" />
      {on && (
        <g>
          <path d="M 500 205 L 1600 60 L 1600 360 Z" fill={live.lights[0]} opacity="0.25" />
          <circle cx="500" cy="205" r="120" fill={live.lights[0]} opacity="0.3" />
        </g>
      )}
      <text x="1200" y="560" fontSize="140" textAnchor="middle">
        🚢
        <animateTransform attributeName="transform" type="translate" values="-20 0; 20 -8; -20 0" dur="4s" repeatCount="indefinite" />
      </text>
      <Bubble x={1150} y={360} text={on ? 'I see the light! ⚓' : 'Where is the shore?'} w={320} right />
    </Frame>
  )
}
