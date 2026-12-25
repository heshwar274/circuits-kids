import { memo } from 'react'
import type { ReactNode } from 'react'

// 🎨 The drawing kit of the chapter games: its colours, plants, leaves and soil. Soft light from the top left, no black
// outlines. Every picture starts with <Paint />; its colours are used as fill="url(#i2-name)".
// (x, y) = where the stem meets the ground. grow: 0 to 1. sway: degrees, the wind.

type Stop = readonly [at: number, color: string]
const LINES: Record<string, readonly Stop[]> = {
  day: [[0, '#2f9bee'], [0.6, '#9bdcff'], [1, '#e3f7ff']],
  evening: [[0, '#4c3a9e'], [0.55, '#f0804f'], [1, '#ffd79a']],
  storm: [[0, '#0a1020'], [1, '#33445f']],
  grey: [[0, '#8297ab'], [1, '#dbe3ea']],
  seaDay: [[0, '#4fd0e6'], [0.4, '#1b9fd0'], [1, '#0a5f9e']],
  seaDark: [[0, '#2d4a68'], [1, '#0b1f36']],
  seaGrey: [[0, '#93a9b8'], [1, '#4f6779']],
  green: [[0, '#a5e358'], [1, '#3f9f3c']],
  dry: [[0, '#d8c193'], [1, '#a88557']],
  sand: [[0, '#fff0bd'], [1, '#efc574']],
  soil: [[0, '#8f5d36'], [1, '#43270f']],
  rock: [[0, '#a8b0bd'], [1, '#6b7482']],
  rockDark: [[0, '#6f7888'], [1, '#474f5e']],
  water: [[0, '#8fe3fb'], [1, '#2390cc']],
  white: [[0, '#ffffff'], [1, '#cfd8e3']],
  orange: [[0, '#ffb13d'], [1, '#e8650a']],
  yellow: [[0, '#ffd84a'], [1, '#e79a06']],
  glass: [[0, '#c5efff'], [1, '#4fa3d1']],
  goat: [[0, '#ffffff'], [1, '#d9cfc2']],
  camel: [[0, '#eec07a'], [1, '#b97d38']],
  yak: [[0, '#7a5238'], [1, '#3b2415']],
  frog: [[0, '#a3e635'], [1, '#3f9f3c']],
  fish: [[0, '#ffa62b'], [1, '#e2510f']],
  steel: [[0, '#eef3f7'], [1, '#93a3b3']],
  skin: [[0, '#e0a878'], [1, '#c08154']],
  muscle: [[0, '#f27a72'], [1, '#b32c36']],
  gut: [[0, '#ffb3a7'], [1, '#d9655f']],
  wall: [[0, '#f4f8fc'], [1, '#cfdce9']],
  floor: [[0, '#b9c8d8'], [1, '#8ea2b7']],
  night: [[0, '#12203a'], [1, '#22365a']],
}
const SIDE: Record<string, readonly Stop[]> = { trunk: [[0, '#6a4426'], [0.4, '#b07a47'], [1, '#54331a']] }
const BALLS: Record<string, readonly Stop[]> = {
  leaf: [[0, '#b4ee62'], [0.55, '#43ab45'], [1, '#1d7a3c']],
  neem: [[0, '#8fdc7a'], [0.55, '#2b9361'], [1, '#125c47']],
  bush: [[0, '#8fe07b'], [0.6, '#2f9a4c'], [1, '#17693a']],
  pumpkin: [[0, '#ffc05c'], [1, '#dc5f0c']],
  sun: [[0, '#fffbe0'], [0.35, '#ffe269'], [1, '#ffd53d']],
}
const stops = (s: readonly Stop[]) => s.map(([at, c]) => <stop key={at} offset={at} stopColor={c} />)
// every picture of the island starts with this: the colours it uses
export const Paint = memo(() => (
  <defs>
    {Object.entries(LINES).map(([id, s]) => <linearGradient key={id} id={`i2-${id}`} x1="0" y1="0" x2="0" y2="1">{stops(s)}</linearGradient>)}
    {Object.entries(SIDE).map(([id, s]) => <linearGradient key={id} id={`i2-${id}`}>{stops(s)}</linearGradient>)}
    {Object.entries(BALLS).map(([id, s]) => <radialGradient key={id} id={`i2-${id}`} cx="0.35" cy="0.25" r="0.85">{stops(s)}</radialGradient>)}
  </defs>
))

