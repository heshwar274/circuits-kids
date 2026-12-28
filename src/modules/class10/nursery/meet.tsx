import type { Meets } from '../../game/Meet'
import { Atom, Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Flower, Womb } from './art'

const ring = (x: number, y: number, r: number, k: number) => <circle cx={x} cy={y} r={r} fill="none" stroke="#2563eb" strokeWidth={6 * k + 1} />
export const MEETS: Meets = {
  '3.1.1': { kind: 'meet', todo: 'Meet the parts of the flower. Tap!', items: [
    { name: 'Anther', say: 'The anther is the yellow knob on a thin stalk. It makes the pollen dust.', draw: (k) => <g><Flower dust={0} tube={0} />{ring(172, 80, 24, k)}{ring(288, 80, 24, k)}</g> },
    { name: 'Stigma', say: 'The stigma is the sticky top in the middle of the flower.', draw: (k) => <g><Flower dust={0} tube={0} />{ring(230, 42, 30, k)}</g> },
    { name: 'Ovary and ovule', say: 'The ovary is the thick part at the bottom. In it lies the ovule with the egg cell.', draw: (k) => <g><Flower dust={0} tube={0} />{ring(230, 170, 38, k)}</g> },
  ] },
  '3.2.3': { kind: 'meet', todo: 'Two words for the tiny plant in a seed. Tap!', items: [
    { name: 'Radicle', say: 'The radicle is the first root. It grows down.', draw: (k) => <Board light><ellipse cx={230} cy={70} rx={70} ry={42} fill="#d6a75c" stroke="#7c4a1e" strokeWidth="4" /><path d={`M230 100Q226 130 232 ${mix(106, 190, k)}`} stroke="#f5e6c8" strokeWidth="12" fill="none" strokeLinecap="round" /></Board> },
    { name: 'Plumule', say: 'The plumule is the first shoot. It grows up to the light.', draw: (k) => <Board light><ellipse cx={230} cy={150} rx={70} ry={42} fill="#d6a75c" stroke="#7c4a1e" strokeWidth="4" /><path d={`M230 118V${mix(114, 40, k)}`} stroke="#22a34a" strokeWidth="10" strokeLinecap="round" />{k > 0.5 && <path d={`M230 ${mix(114, 44, k)}q-34 -8 -40 12q26 10 40 -12q34 -8 40 12q-26 10 -40 -12`} fill="#4ade80" stroke="#166534" strokeWidth="2" />}</Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Three places in the body of the mother. Tap!', items: [
    { name: 'Ovary', say: 'The ovaries are two small oval organs. Egg cells ripen here.', draw: () => <Womb on={0} /> },
    { name: 'Oviduct', say: 'The oviduct, also called the fallopian tube, leads from the ovary to the uterus.', draw: () => <Womb on={1} /> },
    { name: 'Uterus', say: 'The uterus is the room in the middle, with a thick soft wall. A baby can grow here.', draw: () => <Womb on={2} /> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What do these words mean? Tap!', items: [
    { name: 'HIV', say: 'HIV is a virus. It weakens the defence of the body. It can pass on through unprotected sex or infected blood.', draw: (k, t) => <Board light>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${120 + i * 110} ${96 + Math.sin(t * 2 + i) * 8}) scale(${0.6 + k * 0.5})`}><circle r={20} fill="#ef4444" />{Array.from({ length: 8 }, (_, j) => <path key={j} d="M0 -20V-32" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" transform={`rotate(${j * 45})`} />)}</g>)}</Board> },
    { name: 'Condom', say: 'A condom is a thin cover. It keeps germ cells and germs on one side, like a wall.', draw: (k, t) => <Board light><rect x={222} y={mix(180, 30, k)} width={16} height={mix(4, 154, k)} rx={6} fill="#0ea5e9" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={mix(60, 200, Math.abs(Math.sin(t * 0.8 + i)))} cy={50 + i * 36} r={10} fill="#ef4444" />)}</Board> },
    { name: 'Pills', say: 'Birth control pills contain hormones. With them no egg cell ripens.', draw: (k) => <Board light><rect x={140} y={56} width={180} height={100} rx={12} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={168 + (i % 4) * 42} cy={86 + Math.floor(i / 4) * 42} r={13} fill={i / 8 < k ? '#f472b6' : '#fff'} stroke="#94a3b8" />)}</Board> },
    { name: 'Copper-T', say: 'A Copper-T is a small T-shaped device with copper. A doctor puts it in.', draw: (k) => <Board light><path d="M170 60H290M230 60V160" stroke="#c2602a" strokeWidth={8 + 6 * k} strokeLinecap="round" /></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'One word before we go on. Tap!', items: [
    { name: 'Variation', say: 'Small differences between living things of the same kind: that is variation.', draw: (k) => <Board light>{['#c98a4a', '#8a5a34', '#ead2a8', '#c98a4a', '#5b3c1d'].map((c, i) => <Atom key={i} x={80 + i * 75} y={100} r={22 + (i % 3) * 7 * k} c={c} />)}<Says>alike, but not the same</Says></Board> },
  ] },
}
