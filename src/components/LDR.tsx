import { formatOhms } from '../store'
import { ldrOhms } from '../sim'
import { Ball, MetalLeg, Rim, Term } from './shade3d'

type LDRProps = {
  x: number
  y: number
  light?: number // 0 = dark, 1 = full sun
  rotation?: number // the part's rotation, so the label can stay upright
}

// A cartoon light sensor (LDR): its resistance drops when light shines on it.
export default function LDR({ x, y, light = 0.8, rotation = 0 }: LDRProps) {
  const upright = (cx: number, cy: number) => (rotation ? `rotate(${-rotation} ${cx} ${cy})` : undefined)
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* light shining on it */}
      {[-30, 0, 30].map((a) => (
        <line
          key={a}
          x1="50"
          y1="-2"
          x2="50"
          y2="-12"
          stroke="#facc15"
          strokeWidth="3"
          strokeLinecap="round"
          opacity={light}
          transform={`rotate(${a} 50 22)`}
        />
      ))}

      {/* wire leads */}
      <MetalLeg x1={6} y1={22} x2={30} y2={22} />
      <MetalLeg x1={70} y1={22} x2={94} y2={22} />

      {/* the sensor disc with its wiggly track */}
      <Rim cx={50} cy={22} r={20} fill="#64748b" depth={4} />
      <circle cx="50" cy="22" r="20" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="50" cy="22" r="17" fill="#fb923c" stroke="#c2410c" strokeWidth="1.5" />
      <path d="M 37 13 H 63 V 17.5 H 37 V 22 H 63 V 26.5 H 37 V 31 H 63" fill="none" stroke="#7c2d12" strokeWidth="2" />
      {/* the clear coating bulges up and catches the light */}
      <Ball cx={50} cy={22} r={20} opacity={0.8} />
      <ellipse cx="43" cy="14" rx="6" ry="3" fill="white" opacity={0.25 + 0.5 * light} />
      {light > 0.5 && (
        <circle cx="50" cy="22" r="20" fill="#fde047" opacity="0">
          <animate attributeName="opacity" values="0;0.18;0" dur="2s" repeatCount="indefinite" />
        </circle>
      )}

      {/* its resistance right now */}
      <text
        x="50"
        y="54"
        fontSize="13"
        fontWeight="bold"
        fill="#9a3412"
        stroke="white"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor="middle"
        dominantBaseline="central"
        transform={upright(50, 54)}
      >
        {formatOhms(ldrOhms(light))}
      </text>

      {/* terminals */}
      <Term x={6} y={22} color="#2563eb" />
      <Term x={94} y={22} color="#2563eb" />
    </g>
  )
}
