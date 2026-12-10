import { Ball, MetalLeg, Slab, Term } from './shade3d'

type SwitchProps = {
  x: number
  y: number
  closed?: boolean
  rotation?: number // the part's rotation, so the label can stay upright
}

// A cartoon toggle switch. Tap it on the board to flip it ON (closed) or OFF (open).
export default function Switch({ x, y, closed = false, rotation = 0 }: SwitchProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* wire leads */}
      <MetalLeg x1={6} y1={40} x2={22} y2={40} />
      <MetalLeg x1={78} y1={40} x2={94} y2={40} />

      {/* black body with a silver nut, like a real toggle switch */}
      <Slab x={16} y={28} w={68} h={24} rx={4} fill="#2b3544" edge="#000" depth={6} />
      {/* the silver nut, lit from above */}
      <polygon points="40,28 60,28 64,22 36,22" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
      <polygon points="38,24 62,24 63,22 37,22" fill="white" opacity="0.7" />

      {/* the metal lever: tipped right = ON, tipped left = OFF (it flips smoothly) */}
      <g style={{ transform: `rotate(${closed ? 30 : -30}deg)`, transformBox: 'view-box', transformOrigin: '50px 25px', transition: 'transform 0.18s ease-out' }}>
        <rect x="47" y="2" width="6" height="23" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <rect x="51" y="4" width="1.6" height="19" rx="0.8" fill="#64748b" opacity="0.6" />
        <rect x="48.2" y="4" width="1.6" height="19" rx="0.8" fill="white" />
        <circle cx="50" cy="3" r="5" fill={closed ? '#16a34a' : '#dc2626'} stroke="#1f2937" strokeWidth="1.5" />
        <Ball cx={50} cy={3} r={5} />
      </g>

      {/* a little light inside the body shows when it connects */}
      <circle cx="26" cy="44" r="3" fill={closed ? '#4ade80' : '#334155'} />

      {/* ON / OFF label */}
      <text
        x="50"
        y="61"
        fontSize="12"
        fontWeight="bold"
        fill={closed ? '#15803d' : '#b91c1c'}
        stroke="white"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor="middle"
        dominantBaseline="central"
        transform={rotation ? `rotate(${-rotation} 50 61)` : undefined}
      >
        {closed ? 'ON' : 'OFF'}
      </text>

      {/* terminals */}
      <Term x={6} y={40} color="#2563eb" />
      <Term x={94} y={40} color="#2563eb" />
    </g>
  )
}
