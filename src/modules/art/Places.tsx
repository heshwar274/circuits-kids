import type { ReactNode } from 'react'
import { Paint, Tree } from './Nature'
import { House } from './Things'

// 🏞️ Places of the chapter games, 460 × 250: the open country with hills and solar houses, and a bright workshop.

type Mood = 'day' | 'evening' | 'grey' | 'night' | 'storm'
type CountryProps = { ground?: number; move?: number; mood?: Mood; cam?: [x: number, y: number, zoom: number]; houses?: boolean; children?: ReactNode; front?: ReactNode }
const wrap = (v: number, n: number) => ((v % n) + n) % n

// move: how far the land has gone by (points); the hills go slower than the trees
export function Country({ ground = 176, move = 0, mood = 'day', cam = [230, 125, 1], houses = true, children, front }: CountryProps) {
  const dark = mood === 'night' || mood === 'storm'
  return (
    <g>
      <Paint />
      <g transform={`translate(230 125) scale(${cam[2]}) translate(${-cam[0]} ${-cam[1]})`}>
        <rect x={-120} y={-120} width={700} height={420} fill={`url(#i2-${mood})`} />
        {mood === 'day' && <><circle cx={400} cy={38} r={38} fill="#fff6b8" opacity="0.35" /><circle cx={400} cy={38} r={20} fill="url(#i2-sun)" /></>}
        {!dark && [0, 1, 2].map((i) => <g key={i} fill="#fff" opacity="0.85" transform={`translate(${wrap(60 + i * 200 - move * 0.05, 640) - 90} ${34 + (i % 2) * 24})`}><ellipse rx={32} ry={9} /><ellipse cx={-9} cy={-7} rx={14} ry={10} /><ellipse cx={11} cy={-8} rx={17} ry={12} /></g>)}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M-130 0Q0 -74 130 0Z`} fill={dark ? '#2c4258' : '#8cc7a0'} transform={`translate(${wrap(i * 190 - move * 0.15, 760) - 150} ${ground + 2})`} />)}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M-120 0Q-20 -46 120 0Z`} fill={dark ? '#24524a' : '#5fae62'} transform={`translate(${wrap(i * 190 + 90 - move * 0.35, 760) - 150} ${ground + 3})`} />)}
        <rect x={-120} y={ground} width={700} height={200} fill={dark ? '#1f4a38' : 'url(#i2-green)'} />
        {[0, 1, 2, 3, 4, 5].map((i) => { const x = wrap(i * 112 - move * 0.6, 672) - 90; return i % 3 === 1 && houses ? <House key={i} x={x} y={ground + 8} s={0.95} lit={dark} /> : <Tree key={i} x={x} y={ground + 8} grow={0.42} neem={i % 2 === 0} /> })}
        {children}
        {dark && <rect x={-120} y={-120} width={700} height={420} fill="#0a1226" opacity="0.25" />}
      </g>
      {front}
    </g>
  )
}

// a bright room with a floor: workshop, laboratory, kitchen. y of the floor edge = floor
export const Room = ({ floor = 196, shelf = true, children }: { floor?: number; shelf?: boolean; children?: ReactNode }) => (
  <g>
    <Paint />
    <rect width={460} height={250} fill="url(#i2-wall)" />
    <rect x={18} y={18} width={104} height={70} rx={6} fill="#fff" /><rect x={24} y={24} width={92} height={58} fill="url(#i2-day)" /><path d="M24 70Q50 56 78 68T116 64V82H24Z" fill="#6bb86a" /><path d="M70 24v58" stroke="#fff" strokeWidth="4" />
    {shelf && <g><rect x={330} y={58} width={112} height={7} rx={2} fill="#a87b4f" /><rect x={340} y={30} width={24} height={28} rx={3} fill="#f59e0b" /><rect x={368} y={22} width={14} height={36} rx={2} fill="#2563eb" /><rect x={385} y={27} width={12} height={31} rx={2} fill="#16a34a" /><circle cx={420} cy={44} r={14} fill="#e11d48" /><circle cx={416} cy={40} r={4} fill="#fff" opacity="0.5" /></g>}
    <rect y={floor} width={460} height={250 - floor} fill="url(#i2-floor)" /><rect y={floor} width={460} height={4} fill="#fff" opacity="0.6" />
    {children}
  </g>
)
