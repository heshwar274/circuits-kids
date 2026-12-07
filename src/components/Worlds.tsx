import type { ReactElement } from 'react'
import { DoorBackdrop, DoorProps, GreenhouseBackdrop, GreenhouseProps, HouseBackdrop, HouseProps, KitchenBackdrop, KitchenProps, MuseumBackdrop, MuseumProps, ParkBackdrop, ParkProps } from './Worlds2'
import { FactoryBackdrop, FactoryProps, GarageBackdrop, GarageProps, GardenBackdrop, GateBackdrop, LivingBackdrop, LivingProps, NightBackdrop, NightProps, SeaBackdrop, StreetBackdrop, StreetProps, TrackBackdrop, TrackProps } from './Worlds3'
import { Bubble, Cloud, Frame, SpinUp, Stars, Sun, TapRing } from './worldKit'
import RealParts from './RealParts'
import { clamp01, mix } from '../worlds'

// Real-life worlds drawn behind the board. A sensor mission happens in a place
// (a farm, a bedroom…) that reacts live to the sensor and to the outputs.
//
//   <WorldBackdrop> the picture itself, behind the parts (faded while building)
//   <WorldProps>    the few things you can tap in the world (sun, rain cloud…)
//
// Both draw in a 1600 × 900 picture that fills the board, keeping the ground
// at the bottom. Important things stay between x 200 … 1400 so narrow screens
// still show them.

import type { WorldAction, WorldKind, WorldLive } from '../worlds'

// ======================================================================
// 🌾 FARM: the soil sensor's world
// ======================================================================

// one crop plant; health 0 (dry, drooping, brown) … 1 (green, standing tall, with fruit)
function Crop({ x, y, health, s = 1, kind }: { x: number; y: number; health: number; s?: number; kind: 'tomato' | 'corn' | 'lettuce' }) {
  const h = clamp01(health)
  const leaf = mix('#b45309', '#16a34a', h)
  const leafDark = mix('#78350f', '#166534', h)
  const lean = (1 - h) * 38 // degrees the plant droops
  const height = (kind === 'corn' ? 120 : kind === 'tomato' ? 90 : 40) * (0.7 + h * 0.3)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="4" rx="34" ry="8" fill="#000" opacity="0.15" />
      <g transform={`rotate(${lean * (x % 2 ? 1 : -1)} 0 0)`}>
        {kind === 'lettuce' ? (
          <g>
            {[-28, -14, 0, 14, 28].map((dx, i) => (
              <ellipse key={i} cx={dx * 0.8} cy={-height / 2 + Math.abs(dx) * 0.3} rx="18" ry={height / 2} transform={`rotate(${dx * 1.4} ${dx * 0.8} 0)`} fill={i % 2 ? leaf : leafDark} stroke="#14532d" strokeWidth="3" opacity={0.95} />
            ))}
          </g>
        ) : (
          <g>
            <path d={`M 0 0 Q ${4 + lean * 0.6} ${-height * 0.5} ${lean * 0.9} ${-height}`} fill="none" stroke={leafDark} strokeWidth="8" strokeLinecap="round" />
            {[0.3, 0.55, 0.8].map((f, i) => {
              const ly = -height * f
              const lx = lean * 0.9 * f
              const droop = 25 + (1 - h) * 50
              return (
                <g key={i}>
                  <ellipse cx={lx - 26} cy={ly} rx="28" ry="10" fill={leaf} stroke="#14532d" strokeWidth="3" transform={`rotate(${-20 + droop * 0.6} ${lx} ${ly})`} />
                  <ellipse cx={lx + 26} cy={ly} rx="28" ry="10" fill={leaf} stroke="#14532d" strokeWidth="3" transform={`rotate(${20 - droop * 0.6} ${lx} ${ly})`} />
                </g>
              )
            })}
            {kind === 'corn' && (
              <g opacity={clamp01((h - 0.5) * 2.5)}>
                <ellipse cx={lean * 0.6 + 14} cy={-height * 0.62} rx="10" ry="24" fill="#facc15" stroke="#a16207" strokeWidth="3" />
                <path d={`M ${lean * 0.9} ${-height} l -8 -22 M ${lean * 0.9} ${-height} l 8 -22 M ${lean * 0.9} ${-height} l 0 -26`} stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}
            {kind === 'tomato' && (
              <g opacity={clamp01((h - 0.55) * 2.5)}>
                <circle cx={lean * 0.5 - 16} cy={-height * 0.42} r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
                <circle cx={lean * 0.7 + 18} cy={-height * 0.66} r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
                <circle cx={lean * 0.4 + 8} cy={-height * 0.3} r="9" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
              </g>
            )}
          </g>
        )}
      </g>
    </g>
  )
}

