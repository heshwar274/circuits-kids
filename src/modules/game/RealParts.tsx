import { useId } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import type { Person } from './People'
import { towAt } from './grip'

// 🖐️ Things do not move by themselves: a hand that holds, a person who pushes or pulls, burner, tripod and stand.

// a closed hand that holds something at (x, y); a = the direction the arm comes from (0 = from the right, 90 = from below)
export const Grip = ({ x, y, a = -60, s = 1, sleeve = '#0f766e', skin = '#b5743a', len = 90 }: { x: number; y: number; a?: number; s?: number; sleeve?: string; skin?: string; len?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s} ${Math.abs(a) > 90 ? -s : s})`} style={{ pointerEvents: 'none' }}><path d={`M36 0H${len}`} stroke={sleeve} strokeWidth="24" /><path d="M4 0H40" stroke={skin} strokeWidth="15" /><rect x={-11} y={-12} width={26} height={24} rx={9} fill={skin} /><path d="M-9 -5H4M-10 1H4M-9 7H4" stroke="#000" strokeOpacity="0.28" strokeWidth="1.8" strokeLinecap="round" /></g>

// a person with both arms stretched forward; lean > 0 = pushes, lean < 0 = pulls
export const Reach = ({ p, x, y, s = 1, t = 0, lean = 0, flip, walk, feel }: { p: Person; x: number; y: number; s?: number; t?: number; lean?: number; flip?: boolean; walk?: boolean; feel?: 'happy' | 'sad' | 'wow' | 'think' | 'tired' }) => <g transform={`rotate(${flip ? -lean : lean} ${x} ${y})`}><Buddy p={p} x={x} y={y} s={s} t={t} flip={flip} walk={walk} feel={feel} armTurn={-75.5} armTurnL={-104.5} /></g>

// walks to the right and tows something on a rope; to = where the rope is tied
export const Tow = ({ p, x, y, s = 1, t = 0, to, walk, lean = 10, feel }: { p: Person; x: number; y: number; s?: number; t?: number; to: [number, number]; walk?: boolean; lean?: number; feel?: 'happy' | 'tired' }) => { const [a, b] = towAt(x, y, s, lean); return <g><path d={`M${to[0]} ${to[1]}L${a} ${b}`} stroke="#a16207" strokeWidth="5" strokeLinecap="round" /><g transform={`rotate(${lean} ${x} ${y})`}><Buddy p={p} x={x} y={y} s={s} t={t} walk={walk} feel={feel} armTurnL={62} /></g></g> }

// a person who sits; y = the height of the seat, looks to the right
export const Sit = ({ p, x, y, s = 1, t = 0, feel, lean = 0, reach, wave }: { p: Person; x: number; y: number; s?: number; t?: number; feel?: 'happy' | 'sad' | 'wow' | 'think' | 'tired'; lean?: number; reach?: boolean; wave?: boolean }) => { const id = useId().replace(/\W/g, ''); return <g transform={`translate(${x} ${y}) scale(${s})`}><g transform={`rotate(${lean})`}><clipPath id={id}><rect x={-60} y={-130} width={120} height={134} /></clipPath><g clipPath={`url(#${id})`}><Buddy p={p} x={0} y={34} t={t} feel={feel} wave={wave} armTurn={reach ? -52 : undefined} armTurnL={reach ? -70 : undefined} /></g></g><path d="M-3 -4H19V20" stroke={p.pants ?? '#2c4a7c'} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M13 28Q13 20 20 21Q29 22 29 28Z" fill="#fff" /><rect x={13} y={27} width={16} height={3} rx={1.5} fill={p.jersey} /></g> }

export const Burner = ({ x, y, on, t = 0, h = 20 }: { x: number; y: number; on: boolean; t?: number; h?: number }) => <g transform={`translate(${x} ${y})`}><path d="M-18 0H18L14 -6H-14Z" fill="#475569" /><rect x={-5} y={-h} width={10} height={h - 4} fill="#64748b" /><path d="M5 -8H30" stroke="#ea580c" strokeWidth="4" />{on && <><path d={`M-9 ${-h}Q-12 ${-h - 14} 0 ${-h - 25 - Math.sin(t * 18) * 3}Q12 ${-h - 14} 9 ${-h}Z`} fill="#3b82f6" opacity="0.85" /><path d={`M-4 ${-h}Q-5 ${-h - 8} 0 ${-h - 14 - Math.sin(t * 21) * 2}Q5 ${-h - 8} 4 ${-h}Z`} fill="#bae6fd" /></>}</g>
export const Tripod = ({ x, y, w = 80, h = 56 }: { x: number; y: number; w?: number; h?: number }) => <g transform={`translate(${x} ${y})`}><path d={`M${-w / 2} ${-h}L${-w / 2 - 8} 0M${w / 2} ${-h}L${w / 2 + 8} 0`} stroke="#334155" strokeWidth="5" strokeLinecap="round" /><path d={`M${-w / 2 - 5} ${-h}H${w / 2 + 5}`} stroke="#334155" strokeWidth="6" strokeLinecap="round" /></g>
// an iron stand; arm = [height of the clamp, how far it reaches to the side]
export const Stand = ({ x, y, h, arms = [], children }: { x: number; y: number; h: number; arms?: [number, number][]; children?: ReactNode }) => <g><rect x={x - 26} y={y - 7} width={52} height={7} rx={2} fill="#475569" /><path d={`M${x} ${y - 6}V${y - h}`} stroke="#64748b" strokeWidth="5" strokeLinecap="round" />{arms.map(([a, d]) => <g key={`${a}${d}`}><path d={`M${x} ${y - a}h${d}`} stroke="#64748b" strokeWidth="5" strokeLinecap="round" /><rect x={x - 6} y={y - a - 6} width={12} height={12} rx={2} fill="#1f2937" /></g>)}{children}</g>