type P = { x: number; y: number; grow?: number; sway?: number }
const Shade = ({ rx, k = 0.22 }: { rx: number; k?: number }) => <ellipse cx={rx * 0.15} cy={1} rx={rx} ry={rx * 0.2} fill="#10240f" opacity={k} />

const BLADES = [-15, -10, -5.5, -1.5, 2.5, 7, 11, 16]
// soft green stems that bend: a herb
export function Herb({ x, y, grow = 1, sway = 0 }: P) {
  const h = 38 * grow
  return (
    <g transform={`translate(${x} ${y})`}>
      <Shade rx={17 * grow} />
      {BLADES.map((d, i) => {
        const up = h * (0.62 + ((i * 5) % 4) * 0.13)
        return <path key={d} d={`M${d * 0.35 - 1.8} 0Q${d * 0.6} ${-up * 0.6} ${d * grow + sway * up * 0.035} ${-up}Q${d * 0.8 + 2} ${-up * 0.5} ${d * 0.35 + 1.8} 0Z`} fill={['#7ed957', '#4fbf4b', '#a4e86a'][i % 3]} />
      })}
    </g>
  )
}

const BUSH = [[-15, -20, 14], [15, -21, 14], [0, -33, 17], [-8, -15, 12], [10, -13, 12]] as const
// hard stems that branch near the ground: a shrub
export function Shrub({ x, y, grow = 1, sway = 0, flower = '#ff5fa2' }: P & { flower?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${grow}) rotate(${sway * 0.35})`}>
      <Shade rx={30} />
      {[-15, -6, 5, 14].map((d) => <path key={d} d={`M${d * 0.2} 1Q${d * 0.5} -9 ${d} -22`} stroke="#8a5a33" strokeWidth="3.6" strokeLinecap="round" fill="none" />)}
      {BUSH.map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="url(#i2-bush)" />)}
      {[[-17, -24], [-3, -40], [12, -27], [2, -19], [22, -17]].map(([a, b]) => <g key={a}><circle cx={a} cy={b} r={3.8} fill={flower} /><circle cx={a} cy={b} r={1.4} fill="#fff3b0" /></g>)}
    </g>
  )
}

const CROWN = [[-22, -66, 19], [22, -67, 19], [-12, -84, 20], [13, -86, 20], [0, -68, 23]] as const
// one thick brown trunk that branches high up: a tree
export function Tree({ x, y, grow = 1, sway = 0, fruit, neem }: P & { fruit?: string; neem?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${grow})`}>
      <Shade rx={34} />
      <path d="M-8 1Q-4 -20 -5 -50H5Q4 -20 9 1Q0 4 -8 1Z" fill="url(#i2-trunk)" />
      <g transform={`rotate(${sway * 0.5} 0 -40)`}>
        <path d="M0 -44L-17 -66M0 -44L17 -66M0 -44V-70" stroke="#8a5a33" strokeWidth="4.5" strokeLinecap="round" />
        {CROWN.map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill={`url(#i2-${neem ? 'neem' : 'leaf'})`} />)}
        {fruit && [[-24, -60], [-6, -78], [12, -62], [24, -76], [2, -56]].map(([a, b]) => <g key={a}><ellipse cx={a} cy={b} rx={4.4} ry={5.2} fill={fruit} /><ellipse cx={a - 1.4} cy={b - 1.8} rx={1.4} ry={1.8} fill="#fff" opacity="0.6" /></g>)}
      </g>
    </g>
  )
}
export function Maize({ x, y, grow = 1, sway = 0 }: P) {
  return (
    <g transform={`translate(${x} ${y}) scale(${grow})`}>
      <Shade rx={22} />
      {[-13, 0, 13].map((d, i) => (
        <g key={d} transform={`translate(${d} ${i % 2 ? 3 : 0}) rotate(${sway * 0.6})`}>
          <path d="M0 0V-52" stroke="#5aa845" strokeWidth="3.4" strokeLinecap="round" />
          {[-14, -26, -38].map((b, k) => <path key={b} d={`M0 ${b}q${k % 2 ? 9 : -9} -13 ${k % 2 ? 15 : -15} 0q${k % 2 ? -7 : 7} -5 ${k % 2 ? -15 : 15} 4Z`} fill="#6cc04f" />)}
          <ellipse cx={3.6} cy={-32} rx={3.6} ry={8} fill="#ffcf3d" /><path d="M0 -52l-4 -8M0 -52v-10M0 -52l4 -8" stroke="#e0b553" strokeWidth="1.8" />
        </g>
      ))}
    </g>
  )
}
export function Pumpkin({ x, y, grow = 1 }: P) {
  return (
    <g transform={`translate(${x} ${y}) scale(${grow})`}>
      <Shade rx={28} />
      <path d="M-28 -4Q-14 -20 0 -8T30 -8" stroke="#4fa53f" strokeWidth="3" fill="none" />
      {[[-26, -11], [-8, -20], [27, -14]].map(([a, b]) => <path key={a} d={`M${a - 9} ${b}q9 -13 18 0q-9 10 -18 0Z`} fill="#4fb34a" />)}
      {[[-12, -4, 12], [13, -5, 14]].map(([a, b, r]) => <g key={a}><ellipse cx={a} cy={b} rx={r} ry={r * 0.76} fill="url(#i2-pumpkin)" /><path d={`M${a} ${b - r * 0.76}V${b + r * 0.76}M${a - r * 0.45} ${b - r * 0.66}q${-r * 0.3} ${r * 0.66} 0 ${r * 1.32}M${a + r * 0.45} ${b - r * 0.66}q${r * 0.3} ${r * 0.66} 0 ${r * 1.32}`} stroke="#c2540a" strokeWidth="1.3" fill="none" opacity="0.6" /><path d={`M${a} ${b - r * 0.7}q1 -5 4 -6`} stroke="#3f7d32" strokeWidth="3" fill="none" /></g>)}
    </g>
  )
}

