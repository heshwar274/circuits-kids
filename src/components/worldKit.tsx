import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

// Pieces shared by all the worlds (see Worlds.tsx): the picture frame, sun, clouds,
// speech bubbles and the outputs every world can show (lamp, siren, fan, screen…).

// ---------- little helpers ----------

const VIEW = '0 0 1600 900'

// The whole 1600 × 900 picture always fits on the board (meet), so nothing is cut off on wide
// screens or when the code panel narrows the board. Scenery frames also lay a soft, blurred copy
// of themselves behind, stretched to fill the board, so the spare edges are not empty bars.
export function Frame({ children, interactive = false }: { children: ReactNode; interactive?: boolean }) {
  const picture = (fit: 'meet' | 'slice') => (
    <svg
      x="0"
      y="0"
      width="100%"
      height="100%"
      viewBox={VIEW}
      preserveAspectRatio={`xMidYMid ${fit}`}
      style={{ pointerEvents: interactive && fit === 'meet' ? 'auto' : 'none', overflow: 'hidden' }}
      aria-hidden={fit === 'slice' || undefined}
    >
      {children}
    </svg>
  )
  if (interactive) return picture('meet')
  return (
    <>
      <g style={{ filter: 'blur(14px) brightness(0.8)' }}>{picture('slice')}</g>
      {picture('meet')}
    </>
  )
}

// blades that speed up and slow down smoothly (revs: turns per second to head for)
export function SpinUp({ revs, cx, cy, children }: { revs: number; cx: number; cy: number; children: ReactNode }) {
  const g = useRef<SVGGElement>(null)
  const target = useRef(revs)
  useEffect(() => {
    target.current = revs
  }, [revs])
  useEffect(() => {
    let angle = 0
    let speed = 0
    let last = performance.now()
    let id = 0
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      speed += (target.current - speed) * Math.min(1, dt * 1.2) // about a second to get going
      angle = (angle + speed * dt * 360) % 360
      g.current?.setAttribute('transform', `rotate(${angle} ${cx} ${cy})`)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [cx, cy])
  return <g ref={g}>{children}</g>
}

// a speech bubble pointing down-left at (x, y)
export function Bubble({ x, y, text, w = 300, right = false }: { x: number; y: number; text: string; w?: number; right?: boolean }) {
  const tx = right ? x + w - 60 : x + 14 // where the tail starts
  return (
    <g>
      <rect x={x} y={y - 70} width={w} height="56" rx="22" fill="white" stroke="#334155" strokeWidth="4" />
      <path d={`M ${tx + 16} ${y - 16} L ${right ? tx + 46 : tx} ${y + 8} L ${tx + 40} ${y - 16}`} fill="white" stroke="#334155" strokeWidth="4" strokeLinejoin="round" />
      <rect x={tx + 12} y={y - 20} width="34" height="8" fill="white" />
      <text x={x + w / 2} y={y - 33} fontSize="24" fontWeight="800" textAnchor="middle" fill="#334155">
        {text}
      </text>
    </g>
  )
}

// a sun with slowly turning rays
export function Sun({ cx, cy, r, glow = 0.5 }: { cx: number; cy: number; r: number; glow?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.9} fill="#fde047" opacity={0.25 + glow * 0.3} />
      <g>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r * 1.2}
              y1={cy + Math.sin(a) * r * 1.2}
              x2={cx + Math.cos(a) * r * 1.6}
              y2={cy + Math.sin(a) * r * 1.6}
              stroke="#f59e0b"
              strokeWidth="8"
              strokeLinecap="round"
            />
          )
        })}
        <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur="30s" repeatCount="indefinite" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="#facc15" stroke="#f59e0b" strokeWidth="6" />
      <circle cx={cx - r * 0.3} cy={cy - r * 0.1} r={r * 0.09} fill="#92400e" />
      <circle cx={cx + r * 0.3} cy={cy - r * 0.1} r={r * 0.09} fill="#92400e" />
      <path d={`M ${cx - r * 0.35} ${cy + r * 0.25} Q ${cx} ${cy + r * 0.55} ${cx + r * 0.35} ${cy + r * 0.25}`} fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

export function Cloud({ cx, cy, s = 1, fill = '#ffffff', stroke = '#cbd5e1' }: { cx: number; cy: number; s?: number; fill?: string; stroke?: string }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path
        d="M -90 30 Q -120 30 -120 0 Q -120 -32 -84 -34 Q -76 -76 -30 -72 Q -2 -104 40 -80 Q 92 -86 96 -38 Q 128 -30 122 4 Q 118 30 88 30 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </g>
  )
}

// a pulsing ring that says "you can tap me"
export function TapRing({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="white" strokeWidth="5" strokeDasharray="14 12" opacity="0.9">
      <animate attributeName="r" values={`${r};${r + 14};${r}`} dur="2s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite" />
    </circle>
  )
}

