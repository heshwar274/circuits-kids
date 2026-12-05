import { INK } from './sceneGeometry'
import type { BulbState } from './sceneGeometry'

// Small drawing pieces shared by all lesson scenes.

export function Wire({ d, color = '#86efac' }: { d: string; color?: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth="10" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth="6" strokeLinejoin="round" />
    </>
  )
}

// a dashed "you could add something here" wire
export function GhostWire({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="#94a3b8" strokeWidth="5" strokeDasharray="8 6" strokeLinejoin="round" />
}

export function Battery({ volts }: { volts?: string }) {
  return (
    <g>
      <rect x="34" y="62" width="32" height="46" rx="8" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      <text x="50" y="82" fontSize="14" fontWeight="bold" textAnchor="middle" fill={INK}>+</text>
      <text x="50" y="102" fontSize="16" fontWeight="bold" textAnchor="middle" fill={INK}>−</text>
      {volts && (
        <text x="90" y="92" fontSize="20" fontWeight="bold" textAnchor="middle" fill="#b45309">
          {volts}
        </text>
      )}
    </g>
  )
}

type ResProps = {
  cx: number
  cy: number
  hot?: boolean
  broken?: boolean
  onClick?: () => void
}

// a small resistor centred on (cx, cy), with orange-orange-brown bands (330 Ω)
export function Res({ cx, cy, hot = false, broken = false, onClick }: ResProps) {
  const band = (color: string) => (broken ? '#9ca3af' : color)
  return (
    <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      {onClick && <rect x={cx - 38} y={cy - 20} width="76" height="40" fill="transparent" />}
      <rect
        x={cx - 30}
        y={cy - 13}
        width="60"
        height="26"
        rx="13"
        fill={broken ? '#d1d5db' : hot ? '#fdba74' : '#fde68a'}
        stroke={INK}
        strokeWidth="3"
      />
      <rect x={cx - 16} y={cy - 11.5} width="6" height="23" fill={band('#f97316')} />
      <rect x={cx - 5} y={cy - 11.5} width="6" height="23" fill={band('#f97316')} />
      <rect x={cx + 6} y={cy - 11.5} width="6" height="23" fill={band('#92400e')} />
      <rect x={cx + 18} y={cy - 11.5} width="4" height="23" fill={band('#ca8a04')} />
      {broken && <Break x={cx} y={cy} />}
    </g>
  )
}

// an empty dashed resistor-shaped slot with a +
export function GhostRes({ cx, cy, label = '+' }: { cx: number; cy: number; label?: string }) {
  return (
    <g>
      <rect
        x={cx - 30}
        y={cy - 13}
        width="60"
        height="26"
        rx="13"
        fill="white"
        fillOpacity="0.7"
        stroke="#94a3b8"
        strokeWidth="3"
        strokeDasharray="6 4"
      />
      <text x={cx} y={cy + 7} fontSize="20" fontWeight="bold" textAnchor="middle" fill="#64748b">
        {label}
      </text>
    </g>
  )
}

export function Bulb({ state, cx = 150, cy = 40 }: { state: BulbState; cx?: number; cy?: number }) {
  const fill = { bright: '#fde047', soft: '#fef08a', off: '#e5e7eb', burnt: '#4b5563' }[state]
  return (
    <g>
      {state === 'bright' && (
        <circle cx={cx} cy={cy} r="32" fill="#fde047" opacity="0.3">
          <animate attributeName="opacity" values="0.2;0.45;0.2" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}
      {state === 'soft' && <circle cx={cx} cy={cy} r="26" fill="#fde047" opacity="0.15" />}
      <circle cx={cx} cy={cy} r="20" fill={fill} stroke={INK} strokeWidth="3" />
      {state === 'burnt' && (
        <text x={cx} y={cy + 8} fontSize="26" textAnchor="middle">
          💥
          <animate attributeName="opacity" values="1;0.3;1" dur="0.6s" repeatCount="indefinite" />
        </text>
      )}
    </g>
  )
}

// a bulb whose brightness is a number from 0 (off) to 1 (full)
export function GlowBulb({ level, cx = 150, cy = 40, r = 20 }: { level: number; cx?: number; cy?: number; r?: number }) {
  return (
    <g>
      {level > 0 && (
        <circle cx={cx} cy={cy} r={r + 4 + 16 * level} fill="#fde047" opacity={0.12 + 0.35 * level} />
      )}
      <circle cx={cx} cy={cy} r={r} fill={level > 0 ? '#fef9c3' : '#e5e7eb'} stroke={INK} strokeWidth="3" />
      {level > 0 && <circle cx={cx} cy={cy} r={r - 1.5} fill="#facc15" opacity={level} />}
    </g>
  )
}

// moving dots along one or more looped paths
export function Dots({
  paths,
  count,
  dur,
  fill = '#fde047',
  stroke = '#f59e0b',
}: {
  paths: string[]
  count: number
  dur: number
  fill?: string
  stroke?: string
}) {
  return (
    <g pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => (
        <circle key={i} r="5" fill={fill} stroke={stroke} strokeWidth="1.5">
          <animateMotion
            dur={`${dur}s`}
            repeatCount="indefinite"
            begin={`-${(i * dur) / count}s`}
            path={paths[i % paths.length]}
          />
        </circle>
      ))}
    </g>
  )
}

