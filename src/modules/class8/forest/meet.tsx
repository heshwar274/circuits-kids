import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Tree } from '../../art/Nature'
import { Dead, Hopper, Many, Pond, Rat, Rice, Shroom } from './art'

const more = (n: number) => Array.from({ length: n }, (_, i) => <Rat key={i} x={100 + (i % 4) * 88} y={84 + Math.floor(i / 4) * 60} />)
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What does it mean to live? Tap!', items: [
    { name: 'Living', say: 'Living things grow, need food and have young ones.', draw: (k) => <Pond dry><Tree x={230} y={176} grow={0.3 + k * 0.7} /></Pond> },
    { name: 'Non-living', say: 'A stone does not grow and needs no food. It is non-living.', draw: () => <Pond dry><path d="M180 160L194 112L240 96L278 124L284 160Z" fill="#94a3b8" /></Pond> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'Three words, from small to big. Tap!', items: [
    { name: 'Population', say: 'All rats of one field are a population: one kind, one place.', draw: () => <Board light>{more(8)}</Board> },
    { name: 'Community', say: 'All kinds of living things in one place are the community.', draw: (_, t) => <Board light><Rat x={90} y={100} /><Hopper x={190} y={100} s={1.4} /><Rice x={280} y={120} t={t} /><Shroom x={370} y={120} s={1.4} /></Board> },
    { name: 'Ecosystem', say: 'Add sun, water, air and soil, and you have the ecosystem.', draw: (_, t) => <Pond t={t}><circle cx={60} cy={42} r={24} fill="#fde047" /><Tree x={380} y={170} grow={0.8} /><Many id="frog" n={2} t={t} y={210} h={20} /></Pond> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'How do you draw who eats whom? Tap!', items: [
    { name: 'Food chain', say: 'Draw an arrow from the food to the one who eats it. This is a food chain.', draw: (k, t) => <Board light><Rice x={120} y={130} k={1.6} t={t} />{k > 0.3 && <Way d="M176 96H266m-14 -11l14 11l-14 11" c="#ef4444" />}<Rat x={330} y={120} s={1.6} /></Board> },
  ] },
  '3.1.2': { kind: 'meet', todo: 'Who makes the food? Tap!', items: [
    { name: 'Producer', say: 'Green plants make their own food from light, air and water. They are producers.', draw: (_, t) => <Board light><circle cx={90} cy={42} r={26} fill="#fbbf24" /><Way d="M122 58L190 92" c="#fbbf24" /><Tree x={250} y={160} grow={0.9} /><g opacity={0.6 + Math.sin(t * 3) * 0.2}><Says>makes food</Says></g></Board> },
    { name: 'Consumer', say: 'All animals must eat. They are consumers.', draw: () => <Board light><Rat x={230} y={116} s={2.2} /><Says>must eat</Says></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'When two living things live together. Tap!', items: [
    { name: 'To gain', say: 'To gain means: it is better for you than before.', draw: (k, t) => <Board light><Rice x={230} y={156} k={mix(0.8, 2.6, k)} t={t} /></Board> },
    { name: 'To be harmed', say: 'To be harmed means: it is worse for you than before.', draw: (k, t) => <Board light><Rice x={230} y={156} k={mix(2.6, 1, k)} t={t} bitten={k} /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Two workers you hardly see. Tap!', items: [
    { name: 'Fungi', say: 'Mushrooms and mould are fungi. Most of a mushroom is thin white threads in the ground.', draw: () => <Board light><rect y={110} width={460} height={154} fill="#5b3a1e" /><Shroom x={230} y={112} s={1.8} /><Way d="M230 112V170M230 120Q190 140 170 170M230 120Q270 140 290 170" c="#fff" w={3} /></Board> },
    { name: 'Bacteria', say: 'Bacteria are living things of one cell. You need a microscope to see them.', draw: (_, t) => <Board light>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={120 + (i % 3) * 80 + Math.sin(t + i) * 5} y={40 + Math.floor(i / 3) * 42} width={46} height={20} rx={10} fill="#22c55e" stroke="#166534" strokeWidth="3" />)}</Board> },
    { name: 'Nutrients', say: 'Nutrients are the stuffs in the soil that plants need to grow.', draw: (k) => <Board light><rect y={110} width={460} height={154} fill="#5b3a1e" /><Dead x={150} y={104} /><Dead x={320} y={104} a={20} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={70 + i * 29} cy={mix(112, 126 + (i % 3) * 18, k)} r={5} fill="#fde047" />)}</Board> },
  ] },
}
