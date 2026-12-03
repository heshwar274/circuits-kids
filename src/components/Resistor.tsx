type ResistorProps = {
  x: number
  y: number
}

// A cartoon resistor with colored bands.
export default function Resistor({ x, y }: ResistorProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* wire leads */}
      <line x1="6" y1="20" x2="24" y2="20" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />
      <line x1="76" y1="20" x2="94" y2="20" stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />

      {/* body */}
      <rect x="20" y="5" width="60" height="30" rx="15" fill="#fde68a" stroke="#1f2937" strokeWidth="3" />

      {/* color bands */}
      <rect x="32" y="6.5" width="6" height="27" fill="#dc2626" />
      <rect x="42" y="6.5" width="6" height="27" fill="#dc2626" />
      <rect x="52" y="6.5" width="6" height="27" fill="#92400e" />
      <rect x="67" y="6.5" width="5" height="27" fill="#eab308" />

      {/* glossy highlight */}
      <rect x="28" y="9" width="44" height="5" rx="2.5" fill="white" opacity="0.4" />

      {/* terminals */}
      <circle cx="6" cy="20" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
      <circle cx="94" cy="20" r="7" fill="white" stroke="#2563eb" strokeWidth="3" />
    </g>
  )
}