import type { Meets } from '../../game/Meet'
import { Atom, Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Chain } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What are the “hands” of an atom? Tap!', items: [
    { name: 'A free hand', say: 'A free hand is one outer electron that looks for a partner.', draw: (k, t) => <Board><Way d={`M230 100L${mix(260, 320, k)} 100`} c="#fde047" w={9} /><Atom x={230} y={100} r={38} c="#374151" a="C" /><circle cx={mix(260, 326, k)} cy={100 + Math.sin(t * 5) * 4} r={9} fill="#38bdf8" /></Board> },
    { name: 'A bond', say: 'Two atoms share a pair of electrons. They hold each other: a covalent bond.', draw: (k) => <Board><Atom x={mix(120, 180, k)} y={100} r={38} c="#374151" a="C" /><Atom x={mix(350, 280, k)} y={100} r={30} c="#fff" a="H" /><circle cx={mix(170, 230, k)} cy={92} r={7} fill="#38bdf8" /><circle cx={mix(310, 236, k)} cy={110} r={7} fill="#f472b6" /><Says>a shared pair</Says></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Three endings that a carbon chain can have. Tap!', items: [
    { name: '–OH', say: 'O H at the end: an alcohol. It dries quickly on your skin.', draw: (k) => <Board><Chain x={190} y={104} n={2} h={5} gap={60} end={k > 0.2 ? 'OH' : '?'} /><Says>alcohol</Says></Board> },
    { name: '–CHO', say: 'C H O at the end: an aldehyde. The smell of almonds comes from one.', draw: (k) => <Board><Chain x={210} y={104} n={1} h={3} gap={60} end={k > 0.2 ? 'CHO' : '?'} /><Says>aldehyde</Says></Board> },
    { name: '–COOH', say: 'C O O H at the end: an acid. It tastes sour.', draw: (k) => <Board><Chain x={210} y={104} n={1} h={3} gap={60} end={k > 0.2 ? 'COOH' : '?'} /><Says>acid</Says></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'One word before you mix. Tap!', items: [
    { name: 'Catalyst', say: 'A catalyst makes a reaction faster and is not used up. Nickel is one.', draw: (k) => <Board><rect x={150} y={136} width={160} height={30} rx={6} fill="#94a3b8" stroke="#e2e8f0" strokeWidth="3" /><Atom x={mix(60, 200, Math.min(1, k * 2))} y={mix(60, 108, Math.min(1, k * 2))} r={22} c="#f59e0b" /><Atom x={mix(400, 246, Math.min(1, k * 2))} y={mix(60, 108, Math.min(1, k * 2))} r={18} c="#fff" a="H" /><Says y={186}>nickel: still there</Says></Board> },
    { name: 'A double bond', say: 'Two lines between two atoms. One line can open and catch hydrogen.', draw: (k) => <Board><Way d="M190 94H270" /><Way d={`M190 112L${mix(270, 200, k)} ${mix(112, 160, k)}`} /><Atom x={180} y={104} r={30} c="#374151" a="C" /><Atom x={280} y={104} r={30} c="#374151" a="C" /><Way d={`M280 112V${mix(112, 160, k)}`} />{k > 0.6 && <><Atom x={200} y={172} r={16} c="#fff" a="H" /><Atom x={280} y={172} r={16} c="#fff" a="H" /></>}</Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'What gives a ripe fruit its smell? Tap!', items: [
    { name: 'Esters', say: 'Ripe bananas and pineapples smell sweet because of esters. An ester is made from an alcohol and an acid.', draw: (k, t) => <Board><path d="M170 80Q190 170 290 150Q230 140 206 74Z" fill="#fde047" stroke="#ca8a04" strokeWidth="4" />{[0, 1, 2].map((i) => <Way key={i} d={`M${240 + i * 34} ${90 - ((t * 20 + i * 10) % 34)}q-9 -10 0 -18`} c="#fde68a" w={5 * k + 1} />)}</Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What makes water “hard”? Tap!', items: [
    { name: 'Hard water', say: 'Water from some wells has run through rock. It carries much calcium and magnesium: hard water.', draw: (k, t) => <Board light><rect x={60} y={40} width={340} height={130} rx={10} fill="#93c5fd" />{Array.from({ length: 10 }, (_, i) => <g key={i} opacity={k > i / 11 ? 1 : 0}><Atom x={96 + (i % 5) * 66} y={78 + Math.floor(i / 5) * 54 + Math.sin(t * 2 + i) * 5} r={19} c={i % 3 ? '#a16207' : '#15803d'} a={i % 3 ? 'Ca' : 'Mg'} /></g>)}</Board> },
  ] },
}