function FarmBackdrop({ live }: { live: WorldLive }) {
  const m = clamp01(live.room.moisture)
  const dry = clamp01((0.3 - m) / 0.3) // 0 … 1, how cracked the soil is
  const health = clamp01((m - 0.12) / 0.45)
  const soil = mix('#e2b979', '#5a3a1e', m)
  const soilLine = mix('#c89a5b', '#3f2814', m)
  const grass = mix('#d9c26a', '#4ade80', health)
  const grassFar = mix('#e7d58f', '#86efac', health)
  const skyTop = live.night ? '#0b1026' : mix('#7dd3fc', '#fbbf24', dry * 0.55)
  const skyBottom = live.night ? '#312e81' : mix('#e0f2fe', '#fef3c7', dry)
  const rows = [
    { y: 720, kind: 'lettuce' as const, s: 0.8 },
    { y: 800, kind: 'tomato' as const, s: 0.95 },
    { y: 885, kind: 'corn' as const, s: 1.05 },
  ]
  const farmerSays =
    m > 0.92 ? 'Too much water! 💦' : m < 0.3 ? 'My plants are thirsty! 😟' : m < 0.5 ? 'Getting dry…' : 'Happy plants! 😄'
  return (
    <Frame>
      <defs>
        <linearGradient id="farm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id="farm-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mix(soil, '#ffffff', 0.12)} />
          <stop offset="100%" stopColor={soil} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#farm-sky)" />
      {live.night && <Stars />}
      {live.night && <circle cx="1150" cy="200" r="52" fill="#fef9c3" />}

      {/* drifting clouds far away */}
      {!live.night && (
        <g opacity="0.85">
          <g>
            <Cloud cx={760} cy={120} s={0.55} />
            <animateTransform attributeName="transform" type="translate" values="-60 0; 60 0; -60 0" dur="40s" repeatCount="indefinite" />
          </g>
          <g>
            <Cloud cx={1020} cy={230} s={0.4} />
            <animateTransform attributeName="transform" type="translate" values="40 0; -50 0; 40 0" dur="34s" repeatCount="indefinite" />
          </g>
        </g>
      )}

      {/* heat shimmer on very dry days */}
      {!live.night && dry > 0 && (
        <g opacity={dry * 0.5} fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round">
          {[480, 760, 1040].map((x) => (
            <path key={x} d={`M ${x} 520 q 15 -20 0 -40 q -15 -20 0 -40`}>
              <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${(x % 7) * 0.2}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      )}

      {/* hills */}
      <path d="M 0 560 Q 260 420 560 520 Q 820 600 1080 480 Q 1340 380 1600 500 L 1600 900 L 0 900 Z" fill={grassFar} />
      <path d="M 0 620 Q 300 520 640 600 Q 980 670 1300 560 Q 1480 510 1600 560 L 1600 900 L 0 900 Z" fill={grass} />

      {/* barn + silo */}
      <g transform="translate(180 455)">
        <rect x="150" y="20" width="56" height="150" rx="8" fill="#cbd5e1" stroke="#475569" strokeWidth="5" />
        <path d="M 150 26 Q 178 -14 206 26 Z" fill="#94a3b8" stroke="#475569" strokeWidth="5" />
        <path d="M 0 70 L 70 10 L 140 70 L 140 170 L 0 170 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="6" strokeLinejoin="round" />
        <path d="M -10 74 L 70 2 L 150 74" fill="none" stroke="#f8fafc" strokeWidth="10" strokeLinecap="round" />
        <rect x="40" y="100" width="60" height="70" fill="#7f1d1d" stroke="#f8fafc" strokeWidth="5" />
        <path d="M 40 100 L 100 170 M 100 100 L 40 170" stroke="#f8fafc" strokeWidth="5" />
        <rect x="58" y="44" width="24" height="22" fill="#fde68a" stroke="#f8fafc" strokeWidth="4" />
      </g>

      {/* windmill */}
      <g transform="translate(1440 420)">
        <path d="M -16 200 L -6 0 L 6 0 L 16 200 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="5" />
        <g>
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x="-8" y="-86" width="16" height="80" rx="4" fill="#f8fafc" stroke="#475569" strokeWidth="4" transform={`rotate(${a})`} />
          ))}
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite" additive="sum" />
        </g>
        <circle r="10" fill="#475569" />
      </g>

      {/* fence */}
      <g stroke="#92400e" strokeWidth="6" strokeLinecap="round">
        <line x1="0" y1="640" x2="1600" y2="640" />
        <line x1="0" y1="664" x2="1600" y2="664" />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={i * 80} y1="622" x2={i * 80} y2="682" />
        ))}
      </g>

      {/* the field */}
      <path d="M 0 680 Q 800 660 1600 680 L 1600 900 L 0 900 Z" fill="url(#farm-soil)" />
      {[715, 795, 880].map((y) => (
        <path key={y} d={`M 0 ${y + 8} Q 800 ${y - 8} 1600 ${y + 8}`} fill="none" stroke={soilLine} strokeWidth="14" strokeLinecap="round" opacity="0.7" />
      ))}
      {/* cracks when the soil is dry */}
      <g opacity={dry} fill="none" stroke="#8a5a2b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {[300, 520, 760, 980, 1200, 1420].map((x, i) => (
          <path key={x} d={`M ${x} ${700 + (i % 3) * 60} l 20 18 l -10 22 l 26 14 m -36 -36 l -24 10 l -8 22`} />
        ))}
      </g>
      {/* puddles when it is very wet */}
      <g opacity={clamp01((m - 0.75) * 4)} fill="#7dd3fc" stroke="#38bdf8" strokeWidth="3">
        <ellipse cx="380" cy="760" rx="50" ry="10" />
        <ellipse cx="1130" cy="840" rx="64" ry="12" />
        <ellipse cx="760" cy="742" rx="40" ry="8" />
      </g>

      {/* irrigation pipe from the water tank */}
      <g>
        <rect x="1330" y="540" width="120" height="110" rx="16" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="6" />
        <rect x="1330" y={540 + 110 - 70} width="120" height="70" rx="12" fill="#0ea5e9" opacity="0.7" />
        <text x="1390" y="600" fontSize="26" fontWeight="900" textAnchor="middle" fill="white">H₂O</text>
        <path d="M 1345 650 L 1335 690 M 1435 650 L 1445 690" stroke="#0c4a6e" strokeWidth="6" strokeLinecap="round" />
        <path d="M 1330 640 L 1290 640 L 1290 672 L 400 672" fill="none" stroke="#475569" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="1290" cy="640" r="18" fill={live.pumping ? '#22c55e' : '#64748b'} stroke="#1e293b" strokeWidth="5" />
        <text x="1290" y="648" fontSize="20" textAnchor="middle">⚙️</text>
        {[480, 700, 920, 1140].map((x) => (
          <g key={x}>
            <rect x={x - 8} y="652" width="16" height="22" rx="4" fill="#334155" />
            {live.pumping &&
              [-1, 1].map((d) => (
                <g key={d}>
                  <path d={`M ${x} 652 q ${d * 50} -70 ${d * 100} 30`} fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 14">
                    <animate attributeName="stroke-dashoffset" from="48" to="0" dur="0.5s" repeatCount="indefinite" />
                  </path>
                  <circle cx={x + d * 100} cy="690" r="5" fill="#7dd3fc">
                    <animate attributeName="r" values="3;9;3" dur="0.6s" repeatCount="indefinite" />
                  </circle>
                </g>
              ))}
          </g>
        ))}
      </g>

      {/* crops */}
      {rows.map((row, r) =>
        Array.from({ length: 8 }, (_, i) => {
          const x = 330 + i * 125 + (r % 2) * 50
          return <Crop key={`${r}-${i}`} x={x} y={row.y} s={row.s} kind={row.kind} health={health - ((i * 7 + r * 3) % 5) * 0.03} />
        }),
      )}

      {/* the soil sensor, stuck in the ground */}
      {live.types.includes('soil') && <g transform="translate(400 735)">
        <path d="M -10 0 L -10 50 L -4 62 L 2 50 L 2 0 M 18 0 L 18 50 L 24 62 L 30 50 L 30 0" fill="#d4d4d8" stroke="#52525b" strokeWidth="4" strokeLinejoin="round" />
        <rect x="-22" y="-46" width="64" height="50" rx="8" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="5" />
        <circle cx="30" cy="-34" r="7" fill={live.sensorOn ? '#ef4444' : '#7f1d1d'} />
        {live.sensorOn && <circle cx="30" cy="-34" r="14" fill="#f87171" opacity="0.4" />}
        <path d="M 10 -46 C 10 -90 -60 -80 -80 -120" fill="none" stroke="#f97316" strokeWidth="5" strokeLinecap="round" />
        <path d="M 4 -46 C 4 -96 -70 -88 -92 -126" fill="none" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
      </g>}

      {/* wooden sign: the soil reading */}
      <g transform="translate(1000 520)">
        <rect x="40" y="70" width="12" height="80" fill="#78350f" />
        <rect x="-10" y="0" width="150" height="84" rx="10" fill="#d97706" stroke="#78350f" strokeWidth="6" />
        <text x="65" y="32" fontSize="22" fontWeight="900" textAnchor="middle" fill="#451a03">SOIL 💧</text>
        <rect x="8" y="46" width="114" height="20" rx="10" fill="#451a03" />
        <rect x="10" y="48" width={110 * m} height="16" rx="8" fill={m < 0.3 ? '#ef4444' : m > 0.9 ? '#3b82f6' : '#22c55e'} />
      </g>

      {/* the farmer */}
      <g transform="translate(1180 820)">
        <text x="0" y="0" fontSize="90" textAnchor="middle">👨‍🌾</text>
        <animateTransform attributeName="transform" type="translate" values="1180 820; 1180 812; 1180 820" dur="1.6s" repeatCount="indefinite" />
      </g>
      <Bubble x={860} y={740} text={farmerSays} w={330} right />

      {/* butterflies and bees when the plants are happy */}
      {health > 0.75 && !live.night && (
        <g fontSize="34">
          <text x="600" y="600">
            🦋
            <animateMotion dur="9s" repeatCount="indefinite" path="M 0 0 C 120 -80 260 40 380 -30 C 260 -120 100 40 0 0" />
          </text>
          <text x="900" y="640">
            🐝
            <animateMotion dur="7s" repeatCount="indefinite" path="M 0 0 C -80 -60 -160 20 -220 -20 C -120 -90 -60 30 0 0" />
          </text>
        </g>
      )}

      {/* night: everything a bit darker */}
      {live.night && <rect width="1600" height="900" fill="#0b1026" opacity="0.35" />}
    </Frame>
  )
}

