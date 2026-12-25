import type { ReactNode } from 'react'
import { Paint, Tree } from '../art/Nature'
import { House } from '../art/Things'
import { rnd } from '../game/ease'
import Strip from '../game/Strip'
import { STEPS } from './cast'

// 🏡 The village, cut open: above the ground the forest, houses, well and hill; below it the soil and the water under the ground.
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const TownStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="The village" />
export const Stump = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M-6 0L-5 -9H5L6 0Z" fill="#8a5a33" /><ellipse cy={-9} rx={5} ry={2.2} fill="#e0b98a" /></g>
export const Mill = ({ x, y, s = 1, turn }: { x: number; y: number; s?: number; turn: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 0L-1.6 -74H1.6L3 0Z" fill="#e8eef4" /><g transform={`translate(0 -74) rotate(${turn})`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0Q8 -16 2 -44Q-3 -22 0 0Z" fill="#fff" stroke="#b6c6d6" strokeWidth="1" transform={`rotate(${a})`} />)}</g><circle cy={-74} r={4} fill="#94a3b8" /></g>
export const Panel = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-20 0L-13 -17H21L15 0Z" fill="#1f4e9e" stroke="#dbe7f5" strokeWidth="2" /><path d="M-9 0L-2 -17M3 0L10 -17M-16 -8.5H18" stroke="#9ec5ff" strokeWidth="1.3" /></g>
export const Rain = ({ t, x0 = 0, w = 460, h = 150, n = 40 }: { t: number; x0?: number; w?: number; h?: number; n?: number }) => <g stroke="#5ab4ee" strokeWidth="3" strokeLinecap="round">{range(n).map((i) => { const y = (t * 330 + rnd(i, 2) * h * 3) % h; return <path key={i} d={`M${x0 + rnd(i) * w} ${y}l-2 11`} /> })}</g>
export const Smoke = ({ x, y, t, n = 5 }: { x: number; y: number; t: number; n?: number }) => <g>{range(n).map((i) => { const f = (t * 0.35 + i / n) % 1; return <circle key={i} cx={x + f * 34 + Math.sin(f * 7 + i) * 4} cy={y - f * 70} r={6 + f * 13} fill="#475569" opacity={0.6 * (1 - f)} /> })}</g>
type TownProps = { trees?: number; water?: number; t?: number; coal?: number; solar?: boolean; mill?: boolean; bare?: boolean; dry?: boolean; stone?: boolean; bucket?: number; children?: ReactNode }
// trees 0 … 8, water 0 … 1 (how high the water under the ground stands), coal 0 … 1 (size of the heap), bucket 0 … 1 (how deep it hangs)
export function Town({ trees = 8, water = 0.9, t = 0, coal = 0, solar, mill, bare, dry, stone, bucket = 0, children }: TownProps) {
  const level = 246 - water * 62
  const grass = dry ? '#d2b071' : '#78c257'
  return (
    <g>
      <Paint /><rect width={460} height={260} fill={dry ? '#f7dfae' : 'url(#i2-day)'} /><circle cx={366} cy={34} r={20} fill="#ffd23f" />
      <path d="M0 154Q80 104 190 146T330 150V170H0Z" fill={dry ? '#dcbf86' : '#8ecb8f'} /><path d="M310 162Q376 62 460 70V170H310Z" fill={bare ? '#b98a56' : dry ? '#c9a566' : '#5fae62'} />
      {!bare && [[372, 118], [404, 92], [438, 84], [414, 132]].map(([x, y]) => <Tree key={x} x={x} y={y} grow={0.24} neem />)}{mill && <Mill x={432} y={78} s={0.8} turn={t * 110} />}
      <rect y={158} width={460} height={110} fill="#8a5f35" /><rect y={158} width={460} height={9} fill={grass} />{stone && <rect x={176} y={156} width={284} height={11} fill="#a3adba" />}
      {range(30).map((i) => <circle key={i} cx={rnd(i) * 460} cy={176 + rnd(i, 2) * 78} r={3 + rnd(i, 3) * 4} fill="#74502c" />)}
      {water > 0.03 && <path d={`M0 ${level}${range(12).map((i) => `q20 ${i % 2 ? 4 : -4} 40 0`).join('')}V270H0Z`} fill="#3fa0de" opacity="0.72" />}
      {range(8).map((i) => { const x = 18 + i * 20; const y = 163 + (i % 2) * 6; return i < trees ? <Tree key={i} x={x} y={y} grow={0.42 * Math.min(1, trees - i + 0.2)} neem={i % 3 === 0} /> : <Stump key={i} x={x} y={y} /> })}
      <rect x={213} y={150} width={34} height={104} fill="#3b2f25" />{water > 0.03 && <rect x={213} y={level} width={34} height={254 - level} fill="#4fb4e8" />}<rect x={207} y={140} width={46} height={24} rx={3} fill="#a8b3c0" /><path d="M207 152H253M222 140V152M238 152V164" stroke="#7d8896" strokeWidth="2" /><path d="M209 140V106H251V140" stroke="#8a5a33" strokeWidth="5" fill="none" /><path d="M200 108L230 88L260 108Z" fill="#c2410c" /><path d={`M230 108V${130 + bucket * 92}`} stroke="#e8d3a6" strokeWidth="2.4" /><path d={`M220 ${130 + bucket * 92}H240L237 ${146 + bucket * 92}H223Z`} fill="#94a3b8" />
      {[288, 336].map((x) => <g key={x}><House x={x} y={164} s={1.15} plain />{solar && <Panel x={x} y={126} s={0.7} />}</g>)}{coal > 0 && <path d={`M${376 - 26 * coal} 163Q376 ${163 - 44 * coal} ${376 + 26 * coal} 163Z`} fill="#1f2937" />}
      {children}
    </g>
  )
}
export const Coal = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path d="M-16 8L-12 -9L3 -14L16 -4L13 10L-3 13Z" fill="#1f2937" stroke="#475569" strokeWidth="2" transform={`translate(${x} ${y}) scale(${s})`} />
