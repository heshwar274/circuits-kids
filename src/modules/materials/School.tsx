import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import type { Feel } from '../art/Creatures'
import { mix } from '../game/ease'
import Strip from '../game/Strip'
import { ANU, NEEL, RAJU, STEPS } from './cast'
import type { Plan } from './cast'

// 🏫 The school, cut open so that one looks into the classroom; every part is drawn in the material it is made of.

export const SchoolStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="The parts of the new school" />
export const Rain = ({ t, n = 60, top = -10, bottom = 260, x0 = -20, x1 = 500 }: { t: number; n?: number; top?: number; bottom?: number; x0?: number; x1?: number }) => <g stroke="#bfe6ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.75">{Array.from({ length: n }, (_, i) => { const h = bottom - top; const y = top + ((t * 420 + ((i * 0.7548776) % 1) * h * 3.7) % h); const x = x0 + ((((i * 0.6180339) % 1) * (x1 - x0) + ((i * i * 7.3) % 23))) - (y - top) * 0.12; return <path key={i} d={`M${x} ${y}l-2 13`} /> })}</g>

const ROOF = { metal: 'url(#i2-steel)', straw: '#d9ad55', card: '#c9975e' }
const WALL = { brick: '#cf5f3f', salt: '#f4f7fb', mud: '#9b7048' }
const FLOOR = { stone: '#8f9bab', chalk: '#f1f1ec', foam: '#f7b6c8' }
// bad 0 → 1: how far the weak parts have failed; feel: the children in the class
type Props = { plan: Plan; bad?: number; t: number; feel?: Feel; kids?: number; children?: ReactNode }
export function School({ plan, bad = 0, t, feel = 'happy', kids = 3, children }: Props) {
  const leak = plan.roof === 'metal' ? 0 : bad
  const melt = plan.wall === 'brick' ? 0 : bad
  const torn = plan.pane === 'paper' ? bad : 0
  const wall = (x: number) => (
    <g transform={`translate(${x} 214) scale(1 ${1 - melt * 0.45})`}>
      <rect x={-11} y={-108} width={22} height={108} fill={WALL[plan.wall]} />
      {plan.wall === 'brick' && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-11 ${-12 * i - 12}H11M${i % 2 ? -3 : 4} ${-12 * i}v-12`} stroke="#f3c9b8" strokeWidth="1.6" />)}
      {plan.wall === 'salt' && [[-4, -20], [5, -50], [-3, -80], [4, -98]].map(([a, b]) => <path key={b} d={`M${a - 4} ${b}l4 -5l4 5l-4 5Z`} fill="#cbd8e6" />)}
      <rect x={3} y={-108} width={8} height={108} fill="#000" opacity="0.1" />
    </g>
  )
  return (
    <g>
      <ellipse cx={230} cy={220} rx={168} ry={10} fill="#10240f" opacity="0.2" />
      <rect x={92} y={104 + melt * 48} width={276} height={108 - melt * 48} fill="#fdf3df" /><rect x={92} y={190} width={276} height={22} fill="#efe0c0" />
      {/* the window */}
      <rect x={300} y={122} width={50} height={46} rx={3} fill="#8a5a33" /><rect x={305} y={127} width={40} height={36} fill={plan.pane === 'wood' ? '#a8764a' : plan.pane === 'paper' ? '#f4e3b8' : 'url(#i2-glass)'} />{plan.pane === 'glass' && <path d="M310 156L326 130M322 158L338 132" stroke="#fff" strokeWidth="4" opacity="0.6" />}{torn > 0.2 && <path d="M312 130L330 142L318 150L340 160L332 128Z" fill="#33445f" opacity={torn} />}
      {/* the board */}
      <rect x={118} y={122} width={92} height={46} rx={3} fill="#8a5a33" /><rect x={123} y={127} width={82} height={36} fill="#1f5b46" /><path d="M132 140h34M132 150h52" stroke="#fff" strokeWidth="2.4" opacity="0.8" strokeLinecap="round" />
      {plan.pane === 'wood' && <rect x={92} y={104} width={276} height={108} fill="#0b1220" opacity={0.42} />}
      <rect x={84} y={211} width={292} height={14} rx={3} fill={FLOOR[plan.floor]} />{plan.floor === 'stone' && [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${130 + i * 42} 211v14`} stroke="#6b7686" strokeWidth="1.8" />)}{plan.floor !== 'stone' && bad > 0.2 && [0, 1, 2, 3].map((i) => <ellipse key={i} cx={130 + i * 64} cy={212} rx={20 * bad} ry={6 * bad} fill="#7a5a3c" />)}
      {[ANU, RAJU, NEEL].slice(0, kids).map((p, i) => <Buddy key={p.id} p={p} x={150 + i * 62} y={213} s={0.56} t={t + i} feel={feel} />)}
      {wall(92)}{wall(368)}
      <g transform={`translate(230 ${108 + melt * 48})`}>
        <path d="M-166 6L0 -64L166 6L156 14L0 -50L-156 14Z" fill={ROOF[plan.roof]} /><path d="M-166 6L0 -64L4 -62L-156 14Z" fill="#fff" opacity="0.18" />
        {plan.roof === 'metal' && Array.from({ length: 11 }, (_, i) => { const x = -140 + i * 28; const y = -64 + Math.abs(x) * 0.42; return <path key={i} d={`M${x} ${y + 1}v12`} stroke="#6b7a8c" strokeWidth="2" /> })}
        {plan.roof === 'straw' && Array.from({ length: 24 }, (_, i) => { const x = -150 + i * 13; const y = -64 + Math.abs(x) * 0.42; return <path key={i} d={`M${x} ${y}l${x < 0 ? -8 : 8} 17`} stroke="#a87a26" strokeWidth="2.6" strokeLinecap="round" /> })}
        {leak > 0 && [-96, -30, 44, 108].map((x) => <ellipse key={x} cx={x} cy={-50 + Math.abs(x) * 0.42} rx={13 * leak} ry={6 * leak} fill="#33445f" />)}
      </g>
      {leak > 0.2 && [-96, -30, 44, 108].flatMap((x, k) => [0, 1, 2].map((i) => { const f = (t * 1.3 + i / 3 + k * 0.2) % 1; return <path key={`${x}${i}`} d={`M${230 + x} ${mix(74 + Math.abs(x) * 0.42, 206, f)}q4 7 0 9q-4 -2 0 -9Z`} fill="#38a3e8" /> }))}
      {children}
    </g>
  )
}
