import { MetalLeg, Rim, Term } from './shade3d'

type BuzzerProps = {
  x: number
  y: number
  loudness?: number // 0 = silent, up to 1 = loud
}

// A cartoon buzzer seen from above, with a + leg and a − leg.
// When current flows the right way it buzzes: sound waves ripple out from it.
export default function Buzzer({ x, y, loudness = 0 }: BuzzerProps) {
  const on = loudness > 0
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* sound waves on both sides */}
      {on &&
        [0, 1, 2].map((i) => {
          const d = i * 7 // each ring a little further out
          return (
            <g key={i} fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity={0}>
              <path d={`M ${8 - d} ${26 - d} Q ${-2 - d * 1.6} 45 ${8 - d} ${64 + d}`} />
              <path d={`M ${82 + d} ${26 - d} Q ${92 + d * 1.6} 45 ${82 + d} ${64 + d}`} />
              <animate attributeName="opacity" values={`0;${0.4 + 0.6 * loudness};0`} dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </g>
          )
        })}

      {/* legs: + on the left, − on the right */}
      <MetalLeg x1={32} y1={72} x2={32} y2={104} />
      <MetalLeg x1={58} y1={72} x2={58} y2={104} />
      <text x="20" y="98" fontSize="16" fontWeight="bold" fill="#dc2626" textAnchor="middle">+</text>
      <text x="71" y="98" fontSize="18" fontWeight="bold" fill="#1f2937" textAnchor="middle">−</text>

      {/* the round black body (it gives a little shake when buzzing) */}
      <g>
        {on && (
          <animateTransform attributeName="transform" type="translate" values="-1 0;1 0;-1 0" dur="0.08s" repeatCount="indefinite" />
        )}
        {/* a tall round can: its side shows below the top */}
        <Rim cx={45} cy={45} r={34} fill="#000" depth={7} />
        <circle cx="45" cy="45" r="34" fill="#1f2937" stroke="#111827" strokeWidth="3" />
        <circle cx="45" cy="45" r="34" fill="url(#g3-sheen)" opacity="0.8" pointerEvents="none" />
        <circle cx="45" cy="45" r="24" fill="none" stroke="#475569" strokeWidth="2" />
        <circle cx="45" cy="46" r="24" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
        <circle cx="45" cy="45" r="7" fill="url(#g3-dent)" />
        <circle cx="45" cy="45" r="6" fill={on ? '#fbbf24' : '#0f172a'} stroke="#475569" strokeWidth="2" />
        <path d="M 22 28 A 30 30 0 0 1 40 15" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
        <text x="45" y="26" fontSize="11" fontWeight="bold" fill="#f87171" textAnchor="middle">+</text>
      </g>

      {/* musical notes floating up while it buzzes */}
      {on && (
        <text x="70" y="14" fontSize="18" textAnchor="middle" fill="#f59e0b">
          ♪
          <animate attributeName="opacity" values="0;1;0" dur="1.2s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 6;4 -6" dur="1.2s" repeatCount="indefinite" />
        </text>
      )}

      {/* terminals */}
      <Term x={32} y={104} color="#dc2626" />
      <Term x={58} y={104} color="#2563eb" />
    </g>
  )
}
