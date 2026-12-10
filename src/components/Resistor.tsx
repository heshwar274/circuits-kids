import { formatOhms } from '../store'
import { MetalLeg, SheenPath, Term } from './shade3d'

const BODY = 'M 30 6 Q 20 6 20 20 Q 20 34 30 34 Q 36 34 38 30 H 62 Q 64 34 70 34 Q 80 34 80 20 Q 80 6 70 6 Q 64 6 62 10 H 38 Q 36 6 30 6 Z'

type ResistorProps = {
  x: number
  y: number
  ohms?: number
  rotation?: number // the part's rotation, so the label can stay upright
}

// the real resistor colour code: 0-9
const BAND = [
  '#111827', // 0 black
  '#92400e', // 1 brown
  '#dc2626', // 2 red
  '#f97316', // 3 orange
  '#eab308', // 4 yellow
  '#16a34a', // 5 green
  '#2563eb', // 6 blue
  '#7c3aed', // 7 violet
  '#6b7280', // 8 grey
  '#f9fafb', // 9 white
]

// A cartoon resistor. The colour bands match its value, like a real one.
export default function Resistor({ x, y, ohms = 330, rotation = 0 }: ResistorProps) {
  const s = String(ohms)
  const first = BAND[Number(s[0])]
  const second = BAND[Number(s[1])]
  const multiplier = BAND[Math.min(9, Math.max(0, s.length - 2))]

  // Keep the value label just below the resistor on screen when it lies flat,
  // and just to its right when it stands up, whichever way it is turned.
  const quarter = ((Math.round(rotation / 90) % 4) + 4) % 4
  const offset = quarter % 2 === 0 ? { x: 0, y: 30 } : { x: 22, y: 0 }
  const a = (rotation * Math.PI) / 180
  const label = {
    x: 50 + offset.x * Math.cos(a) + offset.y * Math.sin(a),
    y: 20 - offset.x * Math.sin(a) + offset.y * Math.cos(a),
    anchor: (quarter % 2 === 0 ? 'middle' : 'start') as 'middle' | 'start',
  }

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* wire leads */}
      <MetalLeg x1={6} y1={20} x2={24} y2={20} />
      <MetalLeg x1={76} y1={20} x2={94} y2={20} />

      {/* body */}
      <defs>
        <linearGradient id="res-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6b98a" />
          <stop offset="0.35" stopColor="#f5e2bd" />
          <stop offset="1" stopColor="#b8956a" />
        </linearGradient>
      </defs>
      {/* its round underside, a little darker, peeking out below */}
      <path d={BODY} transform="translate(0 3)" fill="#8a6a45" stroke="#1f2937" strokeWidth="2.5" />
      <path
        d={BODY}
        fill="url(#res-body)"
        stroke="#1f2937"
        strokeWidth="2.5"
      />

      {/* colour bands */}
      <rect x="27" y="7.5" width="5" height="25" fill={first} />
      <rect x="42" y="11" width="5" height="18" fill={second} />
      <rect x="52" y="11" width="5" height="18" fill={multiplier} />
      <rect x="68" y="7.5" width="4" height="25" fill="#ca8a04" />

      {/* round body: light on top, shadow underneath, and a shiny streak */}
      <SheenPath d={BODY} opacity={0.9} />
      <rect x="26" y="10" width="48" height="3" rx="1.5" fill="white" opacity="0.55" />

      {/* value label */}
      <text
        x={label.x}
        y={label.y}
        fontSize="15"
        fontWeight="bold"
        fill="#365314"
        stroke="white"
        strokeWidth="3"
        paintOrder="stroke"
        textAnchor={label.anchor}
        dominantBaseline="central"
        transform={rotation ? `rotate(${-rotation} ${label.x} ${label.y})` : undefined}
      >
        {formatOhms(ohms)}
      </text>

      {/* terminals */}
      <Term x={6} y={20} />
      <Term x={94} y={20} />
    </g>
  )
}