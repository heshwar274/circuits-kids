import type { Meets } from '../../game/Meet'
import { Atom as Ball, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Atom, Dark, Nucleus } from './art'

const charge = (x: number, plus: boolean) => <Ball x={x} y={96} r={30} c={plus ? '#ef4444' : '#0284c7'} a={plus ? '+' : '−'} />
const white = (x: number, y: number, a: string, size = 20) => <Txt x={x} y={y} size={size} fill="#fff">{a}</Txt>
const part = (x: number, c: string, a: string, r: number) => <Ball x={x} y={92} r={r} c={c} a={a} />
export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'Plus and minus: what do they do? Tap!', items: [
    { name: 'Unlike charges', say: 'There are two kinds of electric charge: plus and minus. Plus and minus pull each other.', draw: (k) => <Dark>{charge(mix(110, 196, k), true)}{charge(mix(350, 264, k), false)}<Says>they attract</Says></Dark> },
    { name: 'Like charges', say: 'Two equal charges push each other away.', draw: (k) => <Dark>{charge(mix(196, 110, k), true)}{charge(mix(264, 350, k), true)}<Says>they repel</Says></Dark> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'What do they shoot with? Tap!', items: [
    { name: 'Alpha particle', say: 'An alpha particle is tiny, heavy for its size, and has a plus charge. Some metals shoot them out by themselves.', draw: (k) => <Dark><rect x={40} y={74} width={70} height={44} rx={8} fill="#64748b" /><Ball x={mix(126, 380, k)} y={96} r={18} c="#16a34a" a="+" /><Says>small, fast, positive</Says></Dark> },
    { name: 'Gold foil', say: 'Gold can be beaten thinner than any paper. So the particles meet only few atoms.', draw: () => <Dark><rect x={227} y={24} width={6} height={136} fill="#facc15" />{white(120, 100, 'very thin gold')}<Says>thinner than paper</Says></Dark> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The seats have names. Tap!', items: [
    { name: 'Shell', say: 'Electrons move round the nucleus in shells, like the rows of seats in a stadium.', draw: (_, t) => <Dark><Atom x={230} y={94} sh={[2, 4]} p={6} n={6} t={t} /></Dark> },
    { name: 'K', say: 'The innermost shell is called K.', draw: (_, t) => <Dark><Atom x={150} y={94} sh={[2]} p={2} n={2} t={t} lit={0} />{white(320, 100, 'K, shell 1')}</Dark> },
    { name: 'L, M, N', say: 'Then come L, M and N, going outwards.', draw: (_, t) => <Dark><Atom x={150} y={94} sh={[2, 1]} p={3} n={4} t={t} lit={1} />{white(320, 80, 'L, shell 2')}{white(320, 110, 'then M and N')}</Dark> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Meet the three parts of an atom. Tap!', items: [
    { name: 'Proton', say: 'The proton sits in the nucleus. It has a plus charge.', draw: () => <Dark>{part(230, '#ef4444', '+', 44)}<Says>in the nucleus</Says></Dark> },
    { name: 'Neutron', say: 'The neutron sits in the nucleus, too. It has no charge.', draw: () => <Dark>{part(230, '#94a3b8', '0', 44)}<Says>in the nucleus</Says></Dark> },
    { name: 'Electron', say: 'The electron is very light. It has a minus charge and moves in the shells.', draw: () => <Dark>{part(230, '#0284c7', '−', 18)}<Says>in the shells</Says></Dark> },
    { name: 'Atomic number', say: 'The number of protons is the atomic number. Every element has its own.', draw: (_, t) => <Dark><Atom x={140} y={94} sh={[1]} p={1} n={0} t={t} />{white(320, 88, '1 proton:')}{white(320, 116, 'hydrogen, number 1', 18)}</Dark> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'And how heavy is an atom? Tap!', items: [
    { name: 'Mass number', say: 'Only the nucleus is heavy. Mass number = protons + neutrons.', draw: () => <Dark><Nucleus x={130} y={92} p={2} n={2} r={20} />{white(320, 76, '2 protons')}{white(320, 104, '+ 2 neutrons')}{white(320, 140, 'mass number 4')}</Dark> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'A word for atom twins. Tap!', items: [
    { name: 'Isotopes', say: 'Same number of protons, but a different number of neutrons: such atoms are isotopes.', draw: () => <Dark><Nucleus x={130} y={84} p={1} n={0} r={18} /><Nucleus x={312} y={84} p={1} n={1} r={18} />{white(130, 136, 'hydrogen-1', 18)}{white(330, 136, 'hydrogen-2', 18)}<Says>both have 1 proton</Says></Dark> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'What makes an atom content? Tap!', items: [
    { name: 'Outer shell', say: 'The last shell is the outer shell. Only its electrons meet other atoms.', draw: (_, t) => <Dark><Atom x={230} y={94} sh={[2, 4]} p={6} n={6} t={t} lit={1} /></Dark> },
    { name: 'Full: 8', say: 'With 8 electrons in the outer shell an atom is stable. This is an octet.', draw: (_, t) => <Dark><Atom x={150} y={94} sh={[2, 8]} p={10} n={10} t={t} lit={1} />{white(330, 100, '8: full!', 24)}</Dark> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'One last word. Tap!', items: [
    { name: 'Valency', say: 'Valency is the number of electrons an atom gives, takes or shares to get a full outer shell. Sodium gives 1: valency 1.', draw: (k, t) => <Dark><Atom x={150} y={82} s={0.88} sh={k > 0.5 ? [2, 8] : [2, 8, 1]} p={11} n={12} t={t} />{k > 0.5 && <circle cx={mix(222, 320, k * 2 - 1)} cy={82} r={6} fill="#38bdf8" />}<Says>sodium gives 1</Says></Dark> },
  ] },
}
