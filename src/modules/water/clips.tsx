import { Paint } from '../art/Nature'
import { Country } from '../art/Places'
import Clip from '../game/Clip'
import { ease, mix } from '../game/ease'
import { Pill } from '../game/ui'
import { Bindu, Bits } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function FacesClip({ onEnd }: P) {
  return (
    <Clip
      title="The same bits, three faces"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'In ice the bits hold each other. They only shake.' }, { at: 3, text: 'In water they move past each other. So water can flow.' }, { at: 6, text: 'In vapour they fly away on their own. You cannot see it!' }]}
      draw={(t) => { const heat = ease(t, 2.8, 3.8) + ease(t, 5.8, 6.8); return <g><Paint /><rect width={460} height={250} fill="#13213c" /><rect x={90} y={26} width={280} height={206} rx={14} fill="#0d2a4d" stroke="#dbeafe" strokeWidth="4" /><Bits x={92} y={30} w={276} h={200} heat={heat} t={t} /><Bindu x={44} y={196} s={0.95} t={t} as={heat < 0.5 ? 'ice' : heat < 1.5 ? 'water' : 'vapour'} /><Pill x={414} y={44} w={82}>{heat < 0.5 ? 'ice' : heat < 1.5 ? 'water' : 'vapour'}</Pill></g> }}
    />
  )
}
// ☀️ the fast bits jump out of the puddle into the air
export function JumpClip({ onEnd }: P) {
  return (
    <Clip
      title="Bits jump out"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'The sun warms the puddle. Some bits get fast and jump into the air.' }, { at: 4, text: 'More and more go. The puddle gets smaller, and then it is dry.' }]}
      draw={(t) => { const k = ease(t, 1, 7); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><circle cx={396} cy={48} r={28} fill="#ffd23f" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -36v-12" stroke="#ffd23f" strokeWidth="5" strokeLinecap="round" transform={`translate(396 48) rotate(${i * 45 + t * 20})`} />)}<rect y={210} width={460} height={40} fill="#c4ccd6" /><path d={`M70 212Q230 ${212 - 150 * (1 - k)} 390 212Z`} fill="#3f9fd8" opacity="0.6" />{range(30).map((i) => { const out = 0.8 + i * 0.2; const u = (t - out) / 1.9; const x = 110 + ((i * 0.618) % 1) * 240; if (u < 0) return <circle key={i} cx={x + Math.sin(t * 5 + i) * 4} cy={206 - ((i * 0.37) % 1) * 52 * (1 - k)} r={8} fill="#1f7fc4" />; return u < 1 && <circle key={i} cx={x + Math.sin(t * 4 + i) * 12} cy={mix(196, -14, u)} r={8} fill="#e9f7ff" /> })}</g> }}
    />
  )
}
// 🧊 vapour from the air meets the cold glass and becomes water again
export function GlassClip({ onEnd }: P) {
  return (
    <Clip
      title="Out of the air"
      onEnd={onEnd}
      length={7.6}
      lines={[{ at: 0, text: 'There is always vapour in the air. You cannot see it.' }, { at: 3, text: 'At the cold glass it gets slow and sticks together. Now you see drops!' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M300 0H460V250H300Z" fill="#a9dcf2" /><rect x={286} width={16} height={250} fill="#eefaff" opacity="0.9" /><Pill x={384} y={34} w={108}>cold water</Pill><Pill x={96} y={34} w={120}>warm air</Pill>{range(18).map((i) => { const at = 3 + (i % 9) * 0.35; const k = ease(t, at, at + 0.7); const row = i % 6; const free = [30 + ((i * 0.618 + t * 0.03) % 1) * 230, 66 + ((i * 0.7548) % 1) * 160]; const a = mix(free[0] + Math.sin(t * 4 + i) * 16, 276 - Math.floor(i / 6) * 9, k); const b = mix(free[1] + Math.cos(t * 5 + i) * 14, 76 + row * 30 + Math.max(0, t - 6) * 6, k); return <circle key={i} cx={a} cy={b} r={mix(7, 10, k)} fill={k > 0.6 ? '#38a3e8' : '#bfe6fb'} opacity={mix(0.45, 1, k)} /> })}</g>}
    />
  )
}
// 🏔️ snow in winter, a river in summer
export function RiverClip({ onEnd }: P) {
  return (
    <Clip
      title="Snow makes a river"
      onEnd={onEnd}
      length={7.6}
      lines={[{ at: 0, text: 'In winter the mountain keeps the water as snow.' }, { at: 3.2, text: 'In summer the snow melts slowly. The river has water, even without rain!' }]}
      draw={(t) => { const k = ease(t, 3.2, 6.6); return <Country ground={196} houses={false}><path d="M40 200L170 34L236 118L300 56L430 200Z" fill="#7388a3" /><path d={`M170 34L${mix(96, 146, k)} ${mix(128, 65, k)}L${mix(130, 158, k)} ${mix(112, 58, k)}L${mix(160, 170, k)} ${mix(134, 68, k)}L${mix(196, 184, k)} ${mix(108, 58, k)}L${mix(222, 194, k)} ${mix(100, 65, k)}ZM300 56L${mix(248, 284, k)} ${mix(106, 72, k)}L${mix(284, 296, k)} ${mix(100, 70, k)}L${mix(310, 304, k)} ${mix(120, 76, k)}L${mix(350, 316, k)} ${mix(110, 73, k)}Z`} fill="#fff" /><path d={`M236 118Q220 160 252 186Q290 210 250 270`} stroke="#3f9fd8" strokeWidth={4 + k * 26} fill="none" strokeLinecap="round" opacity={0.25 + k * 0.75} />{t < 3.2 && range(26).map((i) => <circle key={i} cx={((i * 0.618) % 1) * 460} cy={((i * 47 + t * 40) % 220)} r={3.4} fill="#fff" />)}<Pill x={66} y={34} w={96}>{t < 3.2 ? 'winter' : 'summer'}</Pill>{t > 5 && <Bindu x={246} y={216} s={0.6} t={t} />}</Country> }}
    />
  )
}
// 🏺 the bits that leave take heat with them
export function PotClip({ onEnd }: P) {
  return (
    <Clip
      title="Why is the clay pot cool?"
      onEnd={onEnd}
      length={7.8}
      lines={[{ at: 0, text: 'The clay has tiny holes. A little water comes out.' }, { at: 3, text: 'It becomes vapour, and it takes heat with it. The water inside gets cool.' }]}
      draw={(t) => { const cool = ease(t, 3.4, 7); return <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M0 0H170V250H0Z" fill="#4fb4e8" /><path d="M0 0H170V250H0Z" fill="#ff7a5e" opacity={0.45 * (1 - cool)} /><rect x={170} width={74} height={250} fill="#c26a3a" />{range(6).map((i) => <path key={i} d={`M170 ${24 + i * 41}q18 -12 36 0t38 0`} stroke="#7a3d1c" strokeWidth="12" fill="none" />)}{range(18).map((i) => { const u = (t * 0.32 + i / 18 * 3) % 1.6; const row = i % 6; return u < 0.6 ? <circle key={i} cx={mix(150, 248, u / 0.6)} cy={24 + row * 41 + Math.sin(u * 16) * 5} r={6} fill="#8fd6f7" /> : t > 2.4 && <g key={i}><circle cx={mix(250, 440, u - 0.6)} cy={24 + row * 41 - (u - 0.6) * 60} r={6} fill="#e6f5fd" /><path d={`M${mix(250, 440, u - 0.6) + 10} ${24 + row * 41 - (u - 0.6) * 60}q6 -7 12 0t12 0`} stroke="#ff7a1a" strokeWidth="3.6" fill="none" strokeLinecap="round" /></g> })}<Pill x={84} y={34} w={96}>{`${Math.round(mix(34, 25, cool))} °C`}</Pill><Pill x={207} y={222} w={66}>clay</Pill><Pill x={394} y={222} w={104} fill="#ff9d2e">heat goes</Pill></g> }}
    />
  )
}
