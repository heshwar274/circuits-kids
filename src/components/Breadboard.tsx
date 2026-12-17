import { memo } from 'react'
import { BB_H, BB_W, COLS, ROWS, ROW_Y, colX, holesOf } from '../breadboardShape'

// 🔳 The breadboard, drawn like a real one. glow: strips that light up (see stripOf).
type Props = { x: number; y: number; glow?: string }

// glow is a text ("t7 p"), so nothing is drawn again while other things on the board move
export default memo(function Breadboard({ x, y, glow = '' }: Props) {
  const letter = (r: string, side: number) => (
    <text key={`${r}${side}`} x={side} y={ROW_Y[r] + 3} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">
      {r}
    </text>
  )
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width={BB_W} height={BB_H} rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <path d={`M 12 12 H ${BB_W - 12}`} stroke="#dc2626" strokeWidth="2" />
      <path d={`M 12 52 H ${BB_W - 12}`} stroke="#2563eb" strokeWidth="2" />
      <text x="8" y="27" fontSize="14" textAnchor="middle" fill="#dc2626" fontWeight="bold">+</text>
      <text x="8" y="47" fontSize="14" textAnchor="middle" fill="#2563eb" fontWeight="bold">−</text>
      <rect x="0" y="166" width={BB_W} height="14" fill="#e2e8f0" />
      {glow.split(' ').filter(Boolean).map((strip) => {
        const holes = holesOf(strip)
        const [a, b] = [holes[0], holes[holes.length - 1]]
        const [x1, x2] = [colX(Number(a.slice(1))), colX(Number(b.slice(1)))]
        return <path key={strip} d={`M ${x1} ${ROW_Y[a[0]]} L ${x2} ${ROW_Y[b[0]]}`} stroke="#4ade80" strokeWidth="15" strokeLinecap="round" opacity="0.8" />
      })}
      {Array.from({ length: COLS }, (_, i) => (
        <text key={i} x={colX(i + 1)} y="66" fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">
          {i + 1}
        </text>
      ))}
      {ROWS.slice(2).flatMap((r) => [letter(r, 8), letter(r, BB_W - 7)])}
      <path
        d={ROWS.flatMap((r) => Array.from({ length: COLS }, (_, i) => `M ${colX(i + 1) - 3.5} ${ROW_Y[r] - 3.5} h 7 v 7 h -7 z`)).join(' ')}
        fill="#334155"
      />
    </g>
  )
})
