import { Grip } from '../game/RealParts'
import { Paint, Tree } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix, rnd } from '../game/ease'
import { Pill } from '../game/ui'
import { House } from '../art/Things'
import { Coal, Mill, Panel, Rain, Stump } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function TreeClip({ onEnd }: P) {
  return (
    <Clip
      title="Five minutes and twenty years"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'You can cut a tree in 5 minutes.' }, { at: 2.6, text: 'A new tree needs 20 years to grow as big.' }]}
      draw={(t) => { const fall = ease(t, 0.8, 1.8); const g = ease(t, 2.8, 6.6); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={204} width={460} height={50} fill="url(#i2-green)" />{t < 2.6 ? <><Stump x={150} y={214} /><g transform={`rotate(${fall * 86} 150 208)`}><Tree x={150} y={208} grow={1.5} /></g>{t < 1 && <g transform={`rotate(${-34 * Math.abs(Math.cos(t * 9))} 40 196)`}><path d="M62 196H140" stroke="#a8764a" strokeWidth="6" strokeLinecap="round" /><path d="M126 184Q148 190 146 210L128 206Z" fill="#94a3b8" /><Grip x={70} y={196} a={172} s={0.9} len={150} /></g>}<Pill x={350} y={60} w={128}>5 minutes</Pill></> : <><Stump x={150} y={214} /><Tree x={260} y={212} grow={mix(0.1, 1.5, g)} /><Pill x={90} y={60} w={128} fill="#ffd23f">{`${Math.round(g * 20)} years`}</Pill></>}</g> }}
    />
  )
}
export function SoakClip({ onEnd }: P) {
  return (
    <Clip
      title="Where the well gets its water"
      onEnd={onEnd}
      length={8}
      lines={[{ at: 0, text: 'Rain goes slowly down through the soil.' }, { at: 2.8, text: 'Deep down it stops, and the water collects.' }, { at: 5.6, text: 'A well is just a hole into that water.' }]}
      draw={(t) => { const w = ease(t, 2.4, 7) * 74; return <g><Paint /><rect width={460} height={90} fill="url(#i2-day)" /><Rain t={t} h={78} /><rect y={78} width={460} height={12} fill="#78c257" /><rect y={90} width={460} height={130} fill="#8a5f35" />{range(60).map((i) => <circle key={i} cx={rnd(i) * 460} cy={98 + rnd(i, 2) * 116} r={5 + rnd(i, 3) * 6} fill="#a57543" />)}<rect y={218} width={460} height={40} fill="#5b6472" /><path d={`M0 ${218 - w}H460V218H0Z`} fill="#3fa0de" opacity="0.7" />{range(26).map((i) => { const f = (t * 0.35 + rnd(i, 4)) % 1; return <circle key={i} cx={rnd(i, 5) * 460 + Math.sin(f * 12 + i) * 6} cy={mix(90, 214 - w, f)} r={5} fill="#8fd6f7" /> })}{t > 5.6 && <g opacity={ease(t, 5.6, 6.2)}><rect x={206} y={66} width={48} height={150} fill="#2f251d" /><rect x={206} y={218 - w} width={48} height={w - 2} fill="#4fb4e8" /><rect x={198} y={60} width={64} height={24} rx={4} fill="#a8b3c0" /></g>}</g> }}
    />
  )
}
export function CoalClip({ onEnd }: P) {
  return (
    <Clip
      title="300 million years"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'Long before the dinosaurs there were big wet forests.' }, { at: 3, text: 'The trees fell, and mud covered them.' }, { at: 5.6, text: 'Deep down they were pressed and heated. So they became coal.' }]}
      draw={(t) => { const fall = ease(t, 2.8, 4); const mud = ease(t, 3.8, 6.4); const c = ease(t, 6, 8.4); const y = mix(200, 216, mud); return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={y} width={460} height={80} fill="#5b6472" />{range(6).map((i) => <g key={i} opacity={1 - c} transform={`rotate(${fall * (i % 2 ? 82 : -82)} ${50 + i * 72} ${y})`}><Tree x={50 + i * 72} y={y + 2} grow={mix(1.15, 0.7, mud)} neem={i % 2 === 0} /></g>)}{mud > 0 && <><rect y={mix(200, 92, mud)} width={460} height={mix(0, 124, mud)} fill="#8a6a44" opacity={mix(0.5, 1, c)} /><path d={`M0 ${mix(200, 128, mud)}H460M0 ${mix(200, 166, mud)}H460`} stroke="#74502c" strokeWidth="4" /></>}{c > 0 && <g opacity={c}><rect y={196} width={460} height={30} fill="#1f2937" />{range(9).map((i) => <Coal key={i} x={26 + i * 51} y={212} s={0.9} />)}<Pill x={230} y={150} w={76}>coal</Pill></g>}{mud > 0.2 && [90, 230, 370].map((x) => <path key={x} d={`M${x} 34V70m-10 -12l10 12l10 -12`} stroke="#e11d48" strokeWidth="6" fill="none" strokeLinecap="round" opacity={c < 1 ? 1 : 0} />)}</g> }}
    />
  )
}
export function PowerClip({ onEnd }: P) {
  return (
    <Clip
      title="Power from sun and wind"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'The panel turns sunlight into electricity.' }, { at: 3.4, text: 'The wind turns the windmill. It works at night too.' }]}
      draw={(t) => { const n = ease(t, 3.2, 4); const flow = (d: string, on: boolean) => <><path d={d} stroke="#334155" strokeWidth="4" fill="none" />{on && <path d={d} stroke="#ffd23f" strokeWidth="6" fill="none" strokeDasharray="8 14" strokeDashoffset={-t * 60} />}</>; return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect width={460} height={250} fill="#0b1836" opacity={n * 0.82} /><rect y={206} width={460} height={50} fill={n > 0.5 ? '#1f4a38' : '#78c257'} /><circle cx={70} cy={50} r={26} fill={n > 0.5 ? '#e2e8f0' : '#ffd23f'} />{n < 0.5 && range(4).map((i) => { const f = (t * 0.9 + i / 4) % 1; return <path key={i} d="M0 0l14 12" stroke="#ffd23f" strokeWidth="6" strokeLinecap="round" transform={`translate(${mix(94, 136, f)} ${mix(72, 126, f)})`} /> })}<Panel x={160} y={166} s={2.4} />{flow('M170 170V216H260', n < 0.5)}<Mill x={390} y={210} s={1.7} turn={Math.max(0, t - 3.4) * 170} />{n > 0.5 && range(3).map((i) => <path key={i} d={`M${290 + ((t * 90 + i * 50) % 150)} ${50 + i * 26}q12 -8 24 0`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />)}{flow('M390 216H300', n > 0.5)}<House x={278} y={214} s={2} lit plain /></g> }}
    />
  )
}
export function RootClip({ onEnd }: P) {
  return (
    <Clip
      title="Roots hold the soil"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'No plants: the rain takes the soil away.' }, { at: 3.2, text: 'With plants the roots hold it, like many small hands.' }]}
      draw={(t) => { const p = t > 3.2; const k = p ? 0 : ease(t, 0.4, 3); return <g><Paint /><rect width={460} height={250} fill="url(#i2-grey)" /><path d={`M0 ${100 + k * 26}L460 ${190 + k * 20}V250H0Z`} fill="#8a5f35" /><path d="M0 160L460 232V250H0Z" fill="#5b6472" /><Rain t={t} h={130} />{!p && range(22).map((i) => { const f = (t * 0.6 + rnd(i)) % 1; return <circle key={i} cx={f * 470} cy={98 + f * 92 + k * 22 - rnd(i, 2) * 10} r={6} fill="#6b4423" /> })}{p && range(6).map((i) => { const x = 40 + i * 76; const y = 108 + i * 15; return <g key={i}><Tree x={x} y={y} grow={0.7 * ease(t, 3.1 + i * 0.1, 3.8 + i * 0.1)} neem={i % 2 === 0} /><path d={`M${x} ${y}q-4 18 -16 28M${x} ${y}q2 20 0 38M${x} ${y}q6 16 20 24M${x} ${y + 12}q-10 6 -22 6M${x} ${y + 12}q12 6 26 4`} stroke="#f1d3a4" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g> })}</g> }}
    />
  )
}
