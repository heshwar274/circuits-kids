import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Bloom, Bread, Cut, Rose, Soil, Womb } from './art'

const cell = (x: number, y: number, r: number, c = '#fde68a') => <g><circle cx={x} cy={y} r={r} fill={c} stroke="#b45309" strokeWidth="3" /><circle cx={x} cy={y} r={r * 0.3} fill="#d97706" /></g>
const flower = (lit: number, a: string) => <Board light><g transform="translate(-44 0) scale(0.8)"><Cut lit={lit} /></g><Txt x={362} y={100} size={22}>{a}</Txt></Board>
const sperm = (x: number, y: number, t: number) => <g><path d={`M${x - 8} ${y}q-14 ${Math.sin(t * 9) * 9} -28 0t-26 0`} stroke="#0369a1" strokeWidth="4" fill="none" strokeLinecap="round" /><ellipse cx={x} cy={y} rx={12} ry={8} fill="#0ea5e9" /></g>
export const MEETS: Meets = {
  '1.1.2': { kind: 'meet', todo: 'Three ways to start a new life. Tap!', items: [
    { name: 'Bud', say: 'A bud is a small new part that grows out of the parent’s body.', draw: (k) => <Board light>{cell(220, 104, 50)}{cell(262, 56, 8 + 18 * k)}</Board> },
    { name: 'Seed', say: 'A seed has a tiny plant and food inside. It comes from a flower.', draw: () => <Board light><ellipse cx={230} cy={96} rx={62} ry={48} fill="#ca8a04" /><ellipse cx={230} cy={96} rx={52} ry={39} fill="#fef3c7" /><path d="M206 108Q226 74 252 88M244 84q14 -14 22 0q-10 12 -22 0" stroke="#3f8f3a" strokeWidth="6" fill="#86c06c" /><Says>a tiny plant inside</Says></Board> },
    { name: 'Egg', say: 'Many animals lay eggs. The young one grows in the egg.', draw: () => <Board light><path d="M230 34C262 34 280 78 280 104C280 134 258 152 230 152C202 152 180 134 180 104C180 78 198 34 230 34Z" fill="#fff7ed" stroke="#d6a77a" strokeWidth="4" /></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'How does mould travel? Tap!', items: [
    { name: 'Spore', say: 'A spore is one tiny cell, light as dust. It can fly far and grow into new mould.', draw: (_, t) => <Board light><Bread x={110} y={104} mould={0.8} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={176 + ((t * 30 + i * 29) % 240)} cy={50 + (i % 4) * 26 + Math.sin(t * 2 + i) * 8} r={5} fill="#111827" />)}<Says w={170}>spores in the air</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Two tricks of the gardeners. Tap!', items: [
    { name: 'Cutting', say: 'A cutting is a twig that you cut off and plant. It gets its own roots.', draw: (k) => <Soil><path d="M230 170L230 60" stroke="#7c4a1d" strokeWidth="9" strokeLinecap="round" /><ellipse cx={248} cy={76} rx={18} ry={9} fill="#57a94c" /><ellipse cx={212} cy={96} rx={18} ry={9} fill="#57a94c" />{k > 0 && <Way d={`M230 166L${230 - 26 * k} ${166 + 18 * k}M230 166L${230 + 26 * k} ${166 + 18 * k}M230 166V${166 + 24 * k}`} c="#e7cfa3" w={4} />}</Soil> },
    { name: 'Grafting', say: 'In grafting you tie a twig of one plant onto the trunk of another. They grow together.', draw: (k) => <Soil><path d="M230 170V96" stroke="#7c4a1d" strokeWidth="24" /><g transform={`translate(0 ${mix(-22, 0, k)})`}><path d="M220 96H240L230 116ZM230 98V40" stroke="#4d7c0f" strokeWidth="11" fill="#4d7c0f" /><ellipse cx={250} cy={52} rx={18} ry={9} fill="#57a94c" /></g>{k > 0.8 && <path d="M216 98H244M216 106H244" stroke="#fde047" strokeWidth="6" />}</Soil> },
  ] },
  '2.2.2': { kind: 'meet', todo: 'A name for all these tricks. Tap!', items: [
    { name: 'Vegetative parts', say: 'Root, stem and leaf are the vegetative parts of a plant. The flower is not one.', draw: () => <Soil><Rose x={230} y={138} s={1.3} /><Way d="M230 138V176M230 146L206 166M230 146L254 166" c="#e7cfa3" /><Txt x={336} y={70} size={18}>leaf, stem</Txt><Txt x={330} y={172} size={18} fill="#fff">root</Txt></Soil> },
    { name: 'Propagation', say: 'Propagation means: making more plants. From root, stem or leaf: vegetative propagation.', draw: (k) => <Soil>{[0, 1, 2, 3, 4].slice(0, 1 + Math.floor(k * 4)).map((i) => <Rose key={i} x={70 + i * 80} y={134} s={0.9} />)}</Soil> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The parts of a flower. Tap!', items: [
    { name: 'Petal', say: 'The petals are colourful. They call the bees.', draw: () => flower(3, 'petal') },
    { name: 'Stamen', say: 'The stamens carry yellow dust: the pollen.', draw: () => flower(0, 'stamen') },
    { name: 'Stigma', say: 'The stigma is the sticky tip in the middle. Pollen sticks to it.', draw: () => flower(1, 'stigma') },
    { name: 'Ovary', say: 'The ovary is the thick part at the bottom. Later the seeds grow in it.', draw: () => flower(2, 'ovary') },
  ] },
  '3.1.2': { kind: 'meet', todo: 'A flower has a male and a female part. Tap!', items: [
    { name: 'Male', say: 'The male part makes the pollen. That is the stamen.', draw: () => flower(0, 'makes pollen') },
    { name: 'Pistil', say: 'Stigma, style and ovary together are the pistil. It is the female part.', draw: () => flower(2, 'pistil') },
  ] },
  '3.2.2': { kind: 'meet', todo: 'The pollen can go two ways. Tap!', items: [
    { name: 'Self-pollination', say: 'The pollen stays on the same plant.', draw: (k) => <Soil><Bloom x={200} y={132} c="#f472b6" s={1.5} /><Bloom x={262} y={132} c="#f472b6" s={1.5} /><circle cx={mix(200, 262, k)} cy={72 - Math.sin(k * 3.14) * 34} r={7} fill="#facc15" stroke="#a16207" /><path d="M200 130H262" stroke="#3f8f3a" strokeWidth="6" /><Says>one plant</Says></Soil> },
    { name: 'Cross-pollination', say: 'The pollen comes to another plant of the same kind.', draw: (k) => <Soil><Bloom x={110} y={132} c="#f472b6" s={1.5} /><Bloom x={350} y={132} c="#f472b6" s={1.5} /><circle cx={mix(110, 350, k)} cy={72 - Math.sin(k * 3.14) * 34} r={7} fill="#facc15" stroke="#a16207" /><Says>two plants</Says></Soil> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What waits in the ovary? Tap!', items: [
    { name: 'Ovule', say: 'In the ovary lies the ovule: the white ball. In a pumpkin there are many.', draw: () => <Board light><path d="M230 30Q300 30 306 98Q300 164 230 164Q160 164 154 98Q160 30 230 30Z" fill="#a3d977" stroke="#4d7c0f" strokeWidth="5" /><circle cx={230} cy={102} r={38} fill="#fff" stroke="#4d7c0f" strokeWidth="4" /><Says>ovary with an ovule</Says></Board> },
    { name: 'Egg cell', say: 'In the ovule sits the egg cell, the female cell. The male cell comes with the pollen.', draw: () => <Board light><circle cx={230} cy={92} r={66} fill="#fff" stroke="#4d7c0f" strokeWidth="5" /><circle cx={230} cy={106} r={18} fill="#f59e0b" /><Txt x={376} y={112} size={19}>egg cell</Txt></Board> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'Two cells become one. Tap!', items: [
    { name: 'Fertilisation', say: 'The male cell joins the egg cell. This is fertilisation.', draw: (k) => <Board light><circle cx={250} cy={92} r={40} fill="#fde68a" stroke="#b45309" strokeWidth="3" /><circle cx={mix(110, 242, k)} cy={92} r={13} fill="#dc2626" /></Board> },
    { name: 'Zygote', say: 'The new cell is the zygote. It is the first cell of a new living thing.', draw: () => <Board light><circle cx={230} cy={92} r={44} fill="#fdba74" stroke="#b45309" strokeWidth="4" /><circle cx={230} cy={92} r={14} fill="#dc2626" /><Says>the first cell</Says></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Meet the words from your school book. Tap!', items: [
    { name: 'Ovaries', say: 'A woman has two ovaries. They hold the egg cells.', draw: (_, t) => <Board light><g transform="translate(23 0) scale(0.9)"><Womb lit={1} t={t} /></g></Board> },
    { name: 'Uterus', say: 'The uterus, or womb, lies in the middle. A baby can grow in it.', draw: (_, t) => <Board light><g transform="translate(23 0) scale(0.9)"><Womb lit={2} t={t} /></g></Board> },
    { name: 'Sperm cell', say: 'The male cell is the sperm cell. It is much smaller than the egg cell.', draw: (k, t) => <Board light><circle cx={300} cy={92} r={52} fill="#fde68a" stroke="#b45309" strokeWidth="4" /><circle cx={300} cy={92} r={16} fill="#d97706" />{sperm(mix(110, 228, k), 92, t)}</Board> },
  ] },
}
