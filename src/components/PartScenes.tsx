import { useState } from 'react'
import { INK, LOOP, VIEW } from './sceneGeometry'
import { Battery, Dots, GlowBulb, Pulse, SwitchPiece, Wire } from './ScenePieces'
import type { InteractProps } from './InteractiveScenes'

// Lesson scenes for push buttons and buzzers.

const svgClass = 'mx-auto h-48 w-full max-w-sm select-none'
const label = (x: number, y: number, text: string, size = 13, fill = '#334155') => (
  <text x={x} y={y} fontSize={size} fontWeight="bold" textAnchor="middle" fill={fill}>
    {text}
  </text>
)

// ---------- pieces ----------

// a small push button sitting on a wire at (cx, cy)
function ButtonPiece({ cx, cy, pressed }: { cx: number; cy: number; pressed: boolean }) {
  return (
    <g>
      <rect x={cx - 22} y={cy - 18} width="44" height="36" rx="7" fill="#334155" stroke={INK} strokeWidth="3" />
      {pressed && <circle cx={cx} cy={cy} r="16" fill="#4ade80" opacity="0.45" />}
      <circle cx={cx} cy={pressed ? cy + 2 : cy - 2} r={pressed ? 10 : 12} fill={pressed ? '#16a34a' : '#ef4444'} stroke={INK} strokeWidth="3" />
    </g>
  )
}

// a small round buzzer at (cx, cy), with sound waves when it buzzes
function BuzzerPiece({ cx, cy, on, flipped = false }: { cx: number; cy: number; on: boolean; flipped?: boolean }) {
  return (
    <g>
      {on &&
        [0, 1, 2].map((i) => {
          const d = 26 + i * 8
          return (
            <g key={i} fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" opacity={0}>
              <path d={`M ${cx - d} ${cy - 14} Q ${cx - d - 7} ${cy} ${cx - d} ${cy + 14}`} />
              <path d={`M ${cx + d} ${cy - 14} Q ${cx + d + 7} ${cy} ${cx + d} ${cy + 14}`} />
              <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </g>
          )
        })}
      <circle cx={cx} cy={cy} r="20" fill={INK} stroke="#111827" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="5" fill={on ? '#fbbf24' : '#0f172a'} stroke="#475569" strokeWidth="2" />
      {/* + and − marks: + is on the left (the side the battery pushes from) unless flipped */}
      <text x={flipped ? cx + 11 : cx - 11} y={cy - 5} fontSize="12" fontWeight="bold" textAnchor="middle" fill="#f87171">+</text>
      <text x={flipped ? cx - 11 : cx + 11} y={cy - 5} fontSize="13" fontWeight="bold" textAnchor="middle" fill="#cbd5e1">−</text>
    </g>
  )
}

// ---------- buttons ----------

// a switch stays where you leave it; a button springs back (animated, no tapping needed)
export function ButtonSpringScene() {
  const pressedHalf = { calcMode: 'discrete', dur: '2.4s', repeatCount: 'indefinite' } as const
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <rect x={128} y={112} width="44" height="36" rx="7" fill="#334155" stroke={INK} strokeWidth="3" />
      <circle cx={150} r="11" fill="#ef4444" stroke={INK} strokeWidth="3" cy={128}>
        <animate attributeName="fill" values="#16a34a;#ef4444" {...pressedHalf} />
        <animate attributeName="cy" values="132;128" {...pressedHalf} />
      </circle>
      {/* the finger pushes down, then lets go */}
      <text x={150} y={100} fontSize="24" textAnchor="middle">
        👇
        <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" {...pressedHalf} />
      </text>
      <GlowBulb level={0} />
      <g opacity={0}>
        <animate attributeName="opacity" values="1;0" {...pressedHalf} />
        <GlowBulb level={1} />
        <Dots paths={[LOOP]} count={8} dur={4} />
      </g>
      {label(150, 172, 'held = ON · let go = springs back OFF', 13, '#475569')}
    </svg>
  )
}

// hold the button down to light the bulb, then let go
export function ButtonHoldScene({ waiting, onDone }: InteractProps) {
  const [pressed, setPressed] = useState(false)
  const [heldOnce, setHeldOnce] = useState(false)
  const [done, setDone] = useState(false)
  const press = () => {
    setPressed(true)
    setHeldOnce(true)
  }
  const release = () => {
    if (!pressed) return
    setPressed(false)
    // done once they have felt both: held it ON, then let it spring back OFF
    if (heldOnce && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <g
        style={{ cursor: 'pointer', touchAction: 'none' }}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
      >
        <rect x={110} y={95} width="80" height="70" fill="transparent" />
        <ButtonPiece cx={150} cy={130} pressed={pressed} />
      </g>
      <GlowBulb level={pressed ? 1 : 0} />
      {pressed && <Dots paths={[LOOP]} count={8} dur={4} />}
      {label(
        150,
        178,
        pressed ? 'Holding: ON!' : heldOnce ? 'Let go: it sprang back OFF' : 'Press and HOLD the button',
        14,
        pressed ? '#15803d' : '#64748b'
      )}
      {waiting && !done && !pressed && <Pulse cx={150} cy={128} r={26} />}
    </svg>
  )
}

// a switch and a button side by side, both ON: the switch stays, the button needs a finger
export function SwitchVsButtonScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <SwitchPiece cx={80} cy={80} closed />
      {label(80, 125, 'switch: stays ON', 14, '#15803d')}
      {label(80, 143, 'like a light switch', 12, '#64748b')}
      <ButtonPiece cx={220} cy={80} pressed />
      <text x={222} y={60} fontSize="22" textAnchor="middle">👇</text>
      {label(220, 125, 'button: ON while held', 14, '#15803d')}
      {label(220, 143, 'like a doorbell', 12, '#64748b')}
    </svg>
  )
}

// ---------- buzzers ----------

// a loop with a buzzer where the bulb usually is (backwards = + and − swapped: silence)
function BuzzerLoop({ backwards = false }: { backwards?: boolean }) {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <BuzzerPiece cx={150} cy={40} on={!backwards} flipped={backwards} />
      {!backwards && <Dots paths={[LOOP]} count={8} dur={4} />}
      {label(
        150,
        172,
        backwards ? 'backwards: + and − swapped = silence' : 'current flows + to −: Bzzzz!',
        14,
        backwards ? '#b91c1c' : '#15803d'
      )}
    </svg>
  )
}

export const BuzzerScene = () => <BuzzerLoop />
export const BuzzerBackwardsScene = () => <BuzzerLoop backwards />

// a doorbell: battery, button and buzzer; the button is pressed and the buzzer rings
export function DoorbellScene() {
  return (
    <svg viewBox={VIEW} className={svgClass}>
      <Wire d={LOOP} />
      <Battery />
      <ButtonPiece cx={150} cy={130} pressed />
      <text x={150} y={106} fontSize="22" textAnchor="middle">👇</text>
      <BuzzerPiece cx={150} cy={40} on />
      <Dots paths={[LOOP]} count={8} dur={4} />
      <text x={238} y={92} fontSize="28" textAnchor="middle">🚪</text>
      {label(150, 172, 'press the button → the bell rings', 14, '#15803d')}
    </svg>
  )
}
