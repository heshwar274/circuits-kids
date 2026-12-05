import { LED_COLORS } from '../store'
import type { LedColor } from '../store'

type LEDProps = {
  x: number
  y: number
  color?: LedColor
  brightness?: number // 0 = off, 1 = full
  burnt?: boolean
  rotation?: number // the part's rotation, so labels can stay upright
}

// A cartoon LED. Long leg = anode (+), short leg = cathode (−).
export default function LED({ x, y, color = 'red', brightness = 0, burnt = false, rotation = 0 }: LEDProps) {
  const c = LED_COLORS[color]
  const on = brightness > 0 && !burnt
  const dome = 'M8 62 V34 A22 22 0 0 1 52 34 V62 Z'

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* glow, stronger when brighter */}
      {on && (
        <>
          <circle cx="30" cy="38" r="56" fill={c.glow} opacity={0.08 + 0.2 * brightness} />
          <circle cx="30" cy="38" r="40" fill={c.glow} opacity={0.12 + 0.3 * brightness} />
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
        fill={burnt ? '#4b5563' : on ? c.glow : c.off}
        stroke="#1f2937"
        strokeWidth="3"
      />

      {/* dome body (dark) */}
      <path
        d={dome}
        fill={burnt ? '#374151' : c.off}
        stroke="#1f2937"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* bright layer on top, fades in with brightness */}
      {on && <path d={dome} fill={c.on} opacity={brightness} />}

      {/* what you can see inside a real LED: the post (+) and the bigger anvil (−) with its tiny chip */}
      {!burnt && (
        <g opacity="0.75">
          <path d="M 18 62 V 46 H 24 V 62" fill="none" stroke="#e2e8f0" strokeWidth="2" />
          <path d="M 34 62 V 46 L 30 40 H 44 L 42 46 V 62" fill="#cbd5e1" opacity="0.6" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="35" y="37" width="4" height="3" fill={on ? 'white' : '#475569'} />
          <path d="M 37 37 Q 30 30 23 46" fill="none" stroke="#e2e8f0" strokeWidth="0.8" />
        </g>
      )}

      {/* shine */}
      {!burnt && (
        <ellipse cx="22" cy="28" rx="5" ry="9" fill="white" opacity={on ? 0.35 + 0.4 * brightness : 0.3} />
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
      <text
        x="8"
        y="94"
        fontSize="16"
        fontWeight="bold"
        fill="#dc2626"
        textAnchor="middle"
        dominantBaseline="central"
        transform={rotation ? `rotate(${-rotation} 8 94)` : undefined}
      >
        +
      </text>

      {/* terminals */}
      <circle cx="20" cy="135" r="7" fill="white" stroke="#dc2626" strokeWidth="3" />
      <circle cx="40" cy="120" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}