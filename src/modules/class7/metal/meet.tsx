import type { Meets } from '../../game/Meet'
import { Board, Glass, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Lump } from './art'

const chain = <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110 + i * 46} y={76} width={56} height={28} rx={14} fill="none" stroke="#64748b" strokeWidth="9" />)}</g>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Who comes to the test? Tap!', items: [
    { name: 'Metal', say: 'Iron, copper and gold are metals.', draw: () => <Board light><Lump x={130} y={120} c="#64748b" s={1.4} /><Lump x={230} y={120} c="#c9713a" s={1.4} /><Lump x={330} y={120} c="#facc15" s={1.4} /><Says>iron, copper, gold</Says></Board> },
    { name: 'Brittle', say: 'What breaks into pieces under the hammer is brittle.', draw: (k) => <Board light>{[-2, -1, 0, 1, 2].map((i) => <path key={i} d="M-16 0L-10 -22L10 -24L17 0Z" fill="#1f2937" transform={`translate(${230 + i * mix(16, 52, k)} 120) rotate(${i * 16 * k})`} />)}</Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'How can you cover iron? Tap!', items: [
    { name: 'Paint', say: 'Paint gets hard and stays for years.', draw: (k) => <Board light><rect x={110} y={66} width={240} height={50} fill="#94a3b8" /><rect x={110} y={66} width={240 * k} height={50} fill="#16a34a" /></Board> },
    { name: 'Oil', say: 'Oil stays wet and slippery. Parts can move in it.', draw: (_, t) => <Board light>{chain}<path d={`M230 ${20 + ((t * 30) % 40)}q10 14 0 20q-10 -6 0 -20Z`} fill="#eab308" /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Meet the other family. Tap!', items: [
    { name: 'Non-metals', say: 'Sulfur and coal are non-metals. They do not shine and do not ring.', draw: () => <Board light><Lump x={160} y={124} c="#facc15" s={1.7} /><Lump x={300} y={124} c="#1f2937" s={1.7} /><Says>sulfur, coal</Says></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'What is left after a fire? Tap!', items: [
    { name: 'Oxide', say: 'What burns joins with oxygen from the air. The new thing is an oxide.', draw: (k) => <Board light><circle cx={mix(140, 206, k)} cy={88} r={34} fill="#94a3b8" /><circle cx={mix(320, 254, k)} cy={88} r={26} fill="#ef4444" /><Says>{k > 0.9 ? 'an oxide' : 'metal and oxygen'}</Says></Board> },
    { name: 'Litmus', say: 'You know it: red litmus gets blue in a base, blue litmus gets red in an acid.', draw: () => <Board light><Glass x={150} y={156} w={90} /><Glass x={310} y={156} w={90} /><path d="M150 40V96" stroke="#e8576a" strokeWidth="18" /><path d="M150 96V130" stroke="#3b6fe0" strokeWidth="18" /><path d="M310 40V96" stroke="#3b6fe0" strokeWidth="18" /><path d="M310 96V130" stroke="#e8576a" strokeWidth="18" /><Says>base, acid</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Three helpers. Tap!', items: [
    { name: 'Oxygen', say: 'Oxygen is a gas in the air. You need it to breathe.', draw: (_, t) => <Board>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 71 + t * 16) % 460} cy={26 + ((i * 47) % 130)} r={9} fill="#ef4444" />)}</Board> },
    { name: 'Carbon', say: 'Coal is almost only carbon. It is also in your food.', draw: () => <Board light><Lump x={230} y={130} c="#1f2937" s={2.2} /></Board> },
    { name: 'Chlorine', say: 'A little chlorine kills germs in water.', draw: () => <Board light><Glass x={230} y={156} w={130} /><Says>clean water</Says></Board> },
  ] },
}