// roots under the ground. tap: one thick main root; fibrous: many thin roots. grow: how far they reach, 0 to 1
export function Roots({ x, y, kind, s = 1, grow = 1, color = '#f1d3a4' }: { x: number; y: number; kind: 'tap' | 'fibrous'; s?: number; grow?: number; color?: string }) {
  const len = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - grow }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} fill="none" strokeLinecap="round">
      {kind === 'tap' ? (
        <>
          <path d="M-4.5 0Q-3 40 0 92Q3 40 4.5 0Z" fill={color} strokeWidth="1" opacity={grow > 0.98 ? 1 : 0} />
          <path d="M0 0Q3 44 0 92" strokeWidth="5" {...len} />
          {[16, 30, 46, 62].map((d, i) => <path key={d} d={`M0 ${d}q${i % 2 ? 12 : -12} 3 ${i % 2 ? 22 : -22} 15`} strokeWidth="2" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, grow * 2 - i * 0.25 - 0.3))} />)}
        </>
      ) : (
        <>
          {[-34, -26, -18, -10, -3, 4, 11, 19, 27, 35].map((d, i) => <path key={d} d={`M${d * 0.1} 0Q${d * 0.75} ${9 + (i % 3) * 4} ${d} ${33 + ((i * 7) % 4) * 4 - Math.abs(d) * 0.25}`} strokeWidth="2" {...len} />)}
          {[-22, -7, 8, 23].map((d) => <path key={`s${d}`} d={`M${d * 0.6} 13q${d * 0.35} 6 ${d * 0.1 + 5} 16`} strokeWidth="1.3" {...len} />)}
        </>
      )}
    </g>
  )
}

