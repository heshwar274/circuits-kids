import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Bone, Cells, Knee, Neuron } from './art'

const field = (kind: 'par' | 'col' | 'scl' | 'mer', t: number, w: string) => <Board light><rect x={96} y={12} width={268} height={152} rx={12} fill="#fff" /><Cells x={100} y={16} w={260} h={144} kind={kind} t={t} /><Says>{w}</Says></Board>
const tube = (c: string, up: boolean, w: string, t: number) => <Board light><rect x={150} y={0} width={56} height={210} fill={c} opacity="0.25" /><path d="M150 0V210M206 0V210" stroke={c} strokeWidth="6" />{[0, 1, 2, 3].map((i) => { const u = (t * 0.3 + i / 4) % 1; return <circle key={i} cx={178} cy={up ? mix(210, 0, u) : mix(0, 210, u)} r={11} fill={c} /> })}<Says x={330} y={100} w={170}>{w}</Says></Board>
const joint = (kind: 'hinge' | 'ball' | 'pivot', t: number) => { const a = Math.sin(t * 2); return <Board light>{kind === 'hinge' ? <g><path d="M230 20V104" stroke="#e7d3ae" strokeWidth="26" strokeLinecap="round" /><path d="M0 0V76" transform={`translate(230 112) rotate(${25 + a * 25})`} stroke="#d6bd8f" strokeWidth="24" strokeLinecap="round" /><circle cx={230} cy={108} r={15} fill="#b08d57" /></g> : kind === 'ball' ? <g><path d="M150 64Q230 20 262 110" stroke="#d6bd8f" strokeWidth="26" fill="none" strokeLinecap="round" /><g transform={`translate(222 104) rotate(${a * 60})`}><circle r={26} fill="#f5e6c8" stroke="#b08d57" strokeWidth="3" /><path d="M0 24V84" stroke="#f5e6c8" strokeWidth="20" strokeLinecap="round" /></g></g> : <g><path d="M230 60V180" stroke="#e7d3ae" strokeWidth="26" strokeLinecap="round" /><ellipse cx={230} cy={96} rx={48} ry={17} fill="none" stroke="#b08d57" strokeWidth="15" /><circle cx={230 + a * 44} cy={96 + Math.sqrt(1 - a * a) * 15} r={8} fill="#ef4444" /></g>}</Board> }
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'Three plant tissues under the microscope. Tap!', items: [
    { name: 'Parenchyma', say: 'Parenchyma: thin walls and soft. It stores food.', draw: (_k, t) => field('par', t, 'soft, stores food') },
    { name: 'Collenchyma', say: 'Collenchyma: alive, and thick only in the corners. It bends and comes back.', draw: (_k, t) => field('col', t, 'bends') },
    { name: 'Sclerenchyma', say: 'Sclerenchyma: very thick walls, and the cells are dead. It is hard.', draw: (_k, t) => field('scl', t, 'hard') },
  ] },
  '3.1.2': { kind: 'meet', todo: 'A trunk has two kinds of pipes. Tap!', items: [
    { name: 'Xylem', say: 'The pipes that carry water up from the roots are the xylem.', draw: (_k, t) => tube('#2563eb', true, 'water, up', t) },
    { name: 'Phloem', say: 'The pipes that carry sugar from the leaves to all parts are the phloem. They lie under the bark.', draw: (_k, t) => tube('#f59e0b', false, 'sugar, to all', t) },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What is your body built of? Tap!', items: [
    { name: 'Epithelial tissue', say: 'Epithelial tissue covers: it is a closed layer of cells, like tiles.', draw: (k) => <Board light>{Array.from({ length: 16 }, (_, i) => <g key={i} opacity={k > i / 18 ? 1 : 0.1}><rect x={70 + (i % 8) * 40} y={60 + Math.floor(i / 8) * 40} width={38} height={38} rx={6} fill="#fbcfe8" stroke="#db2777" strokeWidth="2" /><circle cx={89 + (i % 8) * 40} cy={79 + Math.floor(i / 8) * 40} r={7} fill="#7c3aed" /></g>)}<Says>it covers</Says></Board> },
    { name: 'Blood', say: 'Blood flows through the whole body and connects all parts. Its cells swim in the plasma.', draw: (_k, t) => <Board light><rect y={56} width={460} height={90} fill="#fde68a" stroke="#dc2626" strokeWidth="6" />{Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={((t * 60 + i * 50) % 500) - 20} cy={78 + (i % 3) * 23} rx={15} ry={9} fill="#dc2626" />)}<Says>it connects</Says></Board> },
    { name: 'Bone', say: 'Bone holds the body up. Calcium makes it hard.', draw: () => <Board light><Bone x={130} y={92} l={200} w={34} /><Says>it holds</Says></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Two strong bands at the knee. Tap!', items: [
    { name: 'Ligament', say: 'A ligament ties one bone to another bone.', draw: () => <Board light><Knee on="lig" /></Board> },
    { name: 'Tendon', say: 'A tendon ties a muscle to a bone.', draw: () => <Board light><Knee on="ten" /></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'Three kinds of muscle. Tap!', items: [
    { name: 'Skeletal muscle', say: 'Skeletal muscles sit on the bones. You decide when they pull. They get tired.', draw: (_k, t) => <Board light><path d={`M100 104Q230 ${20 - Math.sin(t * 3) * 14} 360 104Q230 ${188 + Math.sin(t * 3) * 14} 100 104Z`} fill="#ef4444" stroke="#991b1b" strokeWidth="4" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${160 + i * 28} 76V132`} stroke="#991b1b" strokeWidth="3" />)}<Says>you decide</Says></Board> },
    { name: 'Smooth muscle', say: 'Smooth muscle works by itself, slowly, for example in your belly.', draw: (_k, t) => <Board light>{[0, 1, 2].map((i) => <path key={i} d={`M70 ${62 + i * 40}Q150 ${32 + i * 40 + Math.sin(t * 1.5 - i) * 9} 230 ${62 + i * 40}T390 ${62 + i * 40}`} stroke="#fb7185" strokeWidth="22" fill="none" strokeLinecap="round" />)}<Says>by itself</Says></Board> },
    { name: 'Heart muscle', say: 'Heart muscle beats by itself, day and night, and does not get tired.', draw: (_k, t) => <Board light><path d="M0 60C-80 6 -46 -60 0 -24C46 -60 80 6 0 60Z" transform={`translate(230 94) scale(${1.1 + Math.max(0, Math.sin(t * 6)) * 0.12})`} fill="#dc2626" stroke="#991b1b" strokeWidth="4" /><Says>never tired</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Who carries a message in the body? Tap!', items: [
    { name: 'Nerve cell', say: 'A nerve cell is long, like a wire. It carries messages as electrical signals. It is also called a neuron.', draw: (k, t) => <Board light><Neuron k={k} t={t} /></Board> },
  ] },
  '5.2.2': { kind: 'meet', todo: 'Three joints. How do they move? Tap!', items: [
    { name: 'Hinge joint', say: 'A hinge joint opens and closes, like a door.', draw: (_k, t) => joint('hinge', t) },
    { name: 'Ball and socket', say: 'A ball turns in a cup: it moves in all directions.', draw: (_k, t) => joint('ball', t) },
    { name: 'Pivot joint', say: 'A pivot joint turns like a ring round a post.', draw: (_k, t) => joint('pivot', t) },
  ] },
}
