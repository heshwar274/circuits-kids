type MascotProps = {
  happy?: boolean
  talking?: boolean // mouth moves while Volt is speaking
  small?: boolean // shrunk to a little icon
}

// Volt, our little robot helper.
export default function Mascot({ happy = false, talking = false, small = false }: MascotProps) {
  return (
    <svg viewBox="0 0 100 120" className={`${small ? 'h-14 w-12' : 'h-28 w-24'} ${happy ? 'animate-bounce' : ''}`}>
      {/* antenna */}
      <line x1="50" y1="10" x2="50" y2="24" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="9" r="6" fill="#fde047" stroke="#1f2937" strokeWidth="3" />

      {/* head */}
      <rect x="16" y="24" width="68" height="48" rx="18" fill="#7dd3fc" stroke="#1f2937" strokeWidth="4" />

      {/* eyes */}
      <circle cx="37" cy="45" r="9" fill="white" stroke="#1f2937" strokeWidth="3" />
      <circle cx="63" cy="45" r="9" fill="white" stroke="#1f2937" strokeWidth="3" />
      <circle cx="39" cy="46" r="4" fill="#1f2937" />
      <circle cx="65" cy="46" r="4" fill="#1f2937" />

      {/* mouth */}
      {talking ? (
        <ellipse cx="50" cy="61" rx="9" ry="4" fill="#1f2937">
          <animate attributeName="ry" values="2;6;3;7;2" dur="0.6s" repeatCount="indefinite" />
        </ellipse>
      ) : happy ? (
        <path d="M36 58 Q50 72 64 58" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M40 60 Q50 66 60 60" fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* body */}
      <rect x="26" y="76" width="48" height="34" rx="12" fill="#fcd34d" stroke="#1f2937" strokeWidth="4" />
      <text x="50" y="100" fontSize="20" textAnchor="middle">⚡</text>
    </svg>
  )
}