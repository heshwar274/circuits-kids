import type { Feel } from '../art/Creatures'
import { mix } from '../game/ease'
import Strip from '../game/Strip'
import { STEPS } from './cast'

// 💧 Bindu the drop, the tiny bits of water, and the puddle.
export const DropStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="The journey of the drop" />
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// (x, y) = the middle; as = ice, water or vapour
export function Bindu({ x, y, s = 1, t = 0, feel = 'happy', as = 'water' }: { x: number; y: number; s?: number; t?: number; feel?: Feel; as?: 'ice' | 'water' | 'vapour' }) {
  const blink = t % 3.4 > 3.25
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 2.4) * 2}) scale(${s})`} opacity={as === 'vapour' ? 0.72 : 1}>
      {as === 'ice' ? <g><rect x={-24} y={-22} width={48} height={46} rx={9} fill="#cdefff" stroke="#8fd3f5" strokeWidth="3" /><path d="M-16 -13H4M-16 -13V2" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>
        : as === 'vapour' ? <g fill="#e6f5fd"><circle cx={-16} cy={6} r={16} /><circle cx={15} cy={7} r={15} /><circle cx={0} cy={-9} r={18} /><circle cx={0} cy={12} r={16} /></g>
          : <g><path d="M0 -38Q28 -4 24 12Q18 30 0 30Q-18 30 -24 12Q-28 -4 0 -38Z" fill="url(#i2-water)" /><ellipse cx={-10} cy={-6} rx={4} ry={9} fill="#fff" opacity="0.65" transform="rotate(20 -10 -6)" /></g>}
      {[-8, 8].map((a) => (blink ? <path key={a} d={`M${a - 4} 4h8`} stroke="#0f2a44" strokeWidth="3" strokeLinecap="round" /> : <g key={a}><circle cx={a} cy={4} r={5.4} fill="#fff" /><circle cx={a} cy={feel === 'think' ? 2.4 : 4.6} r={3.2} fill="#0f2a44" /></g>))}
      {feel === 'wow' ? <ellipse cy={16} rx={4} ry={5} fill="#0f2a44" /> : <path d={feel === 'sad' ? 'M-6 18Q0 12 6 18' : 'M-7 13Q0 21 7 13'} stroke="#0f2a44" strokeWidth="3" fill="none" strokeLinecap="round" />}
    </g>
  )
}
export const Puddle = ({ x, y, k = 1, w = 90 }: { x: number; y: number; k?: number; w?: number }) => k > 0.02 ? <g><ellipse cx={x} cy={y} rx={w * k} ry={w * 0.17 * k} fill="#3f9fd8" /><ellipse cx={x - w * 0.2 * k} cy={y - w * 0.04 * k} rx={w * 0.5 * k} ry={w * 0.06 * k} fill="#fff" opacity="0.45" /></g> : null
export const Boat = ({ x, y, s = 1, a = 0 }: { x: number; y: number; s?: number; a?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d="M-16 -8L0 -34L16 -8Z" fill="#fff" stroke="#c9d6e2" strokeWidth="1.6" /><path d="M-32 -12H32L18 6H-18Z" fill="#fff" stroke="#c9d6e2" strokeWidth="1.6" /><path d="M0 -34V-8M-18 6L0 -12L18 6" stroke="#c9d6e2" strokeWidth="1.6" fill="none" /></g>
// 24 bits of water in a box (x, y, w, h); heat 0 = ice, 1 = water, 2 = vapour
export function Bits({ x, y, w, h, heat, t }: { x: number; y: number; w: number; h: number; heat: number; t: number }) {
  const melt = Math.min(1, heat)
  const fly = Math.max(0, heat - 1)
  return (
    <g>
      {range(24).map((i) => {
        const jig = 1.2 + melt * 1.2
        const ice = [x + w / 2 - 65 + (i % 6) * 26, y + h - 14 - Math.floor(i / 6) * 25]
        const wat = [x + 14 + ((((i * 0.6180339 + t * 0.05 * (i % 2 ? 1 : -1)) % 1) + 1) % 1) * (w - 28), y + h - 13 - ((i * 7) % 4) * 17 + Math.sin(t * 2 + i) * 4]
        const tri = (v: number) => { const m = ((v % 2) + 2) % 2; return m > 1 ? 2 - m : m }
        const gas = [x + 12 + tri(t * (0.4 + (i % 5) * 0.09) + i * 0.37) * (w - 24), y + 12 + tri(t * (0.5 + (i % 4) * 0.08) + i * 0.61) * (h - 24)]
        const a = mix(mix(ice[0], wat[0], melt), gas[0], fly) + Math.sin(t * 9 + i * 2) * jig
        const b = mix(mix(ice[1], wat[1], melt), gas[1], fly) + Math.cos(t * 8 + i) * jig
        return <g key={i}><circle cx={a} cy={b} r={11} fill={fly > 0.5 ? '#bfe6fb' : melt > 0.5 ? '#38a3e8' : '#8fd3f5'} /><circle cx={a - 3.4} cy={b - 3.6} r={3} fill="#fff" opacity="0.75" /></g>
      })}
    </g>
  )
}
