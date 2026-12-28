import type { Meets } from '../../game/Meet'
import { Board, Glass, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Atom } from './art'

const gas = (k: 'N' | 'O', a: string) => <Board light><Atom x={204} y={88} r={32} k={k} /><Atom x={256} y={88} r={32} k={k} /><Says>{a}</Says></Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What is sea water? Tap!', items: [
    { name: 'Mixture', say: 'When you put different things together and they stay what they are, it is a mixture.', draw: () => <Board light>{Array.from({ length: 28 }, (_, i) => <circle key={i} cx={150 + (i % 7) * 27} cy={46 + Math.floor(i / 7) * 30} r={9} fill={i % 3 ? '#d6a75c' : '#475569'} />)}<Says>sand and iron</Says></Board> },
    { name: 'Dissolved', say: 'Salt in water breaks into pieces too small to see. The salt is dissolved.', draw: (k) => <Board light><Glass x={230} y={156} w={130}>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-48 + (i % 7) * 14} y={-14 - mix(0, 50, k) * ((i % 3) / 2)} width={8} height={8} fill="#fff" stroke="#94a3b8" opacity={1 - k} />)}</Glass></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'Two kinds of mixtures. Tap!', items: [
    { name: 'Uniform', say: 'Uniform means: every spoon of it is the same.', draw: () => <Board light><Glass x={230} y={156} w={150} /></Board> },
    { name: 'Not uniform', say: 'Here one spoon is different from the next.', draw: () => <Board light><Glass x={230} y={156} w={150} level={0}>{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-60 + (i % 6) * 24} cy={-14 - Math.floor(i / 6) * 24} r={11} fill={['#ef4444', '#22c55e', '#facc15', '#22c55e'][(i * 5 + Math.floor(i / 6)) % 4]} />)}</Glass></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'Meet the gases of the air. Tap!', items: [
    { name: 'Nitrogen', say: 'Nitrogen is a gas. We breathe it in and out again. Our body does not use it.', draw: () => gas('N', 'nitrogen') },
    { name: 'Oxygen', say: 'Oxygen is the gas that our body needs all the time.', draw: () => gas('O', 'oxygen') },
    { name: 'Carbon dioxide', say: 'Carbon dioxide, CO₂, is the gas that our body makes and breathes out.', draw: () => <Board light><Atom x={176} y={88} r={29} k="O" /><Atom x={284} y={88} r={29} k="O" /><Atom x={230} y={88} r={31} k="C" /><Says>CO₂</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'A liquid that can tell us something. Tap!', items: [
    { name: 'Lime water', say: 'Lime water is clear like water. With CO₂ it turns white as milk.', draw: (k) => <Board light><Glass x={230} y={156} w={130} c={`rgb(${mix(186, 250, k)},${mix(230, 250, k)},${mix(253, 245, k)})`} /><Says>{k > 0.6 ? 'milky: CO₂!' : 'clear'}</Says></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The building blocks. Tap!', items: [
    { name: 'Atom', say: 'An atom is a tiny building block. H is hydrogen, O is oxygen.', draw: () => <Board light><Atom x={150} y={92} r={30} k="H" /><Atom x={300} y={92} r={42} k="O" /></Board> },
    { name: 'Molecule', say: 'Atoms that are joined together are a molecule.', draw: (k) => <Board light><Atom x={mix(150, 204, k)} y={88} r={32} k="O" /><Atom x={mix(310, 256, k)} y={88} r={32} k="O" /><Says>an oxygen molecule</Says></Board> },
    { name: 'The small number', say: 'In a short name the small number counts the atoms before it. O₂: two O.', draw: () => <Board light><Txt x={230} y={114} size={64}>O₂</Txt></Board> },
  ] },
  '3.2.2': { kind: 'meet', todo: 'Two big words. Tap!', items: [
    { name: 'Element', say: 'An element has only one kind of atom.', draw: () => <Board light>{[0, 1, 2, 3].map((i) => <Atom key={i} x={134 + i * 64} y={92} r={26} k="Fe" />)}<Says>only iron</Says></Board> },
    { name: 'Compound', say: 'In a compound, different atoms are firmly joined.', draw: () => <Board light><Atom x={198} y={88} r={34} k="Na" /><Atom x={262} y={88} r={34} k="Cl" /><Says>sodium + chlorine</Says></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Two powders. Tap!', items: [
    { name: 'Iron and sulphur', say: 'Iron is a grey metal, Fe. Sulphur is a yellow stuff, S. Both are elements.', draw: () => <Board light><Atom x={150} y={92} r={36} k="Fe" /><Atom x={310} y={92} r={36} k="S" /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'How do you test a thing? Tap!', items: [
    { name: 'Conducts', say: 'Put it between battery and lamp. If the lamp goes on, it lets the current through: it conducts.', draw: (k) => <Board light><path d="M150 120V60H310V120M150 120H196M264 120H310" stroke="#334155" strokeWidth="6" fill="none" /><rect x={196} y={106} width={68} height={28} rx={5} fill="#94a3b8" /><circle cx={230} cy={60} r={20} fill={k > 0.5 ? '#fde047' : '#e2e8f0'} stroke="#475569" strokeWidth="4" /><rect x={136} y={78} width={28} height={30} rx={4} fill="#16a34a" /></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What is a mineral? Tap!', items: [
    { name: 'Mineral', say: 'A mineral is a solid that has grown in the Earth. It does not live, and nobody has made it.', draw: () => <Board light><path d="M170 150L184 60L204 34L226 62L234 150ZM234 150L248 80L268 56L288 84L296 150Z" fill="#e9d5ff" stroke="#7c3aed" strokeWidth="4" /></Board> },
  ] },
}
