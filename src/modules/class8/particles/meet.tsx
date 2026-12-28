import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Parts } from './art'

const box = (x: number, state: 'solid' | 'liquid' | 'gas', t: number) => <g><rect x={x} y={30} width={130} height={126} rx={10} fill="#fff" stroke="#334155" strokeWidth="5" /><Parts x={x + 8} y={38} w={114} h={110} state={state} t={t} r={8} /></g>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What will you find when you zoom in? Tap!', items: [
    { name: 'Particle', say: 'A particle is a very, very tiny piece of matter.', draw: (k) => <Board light><circle cx={230} cy={92} r={mix(2, 40, k)} fill="#38bdf8" stroke="#0369a1" strokeWidth="3" /><Says>far too small to see</Says></Board> },
    { name: 'Matter', say: 'Matter is all the stuff that things are made of: water, stone, air, you.', draw: () => <Board light><path d="M130 50Q160 90 146 112Q130 130 114 112Q100 90 130 50Z" fill="#0284c7" /><path d="M196 124L206 76L244 60L270 96L258 124Z" fill="#94a3b8" /><path d="M306 76H352Q370 76 368 62M306 96H376M306 116H346Q362 116 360 130" stroke="#64748b" strokeWidth="6" fill="none" strokeLinecap="round" /></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Two words for the next questions. Tap!', items: [
    { name: 'Shape', say: 'Shape is the form of a thing: round, flat, long.', draw: () => <Board light><circle cx={120} cy={92} r={36} fill="#f59e0b" /><rect x={200} y={76} width={76} height={32} fill="#22c55e" /><path d="M340 54L380 130H300Z" fill="#a78bfa" /></Board> },
    { name: 'Volume', say: 'Volume is how much room a thing takes.', draw: () => <Board light><rect x={110} y={104} width={40} height={40} fill="#f59e0b" /><rect x={240} y={34} width={110} height={110} fill="#f59e0b" /><Txt x={130} y={172} size={18}>small volume</Txt><Txt x={296} y={172} size={18}>large volume</Txt></Board> },
    { name: 'Three states', say: 'Matter can be solid, liquid or gas.', draw: (_, t) => <Board light>{box(16, 'solid', t)}{box(165, 'liquid', t)}{box(314, 'gas', t)}<Txt x={81} y={178} size={17}>solid</Txt><Txt x={230} y={178} size={17}>liquid</Txt><Txt x={379} y={178} size={17}>gas</Txt></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Heat changes ice. Tap!', items: [
    { name: 'Melt', say: 'When a solid becomes liquid, it melts.', draw: (k) => <Board light><rect x={190} y={mix(64, 130, k)} width={80} height={mix(80, 14, k)} rx={8} fill="#bae6fd" stroke="#0284c7" strokeWidth="3" /><ellipse cx={230} cy={148} rx={40 + 70 * k} ry={8} fill="#38bdf8" /></Board> },
    { name: 'Boil', say: 'When a liquid gets so hot that it bubbles and becomes gas, it boils.', draw: (_, t) => <Board light><path d="M160 50V150H300V50" fill="none" stroke="#475569" strokeWidth="7" /><rect x={164} y={80} width={132} height={67} fill="#38bdf8" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={180 + i * 13} cy={140 - ((t * 40 + i * 21) % 56)} r={5} fill="#fff" />)}{[200, 230, 260].map((x, i) => <Way key={x} d={`M${x} ${60 - ((t * 20 + i * 8) % 18)}q7 -9 0 -18`} c="#94a3b8" w={5} />)}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'A new word for “press together”. Tap!', items: [
    { name: 'Compress', say: 'To compress means: press something into a smaller space.', draw: (k) => <Board light><rect x={mix(110, 170, k)} y={56} width={mix(240, 120, k)} height={76} rx={14} fill="#fde68a" stroke="#a16207" strokeWidth="4" /><Way d={`M${mix(60, 120, k)} 94h36m-12 -10l12 10l-12 10M${mix(400, 340, k)} 94h-36m12 -10l-12 10l12 10`} c="#ef4444" /></Board> },
  ] },
}
