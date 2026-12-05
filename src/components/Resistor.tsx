import { formatOhms } from '../store'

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
      <line x1="6" y1="20" x2="24" y2="20" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
      <line x1="76" y1="20" x2="94" y2="20" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />

      {/* body */}
      <rect x="20" y="5" width="60" height="30" rx="15" fill="#fde68a" stroke="#1f2937" strokeWidth="3" />

      {/* colour bands */}
      <rect x="32" y="6.5" width="6" height="27" fill={first} />
      <rect x="42" y="6.5" width="6" height="27" fill={second} />
      <rect x="52" y="6.5" width="6" height="27" fill={multiplier} />
      <rect x="67" y="6.5" width="5" height="27" fill="#ca8a04" />

      {/* glossy highlight */}
      <rect x="28" y="9" width="44" height="5" rx="2.5" fill="white" opacity="0.4" />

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
      <circle cx="6" cy="20" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="20" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}