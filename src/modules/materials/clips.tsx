import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix } from '../game/ease'
import { Pill } from '../game/ui'
import { NEEL } from './cast'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ✨ light goes back from a smooth face, and gets lost on a rough one
export function ShineClip({ onEnd }: P) {
  const face = (x: number, rough: boolean, t: number, from: number) => range(4).map((i) => {
    const hx = x - 54 + i * 36
    const k = ease(t, from + i * 0.15, from + 0.9 + i * 0.15)
    const b = ease(t, from + 0.9 + i * 0.15, from + 1.8 + i * 0.15)
    const out = rough ? [-70, 60, -20, 90][i] : 46
    return <g key={i} strokeWidth="4" strokeLinecap="round" stroke="#ffd23f"><path d={`M${hx - 46} 60L${mix(hx - 46, hx, k)} ${mix(60, 164, k)}`} />{b > 0 && <path d={`M${hx} 164L${mix(hx, hx + out, b)} ${mix(164, rough ? 104 : 60, b)}`} opacity={rough ? 0.45 : 1} />}</g>
  })
  return (
    <Clip
      title="Why does metal shine?"
      onEnd={onEnd}
      length={6.8}
      lines={[{ at: 0, text: 'Clean metal is smooth. It sends the light back to your eye.' }, { at: 3.4, text: 'Wood and card are rough. The light goes everywhere.' }]}
      draw={(t) => (
        <g>
          <Paint /><rect width={460} height={250} fill="url(#i2-night)" />
          <rect x={30} y={164} width={186} height={40} fill="url(#i2-steel)" /><rect x={30} y={164} width={186} height={5} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 5)} />
          <path d={`M246 168${range(18).map((i) => `L${246 + i * 10.4} ${i % 2 ? 160 : 170}`).join('')}L432 204H246Z`} fill="#a8764a" />
          {face(130, false, t, 0.4)}{t > 3.4 && face(346, true, t, 3.6)}
          <Pill x={123} y={226} w={96}>metal</Pill><Pill x={339} y={226} w={96}>wood</Pill>
        </g>
      )}
    />
  )
}
const Balls = ({ x, y, n, w, gap, c, jig }: { x: number; y: number; n: number; w: number; gap: number; c: string; jig: number }) => <g>{range(n).map((i) => { const a = i % w; const b = Math.floor(i / w); return <g key={i}><circle cx={x + a * gap + (b % 2) * gap * 0.5 + Math.sin(jig + i * 2) * 1.2} cy={y + b * gap * 0.88 + Math.cos(jig + i) * 1.2} r={11} fill={c} /><circle cx={x + a * gap + (b % 2) * gap * 0.5 - 3} cy={y + b * gap * 0.88 - 4} r={3} fill="#fff" opacity="0.6" /></g> })}</g>
// 🔨 the tiny bits of stone hold each other strongly, those of chalk do not
export function HardClip({ onEnd }: P) {
  return (
    <Clip
      title="Very, very near"
      onEnd={onEnd}
      length={6.8}
      lines={[{ at: 0, text: 'Everything is made of tiny bits. In stone they hold each other very strongly.' }, { at: 3.6, text: 'In chalk they let go easily. So the nail makes a line.' }]}
      draw={(t) => { const one = t < 3.6; const k = one ? ease(t, 1, 3) : ease(t, 4, 6.4); const nx = mix(80, 390, k); return <g><Paint /><rect width={460} height={250} fill="#13213c" />{one ? <Balls x={40} y={130} n={64} w={16} gap={24.5} c="#94a3b8" jig={t * 5} /> : <g>{range(64).map((i) => { const a = i % 16; const b = Math.floor(i / 16); const x = 40 + a * 24.5 + (b % 2) * 12; const off = b === 0 && x < nx - 6 ? Math.min(1, (nx - x) / 90) : 0; return <circle key={i} cx={x - off * 20} cy={130 + b * 21.5 - Math.sin(off * Math.PI) * 60 + off * -26} r={11} fill="#f3f1e6" opacity={1 - off * 0.6} /> })}</g>}<g transform={`translate(${nx} ${one ? 118 : 138}) rotate(28)`}><path d="M-5 -92H5V-12L0 0L-5 -12Z" fill="url(#i2-steel)" /><rect x={-11} y={-98} width={22} height={8} rx={2} fill="#64748b" /></g><Pill x={72} y={34} w={96}>{one ? 'stone' : 'chalk'}</Pill></g> }}
    />
  )
}
// 💧 sugar spreads between the bits of water; sand stays together
export function MeltClip({ onEnd }: P) {
  const water = (x0: number, t: number) => range(60).map((i) => <circle key={i} cx={x0 + 14 + ((i * 0.6180339) % 1) * 168} cy={84 + ((i * 0.7548776) % 1) * 126 + Math.sin(t * 3 + i) * 2.4} r={6.4} fill="#63b8ee" opacity="0.6" />)
  return (
    <Clip
      title="Where is the salt?"
      onEnd={onEnd}
      length={6.8}
      lines={[{ at: 0, text: 'Salt breaks into tiny bits. They hide between the bits of water.' }, { at: 3.4, text: 'Sand does not break. It sinks to the bottom.' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="url(#i2-night)" />{[20, 244].map((x) => <g key={x}><path d={`M${x} 56V214Q${x} 226 ${x + 12} 226H${x + 184}Q${x + 196} 226 ${x + 196} 214V56`} fill="#0f4f7d" stroke="#dbeafe" strokeWidth="4" />{water(x, t)}</g>)}{range(27).map((i) => { const k = ease(t, 0.8 + (i % 9) * 0.1, 2.8 + (i % 9) * 0.1); return <rect key={i} x={mix(92 + (i % 9) * 6, 32 + ((i * 0.6180339) % 1) * 168, k)} y={mix(182 + Math.floor(i / 9) * 9, 82 + ((i * 0.7548776) % 1) * 124, k)} width={8} height={8} rx={2} fill="#fff" /> })}{range(26).map((i) => { const k = ease(t, 3.4 + (i % 8) * 0.12, 4.6 + (i % 8) * 0.12); return <circle key={i} cx={258 + ((i * 23) % 170)} cy={mix(-20, 220 - (i % 3) * 9, k)} r={6.6} fill={i % 2 ? '#d9a441' : '#b97d38'} /> })}<Pill x={118} y={30} w={84}>salt</Pill><Pill x={342} y={30} w={84}>sand</Pill></g>}
    />
  )
}
// 🔦 light through three windows
export function LightClip({ onEnd }: P) {
  const panes: [string, string, ReactNode][] = [['glass', 'All light', <rect key="g" x={-8} y={-52} width={16} height={104} rx={3} fill="url(#i2-glass)" opacity="0.8" />], ['butter paper', 'Some light', <rect key="p" x={-8} y={-52} width={16} height={104} rx={3} fill="#f7ecd0" />], ['wood', 'No light', <rect key="w" x={-8} y={-52} width={16} height={104} rx={3} fill="#a8764a" />]]
  return (
    <Clip
      title="Light at three walls"
      onEnd={onEnd}
      length={8.4}
      lines={[{ at: 0, text: 'Glass lets all the light through.' }, { at: 2.8, text: 'Butter paper lets some light through.' }, { at: 5.6, text: 'Wood lets no light through. It makes a dark shadow.' }]}
      draw={(t) => { const n = t < 2.8 ? 0 : t < 5.6 ? 1 : 2; const u = t - n * 2.8; const k = ease(u, 0.2, 0.9); const out = ease(u, 0.9, 1.6); const [name, says, pane] = panes[n]; return <g><Paint /><rect width={460} height={250} fill="#101a30" /><g transform="translate(74 126)"><rect x={-50} y={-15} width={54} height={30} rx={6} fill="#e11d48" /><path d="M4 -20L24 -28V28L4 20Z" fill="#475569" /></g><path d={`M98 100L${mix(98, 226, k)} ${mix(100, 78, k)}V${mix(152, 174, k)}L98 152Z`} fill="#ffe27a" opacity="0.8" />{n < 2 && <path d={`M240 78L${mix(240, 400, out)} ${mix(78, n ? 40 : 52, out)}V${mix(174, n ? 212 : 200, out)}L240 174Z`} fill="#ffe27a" opacity={n ? 0.26 : 0.75} />}<g transform="translate(233 126)">{pane}</g><Buddy p={NEEL} x={404} y={216} s={1.25} t={t} feel={n === 2 ? 'think' : 'happy'} flip />{n === 2 && <rect x={246} width={214} height={250} fill="#050a16" opacity={0.6 * out} />}<Pill x={233} y={30} w={138}>{name}</Pill>{out > 0.5 && <Pill x={233} y={222} w={118} fill="#ffe27a">{says}</Pill>}</g> }}
    />
  )
}
// 🎈 the air in the balloon has weight
export function AirClip({ onEnd }: P) {
  return (
    <Clip
      title="Does air weigh something?"
      onEnd={onEnd}
      length={6.8}
      lines={[{ at: 0, text: 'Two empty balloons. Both sides are the same.' }, { at: 2.8, text: 'Now one is full of air. Its side goes down! Air has weight.' }]}
      draw={(t) => { const full = ease(t, 2.8, 4); const a = ease(t, 4, 5) * 9 + Math.sin(t * 4) * (t > 4 ? Math.max(0, 6 - t) : 0); return <g><Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><rect y={226} width={460} height={24} fill="url(#i2-floor)" /><path d="M222 228V46H238V228Z" fill="#8a5a33" /><path d="M190 230H270L256 216H204Z" fill="#6b4323" /><g transform={`rotate(${a} 230 52)`}><rect x={86} y={46} width={288} height={11} rx={5} fill="#c98a45" />{[104, 356].map((x, i) => { const r = i ? mix(9, 38, full) : 9; return <g key={x} transform={`rotate(${-a} ${x} 54)`}><path d={`M${x} 54V${92}`} stroke="#475569" strokeWidth="2.4" /><ellipse cx={x} cy={92 + r * 1.1} rx={r} ry={r * 1.15} fill={i ? '#e11d74' : '#0f8bd8'} /><ellipse cx={x - r * 0.35} cy={92 + r * 0.7} rx={r * 0.2} ry={r * 0.34} fill="#fff" opacity="0.6" /></g> })}</g><circle cx={230} cy={52} r={7} fill="#475569" /></g> }}
    />
  )
}
