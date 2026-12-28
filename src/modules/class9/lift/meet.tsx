import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Reach } from '../../game/RealParts'
import { Arrow, Pulley, Rock, Site } from './art'
import { KANNAN } from './cast'

const drop = (k: number, w: string, moving: boolean) => <Site><path d="M320 40V196" stroke="#94a3b8" strokeWidth="4" /><Rock x={230} y={moving ? mix(90, 196, k * k) : mix(196, 90, k)} w={60} h={42} />{moving ? <Arrow x={300} y={90} a={90} l={30 + 60 * k} /> : <path d={`M230 ${mix(150, 44, k)}V0`} stroke="#92623c" strokeWidth="5" />}<Says x={390} y={36} w={130}>{w}</Says></Site>
export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'How do we measure work? Tap!', items: [
    { name: 'Newton, N', say: 'Newton is the unit of force. About 1 newton holds a small apple.', draw: () => <Board light><circle cx={230} cy={93} r={26} fill="#dc2626" /><path d="M230 67q2 -14 14 -16" stroke="#166534" strokeWidth="5" fill="none" /><path d="M176 110Q230 130 284 110L290 128Q230 154 170 128Z" fill="#c98a55" /><rect x={284} y={106} width={120} height={30} rx={12} fill="#0f766e" /><Says>1 N</Says></Board> },
    { name: 'Joule, J', say: 'Joule is the unit of work. 1 newton over 1 metre is 1 joule.', draw: (k) => <Board light><path d="M100 160H360" stroke="#64748b" strokeWidth="5" /><rect x={mix(100, 300, k)} y={112} width={60} height={46} rx={6} fill="#b5743a" /><Arrow x={mix(50, 250, k)} y={136} l={34} /><Says>1 N × 1 m = 1 J</Says></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'A new word: energy. Tap!', items: [
    { name: 'Energy', say: 'Energy is the ability to do work. Without energy nothing moves.', draw: (k) => <Board light><rect x={210} y={120} width={40} height={70} fill="#92623c" /><Rock x={230} y={mix(60, 118, k * k)} w={70} h={42} /></Board> },
    { name: 'Potential energy', say: 'A lifted stone has stored energy, because it is high up. This is potential energy.', draw: (k) => drop(k, 'high up', false) },
  ] },
  '2.2.1': { kind: 'meet', todo: 'And the energy of motion? Tap!', items: [
    { name: 'Kinetic energy', say: 'Whatever moves has kinetic energy. The faster, the more.', draw: (k) => drop(k, 'in motion', true) },
  ] },
  '4.1.2': { kind: 'meet', todo: 'What does POWER mean in physics? Tap!', items: [
    { name: 'Power', say: 'Power tells how fast work is done: how many joules in each second.', draw: (k) => <Board light>{[['quick', 1, '#16a34a'], ['slow', 0.4, '#f59e0b']].map(([n, v, c], i) => <g key={n}><Txt x={56} y={76 + i * 62} size={16}>{n}</Txt><rect x={100} y={54 + i * 62} width={320} height={34} rx={8} fill="#e2e8f0" /><rect x={100} y={54 + i * 62} width={320 * k * Number(v)} height={34} rx={8} fill={String(c)} /></g>)}</Board> },
    { name: 'Watt, W', say: 'We measure power in watt. 1 watt is 1 joule in one second.', draw: (k) => <Board light><Txt x={230} y={110} size={24 + 14 * k}>1 W = 1 J in 1 s</Txt></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'A helper with a rope. Tap!', items: [
    { name: 'Pulley', say: 'A pulley is a wheel with a rope over it. Here the wheel is fixed at the top.', draw: (k, t) => <Site tower={0} t={t}><Pulley k={k} x={200} /><Rock x={174} y={216 - k * 90} w={56} h={38} /><Reach p={KANNAN} x={312} y={214} s={1.15} t={t} flip /></Site> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'And a strong pole. Tap!', items: [
    { name: 'Lever', say: 'A lever is a strong pole that turns on a support.', draw: (k) => <Board light><g transform={`rotate(${mix(9, -9, k)} 170 140)`}><path d="M80 140H400" stroke="#92623c" strokeWidth="12" strokeLinecap="round" /><rect x={74} y={92} width={56} height={42} rx={8} fill="#94a3b8" stroke="#475569" strokeWidth="3" /></g><path d="M170 146L148 184H192Z" fill="#475569" /></Board> },
    { name: 'Load and effort', say: 'On one side lies the load. On the other side you push: the effort. From each to the support goes one arm.', draw: (k) => <Board light><path d="M80 120H400" stroke="#92623c" strokeWidth="12" strokeLinecap="round" /><rect x={74} y={72} width={56} height={42} rx={8} fill="#94a3b8" stroke="#475569" strokeWidth="3" /><path d="M170 126L148 164H192Z" fill="#475569" /><Arrow x={390} y={50} a={90} l={46} /><Way d={`M102 180H${mix(102, 168, k)}`} c="#2563eb" /><Way d={`M174 180H${mix(174, 390, k)}`} c="#dc2626" /><Txt x={104} y={60} size={16}>load</Txt><Txt x={390} y={38} size={16}>effort</Txt></Board> },
  ] },
}
