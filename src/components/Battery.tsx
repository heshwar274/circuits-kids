type BatteryProps = {
  x: number
  y: number
  volts?: number
  rotation?: number // the part's rotation, so labels can stay upright
}

// A cartoon AA-style battery. Negative terminal on the left, positive on the right.
export default function Battery({ x, y, volts = 9, rotation = 0 }: BatteryProps) {
  // turn a label back by the part's rotation, around its own centre, so it reads upright
  const upright = (cx: number, cy: number) => (rotation ? `rotate(${-rotation} ${cx} ${cy})` : undefined)
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* wire leads */}
      <line x1="6" y1="30" x2="22" y2="30" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
      <line x1="182" y1="30" x2="194" y2="30" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />

      {/* positive nub */}
      <rect x="170" y="21" width="14" height="18" rx="3" fill="#d1d5db" stroke="#1f2937" strokeWidth="3" />

      {/* main body */}
      <rect x="20" y="8" width="154" height="44" rx="12" fill="#f59e0b" stroke="#1f2937" strokeWidth="3" />

      {/* dark negative end band */}
      <rect x="48" y="9.5" width="7" height="41" fill="#374151" />

      {/* glossy highlight */}
      <rect x="30" y="13" width="132" height="8" rx="4" fill="white" opacity="0.35" />

      {/* voltage label */}
      <text x="102" y="33" fontSize="20" fontWeight="bold" fill="#78350f" textAnchor="middle" dominantBaseline="central" transform={upright(102, 33)}>
        {volts}V
      </text>

      {/* + and - labels */}
      <text x="150" y="31" fontSize="22" fontWeight="bold" fill="#1f2937" textAnchor="middle" dominantBaseline="central" transform={upright(150, 31)}>+</text>
      <text x="34" y="31" fontSize="22" fontWeight="bold" fill="#f9fafb" textAnchor="middle" dominantBaseline="central" transform={upright(34, 31)}>−</text>

      {/* terminals (connection points for wires) */}
      <circle cx="6" cy="30" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="194" cy="30" r="7" fill="white" stroke="#dc2626" strokeWidth="3" />
    </g>
  )
}