// a cut in the wire, with a red ✕
export function Break({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 9} y={y - 8} width="18" height="16" fill="white" />
      <text x={x} y={y + 7} fontSize="20" fontWeight="bold" textAnchor="middle" fill="#dc2626">✕</text>
    </g>
  )
}

// a pulsing ring with a pointing hand: "tap here!"
export function Pulse({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g pointerEvents="none">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f59e0b" strokeWidth="4">
        <animate attributeName="r" values={`${r};${r + 8};${r}`} dur="1.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
      </circle>
      <text x={cx} y={cy - r - 4} fontSize="22" textAnchor="middle">
        👇
        <animateTransform attributeName="transform" type="translate" values="0 -4;0 2;0 -4" dur="0.9s" repeatCount="indefinite" />
      </text>
    </g>
  )
}

// a pulsing rounded box around a group of things to tap
export function PulseBox({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx="10" fill="none" stroke="#f59e0b" strokeWidth="4" pointerEvents="none">
      <animate attributeName="opacity" values="1;0.25;1" dur="1.2s" repeatCount="indefinite" />
    </rect>
  )
}

// a small toggle switch sitting on a wire at (cx, cy)
export function SwitchPiece({ cx, cy, closed, onClick }: { cx: number; cy: number; closed: boolean; onClick?: () => void }) {
  return (
    <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      {onClick && <rect x={cx - 36} y={cy - 32} width="72" height="50" fill="transparent" />}
      <rect x={cx - 30} y={cy - 10} width="60" height="20" rx="7" fill="#e0f2fe" stroke={INK} strokeWidth="3" />
      <circle cx={cx - 18} cy={cy} r="4.5" fill="#94a3b8" stroke={INK} strokeWidth="2" />
      <circle cx={cx + 18} cy={cy} r="4.5" fill="#94a3b8" stroke={INK} strokeWidth="2" />
      <line
        x1={cx - 18}
        y1={cy}
        x2={closed ? cx + 18 : cx + 10}
        y2={closed ? cy : cy - 24}
        stroke={closed ? '#16a34a' : '#dc2626'}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  )
}

// a small light sensor (LDR) sitting on a wire at (cx, cy)
export function LdrPiece({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="16" fill="#fdba74" stroke={INK} strokeWidth="3" />
      <path
        d={`M ${cx - 9} ${cy - 8} H ${cx + 9} V ${cy - 3} H ${cx - 9} V ${cy + 2} H ${cx + 9} V ${cy + 7} H ${cx - 9}`}
        fill="none"
        stroke="#9a3412"
        strokeWidth="2"
      />
    </g>
  )
}
