import { Grip } from '../game/RealParts'
import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix, rnd } from '../game/ease'
import { Pill } from '../game/ui'
import { Grain, Husk, Jar } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function WindClip({ onEnd }: P) {
  return (
    <Clip
      title="Heavy and light"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'The grain is heavy. It falls straight down.' }, { at: 3.2, text: 'The husk is light. The wind carries it away.' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={220} width={460} height={30} fill="#d9b583" />{[60, 110, 160].map((y, i) => <path key={y} d={`M${((t * 150 + i * 90) % 560) - 90} ${y}q24 -12 48 0t48 0`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />)}{range(12).map((i) => { const f = (t * 0.6 + i / 12) % 1; return <g key={i}><Grain x={110 + (i % 4) * 14} y={mix(20, 212, f * f)} a={i * 40} s={1.5} />{t > 1 && <Husk x={mix(110 + (i % 4) * 14, 470, f)} y={mix(20, 150, f) + Math.sin(f * 14 + i) * 14} a={t * 140 + i * 40} s={1.6} />}</g> })}<path d="M60 220Q130 184 200 220Z" fill="#d99a3a" /><Pill x={130} y={236} w={84}>grain</Pill><Pill x={390} y={196} w={78}>husk</Pill></g>}
    />
  )
}
export function HolesClip({ onEnd }: P) {
  return (
    <Clip
      title="The holes decide"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'Flour is smaller than the holes. It falls through.' }, { at: 3.4, text: 'Stones and husk are bigger. They stay on top.' }]}
      draw={(t) => { const shake = Math.sin(t * 14) * 8; return <g><Paint /><rect width={460} height={250} fill="#13213c" /><g transform={`translate(${shake} 0)`}>{range(9).map((i) => <rect key={i} x={-14 + i * 56} y={128} width={34} height={14} rx={6} fill="#b9c4d0" />)}{[[60, 104, 20], [176, 100, 24], [300, 106, 18], [404, 102, 22]].map(([x, y, r]) => <circle key={x} cx={x} cy={y + Math.abs(Math.sin(t * 9 + x)) * -8} r={r} fill="#7d8896" />)}{[[118, 114], [242, 112], [356, 114]].map(([x, y]) => <Husk key={x} x={x} y={y} a={Math.sin(t * 8 + x) * 20} s={4} />)}</g>{range(34).map((i) => { const f = (t * 0.7 + rnd(i)) % 1; const x = 31 + (i % 8) * 56 + Math.sin(i) * 5; return <circle key={i} cx={x + (f < 0.5 ? shake : 0)} cy={mix(60, 244, f)} r={4.4} fill="#fff8e6" /> })}<Pill x={400} y={36} w={92}>stone</Pill><Pill x={62} y={222} w={84}>flour</Pill></g> }}
    />
  )
}
export function SinkClip({ onEnd }: P) {
  return (
    <Clip
      title="Mud and water"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'Leave it still. The heavy mud sinks to the bottom.' }, { at: 3.4, text: 'Pour the water off slowly. The mud stays.' }, { at: 6.2, text: 'The cloth catches the last fine dirt.' }]}
      draw={(t) => {
        const sink = ease(t, 0.4, 3)
        const pour = ease(t, 3.6, 5.8)
        const fil = ease(t, 6.4, 8.8)
        return <g><Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><rect y={220} width={460} height={30} fill="#d9b583" />
          {t < 6.2 ? <g><g transform={`rotate(${38 * Math.min(1, pour * 7, (1 - pour) * 7)} 130 222)`}><Jar x={130} y={222} clear={sink * 0.8} mud={sink * 22} full={0.85 - pour * 0.6} floating={sink > 0.7 ? 0.7 : 0.9} t={t} />{t > 3.3 && <Grip x={84} y={150} a={176} len={160} />}</g>{pour > 0 && pour < 1 && <path d="M222 128Q286 120 296 206" stroke="#9bcfe6" strokeWidth="9" fill="none" strokeLinecap="round" />}{t > 3.4 && <Jar x={300} y={222} clear={0.8} full={0.05 + pour * 0.6} floating={0.6} t={t} />}</g>
            : <g><g transform="rotate(52 150 96)"><Jar x={150} y={150} w={80} h={104} clear={0.8} full={0.7 - fil * 0.6} floating={0.6} t={t} /><Grip x={112} y={96} a={176} len={160} /></g><path d="M196 104H330L276 156V176H250V156Z" fill="#fff" stroke="#cbd5e1" strokeWidth="4" /><path d="M206 110H320L268 158H258Z" fill="#d7b98f" opacity={fil} />{fil < 1 && <><path d="M206 92Q240 86 250 116" stroke="#9bcfe6" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M263 178V206" stroke="#8fd6f7" strokeWidth="6" strokeDasharray="9 7" strokeDashoffset={-t * 60} /></>}<Jar x={263} y={234} w={90} h={62} clear={1} full={fil * 0.8} /><Pill x={388} y={130} w={84}>cloth</Pill></g>}
        </g>
      }}
    />
  )
}
export function SaltClip({ onEnd }: P) {
  return (
    <Clip
      title="Only the water flies away"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'The sun makes the water fly away as vapour.' }, { at: 3.4, text: 'The salt cannot fly. It stays, as white crystals.' }]}
      draw={(t) => { const k = ease(t, 0.8, 6); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><circle cx={390} cy={50} r={28} fill="#ffd23f" /><path d="M40 130H420L396 236H64Z" fill="#c9d3dd" /><path d={`M${52 + k * 14} ${142 + k * 74}H${408 - k * 14}L394 228H66Z`} fill="#4fb4e8" opacity="0.8" />{range(20).map((i) => { const out = 0.6 + i * 0.26; const u = (t - out) / 1.6; const x = 84 + rnd(i) * 290; return u < 1 && <circle key={i} cx={x + Math.sin(t * 4 + i) * 6} cy={u < 0 ? mix(160 + rnd(i, 2) * 56, 216, k * 0.9) : mix(150 + k * 66, 10, u)} r={8} fill={u < 0 ? '#1f7fc4' : '#eef9ff'} /> })}{range(22).map((i) => { const x = 84 + rnd(i, 2) * 290; return <rect key={i} x={x} y={mix(156 + rnd(i) * 56, 216 - (i % 2) * 8, k)} width={10} height={10} rx={2} fill="#fff" stroke="#cbd8e6" strokeWidth="1.2" /> })}</g> }}
    />
  )
}
export function ChurnClip({ onEnd }: P) {
  return (
    <Clip
      title="Butter comes together"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'In curd there are tiny drops of fat everywhere.' }, { at: 3, text: 'When you stir fast, they stick together. Butter is light, so it swims on top.' }]}
      draw={(t) => { const k = ease(t, 2.6, 6); return <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M70 30H390V224Q390 238 376 238H84Q70 238 70 224Z" fill="#eef4f8" /><path d={`M230 20V190M${230 - Math.cos(t * 8) * 46} 190H${230 + Math.cos(t * 8) * 46}`} stroke="#a8764a" strokeWidth="12" strokeLinecap="round" />{range(40).map((i) => { const a = 90 + rnd(i) * 280 + Math.sin(t * (2 + k * 6) + i) * (10 + k * 4); const b = 52 + rnd(i, 2) * 170; const g = i % 3; return <circle key={i} cx={mix(a, [140, 236, 322][g] + ((i * 7) % 50) - 25, k)} cy={mix(b, 58 + ((i * 5) % 24), k)} r={mix(5, 11, k)} fill="#ffd95a" /> })}{t > 5.6 && <Pill x={230} y={120} w={96} fill="#ffd95a">butter!</Pill>}</g> }}
    />
  )
}
