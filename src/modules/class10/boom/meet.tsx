import type { Meets } from '../../game/Meet'
import { Atom, Board, Glass, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Water } from './art'

// 👋 What the student sees before it is asked: letters and numbers of a formula, partners, taking up and losing oxygen.
const two = (x: number, a: string, c: string, r = 24) => <g><Atom x={x - r * 0.8} y={90} r={r} c={c} a={a} /><Atom x={x + r * 0.8} y={90} r={r} c={c} a={a} /></g>
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'First learn to read the short signs. Tap each one!', items: [
    { name: 'H₂', say: 'H is hydrogen. The small 2 means: two atoms hold together.', draw: (k) => <Board>{two(230, 'H', '#fff', mix(18, 34, k))}<Says>H₂: one pair</Says></Board> },
    { name: 'O₂', say: 'O is oxygen. It also goes in pairs.', draw: (k) => <Board>{two(230, 'O', '#ef4444', mix(18, 34, k))}<Says>O₂: one pair</Says></Board> },
    { name: 'H₂O', say: 'Water: two hydrogen atoms and one oxygen atom.', draw: (k) => <Board><Water x={230} y={90} s={mix(1.2, 2.4, k)} /><Says>H₂O: 2 H and 1 O</Says></Board> },
    { name: '2 H₂', say: 'The BIG number in front counts the pairs: two pairs, four atoms.', draw: (k) => <Board>{two(150, 'H', '#fff', 28)}{k > 0.4 && two(310, 'H', '#fff', 28)}<Says>{k > 0.4 ? '2 H₂: two pairs' : 'H₂: one pair'}</Says></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What is in the blue glass? Tap!', items: [
    { name: 'Copper sulphate', say: 'Copper and sulphate are partners. Dissolved in water they look blue.', draw: (k) => <Board><Glass x={120} y={190} c="#2563eb" /><Atom x={mix(270, 300, k)} y={110} r={30} c="#c2602a" a="Cu" /><Atom x={mix(400, 356, k)} y={110} r={34} c="#2563eb" a="SO₄" /></Board> },
    { name: 'Reactive', say: 'A reactive metal reacts easily. It can take the partner away from a weaker metal.', draw: (k) => <Board><Atom x={mix(60, 126, k)} y={100} r={34} c="#7c3aed" a="💪" /><Atom x={mix(270, 194, k)} y={100} r={32} c="#2563eb" a="SO₄" /><Atom x={mix(334, 390, k)} y={100} r={24} c="#94a3b8" /><Says>the stronger one takes it</Says></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'Two words that you need now. Tap!', items: [
    { name: 'Oxidised', say: 'A substance that takes up oxygen is oxidised. Here it is magnesium.', draw: (k) => <Board><Atom x={210} y={100} r={36} c="#64748b" a="Mg" /><Atom x={mix(420, 270, k)} y={100} r={26} c="#ef4444" a="O" /><Says>takes up oxygen</Says></Board> },
    { name: 'Reduced', say: 'A substance that loses oxygen is reduced. Here it is copper oxide.', draw: (k) => <Board><Atom x={190} y={100} r={36} c="#c2602a" a="Cu" /><Atom x={mix(250, 400, k)} y={100} r={26} c="#ef4444" a="O" /><Says>loses oxygen</Says></Board> },
  ] },
}
