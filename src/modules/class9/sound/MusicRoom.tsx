import { useState } from 'react'
import { ease } from '../../game/ease'
import Hot from '../../game/Hot'
import { bayan, bell, dayan, flute, pluck } from '../../game/instruments'
import { cheer } from '../../game/sounds'
import { Go, Pill } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { Stage as Frame } from '../../kit'
import { Astro, Moon, Stage } from './art'
import { Bayan, Bell, Dayan, Guitar, Hand, StringLine } from './band'
import { LEELA, shake, wave } from './cast'

// 🎶 The student plays: the whole band, one string (high and low), the tabla (soft and strong), the tabla on the Moon.

type Props = { onOk: () => void }
type Hit = { at: number; force: number; n: number }
const NONE: Hit = { at: 0, force: 0, n: 0 }
function useHits() {
  const [hits, setHits] = useState<Record<string, Hit>>({})
  const [sent, setSent] = useState(false)
  const t = useClock()
  const of = (id: string) => hits[id] ?? NONE
  return {
    t, sent,
    n: (id: string) => of(id).n,
    force: (id: string) => of(id).force,
    age: (id: string) => (of(id).n ? t - of(id).at : -1), // seconds since it was played
    hit: (id: string, force = 0.8) => setHits({ ...hits, [id]: { at: t, force, n: of(id).n + 1 } }),
    send: (onOk: () => void) => { if (sent) return; setSent(true); cheer(); onOk() },
  }
}
const touch = (age: number) => (age < 0 || age > 0.42 ? null : ease(age, 0.06, 0.4)) // the hand: there, then it lifts

export function Band({ onOk }: Props) {
  const h = useHits()
  const spots: [id: string, x: number, y: number, r: number, label: string, play: () => void][] = [
    ['bayan', 72, 166, 40, 'Hit the big drum', () => bayan()],
    ['dayan', 158, 166, 34, 'Hit the small drum', () => dayan()],
    ['string', 128, 62, 34, 'Pluck the string', () => pluck(196)],
    ['flute', 262, 186, 30, 'Blow into the flute', () => flute()],
    ['bell', 400, 72, 44, 'Ring the bell', () => bell()],
  ]
  const left = spots.filter(([id]) => !h.n(id)).length
  const [l, r, p, b] = ['bayan', 'dayan', 'string', 'bell'].map((id) => touch(h.age(id)))
  const blow = h.age('flute') < 0 ? 0 : 1 - ease(h.age('flute'), 1, 1.5)
  return (
    <>
      <Frame w={460} h={250} label={`The music room. ${5 - left} of 5 played`}>
        <Stage t={0}>
          <Guitar x0={62} x1={300} y={62}><StringLine x0={62} x1={300} y={62} m={shake(h.age('string'), 7, 38, 1.6)} /></Guitar>
          <path d="M354 224V34H446V224" stroke="#64748b" strokeWidth="6" fill="none" strokeLinejoin="round" /><Bell x={400} y={48} m={shake(h.age('bell'), 1, 60, 1.1)} />
          <Bayan x={72} y={226} s={1.15} age={h.age('bayan')} rice /><Dayan x={158} y={226} s={1.15} age={h.age('dayan')} rice />
          <rect x={250} y={172} width={196} height={28} rx={12} fill="#d9a441" /><rect x={262} y={178} width={180} height={16} rx={8} fill="#fdf0cf" /><circle cx={262} cy={173} r={5} fill="#5f3115" />{[330, 350, 370, 390, 410].map((x) => <circle key={x} cx={x} cy={173} r={3.6} fill="#5f3115" />)}<path d="M296 200V224M420 200V224" stroke="#64748b" strokeWidth="6" />
          {Array.from({ length: 48 }, (_, i) => { const x = 270 + (i % 24) * 7; return <circle key={i} cx={x + Math.sin((x - 270) * 0.07 - h.t * 14) * 5 * blow} cy={183 + (i > 23 ? 6 : 0)} r={2} fill="#0284c7" /> })}
          {blow > 0 && h.age('flute') < 1.4 && [0, 1, 2].map((i) => <path key={i} d={`M${238 + i * 8} ${140 + i * 2}Q${246 + i * 8} 154 ${256 + i * 4} 166`} stroke="#bae6fd" strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.4 + 0.5 * Math.abs(Math.sin(h.t * 8 - i))} />)}
        </Stage>
        {l !== null && <Hand x={62} y={168} up={l} flip />}{r !== null && <Hand x={162} y={166} up={r} />}{p !== null && <Hand x={134} y={62 + p * 6} up={p} />}
        {b !== null && <g transform={`rotate(${b * 30} 440 130)`} style={{ pointerEvents: 'none' }}><path d="M431 96L452 140" stroke="#8a4b22" strokeWidth="6" strokeLinecap="round" /><circle cx={430} cy={94} r={8} fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" /></g>}
        {spots.map(([id, x, y, rad, label, play]) => <Hot key={id} x={x} y={y} r={rad} label={label} show={!h.n(id)} onTap={() => { play(); h.hit(id) }} />)}
      </Frame>
      {!h.sent && <Go disabled={left > 0} onClick={() => h.send(onOk)}>{left ? `🎶 ${left} more to play` : '✅ I saw what moves'}</Go>}
    </>
  )
}

