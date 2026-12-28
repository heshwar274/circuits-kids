import type { Meets } from '../../game/Meet'
import { Board, Glass, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Batt, Compass, Lemon } from './art'

const coil = (n: number) => <g><rect x={120} y={76} width={220} height={30} rx={6} fill="#64748b" />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${140 + i * 18} 110q-8 -20 4 -40`} stroke="#ea580c" strokeWidth="7" fill="none" strokeLinecap="round" />)}</g>
const slab = (c: string, a: string, glow = 0) => <Board>{glow > 0 && <Way d="M90 92H370" c={`rgba(249,115,22,${glow * 0.4})`} w={34} />}<Way d="M90 92H370" c={c} w={13} /><Says>{a}</Says></Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Two things you need for the search. Tap!', items: [
    { name: 'Compass', say: 'A compass has a small magnet as its needle. It points north, if nothing disturbs it.', draw: () => <Board light><Compass x={230} y={92} a={0} s={1.7} /></Board> },
    { name: 'Current', say: 'When charges flow in a wire, we call it an electric current.', draw: (_, t) => <Board><Way d="M70 92H390" c="#ea580c" w={16} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={80 + ((t * 60 + i * 60) % 300)} cy={92} r={6} fill="#fde047" />)}</Board> },
  ] },
  '1.1.2': { kind: 'meet', todo: 'What moves the needle? Tap!', items: [
    { name: 'Magnetic field', say: 'The space around a magnet where it pulls or turns things is its magnetic field.', draw: () => <Board light><path d="M170 92Q120 20 230 20T290 92M170 92Q120 160 230 160T290 92" stroke="#2563eb" strokeWidth="4" strokeDasharray="8 7" fill="none" /><rect x={170} y={76} width={60} height={32} fill="#ef4444" /><rect x={230} y={76} width={60} height={32} fill="#2563eb" /></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'How do you build a magnet? Tap!', items: [
    { name: 'Coil', say: 'Wire wound round and round is a coil. Each time round is one turn.', draw: (k) => <Board light>{coil(1 + Math.floor(k * 9))}<Says>{`${1 + Math.floor(k * 9)} turns`}</Says></Board> },
    { name: 'Core', say: 'What sits inside the coil is its core.', draw: (k) => <Board light><g transform={`translate(${mix(-140, 0, k)} 0)`}><rect x={120} y={76} width={220} height={30} rx={6} fill="#64748b" /></g>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${140 + i * 18} 110q-8 -20 4 -40`} stroke="#ea580c" strokeWidth="7" fill="none" strokeLinecap="round" />)}</Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Two wires from the box. Tap!', items: [
    { name: 'Copper', say: 'Copper is a metal that lets current through very easily. Cables are made of it.', draw: () => slab('#c2703a', 'copper: easy way') },
    { name: 'Nichrome', say: 'Nichrome is a mixture of nickel and chromium. It makes it hard for the current to pass.', draw: () => slab('#94a3b8', 'nichrome: hard way') },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What can you put into the lemon? Tap!', items: [
    { name: 'Two metals', say: 'Copper is reddish. Zinc is grey.', draw: () => <Board light><rect x={130} y={30} width={50} height={124} rx={6} fill="#b87333" /><rect x={280} y={30} width={50} height={124} rx={6} fill="#cbd5e1" stroke="#64748b" /><Says>copper, zinc</Says></Board> },
    { name: 'Current meter', say: 'This pointer moves when a current flows.', draw: (k) => <Board light><path d="M130 140A100 100 0 0 1 330 140Z" fill="#fff" stroke="#334155" strokeWidth="6" /><path d="M230 138V62" transform={`rotate(${mix(-50, 40, k)} 230 138)`} stroke="#ef4444" strokeWidth="6" strokeLinecap="round" /></Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'The parts of a cell have names. Tap!', items: [
    { name: 'Electrodes', say: 'The two metals are the electrodes.', draw: () => <Board light><Lemon x={230} y={106} s={1.1} /><Says>the metals</Says></Board> },
    { name: 'Electrolyte', say: 'The electrolyte is a liquid in which charges can move. It lies between the metals.', draw: (_, t) => <Board light><Glass x={230} y={156} w={170} c="#fef08a">{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-60 + i * 17} cy={-36 + Math.sin(t * 2 + i) * 20} r={5} fill="#2563eb" />)}</Glass></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What is a torch cell? Tap!', items: [
    { name: 'Dry cell', say: 'It is a small store of electricity. The top with the knob is plus, the flat bottom is minus.', draw: () => <Board light><Batt x={230} y={86} s={2} a={-90} /><Says>plus at the top</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Empty, and then? Tap!', items: [
    { name: 'Recharge', say: 'To recharge means: send electricity back in, until it is full again.', draw: (k) => <Board light><rect x={150} y={56} width={150} height={74} rx={10} fill="#fff" stroke="#334155" strokeWidth="6" /><rect x={300} y={78} width={12} height={30} fill="#334155" /><rect x={157} y={63} width={136 * (0.12 + k * 0.88)} height={60} rx={5} fill={k > 0.4 ? '#22c55e' : '#ef4444'} /></Board> },
    { name: 'E-waste', say: 'Old batteries, phones and lamps are e-waste. They go into their own box.', draw: () => <Board light><path d="M150 60H310L296 160H164Z" fill="#16a34a" /><rect x={142} y={46} width={176} height={18} rx={6} fill="#166534" /><Says y={112} w={110}>e-waste</Says></Board> },
  ] },
}