export function Stars() {
  const stars = [
    [120, 90], [260, 60], [420, 130], [600, 50], [760, 110], [900, 40], [1040, 120], [1180, 70], [1500, 60], [1400, 160], [700, 200], [320, 220],
  ]
  return (
    <g fill="#fef9c3">
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 4 : 2.5}>
          <animate attributeName="opacity" values="1;0.3;1" dur={`${2 + (i % 4)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  )
}


// ---------- outputs every world can show ----------

// a ceiling or wall lamp that glows in the colour of the LEDs (or the RGB LED)
export function Lamp({ x, y, color, level = 1, hang = 70 }: { x: number; y: number; color: string | null; level?: number; hang?: number }) {
  return (
    <g>
      {hang > 0 && <line x1={x} y1={y - hang} x2={x} y2={y - 30} stroke="#334155" strokeWidth="5" />}
      {/* the glow fades in and out gently */}
      <circle cx={x} cy={y + 20} r={240} fill={color ?? '#fef9c3'} style={{ opacity: color ? 0.18 + 0.25 * level : 0, transition: 'opacity 0.4s' }} />
      <path d={`M ${x - 50} ${y - 30} L ${x + 50} ${y - 30} L ${x + 80} ${y + 20} L ${x - 80} ${y + 20} Z`} style={{ fill: color ? '#fde68a' : '#e2e8f0', transition: 'fill 0.4s' }} stroke="#334155" strokeWidth="5" strokeLinejoin="round" />
      <circle cx={x} cy={y + 26} r="15" style={{ fill: color ?? '#cbd5e1', transition: 'fill 0.4s' }} stroke="#334155" strokeWidth="4" />
    </g>
  )
}

// a red alarm siren that flashes while a buzzer buzzes
export function Siren({ x, y, on, s = 1 }: { x: number; y: number; on: boolean; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-34" y="20" width="68" height="18" rx="6" fill="#334155" />
      <path d="M -28 22 Q -28 -34 0 -34 Q 28 -34 28 22 Z" fill={on ? '#ef4444' : '#fecaca'} stroke="#7f1d1d" strokeWidth="5">
        {on && <animate attributeName="fill" values="#ef4444;#fecaca;#ef4444" dur="0.5s" repeatCount="indefinite" />}
      </path>
      {on &&
        [0, 1].map((i) => (
          <g key={i} fill="none" stroke="#ef4444" strokeWidth="6" strokeLinecap="round">
            <path d={`M ${-50 - i * 20} -30 q -14 26 0 52`} />
            <path d={`M ${50 + i * 20} -30 q 14 26 0 52`} />
            <animate attributeName="opacity" values="0;1;0" dur="0.6s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
          </g>
        ))}
    </g>
  )
}

// a little green screen showing the LCD's two lines
export function Screen({ x, y, lines, w = 300 }: { x: number; y: number; lines: string[] | null; w?: number }) {
  if (!lines) return null
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={w} height="110" rx="14" fill="#1e293b" stroke="#0f172a" strokeWidth="6" />
      <rect x="16" y="16" width={w - 32} height="78" rx="6" fill="#4ade80" />
      {lines.map((line, i) => (
        <text key={i} x="28" y={48 + i * 32} fontSize="26" fontFamily="monospace" fontWeight="800" fill="#14532d">
          {line.slice(0, 16)}
        </text>
      ))}
    </g>
  )
}

// a table/wall fan whose blades spin with the motor
export function Fan({ x, y, speed, s = 1 }: { x: number; y: number; speed: number; s?: number }) {
  const on = speed > 0.05
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="70" fill="#e0f2fe" stroke="#334155" strokeWidth="6" opacity="0.9" />
      {/* speeds up and slows down smoothly */}
      <SpinUp revs={on ? 0.8 + speed * 2.4 : 0} cx={0} cy={0}>
        {[0, 120, 240].map((a) => (
          <ellipse key={a} cx="0" cy="-30" rx="18" ry="30" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="4" transform={`rotate(${a})`} />
        ))}
      </SpinUp>
      <circle cx="0" cy="0" r="12" fill="#334155" />
      {on &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M -90 ${-30 + i * 30} q -60 -14 -130 0`} fill="none" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round">
            <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </path>
        ))}
    </g>
  )
}

// music notes floating up while a tune plays
export function Notes({ x, y, on }: { x: number; y: number; on: boolean }) {
  if (!on) return null
  return (
    <g fontSize="44" fill="#7c3aed">
      {['♪', '♫', '♪'].map((n, i) => (
        <text key={i} x={x + i * 50} y={y}>
          {n}
          <animateTransform attributeName="transform" type="translate" values="0 0; 20 -120" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
        </text>
      ))}
    </g>
  )
}

// a person (emoji) with a gentle bob
export function Person({ x, y, emoji, size = 110, bob = true }: { x: number; y: number; emoji: string; size?: number; bob?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <text x="0" y="0" fontSize={size} textAnchor="middle">
        {emoji}
      </text>
      {bob && <animateTransform attributeName="transform" type="translate" values={`${x} ${y}; ${x} ${y - 8}; ${x} ${y}`} dur="1.6s" repeatCount="indefinite" />}
    </g>
  )
}

// a tappable thing: pulsing dashed ring + label, calls onTap
export function Tappable({ cx, cy, r, label, onTap, children }: { cx: number; cy: number; r: number; label?: string; onTap: () => void; children?: ReactNode }) {
  return (
    <g
      style={{ cursor: 'pointer' }}
      onPointerDown={(e) => {
        e.stopPropagation()
        onTap()
      }}
    >
      <circle cx={cx} cy={cy} r={r} fill="white" opacity="0.001" />
      {children}
      <TapRing cx={cx} cy={cy} r={r} />
      {label && (
        <g>
          <rect x={cx - label.length * 8 - 14} y={cy + r + 6} width={label.length * 16 + 28} height="40" rx="20" fill="#0f172a" opacity="0.8" />
          <text x={cx} y={cy + r + 34} fontSize="24" fontWeight="900" textAnchor="middle" fill="white">
            {label}
          </text>
        </g>
      )}
    </g>
  )
}