const NET = [-34, -18, -2, 14, 29]
// a big leaf with its veins. net: a web of veins. lines: side by side. flow: water in the veins, 0 to 1
export function Leaf({ x, y, kind, s = 1, flow = 0 }: { x: number; y: number; kind: 'net' | 'lines'; s?: number; flow?: number }) {
  const vein = flow ? '#e8fbff' : '#dcf7b0'
  const len = { pathLength: 1, strokeDasharray: 1 }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
      {kind === 'net' ? (
        <>
          <path d="M0 -56Q36 -32 28 8Q14 42 0 52Q-14 42 -28 8Q-36 -32 0 -56Z" fill="url(#i2-leaf)" />
          <g stroke={vein}>
            <path d="M0 50V-52" strokeWidth="3" />
            {NET.map((d) => <path key={d} d={`M0 ${d + 10}Q10 ${d + 4} ${24 - Math.abs(d + 4) * 0.22} ${d - 6}M0 ${d + 10}Q-10 ${d + 4} ${-24 + Math.abs(d + 4) * 0.22} ${d - 6}`} strokeWidth="1.8" />)}
            {NET.slice(0, 4).map((d) => <path key={d} d={`M9 ${d + 6}q5 8 1 14M-9 ${d + 6}q-5 8 -1 14M17 ${d}q3 7 0 13M-17 ${d}q-3 7 0 13`} strokeWidth="1.1" />)}
          </g>
          {flow > 0 && <path d="M0 50V-52" stroke="#2ea7e8" strokeWidth="3.4" {...len} strokeDashoffset={1 - flow} />}
          {flow > 0.3 && NET.map((d, i) => <path key={d} d={`M0 ${d + 10}Q10 ${d + 4} ${22 - Math.abs(d + 4) * 0.22} ${d - 5}M0 ${d + 10}Q-10 ${d + 4} ${-22 + Math.abs(d + 4) * 0.22} ${d - 5}`} stroke="#2ea7e8" strokeWidth="2.2" opacity={Math.max(0, Math.min(1, flow * 3 - 0.9 - (4 - i) * 0.25))} />)}
        </>
      ) : (
        <>
          <path d="M0 -60Q19 -22 15 34Q8 52 0 52Q-8 52 -15 34Q-19 -22 0 -60Z" fill="url(#i2-leaf)" />
          {[-10, -5, 0, 5, 10].map((d) => <path key={d} d={`M${d * 0.8} 48Q${d * 1.35} -10 ${d * 0.25} -54`} stroke={vein} strokeWidth="1.7" />)}
          {flow > 0 && [-10, -5, 0, 5, 10].map((d) => <path key={d} d={`M${d * 0.8} 48Q${d * 1.35} -10 ${d * 0.25} -54`} stroke="#2ea7e8" strokeWidth="2.2" {...len} strokeDashoffset={1 - flow} />)}
        </>
      )}
    </g>
  )
}

const HILLS = 'M0 0Q60 -34 130 -14T270 -20T380 -30T460 -8V60H0Z'
// a close view of the ground: sky, soft hills far away, and a cut through the soil from y = g down
export function Meadow({ g, h, bare, dim, children }: { g: number; h: number; bare?: boolean; dim?: 'storm'; children?: ReactNode }) {
  return (
    <g>
      <Paint />
      <rect width={460} height={g + 6} fill={`url(#i2-${dim ?? 'day'})`} />
      {!dim && <><circle cx={410} cy={40} r={40} fill="#fff6b8" opacity="0.35" /><circle cx={410} cy={40} r={21} fill="url(#i2-sun)" /><g fill="#fff" opacity="0.85"><ellipse cx={84} cy={44} rx={32} ry={9} /><ellipse cx={74} cy={37} rx={14} ry={10} /><ellipse cx={94} cy={35} rx={17} ry={13} /></g></>}
      <g transform={`translate(0 ${g - 20})`} opacity={dim ? 0.35 : 0.75}><path d={HILLS} fill="#6cc3a0" /><path d="M0 18Q110 -12 220 10T460 2V60H0Z" fill="#8fd77f" /></g>
      <rect y={g} width={460} height={h - g} fill="url(#i2-soil)" />
      {STONES.filter(([, b]) => g + b < h - 6).map(([a, b, r]) => <ellipse key={a} cx={a} cy={g + b} rx={r} ry={r * 0.62} fill="#c99c6c" opacity="0.3" />)}
      <rect y={g - 4} width={460} height={9} rx={4} fill={bare ? '#c79b66' : '#63bb47'} /><rect y={g - 4} width={460} height={3} rx={1.5} fill="#fff" opacity="0.28" />
      {children}
    </g>
  )
}
const STONES = [[22, 34, 7], [66, 62, 5], [108, 26, 4], [148, 74, 8], [196, 44, 5], [238, 82, 6], [278, 28, 4], [318, 66, 7], [364, 40, 5], [402, 78, 6], [438, 30, 7]] as const
