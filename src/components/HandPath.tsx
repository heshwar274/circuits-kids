// 👆 A hand that shows how to lay a wire, again and again: press on the first dot, drag, let go on the second.
// (inside an <svg>; d: the way from dot to dot)
const TIMES = '0;0.18;0.75;1'

export default function HandPath({ d, size = 34 }: { d: string; size?: number }) {
  return (
    // a new way starts the film from the beginning
    <g key={d} pointerEvents="none" aria-hidden="true">
      <path d={d} fill="none" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" opacity="0.8">
        <animate attributeName="stroke-dashoffset" dur="2.6s" repeatCount="indefinite" values="1;1;0;0" keyTimes={TIMES} />
      </path>
      <g>
        <animateMotion dur="2.6s" repeatCount="indefinite" path={d} calcMode="linear" keyPoints="0;0;1;1" keyTimes={TIMES} />
        <circle r={size * 0.35} fill="none" stroke="#22c55e" strokeWidth="3">
          <animate attributeName="opacity" dur="2.6s" repeatCount="indefinite" values="0;1;1;0" keyTimes={TIMES} />
        </circle>
        {/* the finger tip is on the dot */}
        <text y={size * 0.95} fontSize={size} textAnchor="middle">
          👆
        </text>
      </g>
    </g>
  )
}
