import type { ReactNode } from 'react'
import type { Meets } from '../../game/Meet'
import { Atom, Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Germ, Inside, Skin } from './art'

type On = Parameters<typeof Inside>[0]['on']
const look = (on: On, t: number, plant = false) => <Board light><Inside y={104} s={0.92} on={on} plant={plant} t={t} /></Board>
const wall = (k: number, t: number, children?: ReactNode) => <Board light><path d="M40 84H420M40 116H420" stroke="#db2777" strokeWidth="9" strokeDasharray="26 12" /><Txt x={80} y={40} size={16}>outside</Txt><Txt x={80} y={176} size={16}>inside</Txt>{[0, 1, 2].map((i) => <Atom key={i} x={180 + i * 38} y={mix(30, 160, Math.min(1, k * 1.3)) + Math.sin(t * 3 + i) * 5} r={8} c="#38bdf8" />)}{children}</Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'First look at the microscope. Tap!', items: [
    { name: 'Two lenses', say: 'A microscope has two lenses: the eyepiece at your eye, and the objective close to the thing.', draw: (k) => <Board light><rect x={204} y={40} width={52} height={96} rx={8} fill="#475569" /><rect x={196} y={24} width={68} height={22} rx={6} fill="#f59e0b" /><rect x={212} y={132} width={36} height={26} rx={4} fill="#22c55e" /><path d="M150 176H310" stroke="#334155" strokeWidth="9" /><Says x={350} y={36} w={120}>eyepiece</Says>{k > 0.4 && <Says x={350} y={146} w={120}>objective</Says>}</Board> },
    { name: '10× and 40×', say: '10× means: ten times bigger. Both lenses work together, so we multiply their numbers.', draw: (k) => <Board light><circle cx={80} cy={100} r={5} fill="#db2777" /><circle cx={250} cy={100} r={mix(5, 50, k)} fill="#db2777" /><Way d="M104 100H160" c="#64748b" /><Says>ten times bigger</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'What lies round a cell? Tap!', items: [
    { name: 'Membrane', say: 'Every cell has a thin skin: the cell membrane. It lets some things pass and others not.', draw: (k, t) => wall(k, t, <Atom x={350} y={mix(24, 52, k)} r={24} c="#16a34a" />) },
    { name: 'Cell wall', say: 'A plant cell has a firm wall outside the membrane as well. In plants it is made of cellulose.', draw: (k) => <Board light><rect x={130} y={24} width={200} height={138} rx={8} fill="none" stroke="#16a34a" strokeWidth={4 + 14 * k} /><rect x={146} y={40} width={168} height={106} rx={14} fill="#dcfce7" stroke="#db2777" strokeWidth="4" /><Says>the green wall is firm</Says></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Go into the cell. Who works here? Tap!', items: [
    { name: 'Nucleus', say: 'The big ball in the middle is the nucleus. It keeps the DNA, the building plan.', draw: (_k, t) => look('nucleus', t) },
    { name: 'Mitochondrion', say: 'A mitochondrion is long and folded inside. It sets free the energy of the food.', draw: (_k, t) => look('mito', t) },
    { name: 'Ribosomes', say: 'The tiny dots are ribosomes. They build proteins, the bricks of the body.', draw: (_k, t) => look('ribo', t) },
  ] },
  '3.2.1': { kind: 'meet', todo: 'Three more workers. Tap!', items: [
    { name: 'Golgi', say: 'The Golgi apparatus looks like a stack of plates. It packs proteins and sends them off.', draw: (_k, t) => look('golgi', t) },
    { name: 'Lysosome', say: 'A lysosome is a small bubble with enzymes. It digests waste.', draw: (_k, t) => look('lyso', t) },
    { name: 'Chloroplast', say: 'A chloroplast is green. Only plant cells and algae have it. It makes sugar with sunlight.', draw: (_k, t) => look('chloro', t, true) },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Two kinds of cells. Tap both!', items: [
    { name: 'Prokaryote', say: 'A prokaryote has no true nucleus. Its DNA lies loose in the cell.', draw: (_k, t) => <Board light><Germ x={230} y={100} s={2.4} t={t} dna /></Board> },
    { name: 'Eukaryote', say: 'A eukaryote has a true nucleus: the DNA is packed in a ball.', draw: (_k, t) => look('nucleus', t) },
  ] },
  '5.1.1': { kind: 'meet', todo: 'One word before the cell divides. Tap!', items: [
    { name: 'Chromosomes', say: 'Before a cell divides, its DNA is copied and rolled up into short thick pieces: chromosomes.', draw: (k) => <Board light><circle cx={230} cy={100} r={82} fill="#fce7f3" stroke="#db2777" strokeWidth="4" />{[190, 230, 270].map((x, i) => <g key={x} transform={`translate(${x} ${92 + (i % 2) * 20})`}><path d={k < 0.5 ? 'M-16 -20Q14 -10 -8 0Q-22 12 14 20' : 'M-10 -20L10 20M10 -20L-10 20'} stroke="#7c3aed" strokeWidth={3 + k * 6} fill="none" strokeLinecap="round" /></g>)}</Board> },
    { name: 'The gap', say: 'The cells at the edge of the cut divide until the gap is full.', draw: (k, t) => <Board light><Skin s={26} gap={mix(3.4, 0, k)} t={t} /></Board> },
  ] },
  '5.2.2': { kind: 'meet', todo: 'Count the chromosomes of a human. Tap!', items: [
    { name: 'A body cell: 46', say: 'Each cell of your body has 46 chromosomes: 23 from the mother and 23 from the father.', draw: (k) => <Board light>{Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${54 + (i % 16) * 23} ${44 + Math.floor(i / 16) * 44}v24`} stroke={i % 2 ? '#db2777' : '#2563eb'} strokeWidth="8" strokeLinecap="round" opacity={k > i / 47 ? 1 : 0.1} />)}</Board> },
    { name: 'Egg and sperm', say: 'An egg cell of the mother and a sperm cell of the father join. That becomes the first cell of a baby.', draw: (k, t) => <Board light><circle cx={300} cy={100} r={46} fill="#fbcfe8" stroke="#db2777" strokeWidth="4" /><g transform={`translate(${mix(80, 258, k)} 100)`}><ellipse rx={13} ry={9} fill="#2563eb" /><path d={`M-13 0q-14 ${Math.sin(t * 12) * 12} -26 0t-26 0`} stroke="#2563eb" strokeWidth="4" fill="none" /></g></Board> },
  ] },
}
