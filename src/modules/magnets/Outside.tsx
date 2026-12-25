import type { ReactNode } from 'react'
import { Stage, Txt } from '../kit'

// A field seen from where you stand. A mountain is far in front of you (north), the Sun rises on your right (east).
const [CX, CY, FLAT] = [220, 178, 0.5]
// a place in the field: u along the direction `angle`, v to the side of it, h = height
// eslint-disable-next-line react-refresh/only-export-components
export function spot(angle: number, u: number, v = 0, h = 0): [number, number] {
  const a = (angle * Math.PI) / 180
  return [CX + u * Math.sin(a) + v * Math.cos(a), CY - (u * Math.cos(a) - v * Math.sin(a)) * FLAT - h]
}
const points = (list: [number, number][]) => list.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')

// a solid bar with two ends, lying flat at height h
export function Bar3D({ angle, long, wide, tall, h, front, back, letters }: { angle: number; long: number; wide: number; tall: number; h: number; front: [string, string]; back: [string, string]; letters?: boolean }) {
  const half = (from: number, to: number, [top, side]: [string, string]) => {
    const c: [number, number][] = [[from, -wide], [to, -wide], [to, wide], [from, wide]]
    return {
      sides: c.map(([u, v], i) => {
        const [u2, v2] = c[(i + 1) % 4]
        return <polygon key={i} points={points([spot(angle, u, v, h), spot(angle, u2, v2, h), spot(angle, u2, v2, h - tall), spot(angle, u, v, h - tall)])} fill={side} stroke={side} />
      }),
      top: <polygon points={points(c.map(([u, v]) => spot(angle, u, v, h)))} fill={top} stroke="#1f2937" strokeWidth="1.5" />,
    }
  }
  const f = half(0, long, front)
  const b = half(-long, 0, back)
  const [n, s] = [spot(angle, long * 0.6, 0, h - 6), spot(angle, -long * 0.6, 0, h - 6)]
  return (
    <g>
      {f.sides}{b.sides}{f.top}{b.top}
      {letters && <><Txt x={n[0]} y={n[1]} size={17} fill="#fff">N</Txt><Txt x={s[0]} y={s[1]} size={17} fill="#fff">S</Txt></>}
    </g>
  )
}

type Props = { label: string; names: boolean; stops: number[]; side?: boolean; children: ReactNode } // stops: where the front end stopped, try by try (side: next to the bar, so that it does not hide them)
export default function Outside({ label, names, stops, side, children }: Props) {
  return (
    <Stage w={440} h={310} label={label}>
      <rect width={440} height={92} fill="#bae6fd" />
      <rect y={88} width={440} height={222} fill="#bbf7d0" />
      <path d="M140 92L205 22L235 52L255 36L305 92Z" fill="#64748b" /><path d="M205 22L188 41L203 46L216 33Z M255 36L245 45L258 50L266 48Z" fill="#fff" />
      <circle cx={415} cy={88} r={22} fill="#fbbf24" /><rect x={385} y={90} width={55} height={24} fill="#bbf7d0" />
      <text x={30} y={185} fontSize={38} textAnchor="middle">🏠</text>
      <text x={70} y={300} fontSize={34} textAnchor="middle">🌴</text>
      <Txt x={325} y={44} size={13}>mountain</Txt><Txt x={404} y={56} size={13}>sunrise</Txt>
      {names && (
        <g>
          <Txt x={330} y={64} size={16} fill="#b91c1c">NORTH</Txt><Txt x={412} y={134} size={16}>EAST</Txt>
          <Txt x={220} y={303} size={16} fill="#1d4ed8">SOUTH</Txt><Txt x={34} y={214} size={16}>WEST</Txt>
        </g>
      )}
      {stops.map((a, i) => {
        const [x, y] = spot(a, 108, side ? 26 + i * 24 : 0)
        return <g key={i}><circle cx={x} cy={y} r={9} fill="#fff" stroke="#b91c1c" strokeWidth="2.5" /><Txt x={x} y={y + 4.5} size={13} fill="#b91c1c">{i + 1}</Txt></g>
      })}
      {children}
    </Stage>
  )
}
