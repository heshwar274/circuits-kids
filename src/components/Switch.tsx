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
      <line x1="6" y1="40" x2="22" y2="40" stroke="#6b7280" strokeWidth="4" />
      <line x1="78" y1="40" x2="94" y2="40" stroke="#6b7280" strokeWidth="4" />

      {/* base */}
      <rect x="16" y="28" width="68" height="24" rx="8" fill="#e0f2fe" stroke="#1f2937" strokeWidth="3" />

      {/* the two contacts */}
      <circle cx="30" cy="40" r="5" fill="#94a3b8" stroke="#1f2937" strokeWidth="2" />
      <circle cx="70" cy="40" r="5" fill="#94a3b8" stroke="#1f2937" strokeWidth="2" />

      {/* the lever: down = touching both contacts (ON), up = a gap (OFF) */}
      <line
        x1="30"
        y1="40"
        x2={closed ? 70 : 62}
        y2={closed ? 40 : 12}
        stroke={closed ? '#16a34a' : '#dc2626'}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx={closed ? 70 : 62} cy={closed ? 40 : 12} r="5" fill={closed ? '#16a34a' : '#dc2626'} stroke="#1f2937" strokeWidth="2" />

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
      <circle cx="6" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}
