import type { Electric, Lab } from '../lab/types'
import { OPEN } from '../lab/types'
import { HeaderPins } from './MoreParts'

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

// 🕵️ the sensor module of a secret mission: power, ground and one or two signal legs
export function LabModule({ x, y, lab, powered, rotation = 0 }: { x: number; y: number; lab?: Lab; powered: boolean; rotation?: number }) {
  const two = (lab?.module ?? 1) >= 2
  const w = lab?.module === 3 ? 158 : two ? 128 : 98
  const names = lab?.legs ?? ['VCC', 'GND', 'OUT', 'OUT 2', 'OUT 3']
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={6} y={6} width={w} height={58} rx={7} fill="#0e7490" stroke="#164e63" strokeWidth={3} />
      <text x={22} y={23} fontSize={20} textAnchor="middle" dominantBaseline="central">
        {lab?.part.emoji ?? '🔬'}
      </text>
      <text x={35} y={26} fontSize={two ? 11 : 9} fontWeight={800} fill="#fff">
        {lab?.part.name ?? 'sensor'}
      </text>
      <circle cx={w - 4} cy={14} r={3} fill={powered ? '#4ade80' : '#450a0a'} />
      <HeaderPins
        rotation={rotation}
        y={84}
        pins={[
          { x: 25, name: names[0], color: '#dc2626' },
          { x: 55, name: names[1], color: '#111827' },
          { x: 85, name: names[2] },
          ...(two ? [{ x: 115, name: names[3] }] : []),
          ...(lab?.module === 3 ? [{ x: 145, name: names[4] }] : []),
        ]}
      />
    </g>
  )
}
