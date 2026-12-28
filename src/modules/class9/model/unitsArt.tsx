import type { ReactNode } from 'react'
import { ease, mix } from '../../game/ease'
import { Grip, Reach, Tow } from '../../game/RealParts'
import { Pill } from '../../game/ui'
import { Buddy } from '../../art/Creatures'
import { Paint } from '../../art/Nature'
import { Txt } from '../../kit'
import { Airport, High, Plane } from './art'
import { fmt, FULL, JOJO, NOOR } from './cast'

// The pictures of units.tsx: loading bags, push and pull, the start, 240 m in each second, a lamp, a storm.

const Sign = ({ x, y, w = 196, children }: { x: number; y: number; w?: number; children: ReactNode }) => <Pill x={x} y={y} w={w}>{children}</Pill>
const Arrow = ({ x, y, w }: { x: number; y: number; w: number }) => <path d={`M${x} ${y}h${w}m-13 -10l13 10l-13 10`} stroke="#ef4444" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
const Case = ({ x, y, c }: { x: number; y: number; c: string }) => <g transform={`translate(${x} ${y})`}><path d="M-7 -24V-31H7V-24" stroke="#334155" strokeWidth="3" fill="none" /><rect x={-17} y={-24} width={34} height={24} rx={4} fill={c} /><path d="M-9 -24V0M9 -24V0" stroke="#fff" strokeWidth="2" opacity="0.6" /></g>
const Trolley = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M-36 -10H40M-36 -10V-54" stroke="#475569" strokeWidth="6" strokeLinecap="round" /><circle cx={-24} cy={-4} r={6} fill="#1f2937" /><circle cx={28} cy={-4} r={6} fill="#1f2937" /><Case x={-8} y={-12} c="#2563eb" /><Case x={24} y={-12} c="#16a34a" /></g>

