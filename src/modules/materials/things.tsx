import type { ReactNode } from 'react'

// 🧱 The materials of the chapter as small pictures around (0, 0), about 60 wide.
export type Stuff = 'iron' | 'copper' | 'wood' | 'card' | 'straw' | 'stone' | 'chalk' | 'foam' | 'brick' | 'salt' | 'sugar' | 'sand' | 'glass' | 'butter' | 'nail' | 'candle' | 'diamond' | 'water' | 'balloon' | 'lamp' | 'bell' | 'jaggery' | 'mud'
const slab = (c: string, d: string, more?: ReactNode) => <g><path d="M-28 -12L-8 -22H30L12 -12Z" fill={c} /><path d="M-28 -12H12V16H-28Z" fill={c} /><path d="M12 -12L30 -22V6L12 16Z" fill={d} /><path d="M-28 -12L-8 -22H30L12 -12Z" fill="#fff" opacity="0.25" />{more}</g>
const heap = (c: string, dots: string) => <g><path d="M-30 18Q-12 -18 0 -20Q12 -18 30 18Z" fill={c} />{[[-12, 8], [0, -6], [10, 6], [-3, 12], [18, 14], [5, -12], [-20, 14]].map(([x, y]) => <rect key={x} x={x} y={y} width={3.4} height={3.4} fill={dots} transform={`rotate(45 ${x} ${y})`} />)}</g>
const ART: Record<Stuff, ReactNode> = {
  iron: slab('#c3ccd7', '#7d8b9c', <path d="M-22 -4L-6 -18M-10 10L16 -14" stroke="#fff" strokeWidth="4" opacity="0.7" strokeLinecap="round" />),
  copper: slab('#f0975a', '#b75a22', <path d="M-22 -4L-6 -18M-10 10L16 -14" stroke="#fff" strokeWidth="4" opacity="0.6" strokeLinecap="round" />),
  wood: slab('#c08a54', '#8a5a33', <path d="M-24 -4H8M-24 4H2M-20 10H8" stroke="#8a5a33" strokeWidth="2" />),
  card: slab('#d3a870', '#a37a45', <path d="M-28 2h40" stroke="#a37a45" strokeWidth="2" strokeDasharray="3 3" />),
  straw: <g>{[-22, -14, -6, 2, 10, 18].map((x, i) => <path key={x} d={`M${x} ${20}L${x + (i % 2 ? 7 : -5)} -22`} stroke={i % 2 ? '#d9ad55' : '#eccb7c'} strokeWidth="6" strokeLinecap="round" />)}<path d="M-28 2H26" stroke="#a87a26" strokeWidth="5" /></g>,
  stone: slab('#a3aebd', '#6b7686', [[-18, 0], [-4, 6], [4, -5]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.4} fill="#6b7686" />)),
  chalk: <g>{[[-14, 0, -12], [8, 6, 14]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-6} y={-24} width={14} height={42} rx={4} fill="#fdfdf8" /><rect x={3} y={-24} width={5} height={42} rx={2} fill="#dcdccf" /></g>)}</g>,
  foam: slab('#ffc2d3', '#e98ba6', [[-20, 2], [-8, -5], [0, 8], [6, -2], [-14, 10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={3} fill="#e98ba6" />)),
  brick: slab('#d9694a', '#a5432a', <rect x={-18} y={-5} width={20} height={11} rx={2} fill="#b8503a" />),
  salt: slab('#ffffff', '#cbd8e6', [[-16, 2], [-2, -4], [4, 8]].map(([x, y]) => <path key={x} d={`M${x - 4} ${y}l4 -5l4 5l-4 5Z`} fill="#dbe6f0" />)),
  mud: slab('#9b7048', '#6f4d2e', <path d="M-20 -4l12 5M-4 8l10 -4M-22 10l8 2" stroke="#6f4d2e" strokeWidth="2.4" strokeLinecap="round" />),
  jaggery: slab('#c9862c', '#8f5714'),
  sugar: heap('#ffffff', '#c5d5e4'), sand: heap('#e0b25c', '#a87a26'),
  glass: <g><rect x={-25} y={-26} width={50} height={48} rx={3} fill="url(#i2-glass)" opacity="0.75" stroke="#7fb8d6" strokeWidth="3" /><path d="M-16 12L4 -18M-2 14L16 -12" stroke="#fff" strokeWidth="5" opacity="0.8" strokeLinecap="round" /></g>,
  butter: <g><path d="M-24 -26H16L26 -16V22H-24Z" fill="#f7ecd0" stroke="#dcc894" strokeWidth="2" /><path d="M16 -26V-16H26Z" fill="#dcc894" /></g>,
  nail: <g transform="rotate(38)"><rect x={-4} y={-22} width={8} height={40} fill="url(#i2-steel)" /><path d="M-4 18L0 28L4 18Z" fill="#8b97a6" /><rect x={-11} y={-28} width={22} height={7} rx={2} fill="#7b8798" /></g>,
  candle: <g><rect x={-10} y={-10} width={20} height={34} rx={3} fill="#fff4cf" /><rect x={3} y={-10} width={7} height={34} fill="#e8d398" /><path d="M0 -10v-6" stroke="#334155" strokeWidth="2.4" /><path d="M0 -32Q9 -20 0 -15Q-9 -20 0 -32Z" fill="#ff9d2e" /></g>,
  diamond: <g><path d="M-16 -20H16L28 -4L0 24L-28 -4Z" fill="#9be7ff" /><path d="M-16 -20L-10 -4L0 24L10 -4L16 -20M-28 -4H28" stroke="#fff" strokeWidth="2.4" fill="none" /></g>,
  water: <path d="M0 -26Q26 4 16 16Q0 32 -16 16Q-26 4 0 -26Z" fill="url(#i2-water)" />,
  balloon: <g><ellipse cy={-8} rx={20} ry={23} fill="#e11d74" /><ellipse cx={-7} cy={-15} rx={4} ry={7} fill="#fff" opacity="0.6" /><path d="M0 15l-4 5h8ZM0 20q6 5 0 11" stroke="#9d174d" strokeWidth="2" fill="#e11d74" /></g>,
  lamp: <g><path d="M-14 -8Q-14 -26 0 -26Q14 -26 14 -8Q14 0 7 6V12H-7V6Q-14 0 -14 -8Z" fill="#ffe27a" /><rect x={-7} y={12} width={14} height={11} rx={2} fill="#7b8798" />{[-60, -20, 20, 60].map((a) => <path key={a} d="M0 -31v-5" stroke="#f59e0b" strokeWidth="3.4" strokeLinecap="round" transform={`rotate(${a} 0 -8)`} />)}</g>,
  bell: <g><path d="M-20 12Q-14 4 -14 -8Q-13 -24 0 -24Q13 -24 14 -8Q14 4 20 12Z" fill="url(#i2-yellow)" /><circle cy={16} r={5} fill="#b46f04" /><path d="M24 -14q6 8 0 16M-24 -14q-6 8 0 16" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round" /></g>,
}
export const Thing = ({ id, x = 0, y = 0, s = 1 }: { id: Stuff; x?: number; y?: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={24} rx={27} ry={4} fill="#10240f" opacity="0.13" />{ART[id]}</g>
