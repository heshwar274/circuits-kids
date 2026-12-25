import { Animal, Buddy } from '../art/Creatures'
import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix, rnd } from '../game/ease'
import { Pill } from '../game/ui'
import { MAYA } from './cast'
import { Garden, Moz, Pot, Puppy, Sprout } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function SignsClip({ onEnd }: P) {
  const n = (t: number) => (t < 2.2 ? 0 : t < 4.4 ? 1 : t < 6.6 ? 2 : 3)
  return (
    <Clip
      title="What only living things do"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'They eat and they grow.' }, { at: 2.2, text: 'They breathe.' }, { at: 4.4, text: 'They feel when something happens.' }, { at: 6.6, text: 'And they have babies.' }]}
      draw={(t) => { const k = n(t); const g = ease(t, 0.3, 2); return <Garden>{k === 0 && <><Puppy x={150} y={226} s={mix(0.7, 1.7, g)} t={t} /><Pot x={360} y={232} s={1.2} wet /><Sprout x={360} y={160} k={g} /></>}{k === 1 && <><Puppy x={230} y={226} s={1.8 + Math.sin(t * 4) * 0.05} t={t} />{range(5).map((i) => { const f = (t * 0.8 + i / 5) % 1; return <circle key={i} cx={148 - f * 90} cy={146 + Math.sin(f * 6 + i) * 10} r={5 + f * 5} fill="#fff" opacity={0.8 * (1 - f)} /> })}</>}{k === 2 && <><Puppy x={280 + ease(t, 5, 5.6) * 80} y={226} s={1.6} t={t * 2} /><circle cx={mix(-20, 150, ease(t, 4.4, 5))} cy={210} r={20} fill="#e11d48" /><path d="M150 150l-18 -18M168 138v-26M190 146l14 -20" stroke="#ffc02e" strokeWidth="6" strokeLinecap="round" opacity={ease(t, 4.9, 5.2)} /></>}{k === 3 && <><Puppy x={170} y={222} s={1.7} t={t} />{[0, 1, 2].map((i) => t > 7 + i * 0.4 && <Puppy key={i} x={290 + i * 60} y={236} s={0.62} t={t + i} />)}</>}<Pill x={230} y={34} w={150} fill="#ffd23f">{['eat + grow', 'breathe', 'feel', 'have babies'][k]}</Pill></Garden> }}
    />
  )
}
// 🌱 inside the seed: water goes in, the root comes first, then the shoot
export function SeedClip({ onEnd }: P) {
  return (
    <Clip
      title="Inside the seed"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'Water goes into the seed. It gets big and soft.' }, { at: 3, text: 'First the root comes out. It goes down.' }, { at: 6, text: 'Then the shoot goes up to the light. The seed has food for it.' }]}
      draw={(t) => { const w = ease(t, 0.4, 2.6); const root = ease(t, 3, 5.6); const up = ease(t, 6, 8.6); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={64} width={460} height={190} fill="#6b4423" /><rect y={64} width={460} height={8} fill="#8a5f35" />{range(26).map((i) => <circle key={i} cx={rnd(i) * 460} cy={90 + rnd(i, 2) * 150} r={4 + rnd(i, 3) * 4} fill="#563418" />)}{t < 3 && range(10).map((i) => { const f = (t * 0.7 + i / 10) % 1; const a = i * 0.63; return <circle key={i} cx={230 + Math.cos(a) * mix(130, 40, f)} cy={150 + Math.sin(a) * mix(80, 26, f)} r={6} fill="#6cc3ef" /> })}
        <path d={`M230 162Q${224} ${mix(162, 210, root)} 232 ${mix(164, 246, root)}M229 ${mix(164, 200, root)}q${-24 * root} 10 ${-34 * root} ${22 * root}M230 ${mix(164, 212, root)}q${24 * root} 8 ${32 * root} ${22 * root}`} stroke="#f1d3a4" strokeWidth="8" fill="none" strokeLinecap="round" opacity={root > 0 ? 1 : 0} />{up > 0 && <Sprout x={230} y={140} k={up} s={1.35} />}
        <g transform={`translate(230 152) scale(${mix(0.8, 1.15, w)})`}><ellipse rx={46} ry={30} fill="#8a5a33" /><ellipse rx={39} ry={24} fill="#f6e3b4" /><path d="M-39 0H39" stroke="#d9bd6a" strokeWidth="3" /><path d="M-6 -4q8 -14 18 -8q-4 12 -18 8Z" fill="#a8d86a" /></g></g> }}
    />
  )
}
export function LightClip({ onEnd }: P) {
  return (
    <Clip
      title="The plant finds the light"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'The light comes only from one side.' }, { at: 2.6, text: 'The dark side of the stem grows faster. So the plant bends to the light!' }]}
      draw={(t) => { const k = ease(t, 2.4, 6); return <g><Paint /><rect width={460} height={250} fill="#2a3954" /><rect y={214} width={460} height={40} fill="#8a5a33" /><rect x={350} y={30} width={100} height={140} rx={6} fill="#fff" /><rect x={358} y={38} width={84} height={124} fill="url(#i2-day)" /><path d="M400 38V162M358 100H442" stroke="#fff" strokeWidth="6" /><path d="M356 44L60 120V230H300L356 158Z" fill="#ffe27a" opacity="0.28" /><Pot x={190} y={234} s={1.35} wet /><Sprout x={190} y={154} k={1} bend={k} s={1.4} />{t < 3.2 && range(3).map((i) => <path key={i} d={`M${340 - ((t * 60 + i * 34) % 90)} ${92 + i * 24}l-14 4`} stroke="#ffd23f" strokeWidth="6" strokeLinecap="round" />)}</g> }}
    />
  )
}
export function GillsClip({ onEnd }: P) {
  const at = (t: number) => (t < 2.4 ? 0 : t < 4.8 ? 1 : 2)
  return (
    <Clip
      title="Everybody breathes"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'We breathe with lungs.' }, { at: 2.4, text: 'Fish breathe in water, with gills.' }, { at: 4.8, text: 'Leaves breathe too, through tiny holes.' }]}
      draw={(t) => { const k = at(t); const b = Math.sin(t * 3); return k === 0 ? <Garden><Buddy p={MAYA} x={230} y={262} s={2.5} t={t} /><path d={`M212 160Q${190 - b * 6} 172 ${192 - b * 5} 200Q206 206 216 196ZM248 160Q${270 + b * 6} 172 ${268 + b * 5} 200Q254 206 244 196Z`} fill="#ff9db0" opacity="0.92" /><path d="M230 142V164L214 172M230 164L246 172" stroke="#ff9db0" strokeWidth="6" fill="none" /><Pill x={376} y={60} w={86}>lungs</Pill></Garden> : k === 1 ? <g><Paint /><rect width={460} height={250} fill="url(#i2-seaDay)" /><rect width={460} height={250} fill="#1f7fc4" opacity="0.4" /><Animal id="fish" x={220} y={176} s={2.6} t={t} />{range(6).map((i) => { const f = (t * 0.6 + i / 6) % 1; return <circle key={i} cx={90 + i * 14} cy={mix(150, 20, f)} r={6} fill="#fff" opacity="0.6" /> })}<Pill x={376} y={50} w={78}>gills</Pill></g> : <g><Paint /><rect width={460} height={250} fill="#4ea62b" />{range(9).map((i) => { const x = 70 + (i % 3) * 160; const y = 50 + Math.floor(i / 3) * 76; return <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={34} ry={22} fill="#86c95e" /><ellipse rx={18} ry={5 + (b + 1) * 4} fill="#1f4a14" /><circle cx={0} cy={mix(-30, 6, (t * 0.8 + i * 0.13) % 1)} r={5} fill="#e6f5fd" /></g> })}<Pill x={376} y={40} w={120}>tiny holes</Pill></g> }}
    />
  )
}
export function MozClip({ onEnd }: P) {
  const FACE = ['egg', 'larva', 'pupa', 'adult'] as const
  return (
    <Clip
      title="Ten days in still water"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'A mosquito lays eggs on still water.' }, { at: 2.4, text: 'Out come larvae. They swim and eat.' }, { at: 4.8, text: 'The larva becomes a pupa. It rests.' }, { at: 7, text: 'Then a new mosquito flies away!' }]}
      draw={(t) => { const k = t < 2.4 ? 0 : t < 4.8 ? 1 : t < 7 ? 2 : 3; const fly = ease(t, 7.2, 9); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={k === 3 ? 170 : 110} width={460} height={140} fill="#3f9fd8" opacity="0.85" />{[110, 230, 350].map((x, i) => <g key={x} transform={`translate(${x + Math.sin(t * 2 + i) * 6 + fly * 40} ${k === 0 ? 108 : k === 3 ? mix(160, 60, fly) : 150 + Math.sin(t * 2.4 + i) * 10}) scale(1.35)`}><Moz id={FACE[k]} /></g>)}<Pill x={230} y={34} w={96} fill="#ffd23f">{['eggs', 'larva', 'pupa', 'adult'][k]}</Pill></g> }}
    />
  )
}
