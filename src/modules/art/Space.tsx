import type { ReactNode } from 'react'
import { ease } from '../game/ease'
import { Paint } from './Nature'

// 🌙 Space of the drawing kit, 460 × 250: stars, planets, the Moon and a small lander.

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const Stars = ({ t = 0, n = 70, h = 250 }: { t?: number; n?: number; h?: number }) => <g>{range(n).map((i) => <circle key={i} cx={(i * 97.3) % 460} cy={(i * 61.7) % h} r={0.8 + (i % 4) * 0.45} fill="#fff" opacity={0.55 + 0.4 * Math.sin(t * 2 + i)} />)}</g>
export const Space = ({ t = 0, children }: { t?: number; children?: ReactNode }) => <g><Paint /><rect width={460} height={250} fill="#070d1f" /><rect width={460} height={250} fill="url(#i2-night)" opacity="0.6" /><Stars t={t} />{children}</g>
export const EarthBall = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 80})`}><circle r={88} fill="#7dd3fc" opacity="0.18" /><circle r={80} fill="url(#i2-seaDay)" /><path d="M-50 -43Q-24 -67 10 -55Q32 -33 6 -17Q-16 -21 -22 3Q-44 1 -50 -43ZM16 1Q58 -13 62 21Q46 59 22 51Q10 27 16 1Z" fill="#5fae62" /><path d="M-30 -71Q0 -83 30 -71Q0 -61 -30 -71Z" fill="#fff" /><path d="M-60 20q30 -14 54 0M10 -30q24 -10 40 2" stroke="#fff" strokeWidth="6" opacity="0.6" fill="none" strokeLinecap="round" /><path d="M20 -77A80 80 0 0 1 20 77A92 92 0 0 0 20 -77Z" fill="#02122a" opacity="0.35" /></g>
)
export const MoonBall = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 80})`}><circle r={80} fill="#d9dee6" />{[[-28, -30, 17], [24, -12, 11], [-6, 26, 21], [38, 34, 9], [-50, 14, 8]].map(([a, b, c]) => <g key={a}><circle cx={a} cy={b} r={c} fill="#aeb7c4" /><path d={`M${a - c} ${b}A${c} ${c} 0 0 1 ${a + c} ${b}`} stroke="#8f9aab" strokeWidth="3" fill="none" /></g>)}<path d="M20 -77A80 80 0 0 1 20 77A92 92 0 0 0 20 -77Z" fill="#02122a" opacity="0.3" /></g>
)
// the ground of the Moon from y down
export const MoonGround = ({ y = 190 }: { y?: number }) => (
  <g><path d={`M-40 ${y + 6}Q60 ${y - 16} 150 ${y + 2}T330 ${y - 2}T500 ${y + 4}V330H-40Z`} fill="#c3cad5" /><path d={`M-40 ${y + 22}Q120 ${y + 8} 240 ${y + 20}T500 ${y + 18}V330H-40Z`} fill="#a9b3c1" />{[[60, 30, 26], [390, 34, 32], [232, 48, 20]].map(([a, b, c]) => <g key={a}><ellipse cx={a} cy={y + b} rx={c} ry={c * 0.3} fill="#8893a4" /><ellipse cx={a} cy={y + b + 2} rx={c * 0.82} ry={c * 0.2} fill="#77839a" /></g>)}</g>
)
// (x, y) = between the feet; fire 0 to 1
export const Lander = ({ x, y, s = 1, t = 0, fire = 0, legs = 1, tilt = 0, door }: { x: number; y: number; s?: number; t?: number; fire?: number; legs?: number; tilt?: number; door?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`}>
    {fire > 0 && <g><path d={`M-12 -20Q0 ${20 + fire * 46 + Math.sin(t * 40) * 8} 12 -20Z`} fill="#ff9d2e" opacity="0.9" /><path d={`M-6 -20Q0 ${4 + fire * 26 + Math.sin(t * 47) * 5} 6 -20Z`} fill="#fff3b0" /></g>}
    {[-1, 1].map((k) => <g key={k}><path d={`M${k * 30} -44L${k * (34 + legs * 20)} -4M${k * 24} -26L${k * (32 + legs * 13)} -16`} stroke="#8b97a6" strokeWidth="4.4" strokeLinecap="round" /><ellipse cx={k * (34 + legs * 20)} cy={-3} rx={11} ry={4} fill="#5b6777" /></g>)}
    <path d="M-12 -30L-15 -18H15L12 -30Z" fill="#475569" /><path d="M-40 -34L-32 -70H32L40 -34Q0 -26 -40 -34Z" fill="url(#i2-yellow)" /><path d="M-34 -60L-20 -34M-14 -70L-4 -32M10 -70L4 -32M34 -58L20 -34" stroke="#b46f04" strokeWidth="1.6" opacity="0.5" />
    <path d="M-28 -70Q-30 -104 0 -106Q30 -104 28 -70Z" fill="url(#i2-white)" /><circle cy={-87} r={9} fill="url(#i2-glass)" stroke="#5b6777" strokeWidth="2.6" />{door}
    {[-1, 1].map((k) => <g key={k}><path d={`M${k * 32} -66H${k * 42}`} stroke="#8b97a6" strokeWidth="3" /><path d={`M${k * 42} -80H${k * 82}V-54H${k * 42}Z`} fill="#1f4e9e" /><path d={`M${k * 55} -80V-54M${k * 69} -80V-54M${k * 42} -67H${k * 82}`} stroke="#9ec5ff" strokeWidth="1.3" /></g>)}
    <path d="M8 -105V-120" stroke="#8b97a6" strokeWidth="2.6" /><path d="M-2 -126Q8 -114 18 -126Z" fill="#e5eaf0" stroke="#8b97a6" strokeWidth="1.6" />
  </g>
)
export const Rocket = ({ x, y, s = 1, t = 0, fire = 0 }: { x: number; y: number; s?: number; t?: number; fire?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {fire > 0 && <g><path d={`M-13 0Q0 ${60 * fire + Math.sin(t * 40) * 10} 13 0Z`} fill="#ff9d2e" /><path d={`M-7 0Q0 ${32 * fire + Math.sin(t * 50) * 6} 7 0Z`} fill="#fff3b0" /></g>}
    <path d="M-15 0V-104Q-13 -134 0 -146Q13 -134 15 -104V0Z" fill="url(#i2-white)" /><path d="M-14 -108Q-11 -134 0 -146Q11 -134 14 -108Z" fill="#e8650a" /><path d="M5 -140Q13 -130 15 -104V0H6Z" fill="#000" opacity="0.1" />
    {[-1, 1].map((k) => <g key={k}><path d={`M${k * 15} 0V-64Q${k * 17} -74 ${k * 22} -76Q${k * 28} -74 ${k * 29} -64V0Z`} fill="#dfe6ee" /><path d={`M${k * 15} -30L${k * 40} 4H${k * 15}Z`} fill="#e8650a" /></g>)}<rect x={-15} y={-72} width={30} height={7} fill="#1d4ed8" /><circle cy={-92} r={6} fill="url(#i2-glass)" />
  </g>
)
// a cloud of smoke that grows: k 0 → 1
export const Smoke = ({ x, y, k }: { x: number; y: number; k: number }) => <g opacity={k > 0 ? 1 - ease(k, 0.7, 1) : 0}>{range(12).map((i) => <circle key={i} cx={x + (i - 5.5) * 17 * k} cy={y - Math.sin(i * 2.1) * 12 * k} r={5 + k * (18 + (i % 3) * 6)} fill={i % 2 ? '#e2e8f0' : '#cbd5e1'} />)}</g>