function FarmProps({ live, onAct }: { live: WorldLive; onAct: (a: WorldAction) => void }) {
  if (!live.types.includes('soil')) return null // rain and sun only matter to a soil sensor
  return (
    <Frame interactive>
      {/* the rain cloud: tap to make it rain */}
      <g style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onAct('rain') }}>
        <title>Tap to make it rain</title>
        {live.raining && (
          <g stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" opacity="0.85" style={{ pointerEvents: 'none' }}>
            {Array.from({ length: 34 }, (_, i) => {
              const x = 300 + i * 34
              return (
                <line key={i} x1={x} y1="370" x2={x - 14} y2="404">
                  <animateTransform attributeName="transform" type="translate" values={`0 0; -40 380`} dur={`${0.7 + (i % 5) * 0.08}s`} begin={`${(i % 7) * 0.1}s`} repeatCount="indefinite" />
                </line>
              )
            })}
          </g>
        )}
        {!live.raining && <TapRing cx={480} cy={305} r={110} />}
        <Cloud cx={480} cy={335} s={1} fill={live.raining ? '#94a3b8' : '#ffffff'} stroke={live.raining ? '#475569' : '#94a3b8'} />
        <text x="480" y="325" fontSize="34" fontWeight="900" textAnchor="middle" fill={live.raining ? 'white' : '#0284c7'}>
          {live.raining ? '🌧️ Raining!' : '🌧️ Rain'}
        </text>
      </g>

      {/* the sun: tap for a hot, dry spell */}
      {!live.night && (
        <g style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onAct('sun') }}>
          <title>Tap for a hot, dry day</title>
          <TapRing cx={1150} cy={290} r={105} />
          <Sun cx={1150} cy={290} r={58} glow={1 - live.room.moisture} />
          <text x="1150" y="412" fontSize="26" fontWeight="900" textAnchor="middle" fill="#b45309">☀️ Dry it</text>
        </g>
      )}
    </Frame>
  )
}

