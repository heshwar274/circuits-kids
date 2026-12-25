import type { ReactNode } from 'react'
import { ease, mix } from '../game/ease'
import { Txt } from '../kit'

// 🫀 Looks into the body, in the light of the drawing kit: the muscle, the four places the doctor checks, and the gut.

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// an arm with its muscle; heal 0 = torn, 1 = whole. 460 × 200
export function MuscleView({ heal, t, children }: { heal: number; t: number; children?: ReactNode }) {
  const gap = (1 - heal) * 34
  return (
    <g>
      <rect width={460} height={250} fill="#3b0d18" /><ellipse cx={230} cy={110} rx={250} ry={120} fill="#6d1b2a" opacity="0.6" />
      <path d="M-10 172Q230 196 470 172V204Q230 226 -10 204Z" fill="#f5ead2" /><path d="M-10 176Q230 200 470 176" stroke="#fff" strokeWidth="5" opacity="0.6" fill="none" />
      {range(6).map((i) => {
        const y = 46 + i * 21
        const torn = i > 0 && i < 5
        const g = torn ? gap : 0
        const jag = (side: number) => `L${230 + side * g} ${y - 7}L${230 + side * (g + 7)} ${y - 2}L${230 + side * g} ${y + 3}L${230 + side * (g + 5)} ${y + 8}`
        return (
          <g key={i}>
            <path d={`M-10 ${mix(y, 110, 0.35) - 8}Q110 ${y - 12} ${230 - g} ${y - 9}${g > 0.5 ? jag(-1) : ''}L${230 - g} ${y + 9}Q110 ${y + 9} -10 ${mix(y, 110, 0.35) + 8}Z`} fill="url(#i2-muscle)" />
            <path d={`M470 ${mix(y, 110, 0.35) - 8}Q350 ${y - 12} ${230 + g} ${y - 9}${g > 0.5 ? jag(1) : ''}L${230 + g} ${y + 9}Q350 ${y + 9} 470 ${mix(y, 110, 0.35) + 8}Z`} fill="url(#i2-muscle)" />
            <path d={`M10 ${mix(y, 110, 0.25)}Q110 ${y - 5} ${222 - g} ${y - 3}M450 ${mix(y, 110, 0.25)}Q350 ${y - 5} ${238 + g} ${y - 3}`} stroke="#ffb4ab" strokeWidth="2.4" fill="none" opacity="0.7" />
          </g>
        )
      })}
      {heal < 0.95 && <ellipse cx={230} cy={98} rx={50 + Math.sin(t * 4) * 3} ry={56} fill="#ff2d3d" opacity={0.2 * (1 - heal)} />}
      {children}
    </g>
  )
}
export const Block = ({ x, y, i }: { x: number; y: number; i: number }) => <g transform={`translate(${x} ${y})`}><rect x={-7} y={-7} width={14} height={14} rx={4} fill={['#a855f7', '#8b5cf6', '#c084fc'][i % 3]} /><rect x={-4} y={-5} width={6} height={3} rx={1.5} fill="#fff" opacity="0.6" /></g>

