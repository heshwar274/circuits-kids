import type { ReactNode } from 'react'

// 🚢 Things of today, in the soft light of the drawing kit (needs <Paint /> in the picture). t = seconds.

// a modern house: big windows and solar panels
export const House = ({ x, y, s = 1, lit, color = '#ffffff', plain }: { x: number; y: number; s?: number; lit?: boolean; color?: string; plain?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={4} cy={1} rx={24} ry={4} fill="#10240f" opacity="0.25" />
    <rect x={-17} y={-23} width={34} height={23} rx={1.5} fill={color} /><rect x={6} y={-23} width={11} height={23} fill="#000" opacity="0.1" />
    <path d="M-21 -22L-13 -34H23L19 -22Z" fill="#44546a" />
    {!plain && [0, 1, 2].map((i) => <path key={i} d={`M${-13 + i * 10} -24l4.6 -8h8l-4 8Z`} fill="#2563b8" stroke="#a9d0ff" strokeWidth="0.7" />)}
    <rect x={-13} y={-17} width={15} height={10} rx={1} fill={lit ? '#ffe08a' : 'url(#i2-glass)'} /><path d="M-5.5 -17v10" stroke="#fff" strokeWidth="1" /><rect x={6} y={-15} width={7} height={15} rx={1} fill="#e8650a" />
  </g>
)

// a modern rescue ship; (x, y) = the middle of its deck. What stands on the deck is given as children, around (0, 0)
export const Ship = ({ x, y, s = 1, t = 0, children }: { x: number; y: number; s?: number; t?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 1.2}) scale(${s}) rotate(${Math.sin(t * 1.4) * 0.8})`}>
    <path d="M-104 26Q0 34 96 26" stroke="#fff" strokeWidth="5" opacity="0.6" fill="none" strokeLinecap="round" />
    <path d="M34 0V-26Q34 -32 40 -32H64Q70 -32 72 -26L80 0Z" fill="url(#i2-white)" /><path d="M41 -26H62Q66 -26 67 -22L69 -15H41Z" fill="url(#i2-glass)" />
    <rect x={44} y={-44} width={14} height={12} rx={2} fill="url(#i2-orange)" /><path d="M66 -32V-50M60 -46h12" stroke="#64748b" strokeWidth="2" /><circle cx={66} cy={-51} r={2.4} fill={t % 1 > 0.5 ? '#ef4444' : '#fecaca'} />
    {children}
    <path d="M-88 -9V0M-66 -9V0M-44 -9V0M-22 -9V0M0 -9V0M22 -9V0M-88 -8H26" stroke="#e2e8f0" strokeWidth="1.8" />
    <path d="M-96 0H104Q96 26 74 28H-70Q-90 24 -96 0Z" fill="url(#i2-orange)" /><path d="M-91 14H96Q88 27 74 28H-70Q-84 26 -91 14Z" fill="#23324d" />
    <path d="M-14 3h16v3h-16ZM-7.5 -1h3v11h-3Z" fill="#fff" transform="translate(-20 0)" /><path d="M8 7H70" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
  </g>
)

export const Copter = ({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 3) * 2}) scale(${s}) rotate(5)`}>
    <path d="M-16 -4L-62 -12L-62 -7L-16 8Z" fill="url(#i2-orange)" /><path d="M-66 -24L-56 -10L-64 -6Z" fill="#c2540a" />
    <ellipse cx={-63} cy={-13} rx={3 + Math.abs(Math.sin(t * 30)) * 8} ry={11} fill="#dbe7f3" opacity="0.55" />
    <path d="M-20 0Q-18 -17 6 -17Q30 -16 32 2Q32 14 12 15H-6Q-20 14 -20 0Z" fill="url(#i2-orange)" /><path d="M10 -13Q27 -12 29 2H10Z" fill="url(#i2-glass)" /><rect x={-10} y={-9} width={14} height={11} rx={2} fill="#fff" /><path d="M-5 -4h4v-3h2v3h-0v2h-2v3h-2v-3h-2Z" fill="#e11d48" />
    <path d="M0 -17V-24" stroke="#475569" strokeWidth="3" /><ellipse cx={0} cy={-25} rx={46 * (0.5 + Math.abs(Math.sin(t * 26)) * 0.5)} ry={2.4} fill="#475569" opacity="0.6" /><path d="M-14 15V21M14 15V21M-22 22H26" stroke="#475569" strokeWidth="2.6" strokeLinecap="round" />
  </g>
)

