import type { Electric, Lab } from '../lab/types'
import { OPEN } from '../lab/types'

// 🔬 the experiment part on the board: a little stage between its two legs
export default function LabPart({ x, y, lab, now, amps, rotation = 0 }: { x: number; y: number; lab?: Lab; now?: Electric; amps: number; rotation?: number }) {
  const flowing = amps > 0.0005
  const gap = !lab?.cell && (now?.ohms ?? 1) >= OPEN
  const name = lab?.part.name ?? 'experiment'
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`rotate(${rotation} 75 45)`}>
        <line x1={8} y1={45} x2={30} y2={45} stroke={lab?.cell ? '#111827' : '#64748b'} strokeWidth={5} strokeLinecap="round" />
        <line x1={120} y1={45} x2={142} y2={45} stroke={lab?.cell ? '#dc2626' : '#64748b'} strokeWidth={5} strokeLinecap="round" />
      </g>
      <rect x={24} y={8} width={102} height={74} rx={14} fill={flowing ? '#fef9c3' : '#e0f2fe'} stroke={flowing ? '#f59e0b' : '#0369a1'} strokeWidth={3} strokeDasharray={gap ? '7 5' : undefined} />
      <text x={75} y={40} fontSize={30} textAnchor="middle" dominantBaseline="central">
        {lab?.part.emoji ?? '🔬'}
      </text>
      <text x={75} y={72} fontSize={name.length > 14 ? 9 : 11} fontWeight={800} fill="#0f172a" textAnchor="middle">
        {name}
      </text>
      {lab?.cell && rotation === 0 && (
        <>
          <text x={17} y={34} fontSize={17} fontWeight={900} fill="#111827" textAnchor="middle">−</text>
          <text x={133} y={34} fontSize={17} fontWeight={900} fill="#dc2626" textAnchor="middle">+</text>
        </>
      )}
    </g>
  )
}
