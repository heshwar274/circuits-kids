import { Ball, MetalLeg, Rim, Slab, Term } from './shade3d'

type PotProps = {
  x: number
  y: number
  knob?: number // 0 (end a) to 1 (end b)
  rotation?: number // the part's rotation, so the label can stay upright
}

// A cartoon potentiometer: a resistor with a knob. Two end legs and a middle "wiper" leg.
export default function Potentiometer({ x, y, knob = 0.5, rotation = 0 }: PotProps) {
  const angle = -135 + 270 * knob
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* leads: two ends and the wiper in the middle */}
      <MetalLeg x1={6} y1={30} x2={24} y2={30} />
      <MetalLeg x1={76} y1={30} x2={94} y2={30} />
      <MetalLeg x1={50} y1={54} x2={50} y2={74} />

      {/* body */}
      <Slab x={22} y={6} w={56} h={48} rx={6} fill="#1d4ed8" edge="#1e3a8a" sw={2.5} depth={6} />
      <circle cx="50" cy="30" r="21" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={i} x1="50" y1="11" x2="50" y2="15" stroke="#111827" strokeWidth="2" transform={`rotate(${i * 20} 50 30)`} />
      ))}

      {/* the knob, pointing where the wiper is */}
      {/* the knob stands up: its side shows below it */}
      <Rim cx={50} cy={30} r={17} fill="#000" depth={5} />
      <circle cx="50" cy="30" r="17" fill="#1f2937" stroke="#000" strokeWidth="2" />
      <circle cx="50" cy="30" r="12" fill="#334155" />
      <Ball cx={50} cy={30} r={17} />
      <line
        x1="50"
        y1="30"
        x2="50"
        y2="16"
        stroke="#f8fafc"
        strokeWidth="4"
        strokeLinecap="round"
        style={{ transform: `rotate(${angle}deg)`, transformBox: 'view-box', transformOrigin: '50px 30px', transition: 'transform 0.15s ease-out' }}
      />
      <circle cx="50" cy="30" r="3.5" fill="#1f2937" />

      {/* how far it is turned */}
      <text
        x="80"
        y="66"
        fontSize="12"
        fontWeight="bold"
        fill="#5b21b6"
        stroke="white"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor="middle"
        dominantBaseline="central"
        transform={rotation ? `rotate(${-rotation} 80 66)` : undefined}
      >
        {Math.round(knob * 100)}%
      </text>

      {/* terminals: a, b and the wiper */}
      <Term x={6} y={30} color="#2563eb" />
      <Term x={94} y={30} color="#2563eb" />
      <Term x={50} y={74} color="#7c3aed" />
    </g>
  )
}
