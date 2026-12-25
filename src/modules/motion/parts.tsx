import Strip from '../game/Strip'
import { Txt } from '../kit'
import { STEPS } from './cast'

// 📏 Measuring things of Chapter 5.
export const MoonStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="How the Moon lander is built" />

// a hand stretched from thumb to little finger: w wide, its middle at x, the finger tips on the line y
export const Hand = ({ x, y, w, skin, sleeve }: { x: number; y: number; w: number; skin: string; sleeve: string }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 100})`}>
    <path d="M-46 4L-14 44M-24 -26L-8 34M0 -34V34M22 -26L8 34M46 4L14 40" stroke={skin} strokeWidth="13" strokeLinecap="round" /><path d="M-22 34Q0 14 22 34L18 66H-18Z" fill={skin} /><rect x={-20} y={60} width={40} height={24} rx={6} fill={sleeve} />
    <path d="M-46 1l-3 -3M-25 -30l-1 -3M0 -39v-1M23 -30l1 -3M46 1l3 -3" stroke="#ffe4d1" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
  </g>
)
// a ruler from `from` to `to` cm; px = points for one cm; (x, y) = its zero, upper edge
export function Ruler({ x, y, from = 0, to = 10, px = 36, broken }: { x: number; y: number; from?: number; to?: number; px?: number; broken?: boolean }) {
  const a = x + from * px - (broken ? 6 : 12)
  const b = x + to * px + 12
  return (
    <g>
      <path d={broken ? `M${a} ${y}H${b}V${y + 46}H${a - 8}L${a + 6} ${y + 34}L${a - 5} ${y + 22}L${a + 7} ${y + 11}Z` : `M${a} ${y}H${b}V${y + 46}H${a}Z`} fill="url(#i2-yellow)" /><path d={`M${a + 6} ${y + 44}H${b}`} stroke="#000" strokeWidth="4" opacity="0.1" />
      {Array.from({ length: (to - from) * 2 + 1 }, (_, i) => { const v = from + i / 2; const whole = i % 2 === 0; return <g key={i}><path d={`M${x + v * px} ${y}v${whole ? 15 : 8}`} stroke="#3b2c05" strokeWidth={whole ? 2.2 : 1.4} />{whole && <Txt x={x + v * px} y={y + 33} size={17} fill="#3b2c05">{v}</Txt>}</g> })}
    </g>
  )
}
export const Bolt = ({ x, y, w }: { x: number; y: number; w: number }) => <g transform={`translate(${x} ${y})`}><path d={`M0 -24H14V0H0Z`} fill="#5b6777" /><rect x={13} y={-18} width={w - 13} height={12} fill="url(#i2-steel)" />{Array.from({ length: Math.max(0, Math.floor((w - 60) / 7)) }, (_, i) => <path key={i} d={`M${44 + i * 7} -18l4 12`} stroke="#64748b" strokeWidth="1.8" />)}</g>
