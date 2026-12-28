import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Thing } from './art'
import type { Id } from './cast'

const show = (id: Id, a: string, s = 2) => <Board light><Thing id={id} x={230} y={90} s={s} /><Says>{a}</Says></Board>
const cell = (x: number, true_: boolean) => <g><ellipse cx={x} cy={88} rx={74} ry={54} fill="#fde68a" stroke="#b45309" strokeWidth="4" />{true_ ? <circle cx={x} cy={88} r={24} fill="#a78bfa" stroke="#6d28d9" strokeWidth="5" /> : <path d={`M${x - 26} 90q10 -26 22 -4t18 -6t14 10t-26 12z`} fill="none" stroke="#6d28d9" strokeWidth="4" />}</g>
export const MEETS: Meets = {
  '1.1.2': { kind: 'meet', todo: 'A big word for “many kinds”. Tap!', items: [
    { name: 'Biodiversity', say: 'Biodiversity means: how many different kinds of living things there are in a place.', draw: (k) => <Board light>{(['pine', 'frog', 'mush', 'bird', 'snail', 'fern'] as Id[]).slice(0, 1 + Math.floor(k * 5)).map((id, i) => <Thing key={id} id={id} x={60 + i * 68} y={92} s={0.9} />)}<Says>many kinds</Says></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'One more word. Tap!', items: [
    { name: 'Species', say: 'A species is one kind of living thing. All tigers are one species.', draw: () => <Board light><Thing id="tiger" x={140} y={92} s={1.5} /><Thing id="tiger" x={320} y={92} s={1.5} /><Says>one species</Says></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'What the scanner looks for. Tap!', items: [
    { name: 'True nucleus', say: 'Most cells keep their plan in a true nucleus, with a skin around it.', draw: () => <Board light>{cell(230, true)}<Says>true nucleus</Says></Board> },
    { name: 'Monera', say: 'In Monera the plan lies free in the cell. They have no true nucleus.', draw: () => <Board light>{cell(230, false)}<Says>no true nucleus</Says></Board> },
    { name: 'Protista', say: 'Protista are mostly one single cell, but with a true nucleus.', draw: () => show('amoeba', 'one cell with nucleus') },
    { name: 'Fungi', say: 'Fungi are mushrooms, mould and yeast. They cannot make their own food.', draw: () => show('mush', 'live on others’ food') },
    { name: 'Plantae', say: 'Plantae are the plants. They make their food from light.', draw: () => show('fern', 'make their food') },
    { name: 'Animalia', say: 'Animalia are the animals. They eat other living things.', draw: () => show('tiger', 'eat others') },
  ] },
  '3.1.1': { kind: 'meet', todo: 'How does water climb in a plant? Tap!', items: [
    { name: 'Vessels', say: 'Vessels are thin pipes in a plant. In them water climbs up quickly.', draw: (_, t) => <Board light><rect x={190} y={16} width={80} height={150} fill="#a3d977" stroke="#4d7c0f" strokeWidth="4" />{[212, 248].map((x) => <g key={x}><rect x={x - 9} y={16} width={18} height={150} fill="#e0f2fe" />{[0, 1, 2].map((i) => <circle key={i} cx={x} cy={160 - ((t * 60 + i * 48) % 144)} r={7} fill="#0284c7" />)}</g>)}</Board> },
    { name: 'No vessels', say: 'Without vessels the water goes slowly from cell to cell.', draw: (k) => <Board light>{Array.from({ length: 15 }, (_, i) => <rect key={i} x={150 + (i % 5) * 32} y={120 - Math.floor(i / 5) * 32} width={32} height={32} rx={6} fill={Math.floor(i / 5) < k * 2.2 ? '#7dd3fc' : '#d9f99d'} stroke="#4d7c0f" strokeWidth="3" />)}<Says>slowly, cell by cell</Says></Board> },
  ] },
  '3.1.2': { kind: 'meet', todo: 'How do plants make young ones? Tap!', items: [
    { name: 'Spore', say: 'A spore is one tiny cell, like dust. It has no food store.', draw: (_, t) => <Board light>{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={90 + i * 26} cy={80 + Math.sin(t * 2 + i) * 26} r={5} fill="#7c4a1d" />)}<Says>one cell each</Says></Board> },
    { name: 'Seed', say: 'A seed is much bigger. It has a tiny plant and food inside. Seeds need cones or flowers.', draw: () => <Board light><ellipse cx={230} cy={92} rx={62} ry={46} fill="#ca8a04" /><ellipse cx={230} cy={92} rx={52} ry={37} fill="#fef3c7" /><Way d="M206 104Q226 72 252 84" c="#3f8f3a" /><Says>plant and food inside</Says></Board> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'Where does the seed sit? Tap!', items: [
    { name: 'Gymnosperm', say: 'Its seeds lie open on a cone. The name means: naked seed.', draw: () => <Board light>{[0, 1, 2, 3].map((r) => [-1, 0, 1].map((c) => <g key={`${r}${c}`}><path d={`M${230 + c * 34 - 24} ${56 + r * 26}q24 -26 48 0q-24 16 -48 0`} fill="#a16207" stroke="#5b3a1e" strokeWidth="3" />{r % 2 === 0 && <ellipse cx={230 + c * 34} cy={50 + r * 26} rx={6} ry={8} fill="#fef3c7" />}</g>))}<Says>open, in a cone</Says></Board> },
    { name: 'Angiosperm', say: 'Its seeds are packed in a fruit. It has flowers.', draw: () => <Board light><circle cx={230} cy={88} r={62} fill="#dc2626" /><circle cx={230} cy={88} r={52} fill="#fecaca" />{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={230 + Math.cos(i * 1.257) * 24} cy={88 + Math.sin(i * 1.257) * 24} rx={6} ry={9} fill="#7c4a1d" />)}<Says>inside a fruit</Says></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Four groups without a backbone. Tap!', items: [
    { name: 'Arthropoda', say: 'Arthropoda have legs with joints and a hard outer skin. An ant is one.', draw: () => <Board light>{[-1, 1].map((q) => [0, 1, 2].map((i) => <path key={`${q}${i}`} d={`M${212 + i * 20} 88L${190 + i * 40} ${88 + q * 34}L${172 + i * 58} ${88 + q * 62}`} stroke="#7c2d12" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />))}<ellipse cx={160} cy={88} rx={42} ry={27} fill="#9a3412" /><ellipse cx={232} cy={88} rx={32} ry={17} fill="#9a3412" /><circle cx={284} cy={88} r={23} fill="#9a3412" /><path d="M300 74L326 60L344 66M300 102L326 116L344 110" stroke="#7c2d12" strokeWidth="5" fill="none" /><Says>legs with joints</Says></Board> },
    { name: 'Annelida', say: 'Annelida have a long body made of many rings.', draw: () => <Board light>{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={100 + i * 23} cy={92 + Math.sin(i * 0.7) * 16} rx={15} ry={20} fill="#e39a8c" stroke="#a8574a" strokeWidth="3" />)}<Says>rings</Says></Board> },
    { name: 'Mollusca', say: 'Mollusca have a soft body. Many carry a shell.', draw: () => <Board light><path d="M130 100Q140 36 230 34Q320 36 330 100Q230 150 130 100Z" fill="#7c93b2" stroke="#334155" strokeWidth="4" /><path d="M130 100Q230 134 330 100" stroke="#fde8c8" strokeWidth="12" fill="none" /><Says>soft: a mussel</Says></Board> },
    { name: 'Echinodermata', say: 'Echinodermata have a spiny skin and live in the sea.', draw: () => <Board light>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M230 88L${230 + Math.cos(i * 0.2618) * 74} ${88 + Math.sin(i * 0.2618) * 74}`} stroke="#4c1d95" strokeWidth="5" strokeLinecap="round" />)}<circle cx={230} cy={88} r={44} fill="#6d28d9" /><Says>spiny: a sea urchin</Says></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Three very simple groups. Tap!', items: [
    { name: 'Porifera', say: 'Porifera are full of small holes, called pores.', draw: (_, t) => <Board light><rect x={150} y={36} width={160} height={116} rx={34} fill="#fcd34d" stroke="#b45309" strokeWidth="4" />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={180 + (i % 4) * 34} cy={62 + Math.floor(i / 4) * 32} r={7} fill="#b45309" />)}<circle cx={mix(90, 170, (t * 0.5) % 1)} cy={94} r={7} fill="#0284c7" /><Says>pores</Says></Board> },
    { name: 'Cnidaria', say: 'Cnidaria have stinging cells on their arms. With them they catch food.', draw: (_, t) => <Board light>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${170 + i * 30} 54q${Math.sin(t * 2 + i) * 14} 50 0 104`} stroke="#c026d3" strokeWidth="6" fill="none" strokeLinecap="round" />)}{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={170 + i * 30} cy={56} r={9} fill="#facc15" stroke="#c026d3" strokeWidth="3" />)}<Says>stinging arms</Says></Board> },
    { name: 'Platyhelminthes', say: 'Platyhelminthes are flat worms, thin as a ribbon.', draw: () => <Board light><path d="M80 96Q140 50 200 92T320 92T390 76" stroke="#f1d3b8" strokeWidth="26" fill="none" strokeLinecap="round" /><Says>flat</Says></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Five groups with a backbone. Tap!', items: [
    { name: 'Fish', say: 'Fish live in water and breathe with gills.', draw: () => show('fish', 'gills') },
    { name: 'Amphibian', say: 'Amphibians live in water when young, and on land, too, when grown up. Their skin is wet.', draw: () => <Board><path d="M0 104H460V264H0Z" fill="#0284c7" /><path d="M250 104Q330 76 460 88V264H290Z" fill="#8a5a34" /><ellipse cx={110} cy={138} rx={16} ry={12} fill="#1e293b" /><path d="M124 138q18 -10 34 0" stroke="#1e293b" strokeWidth="6" fill="none" /><Txt x={120} y={90} size={18} fill="#fff">young: in water</Txt><Thing id="frog" x={360} y={66} s={1.1} /><Txt x={350} y={28} size={18} fill="#fff">adult: land, too</Txt></Board> },
    { name: 'Reptile', say: 'Reptiles have dry scales and breathe with lungs. Most lay eggs on land.', draw: () => <Board light>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${120 + (i % 8) * 28 + (Math.floor(i / 8) % 2) * 14} ${40 + Math.floor(i / 8) * 34}q14 44 28 0z`} fill="#65a30d" stroke="#365314" strokeWidth="3" />)}<Says>dry scales</Says></Board> },
    { name: 'Bird', say: 'Birds have feathers and lay eggs with a hard shell.', draw: () => show('bird', 'feathers') },
    { name: 'Mammal', say: 'Mammals have hair and feed their young with milk.', draw: () => show('tiger', 'hair and milk') },
  ] },
  '5.2.1': { kind: 'meet', todo: 'How is a scientific name built? Tap!', items: [
    { name: 'Genus', say: 'The first word is the genus: a group of close relatives.', draw: () => <Board light><Txt x={170} y={84} size={32} fill="#dc2626">Homo</Txt><Txt x={300} y={84} size={32} fill="#94a3b8">sapiens</Txt><Says>genus: capital letter</Says></Board> },
    { name: 'Species name', say: 'The second word tells which species it is. Homo sapiens: that is you!', draw: () => <Board light><Txt x={170} y={84} size={32} fill="#94a3b8">Homo</Txt><Txt x={300} y={84} size={32} fill="#2563eb">sapiens</Txt><Says>species: small letter</Says></Board> },
  ] },
}
