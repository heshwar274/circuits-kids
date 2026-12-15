import { useState } from 'react'
import { Btn } from './CodeScenes'
import type { InteractProps } from './InteractiveScenes'
import { Bar, Label, Lamp, Row, Slider, Svg, useFrames } from './MagnetParts'
import { INK } from './sceneGeometry'

// ======================================================================
// 🧲 Magnet moments: one small magnet scene in every chapter.
// (Chapter 1 uses the wire and compass from MagnetScenes.tsx.)
// ======================================================================

// Chapter 2: a coil and a magnet make sound
export function MagSpeakerScene() {
  const beat = { dur: '0.35s', repeatCount: 'indefinite' }
  return (
    <Svg label="Inside a speaker: a coil moves next to a magnet and pushes the air">
      <Bar x={70} y={85} length={64} width={46} />
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx={114 + i * 8} cy="85" rx="5" ry="22" fill="none" stroke="#b45309" strokeWidth="4">
          <animate attributeName="cx" values={`${112 + i * 8};${118 + i * 8};${112 + i * 8}`} {...beat} />
        </ellipse>
      ))}
      <g>
        <path d="M 152 70 L 188 34 V 136 L 152 100 Z" fill="#475569" stroke={INK} strokeWidth="2.5" />
        <animateTransform attributeName="transform" type="translate" values="-3 0;3 0;-3 0" {...beat} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${205 + i * 22} ${60 - i * 8} q 18 ${25 + i * 8} 0 ${50 + i * 16}`} fill="none" stroke="#0ea5e9" strokeWidth="5" strokeLinecap="round">
          <animate attributeName="opacity" values="0;1;0" dur="1s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
        </path>
      ))}
      <Label x={70} y={128}>
        magnet
      </Label>
      <Label x={130} y={128}>
        coil
      </Label>
      <Label x={190} y={156}>
        cone pushes the air
      </Label>
    </Svg>
  )
}

// Chapter 3: a magnet on a bicycle wheel passes a magnet switch
const TURN_MS = 800 // one turn of the wheel = 2 metres, so 9 km/h
export function MagBikeScene() {
  const [angle, setAngle] = useState(0) // how far it has turned altogether
  useFrames((dt) => setAngle(angle + (dt * 360_000) / TURN_MS))
  const turns = Math.floor(angle / 360)
  const near = angle > 340 && (angle % 360 < 25 || angle % 360 > 340)
  return (
    <Svg label="A bicycle wheel with a magnet that passes a magnet switch">
      <circle cx="85" cy="85" r="66" fill="none" stroke={INK} strokeWidth="8" />
      <g transform={`rotate(${angle % 360} 85 85)`}>
        {[0, 45, 90, 135].map((r) => (
          <line key={r} x1="23" x2="147" y1="85" y2="85" stroke="#94a3b8" strokeWidth="2" transform={`rotate(${r} 85 85)`} />
        ))}
        <rect x="114" y="78" width="22" height="14" rx="3" fill="#dc2626" stroke={INK} strokeWidth="2" />
      </g>
      <rect x="156" y="74" width="26" height="22" rx="4" fill={near ? '#22c55e' : '#e2e8f0'} stroke={INK} strokeWidth="2.5" />
      <Label x={169} y={66} size={11}>
        switch
      </Label>
      <Label x={240} y={46}>
        pin 2 reads
      </Label>
      <Label x={240} y={68} size={18} fill={near ? '#047857' : '#475569'}>
        {near ? 'LOW' : 'HIGH'}
      </Label>
      <Label x={240} y={104}>
        turns = {turns}
      </Label>
      <Label x={240} y={124}>
        distance = {turns * 2} m
      </Label>
      <Label x={240} y={144} fill="#047857">
        speed = 9 km/h
      </Label>
    </Svg>
  )
}

// Chapter 4: code lifts and drops a car
export function MagCodeCraneScene({ waiting, onDone }: InteractProps) {
  const [on, setOn] = useState(false)
  const [x, setX] = useState(80)
  const run = (high: boolean) => {
    if (high === on) return
    setOn(high)
    if (high) setX(x === 80 ? 200 : 80) // it carries the car to the other side
    else onDone()
  }
  const move = 'transform 0.9s ease-in-out'
  return (
    <div className="w-full">
      <Svg label={on ? 'The electromagnet holds the car' : 'The car is on the ground'}>
        <rect y="152" width="300" height="18" fill="#a8a29e" />
        <rect x="10" y="6" width="280" height="8" fill="#f59e0b" stroke={INK} strokeWidth="2" />
        <g style={{ transform: `translate(${x}px, ${on ? 0 : 48}px)`, transition: move }}>
          <line y1="-34" y2="64" stroke={INK} strokeWidth="3" />
          <rect x="-24" y="64" width="48" height="15" rx="4" fill={on ? '#dc2626' : '#64748b'} stroke={INK} strokeWidth="2.5" />
        </g>
        <g style={{ transform: `translate(${x}px, ${on ? 91 : 139}px)`, transition: move }}>
          <text fontSize="40" textAnchor="middle" dominantBaseline="central">
            🚗
          </text>
        </g>
        <rect x="55" y="22" width="190" height="20" rx="10" fill="white" opacity="0.92" />
        <Label x={150} y={36} size={13} fill={on ? '#b91c1c' : '#475569'}>
          pin 8 = {on ? 'HIGH: magnet on' : 'LOW: magnet off'}
        </Label>
      </Svg>
      <Row>
        {[true, false].map((high) => (
          <button
            key={String(high)}
            onClick={() => run(high)}
            className={`rounded-xl px-3 py-2 font-mono text-sm font-bold ring-2 ${on === high ? 'bg-slate-800 text-white ring-slate-800' : `bg-white text-slate-800 ring-amber-400 ${waiting ? 'animate-pulse' : ''}`}`}
          >
            digitalWrite(8, {high ? 'HIGH' : 'LOW'});
          </button>
        ))}
      </Row>
    </div>
  )
}

// Chapter 5: the little motor and the gears inside a servo
function Gear({ cx, cy, r, teeth, values }: { cx: number; cy: number; r: number; teeth: number; values: string }) {
  return (
    <g>
      {Array.from({ length: teeth }, (_, i) => (
        <rect key={i} x={cx - 3} y={cy - r - 5} width="6" height="9" fill="#f59e0b" stroke={INK} strokeWidth="1" transform={`rotate(${(i * 360) / teeth} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#fbbf24" stroke={INK} strokeWidth="2" />
      <line x1={cx} y1={cy} x2={cx} y2={cy - r + 4} stroke={INK} strokeWidth="3" />
      <animateTransform attributeName="transform" type="rotate" values={values} dur="5s" repeatCount="indefinite" />
    </g>
  )
}
export function MagServoScene() {
  return (
    <Svg label="Inside a servo: magnets and a coil turn fast, gears make it slow and strong">
      <rect x="12" y="38" width="276" height="104" rx="10" fill="#dbeafe" stroke={INK} strokeWidth="2.5" />
      <rect x="20" y="58" width="20" height="56" rx="3" fill="#dc2626" stroke={INK} strokeWidth="2" />
      <rect x="90" y="58" width="20" height="56" rx="3" fill="#2563eb" stroke={INK} strokeWidth="2" />
      <g>
        <rect x="47" y="79" width="36" height="14" rx="3" fill="#b45309" stroke={INK} strokeWidth="2" />
        <animateTransform attributeName="transform" type="rotate" values="0 65 86;1440 65 86;0 65 86" dur="5s" repeatCount="indefinite" />
      </g>
      <Label x={30} y={91} size={14} fill="white">
        N
      </Label>
      <Label x={100} y={91} size={14} fill="white">
        S
      </Label>
      <Gear cx={137} cy={86} r={13} teeth={8} values="0 137 86;-480 137 86;0 137 86" />
      <Gear cx={192} cy={86} r={34} teeth={21} values="0 192 86;180 192 86;0 192 86" />
      <g>
        <rect x="186" y="20" width="12" height="66" rx="6" fill="white" stroke={INK} strokeWidth="2.5" />
        <animateTransform attributeName="transform" type="rotate" values="0 192 86;180 192 86;0 192 86" dur="5s" repeatCount="indefinite" />
      </g>
      <Label x={65} y={133}>
        magnets + coil
      </Label>
      <Label x={137} y={62}>
        gears
      </Label>
      <Label x={150} y={160}>
        fast and weak ➜ slow and strong
      </Label>
    </Svg>
  )
}

