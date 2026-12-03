type LEDProps = {
  x: number
  y: number
  on?: boolean
  burnt?: boolean
}

// A cartoon red LED. Long leg = anode (+), short leg = cathode (−).
export default function LED({ x, y, on = false, burnt = false }: LEDProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* glow, only when the LED is on */}
      {on && !burnt && (
        <>
          <circle cx="30" cy="38" r="56" fill="#fde047" opacity="0.18" />
          <circle cx="30" cy="38" r="40" fill="#fde047" opacity="0.3" />
        </>
      )}

      {/* legs */}
      <line x1="20" y1="69" x2="20" y2="135" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
      <line x1="40" y1="69" x2="40" y2="120" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />

      {/* base flange */}
      <rect
        x="4"
        y="62"
        width="52"
        height="8"
        rx="3"
        fill={burnt ? '#4b5563' : on ? '#fca5a5' : '#b91c1c'}
        stroke="#1f2937"
        strokeWidth="3"
      />

      {/* dome body */}
      <path
        d="M8 62 V34 A22 22 0 0 1 52 34 V62 Z"
        fill={burnt ? '#374151' : on ? '#ef4444' : '#991b1b'}
        stroke="#1f2937"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* shine */}
      {!burnt && (
        <ellipse cx="22" cy="28" rx="5" ry="9" fill="white" opacity={on ? 0.7 : 0.35} />
      )}

      {/* cartoon smoke puffs when burnt */}
      {burnt &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={22 + i * 8} cy="10" r="7" fill="#9ca3af">
            <animate
              attributeName="cy"
              from="10"
              to="-50"
              dur="1.8s"
              begin={`${i * 0.6}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              from="0.85"
              to="0"
              dur="1.8s"
              begin={`${i * 0.6}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="r"
              from="5"
              to="14"
              dur="1.8s"
              begin={`${i * 0.6}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

      {/* + label near the long leg */}
      <text x="8" y="100" fontSize="16" fontWeight="bold" fill="#dc2626" textAnchor="middle">+</text>

      {/* terminals */}
      <circle cx="20" cy="135" r="7" fill="white" stroke="#dc2626" strokeWidth="3" />
      <circle cx="40" cy="120" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}