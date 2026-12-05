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

      <defs>
        <linearGradient id="cell-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#334155" />
          <stop offset="0.3" stopColor="#64748b" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="cell-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b45309" />
          <stop offset="0.3" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="cell-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#94a3b8" />
          <stop offset="0.35" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
      </defs>

      {/* positive nub (metal) */}
      <rect x="170" y="21" width="14" height="18" rx="3" fill="url(#cell-metal)" stroke="#1f2937" strokeWidth="2" />

      {/* the cell: flat metal − end, dark wrapper, copper-coloured + end */}
      <rect x="20" y="8" width="154" height="44" rx="7" fill="url(#cell-body)" stroke="#1f2937" strokeWidth="2.5" />
      <rect x="118" y="9.5" width="54" height="41" rx="5" fill="url(#cell-top)" />
      <rect x="20" y="8" width="10" height="44" rx="4" fill="url(#cell-metal)" stroke="#1f2937" strokeWidth="2" />
      <rect x="164" y="8" width="10" height="44" rx="4" fill="url(#cell-metal)" stroke="#1f2937" strokeWidth="2" />

      {/* dark negative end band */}
      <rect x="48" y="9.5" width="4" height="41" fill="#0f172a" opacity="0.6" />

      {/* glossy highlight */}
      <rect x="32" y="13" width="130" height="5" rx="2.5" fill="white" opacity="0.3" />

      {/* voltage label */}
      <text x="80" y="33" fontSize="20" fontWeight="bold" fill="#f8fafc" textAnchor="middle" dominantBaseline="central" transform={upright(80, 33)}>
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