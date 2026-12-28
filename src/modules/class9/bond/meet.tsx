import type { Meets } from '../../game/Meet'
import { Atom, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { El, Ion, Night } from './art'

const white = (x: number, y: number, a: string, size = 20) => <Txt x={x} y={y} size={size} fill="#fff">{a}</Txt>
const water = (x: number, y: number) => <g><Atom x={x - 30} y={y + 24} r={19} c="#db2777" a="H" /><Atom x={x + 30} y={y + 24} r={19} c="#db2777" a="H" /><Atom x={x} y={y} r={29} c="#dc2626" a="O" /></g>
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'What is water made of? Tap!', items: [
    { name: 'Element', say: 'An element has only one kind of atoms. Hydrogen is an element, and oxygen, too.', draw: () => <Night><Atom x={120} y={88} r={26} c="#db2777" a="H" /><Atom x={300} y={88} r={34} c="#dc2626" a="O" />{white(120, 150, 'hydrogen')}{white(300, 150, 'oxygen')}</Night> },
    { name: 'Compound', say: 'In a compound, different elements are joined firmly. Water is hydrogen joined with oxygen.', draw: () => <Night>{water(230, 76)}<Says>water</Says></Night> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What do atoms wish for? Tap!', items: [
    { name: 'Outer shell', say: 'The blue dots are electrons. The ones in the last shell meet the other atoms.', draw: () => <Night><El x={230} y={92} r={64} c="#60a5fa" a="H" e={[[64, 0]]} /></Night> },
    { name: 'Full shell', say: 'Atoms are stable with a full outer shell. Hydrogen needs 2 electrons, most others need 8.', draw: () => <Night><El x={120} y={84} r={52} c="#60a5fa" a="H" e={[[52, 0], [-52, 0]]} /><El x={320} y={84} r={60} c="#f87171" a="O" e={[[60, 0], [-60, 0], [0, 60], [0, -60], [42, 42], [-42, 42], [42, -42], [-42, -42]]} />{white(120, 172, '2: full')}{white(320, 172, '8: full')}</Night> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'A line shows a pair. Tap!', items: [
    { name: 'Bond', say: 'One shared pair of electrons is one bond. We draw it as a line.', draw: () => <Night><path d="M150 92H310" stroke="#fff" strokeWidth="6" /><Atom x={150} y={92} r={32} c="#db2777" a="H" /><Atom x={310} y={92} r={32} c="#db2777" a="H" /><Says>1 pair = 1 line</Says></Night> },
  ] },
  '3.2.2': { kind: 'meet', todo: 'How do we call joined atoms? Tap!', items: [
    { name: 'Molecule', say: 'Atoms that hold together by shared electrons form a molecule.', draw: () => <Night>{water(230, 76)}<Says>a water molecule</Says></Night> },
    { name: 'The small number', say: 'O₂ means: two oxygen atoms in one molecule. The small number counts them.', draw: () => <Night><Atom x={122} y={92} r={34} c="#dc2626" a="O" /><Atom x={182} y={92} r={34} c="#dc2626" a="O" />{white(330, 108, 'O₂', 50)}</Night> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Two atoms with opposite wishes. Tap!', items: [
    { name: 'Sodium', say: 'Sodium has just 1 electron in its outer shell. That is one too many.', draw: () => <Night><El x={230} y={92} r={64} c="#f59e0b" a="Na" e={[[64, 0]]} /></Night> },
    { name: 'Chlorine', say: 'Chlorine has 7 electrons in its outer shell. One is missing to 8.', draw: () => <Night><El x={230} y={92} r={64} c="#22c55e" a="Cl" e={[[64, 0], [0, 64], [0, -64], [45, 45], [-45, 45], [45, -45], [-45, -45]]} /></Night> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'An atom can get a charge. Tap!', items: [
    { name: 'Balanced', say: 'An atom has as many plus as minus. Together: no charge.', draw: () => <Night>{white(230, 74, '+ + +', 38)}{white(230, 126, '− − −', 38)}<Says>equal: no charge</Says></Night> },
    { name: 'Ion', say: 'If electrons go away or come in, the atom gets a charge. Now it is called an ion.', draw: (k) => <Night>{white(200, 74, '+ + +', 38)}{white(180, 126, '− −', 38)}<Txt x={mix(236, 380, k)} y={126} size={38} fill="#38bdf8">−</Txt><Says>no longer equal: an ion</Says></Night> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'When does electric current flow? Tap!', items: [
    { name: 'Current', say: 'Current flows when charges can move along.', draw: (_, t) => <Night>{[0, 1, 2, 3].map((i) => <Ion key={i} x={40 + ((t * 40 + i * 100) % 400)} y={92} plus />)}<Says>charges on the move</Says></Night> },
    { name: 'Crystal', say: 'In a solid crystal the ions sit fast, side by side.', draw: () => <Night>{Array.from({ length: 18 }, (_, i) => <Ion key={i} x={150 + (i % 6) * 32} y={54 + Math.floor(i / 6) * 32} plus={(i + Math.floor(i / 6)) % 2 === 0} />)}<Says>they cannot leave</Says></Night> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'How do you read a formula? Tap!', items: [
    { name: 'Letters', say: 'The letters name the elements: Mg is magnesium, Cl is chlorine, O is oxygen, Al is aluminium.', draw: () => <Night>{[['Mg', 'magnesium'], ['Cl', 'chlorine'], ['O', 'oxygen'], ['Al', 'aluminium']].map(([a, b], i) => <g key={a}>{white(66 + i * 110, 90, a, 38)}{white(66 + i * 110, 130, b, 16)}</g>)}</Night> },
    { name: 'Small number', say: 'The small number belongs to the letter before it. H₂O: two H and one O.', draw: () => <Night>{white(120, 112, 'H₂O', 50)}{water(320, 80)}</Night> },
    { name: 'Mg²⁺', say: 'The number high up tells the charge. Mg²⁺ has two plus.', draw: () => <Night>{white(130, 112, 'Mg²⁺', 46)}<Ion x={310} y={92} plus r={42} a="++" /></Night> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'How do you weigh something so tiny? Tap!', items: [
    { name: 'u', say: 'Atoms are too light for grams. So we count in u. One hydrogen atom is about 1 u.', draw: () => <Night><Atom x={150} y={92} r={22} c="#db2777" a="H" />{white(300, 102, '1 u', 40)}</Night> },
    { name: 'Molecular mass', say: 'Add the u of all atoms in the molecule. Water: 1 + 1 + 16 = 18 u.', draw: () => <Night>{water(120, 80)}{white(320, 80, '1 + 1 + 16', 26)}{white(320, 122, '= 18 u', 30)}</Night> },
  ] },
}