// one string, pressed at four places: half as long = twice as fast
const [NUT, BRIDGE, LONG] = [396, 60, 60] // LONG: centimetres of the free string
const PLACES = [60, 50, 40, 30]
const xOf = (cm: number) => BRIDGE + ((NUT - BRIDGE) * cm) / LONG
export function OneString({ onOk }: Props) {
  const h = useHits()
  const [cm, setCm] = useState(60)
  const [tried, setTried] = useState<number[]>([])
  const f = (200 * LONG) / cm
  const age = h.age('string')
  const go = age >= 0 ? Math.exp(-age * 1.1) : 0
  const p = touch(age)
  const press = (to: number) => { setCm(to); play(to) }
  const play = (to: number) => { pluck((200 * LONG) / to); h.hit('string'); if (!tried.includes(to)) setTried([...tried, to]) }
  const enough = tried.length >= 3
  return (
    <>
      <Frame w={460} h={250} label={`A string of ${cm} centimetres: ${Math.round(f)} hertz`}>
        <Stage t={0}>
          <Guitar x0={BRIDGE} x1={NUT} y={92}>{PLACES.slice(1).map((q) => <path key={q} d={`M${xOf(q)} 80v24`} stroke="#e2e8f0" strokeWidth="4" />)}
            {cm < 60 && <path d={`M${xOf(cm)} 92H${NUT}`} stroke="#fff7d6" strokeWidth="2.4" opacity="0.6" />}<StringLine x0={BRIDGE} x1={xOf(cm)} y={92} m={go * 11 * Math.cos(Math.max(0, age) * f * 0.12)} /></Guitar>
          <path d={`M${BRIDGE} 24V44M${xOf(cm)} 24V44M${BRIDGE} 34H${xOf(cm)}`} stroke="#fde047" strokeWidth="3.4" /><Pill x={(BRIDGE + xOf(cm)) / 2} y={24} w={70} fill="#fde68a">{`${cm} cm`}</Pill>
          <rect x={30} y={158} width={270} height={66} rx={8} fill="#0b1230" stroke="#64748b" strokeWidth="4" /><path d={wave(38, 292, 191, 4 + go * 18, f / 50, h.t * 4)} stroke="#fb923c" strokeWidth="4.4" fill="none" /><Pill x={378} y={191} w={110}>{`${Math.round(f)} Hz`}</Pill>
        </Stage>
        {cm < 60 && <g transform={`translate(${xOf(cm)} 90)`} style={{ pointerEvents: 'none' }}><path d="M3 -2L16 -44" stroke="#8d5524" strokeWidth="13" strokeLinecap="round" /><path d="M0 -6L3 -2" stroke="#f1c9a5" strokeWidth="7" strokeLinecap="round" /></g>}
        {p !== null && <Hand x={140} y={92 + p * 6} up={p} />}
        <Hot x={136} y={92} r={30} label="Pluck the string" show={!enough} onTap={() => play(cm)} />
        {PLACES.map((q) => q !== cm && <Hot key={q} x={xOf(q) - (q === 60 ? 4 : 0)} y={92} r={26} label={q === 60 ? 'Take the finger away: the whole string' : `Press the string at ${q} centimetres`} show={!tried.includes(q)} onTap={() => press(q)} />)}
      </Frame>
      {!h.sent && <Go disabled={!enough} onClick={() => h.send(onOk)}>{enough ? '✅ I heard the difference' : `🎸 ${3 - tried.length} more ${tried.length === 2 ? 'length' : 'lengths'} to hear`}</Go>}
    </>
  )
}

