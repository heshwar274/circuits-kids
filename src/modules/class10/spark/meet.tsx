import type { Meets } from '../../game/Meet'
import { Atom, Battery, Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Heater, Loop, Meter, Wire } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Look into the wire first. Tap!', items: [
    { name: 'Charge', say: 'In every metal wire there are tiny charges: electrons. We measure charge in coulomb, C.', draw: (k, t) => <Board><Wire y={100} len={360} thick={56} speed={0} t={t * 0} /><Says w={200}>{k > 0.4 ? 'charge Q, in coulomb' : 'many electrons'}</Says></Board> },
    { name: 'Current', say: 'When the charges move along together, that is a current. We measure it in ampere, A.', draw: (_k, t) => <Board><Wire y={100} len={360} thick={56} speed={1} t={t} /><Says w={200}>current I, in ampere</Says></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'What does 1 ampere mean? Tap!', items: [
    { name: '1 ampere', say: '1 ampere means: 1 coulomb of charge passes in every second.', draw: (k, t) => <Board><Wire y={90} len={360} thick={40} speed={0.6} t={t} /><path d="M230 50V130" stroke="#fff" strokeWidth="4" strokeDasharray="6 5" /><Says w={250}>{`${(1 + Math.floor(k * 2.9)).toFixed(0)} s: ${(1 + Math.floor(k * 2.9)).toFixed(0)} C have passed`}</Says></Board> },
  ] },
  '1.2.2': { kind: 'meet', todo: 'Two measuring devices. Tap!', items: [
    { name: 'Ammeter', say: 'An ammeter measures the current: how much flows THROUGH it. A for ampere.', draw: (k) => <Board><Meter x={230} y={96} v={3 * k} max={6} unit="A" /><Way d="M40 96H190M270 96H420" c="#c2703a" w={8} /></Board> },
    { name: 'Voltmeter', say: 'A voltmeter measures the voltage: the difference BETWEEN two points. V for volt.', draw: (k) => <Board><Meter x={230} y={70} v={9 * k} max={12} unit="V" /><Way d="M40 160H420" c="#c2703a" w={8} /><Way d="M130 160V70H190M330 160V70H270" c="#94a3b8" w={4} /></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'What brakes the current? Tap!', items: [
    { name: 'Resistance', say: 'A thin wire brakes the charges, like a narrow gate. This is resistance, R.', draw: (_k, t) => <Board><path d="M30 60H180L220 90H270L310 60H430V140H310L270 110H220L180 140H30Z" fill="#c2703a" />{Array.from({ length: 9 }, (_, i) => { const u = (t * 0.2 + i / 9) % 1, x = mix(40, 420, u); return <circle key={i} cx={x} cy={100 + (x > 200 && x < 290 ? 0 : ((i % 3) - 1) * 22)} r={7} fill="#fde047" /> })}</Board> },
    { name: 'Ohm, Ω', say: 'We measure resistance in ohm, Ω. At 1 ohm, 1 volt pushes 1 ampere through.', draw: (_k, t) => <Loop v={1} i={1} t={t} lit={0.2}><Txt x={230} y={108} size={24} fill="#fff">1 V, 1 Ω: 1 A</Txt></Loop> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Two ways to join lamps. Tap!', items: [
    { name: 'In series', say: 'In series: one after the other, on ONE path.', draw: (k) => <Board><Way d={`M60 60H${mix(60, 400, k)}`} c="#c2703a" /><Way d="M60 60V160H400V60" c="#c2703a" /><Battery x={60} y={112} />{[150, 240, 330].map((x) => <Atom key={x} x={x} y={60} r={20} c="#fde047" />)}</Board> },
    { name: 'In parallel', say: 'In parallel: side by side. Each lamp has its OWN path.', draw: (k) => <Board><Way d="M60 40H400M60 170H400M60 40V170" c="#c2703a" /><Battery x={60} y={106} />{[180, 290, 400].map((x) => <g key={x}><Way d={`M${x} 40V${mix(40, 170, k)}`} c="#c2703a" /><Atom x={x} y={104} r={20} c="#fde047" /></g>)}</Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What do the letters in H = I² × R × t mean? Tap!', items: [
    { name: 'H', say: 'H is the heat that the wire gives, in joule.', draw: (k, t) => <Board><Heater k={k} t={t} /></Board> },
    { name: 'I, R and t', say: 'I is the current, R the resistance, t the time in seconds.', draw: (k) => <Board>{[['I', 'current'], ['R', 'resistance'], ['t', 'time']].map(([a, b], i) => <g key={a} opacity={k > i / 4 ? 1 : 0.1}><Atom x={90 + i * 140} y={84} r={34} c="#2563eb" a={a} /><Says x={90 + i * 140} y={150} w={120}>{b}</Says></g>)}</Board> },
    { name: 'I²', say: 'I squared means I times I. If I is 3, then I squared is 9.', draw: (k) => <Board>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={170 + (i % 3) * 42} y={30 + Math.floor(i / 3) * 42} width={38} height={38} rx={5} fill="#f59e0b" opacity={k > i / 10 ? 1 : 0.15} />)}<Says y={188}>3 × 3 = 9</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What does “100 W” on a lamp mean? Tap!', items: [
    { name: 'Watt, W', say: 'Watt tells the power: how much energy a device uses in each second.', draw: (k) => <Board>{[[10, '#4ade80'], [100, '#ef4444']].map(([w, c], i) => <g key={w}><rect x={80} y={54 + i * 64} width={Number(w) * 3 * k} height={30} rx={6} fill={String(c)} /><Txt x={40} y={76 + i * 64} size={16} fill="#fff">{`${w} W`}</Txt></g>)}</Board> },
  ] },
}
