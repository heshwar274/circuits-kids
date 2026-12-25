import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix } from '../game/ease'
import { Pill } from '../game/ui'
import { Txt } from '../kit'
import { Bowl, Digital, Glass, Hand } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ✋ heat goes out of the hot hand and into the cold hand
export function FlowClip({ onEnd }: P) {
  const flow = (x: number, out: boolean, t: number) => range(5).map((i) => { const f = (t * 0.6 + i / 5) % 1; const y = out ? mix(98, 178, f) : mix(178, 98, f); return <path key={i} d={`M${x - 26 + i * 13} ${y}l6 ${out ? 9 : -9}l6 ${out ? -9 : 9}`} stroke="#ff7a1a" strokeWidth="4.4" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.sin(f * Math.PI)} /> })
  return (
    <Clip
      title="Heat moves"
      onEnd={onEnd}
      length={7.6}
      lines={[{ at: 0, text: 'Heat goes out of the hot hand. So the water feels cold.' }, { at: 3.6, text: 'Heat goes into the cold hand. So the same water feels warm!' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M20 150H440V236Q440 246 430 246H30Q20 246 20 236Z" fill="#3b8fbf" />{[[130, '#ff7a5e', true, 0], [330, '#7cc7ff', false, 3.6]].map(([x, c, out, at]) => <g key={x as number} opacity={t >= (at as number) ? 1 : 0.35}><Hand x={x as number} y={140} s={1.25} glow={c as string} flip={!out} />{t >= (at as number) && flow(x as number, out as boolean, t)}</g>)}{t > 1 && <Pill x={130} y={222} w={92}>cold!</Pill>}{t > 4.6 && <Pill x={330} y={222} w={92}>warm!</Pill>}</g>}
    />
  )
}
// 🌡️ warm liquid needs more room, so it climbs
export function ClimbClip({ onEnd }: P) {
  return (
    <Clip
      title="Why does it climb?"
      onEnd={onEnd}
      length={6.8}
      lines={[{ at: 0, text: 'Inside the glass is a liquid. When it gets warm, its tiny bits move faster.' }, { at: 3.8, text: 'They need more room. So the liquid climbs up!' }]}
      draw={(t) => { const w = ease(t, 1.2, 6); const top = mix(150, 46, ease(t, 3.4, 6)); const jig = 1.5 + w * 5; return <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M206 20H254V150Q290 164 290 196Q290 240 230 240Q170 240 170 196Q170 164 206 150Z" fill="#eef8fd" opacity="0.16" stroke="#dbeafe" strokeWidth="4" /><path d={`M212 ${top}H248V156Q283 168 283 197Q283 233 230 233Q177 233 177 197Q177 168 212 156Z`} fill="#e11d48" opacity="0.55" />{range(24).map((i) => <circle key={i} cx={192 + (i % 6) * 15 + Math.sin(t * (4 + w * 9) + i * 2) * jig} cy={176 + Math.floor(i / 6) * 13 + Math.cos(t * (5 + w * 9) + i) * jig * 0.6} r={5.4} fill="#ffb3c1" />)}{range(9).map((i) => <circle key={`u${i}`} cx={222 + (i % 2) * 16 + Math.sin(t * 8 + i) * jig * 0.5} cy={mix(152, Math.max(top + 8, 152 - i * 12), 1)} r={5.4} fill="#ffb3c1" />)}{[-1, 1].map((d) => range(3).map((i) => { const f = (t * 0.7 + i / 3) % 1; return <path key={`${d}${i}`} d={`M${230 + d * mix(150, 78, f)} ${190 + i * 16}l${-d * 10} -6m${d * 10} 6l${-d * 10} 6`} stroke="#ff9d2e" strokeWidth="4" fill="none" strokeLinecap="round" opacity={w > 0 ? Math.sin(f * Math.PI) : 0} /> }))}<Pill x={78} y={126} w={90} fill="#ff9d2e">warm</Pill></g> }}
    />
  )
}
// ⏱️ the number climbs, and then it stops: only then it is true
export function BeepClip({ onEnd }: P) {
  return (
    <Clip
      title="Wait for the beep"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'The tip is cold at first. Heat from the mouth goes in, and the number climbs.' }, { at: 4, text: 'Now both are equally hot. The number stops. Beep!' }]}
      draw={(t) => { const k = ease(t, 0.4, 4); const v = mix(30, 38, k); return <g><Paint /><rect width={460} height={250} fill="#13213c" /><path d="M0 60Q120 40 150 104Q160 128 130 134Q160 142 146 172Q120 220 0 214Z" fill="#c68642" /><path d="M20 118Q110 100 146 122Q110 140 20 142Z" fill="#7a1f2e" /><path d="M20 134Q80 116 132 128Q80 156 20 146Z" fill="#f08a9a" /><Digital x={104} y={128} s={2.2} shows={v.toFixed(1)} beep={t > 4.2} />{range(4).map((i) => { const f = (t * 0.8 + i / 4) % 1; return t < 4 && <circle key={i} cx={mix(40, 112, f)} cy={128 + (i % 2 ? 10 : -10) * (1 - f)} r={5} fill="#ff9d2e" opacity={Math.sin(f * Math.PI)} /> })}{t > 4.3 && <Pill x={330} y={208} w={150} fill="#16a34a" ink="#fff">Now it is true</Pill>}</g> }}
    />
  )
}
// 🍲 two thermometers and what they can show
export function TwoClip({ onEnd }: P) {
  return (
    <Clip
      title="Two thermometers"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'The clinical thermometer is for the body. It shows 35 to 42 degrees.' }, { at: 4.2, text: 'The laboratory one is for other things. It shows minus 10 to 110 degrees.' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><g opacity={t < 4.2 ? 1 : 0.4}><Glass x={84} y={222} h={150} lo={35} hi={42} every={0.5} big={2} at={mix(35, 39, ease(t, 1, 3))} w={20} /><Pill x={198} y={34} w={92}>clinical</Pill></g>{t > 4 && <g opacity={ease(t, 4, 4.6)}><Glass x={300} y={222} h={150} lo={-10} hi={110} every={5} big={4} at={mix(-10, 100, ease(t, 5, 7.6))} w={20} /><Pill x={399} y={206} w={110}>laboratory</Pill><Bowl x={404} y={130} w={86} c="#f0a04a" steam t={t} /></g>}{t < 4.2 && <g><circle cx={184} cy={134} r={30} fill="#c68642" /><path d="M154 130a30 30 0 0 1 60 0Q184 112 154 130Z" fill="#1f2937" /><circle cx={174} cy={136} r={3} fill="#1f2937" /><circle cx={194} cy={136} r={3} fill="#1f2937" /><path d="M176 150q8 -5 16 0" stroke="#7a1f2e" strokeWidth="3" fill="none" /></g>}</g>}
    />
  )
}
// 📈 one number says little, many numbers tell a story
export function ScaleClip({ onEnd }: P) {
  return (
    <Clip
      title="Two scales, one fever"
      onEnd={onEnd}
      length={7.6}
      lines={[{ at: 0, text: 'Some thermometers show Celsius. Some show Fahrenheit.' }, { at: 3.6, text: 'A healthy body: 37 degrees Celsius. That is 98.6 degrees Fahrenheit.' }]}
      draw={(t) => { const k = ease(t, 1, 3); return <g><Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><rect x={196} y={22} width={68} height={206} rx={34} fill="#fff" stroke="#9fb9c9" strokeWidth="3" /><rect x={222} y={mix(210, 146, k)} width={16} height={214 - mix(210, 146, k)} rx={8} fill="#e11d48" /><path d="M150 146H310" stroke="#16a34a" strokeWidth="4" strokeDasharray="8 6" />{[[37, 98.6, 146], [39, 102.2, 100], [41, 105.8, 54], [35, 95, 192]].map(([c, f, y]) => <g key={c}><Txt x={140} y={y + 7} size={c === 37 && t > 3.6 ? 26 : 19} anchor="end" fill={c === 37 ? '#15803d' : '#475569'}>{`${c} °C`}</Txt><Txt x={320} y={y + 7} size={c === 37 && t > 3.6 ? 26 : 19} anchor="start" fill={c === 37 ? '#15803d' : '#475569'}>{`${f} °F`}</Txt></g>)}</g> }}
    />
  )
}
