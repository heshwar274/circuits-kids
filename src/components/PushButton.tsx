import { Ball, MetalLeg, Rim, Slab, Term } from './shade3d'

type PushButtonProps = {
  x: number
  y: number
  pressed?: boolean
  rotation?: number // the part's rotation, so the label can stay upright
}

// A cartoon push button. It only connects while you hold it down; let go and it springs back.
export default function PushButton({ x, y, pressed = false, rotation = 0 }: PushButtonProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* wire leads */}
      <MetalLeg x1={6} y1={40} x2={26} y2={40} />
      <MetalLeg x1={74} y1={40} x2={94} y2={40} />

      {/* square base with four little feet */}
      <Slab x={24} y={18} w={52} h={44} rx={4} fill="#2b3544" edge="#000" depth={6} />
      <rect x="27" y="21" width="46" height="38" rx="3" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
      {[
        [30, 24],
        [70, 24],
        [30, 56],
        [70, 56],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="2.5" fill="#94a3b8" />
          <circle cx={cx - 0.7} cy={cy - 0.7} r="1" fill="white" opacity="0.8" />
        </g>
      ))}

      {/* the round cap: pressed = pushed down and glowing green */}
      {pressed && <circle cx="50" cy="40" r="19" fill="#4ade80" opacity="0.45" />}
      <circle cx="50" cy="41" r="16" fill="#0f172a" />
      {/* the cap is a tall round plunger: its side shows below it until you push it down */}
      {!pressed && <Rim cx={50} cy={38} r={15} fill="#991b1b" depth={5} />}
      <circle
        cx="50"
        cy={pressed ? 42 : 38}
        r={pressed ? 13 : 15}
        fill={pressed ? '#16a34a' : '#ef4444'}
        stroke="#1f2937"
        strokeWidth="2.5"
        style={{ transition: 'all 0.08s' }}
      />
      <Ball cx={50} cy={pressed ? 42 : 38} r={pressed ? 13 : 15} />
      {!pressed && <ellipse cx="45" cy="32" rx="5" ry="3" fill="white" opacity="0.7" />}

      {/* PUSH / PRESSED label */}
      <text
        x="50"
        y="8"
        fontSize="12"
        fontWeight="bold"
        fill={pressed ? '#15803d' : '#475569'}
        stroke="white"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor="middle"
        dominantBaseline="central"
        transform={rotation ? `rotate(${-rotation} 50 8)` : undefined}
      >
        {pressed ? 'PRESSED' : 'HOLD ME'}
      </text>

      {/* terminals */}
      <Term x={6} y={40} color="#2563eb" />
      <Term x={94} y={40} color="#2563eb" />
    </g>
  )
}