// ======================================================================
// 🛏️ BEDROOM: the temperature sensor's world
// ======================================================================

function RoomBackdrop({ live }: { live: WorldLive }) {
  const has = (k: string) => live.types.includes(k)
  const feelsTemp = has('temp') // hot and cold only matter with a temperature sensor
  const t = feelsTemp ? live.room.temp : 22
  const hot = clamp01((t - 26) / 12) // 0 … 1
  const cold = clamp01((16 - t) / 12) // 0 … 1
  const wall = mix(mix('#fef3c7', '#fdba74', hot), '#bfdbfe', cold)
  const wallDark = mix(wall, '#000000', 0.12)
  const outsideTop = live.night ? '#0b1026' : t >= 30 ? '#f59e0b' : t <= 12 ? '#94a3b8' : '#38bdf8'
  const outsideBottom = live.night ? '#312e81' : t >= 30 ? '#fde68a' : t <= 12 ? '#e2e8f0' : '#bae6fd'
  const fanOn = live.fan > 0.05
  const lampOn = live.lights.length > 0
  const dark = live.night && !lampOn
  const face = dark ? '😟' : t >= 30 ? (fanOn ? '😌' : '🥵') : t >= 27 ? '😅' : t <= 12 ? '🥶' : t <= 17 ? '😬' : '😊'
  const says = feelsTemp
    ? t >= 30 ? (fanOn ? 'Ahh, nice breeze! 🌬️' : 'Sooo hot! Turn on the fan!') : t <= 12 ? 'Brrr! So cold! 🧣' : t >= 27 ? 'Getting warm…' : live.room.motion ? 'Hi! 👋' : 'Just right! 😌'
    : dark ? 'It is so dark… turn on the light!' : live.night ? 'Thanks for the light! 😊' : fanOn ? 'Nice breeze! 🌬️' : live.room.motion ? 'Hi! 👋' : 'Hello! 😊'
  const mercury = clamp01(t / 45)
  const lampColor = live.lights[0]
  const SLOW = { transition: 'fill 0.5s, opacity 0.5s, transform 0.8s' } // things change gently, not in a blink
  return (
    <Frame>
      <defs>
        <linearGradient id="room-out" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={outsideTop} />
          <stop offset="100%" stopColor={outsideBottom} />
        </linearGradient>
        <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wall} />
          <stop offset="100%" stopColor={wallDark} />
        </linearGradient>
        <radialGradient id="room-lamp">
          <stop offset="0%" stopColor={lampColor ?? '#fef9c3'} stopOpacity="0.85" />
          <stop offset="100%" stopColor={lampColor ?? '#fef9c3'} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="room-heat" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0" />
          <stop offset="100%" stopColor="#ea580c" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id="room-frost" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.95" />
        </radialGradient>
      </defs>

      {/* wall with soft stripes */}
      <rect width="1600" height="900" fill="url(#room-wall)" />
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={i * 80} y="0" width="40" height="720" fill="#ffffff" opacity="0.12" />
      ))}

      {/* window with the weather outside */}
      <g transform="translate(-110 0)">
        <rect x="1060" y="110" width="380" height="330" rx="10" fill="url(#room-out)" />
        {live.night && (
          <g>
            <circle cx="1340" cy="190" r="34" fill="#fef9c3" />
            <circle cx="1120" cy="160" r="3" fill="#fef9c3" />
            <circle cx="1200" cy="240" r="3" fill="#fef9c3" />
          </g>
        )}
        {!live.night && t >= 30 && (
          <g fill="none" stroke="#fff7ed" strokeWidth="4" strokeLinecap="round" opacity="0.8">
            {[1120, 1220, 1320].map((x) => (
              <path key={x} d={`M ${x} 420 q 12 -18 0 -36 q -12 -18 0 -36`}>
                <animate attributeName="opacity" values="0;1;0" dur="2s" begin={`${(x % 3) * 0.3}s`} repeatCount="indefinite" />
              </path>
            ))}
          </g>
        )}
        {t <= 12 && (
          <g fill="white">
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={i} cx={1080 + ((i * 53) % 340)} cy="110" r={4 + (i % 3)}>
                <animateTransform attributeName="transform" type="translate" values="0 0; -20 330" dur={`${3 + (i % 4) * 0.6}s`} begin={`${(i % 5) * 0.5}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}
        {/* trees and houses outside */}
        <path d="M 1060 400 Q 1150 360 1250 390 Q 1350 410 1440 380 L 1440 440 L 1060 440 Z" fill={t <= 12 ? '#f1f5f9' : mix('#4ade80', '#ca8a04', hot)} />
        <rect x="1060" y="110" width="380" height="330" rx="10" fill="none" stroke="#f8fafc" strokeWidth="18" />
        <line x1="1250" y1="110" x2="1250" y2="440" stroke="#f8fafc" strokeWidth="12" />
        <line x1="1060" y1="275" x2="1440" y2="275" stroke="#f8fafc" strokeWidth="12" />
        {/* curtains */}
        <path d="M 1030 90 L 1100 90 Q 1080 260 1110 470 L 1030 470 Z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="5" />
        <path d="M 1470 90 L 1400 90 Q 1420 260 1390 470 L 1470 470 Z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="5" />
        <rect x="1010" y="78" width="480" height="18" rx="9" fill="#78350f" />
        <rect x="1040" y="440" width="420" height="22" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" />
      </g>

      {/* ceiling lamp: glows when an LED is on */}
      <g>
        <line x1="760" y1="0" x2="760" y2="70" stroke="#334155" strokeWidth="5" />
        <circle cx="760" cy="110" r="230" fill="url(#room-lamp)" style={{ ...SLOW, opacity: lampColor ? 0.35 + 0.65 * clamp01(live.lightLevel) : 0 }} />
        <path d="M 710 70 L 810 70 L 840 120 L 680 120 Z" style={{ ...SLOW, fill: lampColor ? '#fde68a' : '#e2e8f0' }} stroke="#334155" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="760" cy="126" r="14" style={{ ...SLOW, fill: lampColor ?? '#cbd5e1' }} stroke="#334155" strokeWidth="4" />
      </g>

      {/* big wall thermometer (temperature sensor only) */}
      {feelsTemp && <g transform="translate(300 140)">
        <rect x="-60" y="-30" width="120" height="440" rx="30" fill="white" stroke="#334155" strokeWidth="6" />
        <rect x="-14" y="10" width="28" height="300" rx="14" fill="#f1f5f9" stroke="#334155" strokeWidth="4" />
        <rect
          x="-9"
          y="10"
          width="18"
          height="310"
          rx="9"
          style={{ ...SLOW, fill: mix('#3b82f6', '#ef4444', clamp01(t / 35)), transform: `scaleY(${(300 * mercury + 10) / 310})`, transformBox: 'fill-box', transformOrigin: 'bottom' }}
        />
        <circle cx="0" cy="340" r="30" fill={mix('#3b82f6', '#ef4444', clamp01(t / 35))} stroke="#334155" strokeWidth="5" />
        {[0, 15, 30, 45].map((v) => (
          <g key={v}>
            <line x1="18" x2="34" y1={10 + 300 * (1 - v / 45)} y2={10 + 300 * (1 - v / 45)} stroke="#334155" strokeWidth="4" />
            <text x="40" y={16 + 300 * (1 - v / 45)} fontSize="18" fontWeight="800" fill="#334155">{v}</text>
          </g>
        ))}
        <rect x="-70" y="420" width="140" height="56" rx="16" fill="#1e293b" />
        <text x="0" y="460" fontSize="34" fontWeight="900" textAnchor="middle" fill={t >= 30 ? '#fb923c' : t <= 12 ? '#7dd3fc' : '#86efac'}>
          {Math.round(t)} °C
        </text>
      </g>}

      {/* alarm siren on the wall: flashes while a buzzer buzzes */}
      {has('buzzer') && <g transform="translate(560 120)">
        <rect x="-34" y="20" width="68" height="18" rx="6" fill="#334155" />
        <path d="M -28 22 Q -28 -34 0 -34 Q 28 -34 28 22 Z" fill={live.sounding ? '#ef4444' : '#fecaca'} stroke="#7f1d1d" strokeWidth="5">
          {live.sounding && <animate attributeName="fill" values="#ef4444;#fecaca;#ef4444" dur="0.5s" repeatCount="indefinite" />}
        </path>
        {live.sounding &&
          [0, 1].map((i) => (
            <g key={i} fill="none" stroke="#ef4444" strokeWidth="6" strokeLinecap="round">
              <path d={`M ${-50 - i * 20} -30 q -14 26 0 52`} />
              <path d={`M ${50 + i * 20} -30 q 14 26 0 52`} />
              <animate attributeName="opacity" values="0;1;0" dur="0.6s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
            </g>
          ))}
      </g>}

      {/* smart screen on the wall: the LCD's text */}
      {live.lcd && (
        <g transform="translate(600 230)">
          <rect x="0" y="0" width="300" height="110" rx="14" fill="#1e293b" stroke="#0f172a" strokeWidth="6" />
          <rect x="16" y="16" width="268" height="78" rx="6" fill="#4ade80" />
          {live.lcd.map((line, i) => (
            <text key={i} x="28" y={48 + i * 32} fontSize="26" fontFamily="monospace" fontWeight="800" fill="#14532d">
              {line.slice(0, 16)}
            </text>
          ))}
        </g>
      )}

      {/* floor */}
      <rect x="0" y="720" width="1600" height="180" fill="#c2884f" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1="0" x2="1600" y1={740 + i * 20} y2={740 + i * 20} stroke="#a16b3a" strokeWidth="3" />
      ))}
      <rect x="0" y="710" width="1600" height="16" fill="#f8fafc" />
      <ellipse cx="760" cy="830" rx="300" ry="50" fill="#f472b6" opacity="0.6" />

      {/* door (someone walks in when there is motion) */}
      <g>
        {live.room.motion && (
          <g>
            <text x="200" y="700" fontSize="150">🚶</text>
            <animateTransform attributeName="transform" type="translate" values="-40 0; 0 0" dur="0.8s" fill="freeze" />
          </g>
        )}
      </g>

      {/* bed with a sleepy kid */}
      <g transform="translate(470 540)">
        <rect x="0" y="40" width="440" height="110" rx="20" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="6" />
        <rect x="-10" y="-60" width="40" height="230" rx="14" fill="#92400e" stroke="#451a03" strokeWidth="6" />
        <rect x="430" y="10" width="34" height="160" rx="12" fill="#92400e" stroke="#451a03" strokeWidth="6" />
        <rect x="40" y="10" width="110" height="50" rx="22" fill="white" stroke="#94a3b8" strokeWidth="5" />
        <path d={`M 130 ${hot > 0.3 && !fanOn ? 90 : 40} Q 280 ${hot > 0.3 && !fanOn ? 70 : 20} 430 40 L 430 120 L 130 120 Z`} fill={cold > 0.3 ? '#a78bfa' : '#fca5a5'} stroke="#7f1d1d" strokeWidth="5" />
        <text x="95" y="48" fontSize="80" textAnchor="middle">
          {face}
          {cold > 0.3 && <animateTransform attributeName="transform" type="translate" values="-3 0;3 0;-3 0" dur="0.15s" repeatCount="indefinite" />}
        </text>
        {hot > 0.3 && !fanOn &&
          [0, 1].map((i) => (
            <path key={i} d={`M ${140 + i * 16} ${-30} q 8 14 0 22 q -8 -8 0 -22`} fill="#38bdf8">
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 40" dur="1s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
            </path>
          ))}
      </g>
      <Bubble x={570} y={480} text={says} w={340} />

      {/* bedside table, with a fan on it when there is a motor */}
      <g transform="translate(1010 560)">
        <rect x="-70" y="80" width="140" height="80" rx="10" fill="#a16207" stroke="#451a03" strokeWidth="6" />
        {has('motor') && <g>
        <rect x="-8" y="0" width="16" height="84" fill="#475569" />
        <ellipse cx="0" cy="84" rx="40" ry="10" fill="#334155" />
        <circle cx="0" cy="-30" r="70" fill="#e0f2fe" stroke="#334155" strokeWidth="6" opacity="0.9" />
        <SpinUp revs={fanOn ? 0.8 + live.fan * 2.4 : 0} cx={0} cy={-30}>
          {[0, 120, 240].map((a) => (
            <ellipse key={a} cx="0" cy="-60" rx="18" ry="30" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="4" transform={`rotate(${a} 0 -30)`} />
          ))}
        </SpinUp>
        <circle cx="0" cy="-30" r="12" fill="#334155" />
        {fanOn &&
          [0, 1, 2].map((i) => (
            <path key={i} d={`M -90 ${-60 + i * 30} q -60 -14 -130 0`} fill="none" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round">
              <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>}
      </g>

      {/* the temperature sensor on the shelf */}
      {feelsTemp && <g transform="translate(1180 560)">
        <rect x="-60" y="60" width="200" height="16" rx="4" fill="#92400e" />
        <rect x="-10" y="10" width="70" height="50" rx="8" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="5" />
        <path d="M 10 10 L 10 -14 Q 25 -30 40 -14 L 40 10 Z" fill="#111827" />
        <circle cx="48" cy="22" r="6" style={{ ...SLOW, fill: live.sensorOn ? '#ef4444' : '#7f1d1d' }} />
        <circle cx="48" cy="22" r="12" fill="#f87171" style={{ ...SLOW, opacity: live.sensorOn ? 0.4 : 0 }} />
        <text x="90" y="50" fontSize="40">🌵</text>
      </g>}

      {/* heat or frost over everything */}
      {hot > 0 && <rect width="1600" height="900" fill="url(#room-heat)" opacity={hot} />}
      {cold > 0 && <rect width="1600" height="900" fill="url(#room-frost)" opacity={cold} />}
      {live.night && <rect width="1600" height="900" fill="#0b1026" pointerEvents="none" style={{ ...SLOW, opacity: lampColor ? 0.45 * (1 - clamp01(live.lightLevel)) : 0.45 }} />}
    </Frame>
  )
}

function RoomProps({ live, onAct }: { live: WorldLive; onAct: (a: WorldAction) => void }) {
  const has = (t: string) => live.types.includes(t)
  return (
    <Frame interactive>
      {/* the motion sensor (PIR) high in the corner: tap it to walk past */}
      {has('pir') && (
        <g style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onAct({ room: { motion: !live.room.motion } }) }}>
          <title>Tap: someone walks past</title>
          <rect x="870" y="0" width="70" height="18" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
          <path d="M 878 18 Q 905 66 932 18 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="4" />
          <circle cx="905" cy="34" r="5" style={{ fill: live.sensorOn && live.room.motion ? '#ef4444' : '#94a3b8', transition: 'fill 0.4s' }} />
          <TapRing cx={905} cy={30} r={44} />
        </g>
      )}
      {/* hotter / colder: only with a temperature sensor */}
      {has('temp') && (
        <>
          <g style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onAct('hotter') }}>
            <title>Tap: hotter (+5 °C)</title>
            <TapRing cx={1235} cy={190} r={62} />
            <Sun cx={1235} cy={190} r={36} glow={clamp01((live.room.temp - 20) / 20)} />
            <rect x="1190" y="248" width="90" height="34" rx="17" fill="#f97316" />
            <text x="1235" y="273" fontSize="22" fontWeight="900" textAnchor="middle" fill="white">+5 °C</text>
          </g>
          <g style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onAct('colder') }}>
            <title>Tap: colder (−5 °C)</title>
            <TapRing cx={1045} cy={190} r={62} />
            <Cloud cx={1045} cy={210} s={0.42} fill="#f1f5f9" stroke="#64748b" />
            <text x="1045" y="200" fontSize="30" textAnchor="middle">❄️</text>
            <rect x="1000" y="248" width="90" height="34" rx="17" fill="#0ea5e9" />
            <text x="1045" y="273" fontSize="22" fontWeight="900" textAnchor="middle" fill="white">−5 °C</text>
          </g>
        </>
      )}
    </Frame>
  )
}

// ======================================================================

type BackFn = (p: { live: WorldLive }) => ReactElement
type PropFn = (p: { live: WorldLive; onAct: (a: WorldAction) => void }) => ReactElement | null
const WORLDS: Record<WorldKind, [BackFn, PropFn | null]> = {
  farm: [FarmBackdrop, FarmProps],
  room: [RoomBackdrop, RoomProps],
  kitchen: [KitchenBackdrop, KitchenProps],
  house: [HouseBackdrop, HouseProps],
  door: [DoorBackdrop, DoorProps],
  museum: [MuseumBackdrop, MuseumProps],
  park: [ParkBackdrop, ParkProps],
  greenhouse: [GreenhouseBackdrop, GreenhouseProps],
  track: [TrackBackdrop, TrackProps],
  factory: [FactoryBackdrop, FactoryProps],
  livingroom: [LivingBackdrop, LivingProps],
  gate: [GateBackdrop, null],
  garden: [GardenBackdrop, null],
  street: [StreetBackdrop, StreetProps],
  garage: [GarageBackdrop, GarageProps],
  night: [NightBackdrop, NightProps],
  sea: [SeaBackdrop, null],
}

export function WorldBackdrop({ kind, live }: { kind: WorldKind; live: WorldLive }) {
  const Back = WORLDS[kind][0]
  return <Back live={live} />
}

export function WorldProps({ kind, live, onAct }: { kind: WorldKind; live: WorldLive; onAct: (a: WorldAction) => void }) {
  const Props = WORLDS[kind][1]
  return (
    <>
      {Props && <Props live={live} onAct={onAct} />}
      <RealParts kind={kind} live={live} onAct={onAct} />
    </>
  )
}
