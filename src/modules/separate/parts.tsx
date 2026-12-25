import type { ReactNode } from 'react'
import { Paint } from '../art/Nature'
import Strip from '../game/Strip'
import { Txt } from '../kit'
import { STEPS } from './cast'

// 🫓 The shop and its things.
export const RotiStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="What we need for the roti" />
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const Yard = ({ children, floor = 200 }: { children?: ReactNode; floor?: number }) => <g><Paint /><rect width={460} height={300} fill="url(#i2-day)" /><path d="M0 160Q110 118 230 150T460 132V300H0Z" fill="#8ecb8f" /><rect y={floor} width={460} height={100} fill="#d9b583" /><rect y={floor} width={460} height={5} fill="#fff" opacity="0.35" />{children}</g>
export const Sack = ({ x, y, c, name, s = 1, wet }: { x: number; y: number; c: string; name: string; s?: number; wet?: boolean }) => <g transform={`translate(${x} ${y}) scale(${s}) ${wet ? 'rotate(-14)' : ''}`}><ellipse rx={36} ry={6} fill="#10240f" opacity="0.15" /><path d="M-26 -56Q-40 -20 -32 0H32Q40 -20 26 -56Z" fill={wet ? '#a88a5c' : '#e3c893'} /><ellipse cy={-56} rx={26} ry={8} fill={wet ? '#7a5b36' : '#cbab70'} /><path d={`M-22 -57Q0 ${-78} 22 -57Q0 -50 -22 -57Z`} fill={wet ? '#7d6242' : c} /><rect x={-25} y={-36} width={50} height={22} rx={5} fill="#fff" opacity="0.85" /><Txt x={0} y={-20} size={14}>{name}</Txt></g>
export const Grain = ({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><ellipse rx={7} ry={4.4} fill="#d99a3a" /><path d="M-5 0H5" stroke="#a86f1c" strokeWidth="1.3" /></g>
export const Husk = ({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d="M-8 0Q0 -7 8 0Q0 3 -8 0Z" fill="#f6e3a6" stroke="#d9bd6a" strokeWidth="1" /></g>
export const Sheaf = ({ x, y, a = 0, grains = 1, s = 1 }: { x: number; y: number; a?: number; grains?: number; s?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>{range(7).map((i) => { const b = (i - 3) * 8; return <g key={i} transform={`rotate(${b})`}><path d="M0 0V-88" stroke="#d9ad4a" strokeWidth="3.6" />{range(4).map((k) => k / 4 < grains && <g key={k}><ellipse cx={-4} cy={-86 - k * 7} rx={3.4} ry={5.4} fill="#e0a83e" /><ellipse cx={4} cy={-89 - k * 7} rx={3.4} ry={5.4} fill="#c98a24" /></g>)}</g> })}<rect x={-13} y={-30} width={26} height={9} rx={4} fill="#c2410c" /></g>
export const Pan = ({ x, y, w = 120, children }: { x: number; y: number; w?: number; children?: ReactNode }) => <g transform={`translate(${x} ${y})`}><ellipse cy={18} rx={w / 2} ry={7} fill="#10240f" opacity="0.15" /><path d={`M${-w / 2} -6L${-w / 2 + 12} 16H${w / 2 - 12}L${w / 2} -6Z`} fill="url(#i2-steel)" />{children}</g>
// a glass of water: clear 0 = brown, 1 = clear; mud = height of the mud on the bottom; bits floating inside
export function Jar({ x, y, w = 96, h = 130, clear, mud = 0, full = 0.85, floating, t = 0 }: { x: number; y: number; w?: number; h?: number; clear: number; mud?: number; full?: number; floating?: number; t?: number }) {
  const top = -h * full
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={w / 2 + 4} ry={7} fill="#10240f" opacity="0.15" /><path d={`M${-w / 2} ${-h}V-8Q${-w / 2} 0 ${-w / 2 + 8} 0H${w / 2 - 8}Q${w / 2} 0 ${w / 2} -8V${-h}Z`} fill="#eef9ff" opacity="0.7" />
      {full > 0.02 && <><path d={`M${-w / 2 + 3} ${top}H${w / 2 - 3}V-8Q${w / 2 - 3} -3 ${w / 2 - 10} -3H${-w / 2 + 10}Q${-w / 2 + 3} -3 ${-w / 2 + 3} -8Z`} fill="#8fd6f7" /><path d={`M${-w / 2 + 3} ${top}H${w / 2 - 3}V-8Q${w / 2 - 3} -3 ${w / 2 - 10} -3H${-w / 2 + 10}Q${-w / 2 + 3} -3 ${-w / 2 + 3} -8Z`} fill="#8a5f35" opacity={0.92 * (1 - clear)} /></>}
      {mud > 0 && <path d={`M${-w / 2 + 3} ${-4 - mud}Q0 ${-9 - mud} ${w / 2 - 3} ${-4 - mud}V-8Q${w / 2 - 3} -3 ${w / 2 - 10} -3H${-w / 2 + 10}Q${-w / 2 + 3} -3 ${-w / 2 + 3} -8Z`} fill="#6b4423" />}
      {floating ? range(16).map((i) => <circle key={i} cx={((i * 0.618) % 1) * (w - 20) - w / 2 + 10 + Math.sin(t * 2 + i) * 3} cy={top + 10 + ((i * 0.7548) % 1) * (h * full - 24 - mud)} r={2.4} fill="#6b4423" opacity={floating} />) : null}
      <path d={`M${-w / 2} ${-h}V-8Q${-w / 2} 0 ${-w / 2 + 8} 0H${w / 2 - 8}Q${w / 2} 0 ${w / 2} -8V${-h}`} fill="none" stroke="#9fc4d8" strokeWidth="4" /><path d={`M${-w / 2 + 11} ${-h + 12}V-18`} stroke="#fff" strokeWidth="5" opacity="0.6" strokeLinecap="round" />
    </g>
  )
}
export const Roti = ({ x, y, s = 1, puff = 0 }: { x: number; y: number; s?: number; puff?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={3} rx={34} ry={11} fill="#b98a4a" /><path d={`M-34 0Q0 ${-16 - puff * 26} 34 0Q0 14 -34 0Z`} fill="#efcf94" />{[[-12, -3], [6, -6], [16, 1], [-2, 3]].map(([a, b]) => <ellipse key={a} cx={a} cy={b - puff * 6} rx={4} ry={2} fill="#a8703a" />)}</g>
