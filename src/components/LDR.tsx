import { formatOhms } from '../store'
import { ldrOhms } from '../sim'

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
      <line x1="6" y1="22" x2="30" y2="22" stroke="#6b7280" strokeWidth="4" />
      <line x1="70" y1="22" x2="94" y2="22" stroke="#6b7280" strokeWidth="4" />

      {/* the sensor disc with its wiggly track */}
      <circle cx="50" cy="22" r="20" fill="#fdba74" stroke="#1f2937" strokeWidth="3" />
      <path d="M 38 12 H 62 V 17 H 38 V 22 H 62 V 27 H 38 V 32 H 62" fill="none" stroke="#9a3412" strokeWidth="2.5" />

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
      <circle cx="6" cy="22" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="22" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}
