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
      <line x1="6" y1="40" x2="26" y2="40" stroke="#6b7280" strokeWidth="4" />
      <line x1="74" y1="40" x2="94" y2="40" stroke="#6b7280" strokeWidth="4" />

      {/* square base with four little feet */}
      <rect x="24" y="18" width="52" height="44" rx="4" fill="#1f2937" stroke="#000" strokeWidth="2" />
      <rect x="27" y="21" width="46" height="38" rx="3" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
      {[
        [30, 24],
        [70, 24],
        [30, 56],
        [70, 56],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.5" fill="#94a3b8" />
      ))}

      {/* the round cap: pressed = pushed down and glowing green */}
      {pressed && <circle cx="50" cy="40" r="19" fill="#4ade80" opacity="0.45" />}
      <circle cx="50" cy="41" r="15" fill="#0f172a" />
      <circle
        cx="50"
        cy={pressed ? 42 : 38}
        r={pressed ? 13 : 15}
        fill={pressed ? '#16a34a' : '#ef4444'}
        stroke="#1f2937"
        strokeWidth="2.5"
        style={{ transition: 'all 0.08s' }}
      />
      {!pressed && <ellipse cx="45" cy="33" rx="5" ry="3" fill="white" opacity="0.6" />}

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
      <circle cx="6" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="40" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}