// Chapter 6: the two strips inside a magnet switch
export function MagReedScene({ waiting, onDone }: InteractProps) {
  const [far, setFar] = useState(10)
  const closed = far <= 3
  const bend = closed ? 2 : 6
  return (
    <div className="w-full">
      <Svg label={closed ? 'The magnet is near: the strips touch' : 'The magnet is far away: the strips are apart'}>
        <path d="M 80 60 H 30 V 20 H 270 V 60 H 220" fill="none" stroke={closed ? '#facc15' : '#86efac'} strokeWidth="5" />
        <Lamp x={150} y={20} level={closed ? 1 : 0} />
        <rect x="80" y="44" width="140" height="32" rx="16" fill="#e0f2fe" stroke="#64748b" strokeWidth="2.5" />
        <path d={`M 80 60 H 110 L 160 ${60 - bend}`} fill="none" stroke="#475569" strokeWidth="4" />
        <path d={`M 220 60 H 190 L 140 ${60 + bend}`} fill="none" stroke="#475569" strokeWidth="4" />
        <g style={{ transition: 'transform 0.15s', transform: `translateY(${far * 6}px)` }}>
          <Bar x={150} y={84} length={90} width={20} />
        </g>
      </Svg>
      <Slider
        label="🧲 near"
        min={1}
        max={10}
        value={far}
        glow={waiting && !closed}
        onChange={(v) => {
          setFar(v)
          if (v <= 3 && far > 3) onDone()
        }}
      />
    </div>
  )
}