// through the round lens of the doctor: k 0 = ill, 1 = well
export type Spot = 'eyes' | 'gums' | 'blood' | 'bones' | 'neck'
export function Lens({ spot, k, t, x = 340, y = 116 }: { spot: Spot; k: number; t: number; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id="i2-lens"><circle r={88} /></clipPath></defs>
      <path d="M62 62L98 104" stroke="#334155" strokeWidth="17" strokeLinecap="round" />
      <g clipPath="url(#i2-lens)">
        {spot === 'eyes' && ( // what the player sees in the evening: dark, or clear
          <g><rect x={-90} y={-90} width={180} height={180} fill="url(#i2-evening)" /><rect x={-90} y={26} width={180} height={70} fill="#2f7a3a" /><path d="M-60 26V-26M60 26V-34" stroke="#2b3340" strokeWidth="5" /><rect x={-74} y={-40} width={28} height={13} rx={2} fill="#fff7c2" /><rect x={46} y={-48} width={28} height={13} rx={2} fill="#fff7c2" /><circle cx={0} cy={4 + Math.sin(t * 2) * 6} r={13} fill="#d11f35" /><path d={`M-6 ${-2 + Math.sin(t * 2) * 6}q7 6 2 16`} stroke="#fff" strokeWidth="2" fill="none" /><rect x={-90} y={-90} width={180} height={180} fill="#05070f" opacity={0.93 * (1 - k)} /></g>
        )}
        {spot === 'gums' && (
          <g><rect x={-90} y={-90} width={180} height={180} fill="#7f1d2d" /><path d="M-90 -60Q0 -88 90 -60V4Q0 -14 -90 4Z" fill={k > 0.6 ? '#f79aa8' : '#d63a4e'} /><path d="M-90 -60Q0 -88 90 -60V-44Q0 -70 -90 -44Z" fill="#fff" opacity="0.2" />{[-66, -33, 0, 33, 66].map((a) => <path key={a} d={`M${a - 15} -8Q${a} -18 ${a + 15} -8V32Q${a} 42 ${a - 15} 32Z`} fill="url(#i2-white)" />)}{[-50, -17, 17, 50].map((a, i) => <path key={a} d={`M${a} ${-8 + ((t * 9 + i * 7) % 22)}q6 9 0 12q-6 -3 0 -12Z`} fill="#e11d48" opacity={1 - ease(k, 0.2, 0.8)} />)}</g>
        )}
        {spot === 'blood' && (
          <g><rect x={-90} y={-90} width={180} height={180} fill="#5b1021" /><rect x={-90} y={-54} width={180} height={108} fill="#a31a34" /><rect x={-90} y={-54} width={180} height={10} fill="#ef6f7f" opacity="0.6" />{range(18).map((i) => { const show = i < 5 + k * 13; const a = ((i * 41 + t * 46) % 220) - 110; const b = -36 + (i % 4) * 24; return show && <g key={i}><ellipse cx={a} cy={b} rx={15} ry={11} fill={k > 0.5 ? '#ff3b4f' : '#f0a0a4'} /><ellipse cx={a} cy={b} rx={7} ry={4.6} fill="#7d0f22" opacity="0.4" /></g> })}</g>
        )}
        {spot === 'bones' && (
          <g><rect x={-90} y={-90} width={180} height={180} fill="#0f2440" /><path d="M-90 -26Q0 -14 90 -26V26Q0 14 -90 26Z" fill="#f2f6fb" />{range(16).map((i) => <circle key={i} cx={-76 + (i % 8) * 22} cy={-9 + Math.floor(i / 8) * 18} r={6.6 * (1 - k * 0.85)} fill="#0f2440" opacity="0.85" />)}<path d="M0 -20L8 -8L-6 2L5 14" stroke="#e11d48" strokeWidth="4" fill="none" opacity={1 - ease(k, 0.3, 0.8)} /></g>
        )}
        {spot === 'neck' && <g><rect x={-90} y={-90} width={180} height={180} fill="#dbe8f3" /><path d="M-34 -90H34V10Q80 24 90 90H-90Q-80 24 -34 10Z" fill="url(#i2-skin)" /><ellipse cy={2} rx={mix(46, 20, k)} ry={mix(30, 9, k)} fill="#e7b489" opacity={mix(1, 0.4, k)} /></g>}
      </g>
      <circle r={88} fill="none" stroke="#334155" strokeWidth="9" /><path d="M-64 -36A74 74 0 0 1 -30 -67" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.65" />
    </g>
  )
}

// the way of the food: mouth, stomach, the long folded gut, out. at 0 → 1
export const GUT = 'M170 22V56Q170 70 190 74Q228 80 224 104Q220 126 186 122H142Q124 122 124 138T142 154H298Q316 154 316 170T298 186H142Q124 186 124 202T142 218H230V246'
export function Gut({ at, soft, t, path }: { at: number; soft: number; t: number; path?: SVGPathElement | null }) {
  const p = path ? path.getPointAtLength(at * path.getTotalLength()) : { x: 170, y: 22 }
  return (
    <g>
      <rect width={460} height={250} fill="#ffe9d6" /><path d="M92 0Q74 90 84 250H372Q388 90 366 0Z" fill="#f6c79d" /><path d="M104 0Q88 90 98 250H358Q372 90 354 0Z" fill="#ffd9b8" />
      <path d={GUT} stroke="#b94a4e" strokeWidth="31" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M176 64Q250 62 246 104Q240 138 190 134Q176 100 176 64Z" fill="#b94a4e" />
      <path d="M181 69Q242 67 240 103Q235 131 194 128Q182 98 181 69Z" fill="url(#i2-gut)" /><path d={GUT} stroke="url(#i2-gut)" strokeWidth="25" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={GUT} stroke="#fff" strokeWidth="4" strokeDasharray="1 13" strokeDashoffset={-t * 12} fill="none" opacity="0.35" strokeLinecap="round" />
      <ellipse cx={p.x} cy={p.y} rx={12 + Math.sin(t * 6) * soft} ry={mix(8, 11, soft)} fill={soft > 0.6 ? '#a9742f' : '#5c3510'} />{soft > 0.4 && [-6, 1, 7].map((d) => <path key={d} d={`M${p.x + d - 2} ${p.y - 4}l4 8`} stroke="#5fbf4a" strokeWidth="2.4" strokeLinecap="round" />)}
      <Txt x={214} y={30} size={15} anchor="start">mouth</Txt><Txt x={252} y={94} size={15} anchor="start">stomach</Txt><Txt x={250} y={241} size={15} anchor="start">out</Txt>
    </g>
  )
}