// the same drum, softly and strongly: the same note, only louder
export function SoftStrong({ onOk }: Props) {
  const h = useHits()
  const [done, setDone] = useState({ soft: false, strong: false })
  const age = h.age('d')
  const force = h.force('d')
  const p = touch(age)
  const now = age >= 0 ? force * Math.exp(-age * 1.3) : 0
  const both = done.soft && done.strong
  const play = (id: 'soft' | 'strong') => { const to = id === 'soft' ? 0.22 : 1; dayan(to); h.hit('d', to); setDone({ ...done, [id]: true }) }
  const big = 'min-h-14 rounded-full border-4 px-4 text-xl font-extrabold text-slate-800 shadow active:scale-95'
  return (
    <>
      <Frame w={460} h={250} label="The small drum of the tabla and its wave">
        <Stage t={0}><Dayan x={110} y={224} s={2.1} age={age} force={force} rice />
          <rect x={206} y={40} width={236} height={136} rx={10} fill="#0b1230" stroke="#64748b" strokeWidth="5" /><path d={wave(216, 432, 108, 2 + now * 52, 5, h.t * 4)} stroke="#38bdf8" strokeWidth="5" fill="none" /><Pill x={324} y={200} w={110}>294 Hz</Pill></Stage>
        {p !== null && <Hand x={114} y={120} up={p * (0.4 + force)} />}
      </Frame>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => play('soft')} className={`${big} ${done.soft ? 'border-emerald-500 bg-emerald-50' : 'border-white bg-white'}`}>🤏 Softly</button>
        <button onClick={() => play('strong')} className={`${big} ${done.strong ? 'border-emerald-500 bg-emerald-50' : 'border-white bg-white'}`}>💪 Strongly</button>
      </div>
      {!h.sent && <Go disabled={!both} onClick={() => h.send(onOk)}>{both ? '✅ I heard the difference' : '👆 Try both'}</Go>}
    </>
  )
}

// on the Moon the skin trembles just the same, but there is nothing that carries the sound
export function MoonTabla({ onOk }: Props) {
  const h = useHits()
  const n = h.n('l') + h.n('r')
  const [l, r] = [touch(h.age('l')), touch(h.age('r'))]
  return (
    <>
      <Frame w={460} h={250} label={`The tabla on the Moon. Hit ${n} times: silence`}>
        <Moon><Astro p={LEELA} x={384} y={236} s={1.2} t={h.t} feel={n ? 'wow' : 'think'} /><Bayan x={120} y={232} s={1.5} age={h.age('l')} rice /><Dayan x={232} y={232} s={1.5} age={h.age('r')} rice />{n > 0 && <Pill x={176} y={40} w={150}>… silence …</Pill>}</Moon>
        {l !== null && <Hand x={112} y={158} up={l} flip sleeve="#e2e8f0" skin="#cbd5e1" />}{r !== null && <Hand x={236} y={156} up={r} sleeve="#e2e8f0" skin="#cbd5e1" />}
        <Hot x={120} y={160} r={48} label="Hit the big drum" show={!h.n('l')} onTap={() => h.hit('l')} /><Hot x={232} y={157} r={40} label="Hit the small drum" show={!h.n('r')} onTap={() => h.hit('r')} />
      </Frame>
      {!h.sent && <Go disabled={n < 2} onClick={() => h.send(onOk)}>{n < 2 ? '🥁 Hit it twice' : '🤫 I hear nothing'}</Go>}
    </>
  )
}
