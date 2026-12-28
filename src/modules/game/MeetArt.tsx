import type { ReactNode } from 'react'
import { Paint } from '../art/Nature'
import { Txt } from '../kit'
import { Pill } from './ui'

// 🎨 Small drawings for "Meet it first" (Meet.tsx) that several chapters use.
export const Board = ({ children, light }: { children?: ReactNode; light?: boolean }) => <g><Paint /><rect width={460} height={264} fill={light ? '#eef6ff' : '#172033'} />{children}</g>
export const Atom = ({ x, y, r = 24, c = '#64748b', a }: { x: number; y: number; r?: number; c?: string; a?: string }) => <g><circle cx={x} cy={y} r={r} fill={c} stroke="#0f172a" strokeWidth="2" />{a && <Txt x={x} y={y + r * 0.34} size={r * 0.9} fill={c === '#fff' ? '#0f172a' : '#fff'}>{a}</Txt>}</g>
export const Says = ({ x = 230, y = 186, w = 240, children }: { x?: number; y?: number; w?: number; children: ReactNode }) => <Pill x={x} y={y} w={w}>{children}</Pill>
export const Way = ({ d, c = '#facc15', w = 6 }: { d: string; c?: string; w?: number }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
// a glass on the table; level 0 … 1
export const Glass = ({ x, y, w = 96, h = 110, c = '#bae6fd', level = 0.7, children }: { x: number; y: number; w?: number; h?: number; c?: string; level?: number; children?: ReactNode }) => <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-h * level} width={w} height={h * level} fill={c} />{children}<path d={`M${-w / 2} ${-h}V0H${w / 2}V${-h}`} fill="none" stroke="#64748b" strokeWidth="5" strokeLinejoin="round" /></g>
// a test strip that has been dipped: its lower half may change
export const Paper = ({ x, y, from, to, k, name }: { x: number; y: number; from: string; to: string; k: number; name?: string }) => <g><rect x={x - 15} y={y - 100} width={30} height={100} rx={3} fill={from} stroke="#334155" /><rect x={x - 15} y={y - 50} width={30} height={50} rx={3} fill={to} opacity={k} />{name && <Txt x={x} y={y + 20} size={14}>{name}</Txt>}</g>
// a battery that stands in a wire
export const Battery = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x={-17} y={-26} width={34} height={52} rx={4} fill="#16a34a" stroke="#0f172a" strokeWidth="2" /><rect x={-8} y={-33} width={16} height={8} fill="#cbd5e1" /><path d="M-6 -12H6M0 -18V-6M-6 13H6" stroke="#fff" strokeWidth="3" /></g>