// a digger with an arm that moves up and down
export function Digger({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) {
  const a = Math.sin(t * 2.4) * 12
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={1} rx={34} ry={5} fill="#10240f" opacity="0.28" />
      <rect x={-27} y={-13} width={52} height={13} rx={6.5} fill="#2b3340" />{[-19, -7, 5, 17].map((d) => <circle key={d} cx={d} cy={-6.5} r={3.8} fill="#7b8798" />)}
      <g transform={`rotate(${a} 14 -30)`}>
        <path d="M12 -30L40 -58L62 -36" stroke="#f0a30a" strokeWidth="7.5" strokeLinejoin="round" strokeLinecap="round" fill="none" /><path d="M20 -34L38 -50" stroke="#64748b" strokeWidth="2.6" />
        <path d="M56 -36H69L66 -20Q56 -18 53 -26Z" fill="#475569" />
      </g>
      <path d="M-28 -15V-29Q-28 -33 -23 -33H18Q22 -32 22 -27V-15Z" fill="url(#i2-yellow)" />
      <path d="M-9 -33V-52Q-9 -55 -6 -55H10L16 -33Z" fill="url(#i2-yellow)" /><path d="M-5 -51H8L12 -35H-5Z" fill="url(#i2-glass)" />
    </g>
  )
}

