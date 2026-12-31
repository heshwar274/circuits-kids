import { KINDS, WATER_AT, stuffOf } from '../mySensors'
import type { Design } from '../mySensors'

// 🧪 The picture of a sensor a student is inventing: the feeler in its real place, and what it feels now.
// Box: 480 × 270. level: 0 … 1. yes: the sensor says YES (the lamp is on).
const METAL: Record<string, string> = { foil: '#cbd5e1', coins: '#fbbf24', nails: '#94a3b8', wire: '#ea580c', paper: '#fefce8', plastic: '#60a5fa', wood: '#b45309', straw: '#f472b6' }

const Lamp = ({ yes }: { yes: boolean }) => (
  <g transform="translate(428 62)">
    {yes && <circle r="44" fill="#fde047" opacity="0.35"><animate attributeName="r" values="36;46;36" dur="0.8s" repeatCount="indefinite" /></circle>}
    <path d="M-17 16V-4A17 17 0 0 1 17 -4V16Z" fill={yes ? '#f59e0b' : '#64748b'} stroke="#0f172a" strokeWidth="3" /><rect x="-23" y="16" width="46" height="10" rx="3" fill="#0f172a" />
    <text y="48" fontSize="17" fontWeight="800" textAnchor="middle" fill="#fff">{yes ? 'YES!' : 'no'}</text>
  </g>
)

function Touch({ d, level }: { d: Design; level: number }) {
  const gap = [14, 34, 120][d.p]
  const color = METAL[d.m] ?? '#e2e8f0'
  const down = level > 0.5
  return (
    <g>
      <rect width="480" height="270" fill="#1e3a5f" /><rect y="150" width="480" height="120" fill="#b7793f" /><path d="M0 178H480M0 214H480" stroke="#8a5628" strokeWidth="2" opacity="0.6" />
      <path d={`M${215 - gap / 2 - 45} 205C120 250 60 246 40 270M${215 + gap / 2 + 45} 205C330 250 380 240 400 270`} stroke="#ef4444" strokeWidth="5" fill="none" />
      {[-1, 1].map((s) => {
        const x = 215 + s * (gap / 2 + 35)
        return d.m === 'coins' ? <g key={s}><ellipse cx={x} cy="198" rx="36" ry="17" fill="#b45309" /><ellipse cx={x} cy="193" rx="36" ry="17" fill={color} stroke="#d97706" strokeWidth="3" /></g> : <path key={s} d={`M${x - 35} 178L${x + 33} 174L${x + 36} 208L${x - 32} 212Z`} fill={d.m ? color : 'none'} stroke={d.m ? '#475569' : '#fff'} strokeWidth="2.5" strokeDasharray={d.m ? undefined : '7 6'} />
      })}
      {/* one finger covers at most a finger's width */}
      <g transform={`translate(${d.p === 2 ? 215 + gap / 2 + 20 : 215} ${down ? 190 : 96})`} style={{ transition: 'transform 0.25s' }}>
        <path d="M-24 -8Q-24 8 0 8Q24 8 24 -8V-110H-24Z" fill="#e8a87c" stroke="#8a4b24" strokeWidth="3" /><path d="M-13 -20Q-13 -36 0 -36Q13 -36 13 -20V-8Q0 -2 -13 -8Z" fill="#fbe3d3" />
      </g>
    </g>
  )
}

function Water({ d, level }: { d: Design; level: number }) {
  const [top, bottom] = [40, 240]
  const surface = bottom - level * (bottom - top - 12)
  const tip = bottom - WATER_AT[d.p] * (bottom - top - 12)
  const color = METAL[d.m] ?? '#e2e8f0'
  return (
    <g>
      <rect width="480" height="270" fill="#134e4a" /><rect y="240" width="480" height="30" fill="#0f3a37" />
      <rect x="120" y={top} width="190" height={bottom - top} fill="#e0f2fe" opacity="0.18" />
      <g style={{ transition: 'transform 0.3s' }}>
        <rect x="122" y={surface} width="186" height={bottom - surface} fill="#0ea5e9" opacity="0.75" />
        {level > 0.02 && <path d={`M122 ${surface}q23 -7 46 0t47 0t47 0t46 0v8H122Z`} fill="#7dd3fc" opacity="0.9" />}
      </g>
      {[190, 240].map((x) => (
        <g key={x}>
          <path d={`M${x} ${top - 8}C${x} 10 ${x + (x < 200 ? -90 : 90)} 24 ${x < 200 ? 60 : 372} 24`} stroke="#ef4444" strokeWidth="4" fill="none" />
          {d.m ? <><rect x={x - 4} y={top - 12} width="8" height={tip - top + 12} rx="3" fill={color} stroke="#334155" strokeWidth="1.5" />{d.m === 'nails' && <rect x={x - 11} y={top - 16} width="22" height="7" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />}</> : <rect x={x - 5} y={top - 10} width="10" height={tip - top + 10} rx="3" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="6 5" />}
        </g>
      ))}
      <path d={`M120 ${top}V${bottom}H310V${top}`} fill="none" stroke="#e2e8f0" strokeWidth="6" strokeLinejoin="round" />
      <path d="M20 86H92Q108 86 108 102V110" stroke="#94a3b8" strokeWidth="14" fill="none" />
    </g>
  )
}

function Light({ d, level }: { d: Design; level: number }) {
  const turn = [0, 62, 180][d.p]
  const cover = { glass: '#bae6fd', card: '#a16207', foil: '#cbd5e1' }[d.m as 'glass']
  return (
    <g>
      <rect width="480" height="270" fill="#0b1224" /><rect width="480" height="270" fill="#7dd3fc" opacity={level} /><rect y="216" width="480" height="54" fill="#14532d" /><rect y="216" width="480" height="54" fill="#22c55e" opacity={level * 0.8} />
      <circle cx="215" cy="48" r="60" fill="#fde047" opacity={level * 0.35} /><circle cx="215" cy="48" r="30" fill="#fde047" opacity={0.12 + level * 0.88} />
      {level > 0.3 && [-40, 0, 40].map((x) => <path key={x} d={`M${215 + x * 0.6} 88L${215 + x} 122`} stroke="#fde047" strokeWidth="5" strokeLinecap="round" opacity={level} />)}
      <path d="M215 176V222" stroke="#64748b" strokeWidth="9" />
      <g transform={`rotate(${turn} 215 168)`} style={{ transition: 'transform 0.4s', transformOrigin: '215px 168px' }}>
        <rect x="185" y="154" width="60" height="28" rx="5" fill="#334155" /><circle cx="215" cy="150" r="17" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" /><path d="M205 156v-9h7v7h7v-9h7" stroke="#7c2d12" strokeWidth="2.6" fill="none" />
        {cover && <rect x="190" y="122" width="50" height="9" rx="3" fill={cover} opacity={d.m === 'glass' ? 0.55 : 1} stroke="#fff" strokeWidth="1.500" />}
      </g>
    </g>
  )
}

export default function SensorScene({ design, level, yes, className = '' }: { design: Design; level: number; yes?: boolean; className?: string }) {
  const Draw = { touch: Touch, water: Water, light: Light }[design.k]
  const k = KINDS[design.k]
  return (
    <svg viewBox="0 0 480 270" className={className} role="img" aria-label={`${k.name} sensor${stuffOf(design) ? `, ${stuffOf(design)!.name}` : ''}`}>
      <Draw d={design} level={level} />
      {yes !== undefined && <Lamp yes={yes} />}
    </svg>
  )
}
