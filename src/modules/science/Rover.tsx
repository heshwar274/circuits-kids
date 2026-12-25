// 🤖 The rover on Mars, drawn from the side. (x, y) = the point under the middle of its wheels.
// dust: 0 to 1 on the solar panel · light: the status light · antenna: angle in degrees · glow: the heater is on

export const INK = '#1f2937'

type Props = { x: number; y: number; dust?: number; light?: 'red' | 'green' | 'off'; antenna?: number; glow?: boolean; sunk?: boolean; wheel?: number }
export function Rover({ x, y, dust = 0, light = 'red', antenna = -30, glow, sunk, wheel = 0 }: Props) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* solar panel */}
      <rect x={-62} y={-78} width={124} height={10} fill="#1e3a8a" stroke={INK} strokeWidth="2" />
      {[-46, -22, 2, 26, 50].map((px) => <path key={px} d={`M${px} -78V-68`} stroke="#60a5fa" strokeWidth="1" />)}
      <rect x={-62} y={-80} width={124} height={12} fill="#b45309" opacity={0.85 * dust} />
      <path d="M-2 -68V-52" stroke={INK} strokeWidth="4" />
      {/* body */}
      <rect x={-46} y={-54} width={92} height={30} rx={4} fill={glow ? '#fed7aa' : '#e5e7eb'} stroke={INK} strokeWidth="2.5" />
      <circle cx={30} cy={-39} r={5} fill={light === 'green' ? '#22c55e' : light === 'red' ? '#ef4444' : '#6b7280'} stroke={INK} strokeWidth="1.5">
        {light === 'red' && <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />}
      </circle>
      {/* camera mast and antenna */}
      <path d="M-30 -54V-96" stroke={INK} strokeWidth="3" />
      <rect x={-40} y={-106} width={20} height={11} rx={2} fill="#9ca3af" stroke={INK} strokeWidth="2" />
      <circle cx={-26} cy={-100} r={3} fill="#0ea5e9" />
      <g transform={`translate(16 -54) rotate(${antenna})`}>
        <path d="M0 0V-22" stroke={INK} strokeWidth="2.5" />
        <path d="M-10 -22Q0 -34 10 -22Z" fill="#d1d5db" stroke={INK} strokeWidth="2" />
      </g>
      {/* legs and wheels */}
      <path d="M-40 -24L-48 -8M0 -24V-8M40 -24L48 -8" stroke={INK} strokeWidth="3" />
      {[-48, 0, 48].map((wx) => (
        <g key={wx} transform={`translate(${wx} ${sunk && wx === 48 ? 4 : 0})`}>
          <circle cx={0} cy={0} r={10} fill="#374151" stroke={INK} strokeWidth="2" />
          <path d={`M0 0L${8 * Math.cos(wheel)} ${8 * Math.sin(wheel)}`} stroke="#9ca3af" strokeWidth="2" />
        </g>
      ))}
    </g>
  )
}

// red ground, a pale sky, hills and rocks
export function Mars({ w, h, ground }: { w: number; h: number; ground: number }) {
  return (
    <g>
      <rect width={w} height={h} fill="#fde2c6" />
      <circle cx={w - 60} cy={40} r={14} fill="#fef3c7" opacity="0.9" />
      <path d={`M0 ${ground - 20}Q${w * 0.2} ${ground - 60} ${w * 0.4} ${ground - 24}T${w * 0.8} ${ground - 30}T${w} ${ground - 18}V${ground}H0Z`} fill="#c2410c" opacity="0.45" />
      <rect y={ground} width={w} height={h - ground} fill="#c2410c" />
      {[40, 150, 300, 390].map((rx, i) => <ellipse key={rx} cx={rx} cy={ground + 12 + (i % 2) * 14} rx={10 + (i % 3) * 4} ry={5} fill="#7c2d12" />)}
    </g>
  )
}