// a belt carries each suitcase (20 kg) up into the plane
const CASES = ['#2563eb', '#16a34a', '#b45309']
export const Load = ({ k, t }: { k: number; t: number }) => {
  const u = k % 1, on = Math.min(2, Math.floor(k))
  return <Airport><Plane x={300} y={150} s={2} fire={0} gear /><path d="M60 232L232 164" stroke="#334155" strokeWidth="11" strokeLinecap="round" /><path d="M60 226L232 158" stroke="#facc15" strokeWidth="3" strokeDasharray="10 8" strokeDashoffset={u > 0 ? -t * 40 : 0} /><path d="M92 226V244M180 190V244M76 244H196" stroke="#475569" strokeWidth="6" />{u > 0 && <Case x={mix(66, 226, u)} y={mix(224, 160, u)} c={CASES[on]} />}<Sign x={126} y={34} w={226}>{`m = ${Math.floor(k) * 20} kg of bags`}</Sign></Airport>
}
export const Force = ({ t }: { t: number }) => {
  if (t < 4) { const d = ease(t, 0.8, 3.6) * 150; return <Airport><Trolley x={170 + d} y={236} /><Reach p={JOJO} x={104 + d} y={236} s={1.05} t={t} lean={9} walk={t > 0.8 && t < 3.6} />{t > 0.8 && <Arrow x={222 + d} y={206} w={48} />}<Sign x={330} y={34}>a push</Sign></Airport> }
  if (t < 8) { const d = ease(t, 4.6, 7.6) * 130; return <Airport><Trolley x={90 + d} y={236} /><Tow p={NOOR} x={214 + d} y={236} s={1.05} t={t} to={[130 + d, 226]} walk={t > 4.6 && t < 7.6} />{t > 4.6 && <Arrow x={250 + d} y={206} w={48} />}<Sign x={330} y={34}>a pull</Sign></Airport> }
  return <g><Paint /><rect width={460} height={264} fill="url(#i2-day)" /><Grip x={230} y={176} a={90} s={1.4} /><g transform="translate(230 142)"><path d="M0 -26Q-8 -34 -30 -24Q-42 4 -18 28Q0 34 18 28Q42 4 30 -24Q8 -34 0 -26Z" fill="#dc2626" /><path d="M0 -26Q2 -40 12 -44" stroke="#78350f" strokeWidth="4" fill="none" /></g><path d="M300 180V112m-11 13l11 -13l11 13" stroke="#ef4444" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Txt x={352} y={152} size={24} fill="#b91c1c">1 N</Txt><Sign x={118} y={40}>small apple, 100 g</Sign></g>
}
// the push of both engines, the runway is 3 km long; only with full push the plane gets fast enough
export const Start = ({ v, s, t }: { v: number; s: number; t: number }) => {
  const q = v / FULL, run = Math.min(1, s / 3.6), up = v >= FULL ? ease(s, 2.4, 3.6) : 0
  return <Airport><rect x={424} y={222} width={8} height={28} fill="#ef4444" /><Plane x={100 + 270 * run * run * (0.25 + 0.75 * q)} y={206 - up * 96} a={-14 * up} s={0.95} t={t} fire={s > 0 && s < 3.6 ? 1 : 0} gear />{s > 0 && s < 3.6 && <Arrow x={170 + 230 * run * run * (0.25 + 0.75 * q)} y={174 - up * 96} w={14 + 40 * q} />}<Sign x={130} y={34} w={226}>{`F = ${fmt(v)} N`}</Sign></Airport>
}
// 240 metres in every second: three equal pieces of the way
export const Every = ({ s, t }: { s: number; t: number }) => { const n = Math.min(3, s); return <High t={t} ground={206}><path d="M50 160H410" stroke="#fff" strokeWidth="4" strokeDasharray="8 8" />{[0, 1, 2, 3].map((i) => <g key={i} opacity={n >= i ? 1 : 0.25}><path d={`M${50 + i * 120} 146V174`} stroke="#1e3a5f" strokeWidth="5" /><Txt x={50 + i * 120} y={196} size={15}>{`${i} s`}</Txt>{i > 0 && <Txt x={i * 120 - 10} y={148} size={15}>240 m</Txt>}</g>)}<Plane x={50 + n * 120} y={104} s={0.62} t={t} />{s >= 3 && <Sign x={230} y={34}>v = 240 m/s</Sign>}</High> }
// battery, switch, lamp: a closed way for the current
export const Lamp = ({ on, t }: { on: boolean; t: number }) => <g><rect width={460} height={264} fill="#1e293b" /><path d="M110 190V80H350V190H262M198 190H110" stroke="#f59e0b" strokeWidth="7" fill="none" strokeLinejoin="round" />{on && Array.from({ length: 12 }, (_, i) => { const d = (t * 60 + i * 58) % 700, [x, y] = d < 110 ? [110, 190 - d] : d < 350 ? [d, 80] : d < 460 ? [350, 80 + d - 350] : [350 - (d - 460), 190]; return <circle key={i} cx={x} cy={y} r={5} fill="#fef08a" /> })}
  <circle cx={230} cy={80} r={30} fill={on ? '#fde047' : '#64748b'} stroke="#e2e8f0" strokeWidth="4" />{on && <circle cx={230} cy={80} r={52} fill="#fde047" opacity={0.25} />}<path d="M218 90L224 70L230 88L236 70L242 90" stroke={on ? '#b45309' : '#cbd5e1'} strokeWidth="3" fill="none" />
  <rect x={80} y={112} width={60} height={56} rx={6} fill="#0f766e" /><Txt x={110} y={146} size={17} fill="#fff">battery</Txt><circle cx={198} cy={190} r={7} fill="#e2e8f0" /><circle cx={262} cy={190} r={7} fill="#e2e8f0" /><path d={on ? 'M198 190H262' : 'M198 190L250 152'} stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />{on && <Sign x={230} y={138} w={110}>I = 1 A</Sign>}</g>
// a flash 1 km away: the light is here at once, the thunder needs 3 seconds
export const Storm = ({ s, t }: { s: number; t: number }) => { const flash = s > 0 && s < 0.5, front = 360 - Math.min(1, s / 3) * 276; return <g><rect width={460} height={264} fill={flash ? '#c7d2fe' : '#334155'} /><path d="M0 214Q230 200 460 214V264H0Z" fill="#365314" /><g transform="translate(366 62)" fill="#94a3b8"><circle cx={-34} r={26} /><circle cy={-12} r={34} /><circle cx={36} r={26} /><rect x={-56} width={114} height={26} rx={13} /></g>{flash && <path d="M364 90L346 136H366L350 206L392 124H370L384 90Z" fill="#fde047" />}{s > 0 && s < 3 && [0, 12, 24].map((d) => front + d < 366 && <path key={d} d={`M${front + d} 126Q${front + d - 14} 156 ${front + d} 186`} stroke="#fdba74" strokeWidth="4" fill="none" />)}<Buddy p={JOJO} x={60} y={238} s={1.05} t={t} feel={s >= 3 ? 'wow' : 'happy'} /><Txt x={228} y={226} size={16} fill="#fff">1 km</Txt><path d="M96 232H350" stroke="#fff" strokeWidth="2" /><Sign x={150} y={34} w={270}>{s <= 0 ? 'a storm, 1 km away' : s < 3 ? `light: here! sound: ${s.toFixed(0)} s …` : 'the thunder: after 3 s'}</Sign></g> }