// a phone with a storm warning
export function Phone({ x, y, t, s = 1 }: { x: number; y: number; t: number; s?: number }) {
  const shake = t % 1.4 < 0.5 ? Math.sin(t * 60) * 1.8 : 0
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${s}) rotate(-4)`}>
      <rect x={-55} y={-100} width={110} height={200} rx={16} fill="#0b1220" /><rect x={-49} y={-94} width={98} height={188} rx={11} fill="url(#i2-night)" />
      <rect x={-14} y={-90} width={28} height={6} rx={3} fill="#0b1220" />
      <g transform="translate(0 -30)">
        <circle r={36} fill="#1f4e79" /><path d="M-20 12Q-14 -2 2 2Q18 4 16 14Q0 22 -20 12Z" fill="#79c267" />
        {[30, 21, 12].map((r, i) => <path key={r} d={`M${r} 0A${r} ${r} 0 1 1 ${-r * 0.4} ${-r * 0.9}`} stroke="#fff" strokeWidth={5 - i} strokeLinecap="round" fill="none" opacity={0.55 + i * 0.2} transform={`rotate(${-t * 160 - i * 50})`} />)}
      </g>
      <rect x={-43} y={22} width={86} height={46} rx={10} fill="#e11d48" opacity={t % 1 > 0.6 ? 0.8 : 1} />
    </g>
  )
}

// a bar magnet: red N and blue S, w × h around (0, 0); turn it with a = degrees
export const Magnet = ({ x, y, w = 90, h = 30, a = 0, s = 1, letters = true }: { x: number; y: number; w?: number; h?: number; a?: number; s?: number; letters?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill="#2563eb" /><path d={`M0 ${-h / 2}H${w / 2 - 5}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 5}V${h / 2 - 5}Q${w / 2} ${h / 2} ${w / 2 - 5} ${h / 2}H0Z`} fill="#e11d48" />
    <rect x={-w / 2 + 4} y={-h / 2 + 3} width={w - 8} height={h * 0.2} rx={h * 0.1} fill="#fff" opacity="0.35" /><rect x={-w / 2} y={h * 0.3} width={w} height={h * 0.2} rx={3} fill="#000" opacity="0.14" />
    {letters && ([['S', -w / 4], ['N', w / 4]] as const).map(([c, d]) => <text key={c} x={d} y={h * 0.24} transform={`rotate(${-a} ${d} 0)`} fontSize={Math.min(h * 0.72, w * 0.34)} fontWeight={800} textAnchor="middle" fill="#fff">{c}</text>)}
  </g>
)

// the train that floats: (x, y) = the middle of its underside; 270 wide; it looks to the right
export const Maglev = ({ x, y, s = 1, t = 0, people = 0, tilt = 0 }: { x: number; y: number; s?: number; t?: number; people?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`}>
    <path d="M-134 -2Q-140 -58 -120 -60H40Q104 -58 142 -12Q144 -2 130 0H-128Q-134 0 -134 -2Z" fill="url(#i2-white)" />
    <path d="M-134 -10Q-20 -14 136 -10Q142 -2 130 0H-128Q-134 0 -134 -10Z" fill="#1d4ed8" /><path d="M-136 -19H128" stroke="#38bdf8" strokeWidth="3.4" />
    <path d="M56 -50Q92 -44 112 -26H72Q58 -28 56 -50Z" fill="#14284b" /><path d="M64 -45Q86 -40 98 -30" stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={-122 + i * 28} y={-50} width={21} height={20} rx={5} fill="url(#i2-glass)" />{i < people && <g><circle cx={-111.5 + i * 28} cy={-40} r={5.6} fill={['#c68642', '#e0ac69', '#8d5524'][i % 3]} /><path d={`M${-117.5 + i * 28} -41a6 6 0 0 1 12 0`} fill="#1f2937" /><rect x={-118.5 + i * 28} y={-35} width={14} height={5} rx={2.5} fill={['#f97316', '#0ea5e9', '#db2777'][i % 3]} /></g>}</g>)}
    <path d="M-112 -56H38" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" /><circle cx={130} cy={-15} r={3.6} fill="#fff7c2" opacity={0.75 + Math.sin(t * 6) * 0.25} />
  </g>
)
// the old train: wheels on rails, smoke, sparks where they rub
export const OldTrain = ({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 13)) * -2.4}) scale(${s}) rotate(${Math.sin(t * 9) * 0.7})`}>
    {[0, 1, 2, 3].map((i) => { const f = (t * 0.7 + i / 4) % 1; return <circle key={i} cx={92 - f * 90} cy={-84 - f * 34} r={6 + f * 15} fill="#5b6470" opacity={(1 - f) * 0.6} /> })}
    <rect x={-132} y={-66} width={130} height={48} rx={5} fill="#a4483a" /><rect x={-138} y={-70} width={142} height={7} rx={3} fill="#5f2a22" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-124 + i * 30} y={-56} width={20} height={17} rx={2} fill="#f3dcae" />)}
    <path d="M8 -58H112Q122 -58 124 -46V-18H8Z" fill="#2f6b4f" /><rect x={8} y={-74} width={42} height={18} rx={4} fill="#25533d" /><rect x={15} y={-69} width={28} height={12} rx={2} fill="url(#i2-glass)" /><rect x={84} y={-78} width={14} height={22} fill="#33383f" /><path d="M8 -34H124" stroke="#f2b530" strokeWidth="4" /><rect x={-138} y={-20} width={264} height={6} fill="#33383f" />
    {[-112, -84, -40, -14, 30, 64, 98].map((d) => <g key={d} transform={`translate(${d} -9) rotate(${t * 300})`}><circle r={10} fill="#2b3038" /><circle r={6.4} fill="#8b96a5" /><path d="M-6 0H6M0 -6V6" stroke="#2b3038" strokeWidth="2" /></g>)}
    {[-84, 30, 98].map((d, i) => (t * 5 + i) % 1.4 < 0.8 && <path key={d} d={`M${d - 6} 0l-10 -7M${d - 5} 1l-15 -1M${d - 7} 0l-7 -13`} stroke="#ffc02e" strokeWidth="2.6" strokeLinecap="round" />)}
  </g>
)