// Chapter 7: the same machine drives the car and charges it
export function MagRegenScene({ waiting, onDone }: InteractProps) {
  const [mode, setMode] = useState<'stop' | 'drive' | 'brake'>('stop')
  const [speed, setSpeed] = useState(0)
  const [charge, setCharge] = useState(80)
  const [road, setRoad] = useState(0)
  useFrames((dt) => {
    if (mode === 'stop') return
    const s = mode === 'drive' ? Math.min(60, speed + 25 * dt) : Math.max(0, speed - 20 * dt)
    setSpeed(s)
    setRoad((road + s * 3 * dt) % 40)
    // braking gives back a part of what driving took, never all of it
    setCharge(mode === 'drive' ? Math.max(20, charge - s * 0.05 * dt) : Math.min(100, charge + s * 0.02 * dt))
    if (s === 0) setMode('stop')
  })
  const flow = mode === 'drive' ? 'battery ➜ motor ➜ wheels' : mode === 'brake' ? 'wheels ➜ generator ➜ battery' : 'Press Drive'
  return (
    <div className="w-full">
      <Svg label={`An electric car: ${mode}`}>
        <rect y="118" width="300" height="34" fill="#475569" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={i * 40 - road} y="133" width="20" height="4" fill="white" />
        ))}
        <g transform="translate(90 100) scale(-1 1)">
          <text fontSize="56" textAnchor="middle" dominantBaseline="central">
            🚗
          </text>
        </g>
        <rect x="180" y="48" width="90" height="30" rx="5" fill="white" stroke={INK} strokeWidth="2.5" />
        <rect x="271" y="57" width="6" height="12" fill={INK} />
        <rect x="183" y="51" width={84 * (charge / 100)} height="24" rx="3" fill={mode === 'brake' ? '#22c55e' : '#a3e635'} />
        <Label x={225} y={68} size={13}>
          {charge.toFixed(1)} %
        </Label>
        <Label x={225} y={100} size={14}>
          {Math.round(speed)} km/h
        </Label>
        <Label x={150} y={26} size={14} fill={mode === 'brake' ? '#047857' : '#1d4ed8'}>
          {flow}
        </Label>
      </Svg>
      <Row>
        <Btn pulse={waiting && speed < 10} onClick={() => setMode('drive')}>
          ▶ Drive
        </Btn>
        <Btn
          pulse={waiting && speed >= 10}
          onClick={() => {
            if (speed < 5) return
            setMode('brake')
            onDone()
          }}
        >
          🛑 Brake
        </Btn>
      </Row>
    </div>
  )
}

// Chapter 8: a radio wave = an electric and a magnetic field travelling together
const STEPS = Array.from({ length: 51 }, (_, i) => i)
export function MagWaveScene() {
  const [t, setT] = useState(0)
  useFrames((dt) => setT((t + dt * 0.6) % 1))
  const wave = (i: number) => Math.sin((i / 25 - t) * 2 * Math.PI)
  const at = (i: number) => 50 + i * 4.4
  // electric: up and down; magnetic: towards us and away (drawn slanted)
  const e = (i: number): [number, number] => [at(i), 85 - wave(i) * 42]
  const m = (i: number): [number, number] => [at(i) - wave(i) * 22, 85 + wave(i) * 22]
  const line = (f: (i: number) => [number, number]) => STEPS.map((i) => f(i).map((v) => v.toFixed(1)).join(',')).join(' ')
  return (
    <Svg label="A radio wave: an electric field and a magnetic field move together">
      <line x1="40" x2="285" y1="85" y2="85" stroke="#94a3b8" strokeWidth="2" />
      <polygon points="294,85 283,80 283,90" fill="#94a3b8" />
      {STEPS.filter((i) => i % 2 === 0).map((i) => (
        <g key={i} strokeWidth="1.5" opacity="0.5">
          <line x1={at(i)} y1="85" x2={m(i)[0]} y2={m(i)[1]} stroke="#2563eb" />
          <line x1={at(i)} y1="85" x2={e(i)[0]} y2={e(i)[1]} stroke="#ea580c" />
        </g>
      ))}
      <polyline points={line(m)} fill="none" stroke="#2563eb" strokeWidth="3" />
      <polyline points={line(e)} fill="none" stroke="#ea580c" strokeWidth="3" />
      <text x="24" y="85" fontSize="28" textAnchor="middle" dominantBaseline="central">
        📡
      </text>
      <Label x={90} y={22} size={13} fill="#c2410c">
        ⚡ electric field
      </Label>
      <Label x={215} y={22} size={13} fill="#1d4ed8">
        🧲 magnetic field
      </Label>
      <Label x={150} y={160}>
        both travel at the speed of light
      </Label>
    </Svg>
  )
}
