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

      {/* black body with a silver nut, like a real toggle switch */}
      <rect x="16" y="28" width="68" height="24" rx="4" fill="#1f2937" stroke="#000" strokeWidth="2" />
      <rect x="20" y="31" width="60" height="4" rx="2" fill="white" opacity="0.15" />
      <polygon points="40,28 60,28 64,22 36,22" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />

      {/* the metal lever: tipped right = ON, tipped left = OFF (it flips smoothly) */}
      <g style={{ transform: `rotate(${closed ? 30 : -30}deg)`, transformBox: 'view-box', transformOrigin: '50px 25px', transition: 'transform 0.18s ease-out' }}>
        <rect x="47" y="2" width="6" height="23" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <circle cx="50" cy="3" r="5" fill={closed ? '#16a34a' : '#dc2626'} stroke="#1f2937" strokeWidth="1.5" />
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
      <circle cx="6" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}
