import type { Meets } from '../../game/Meet'
import { Atom, Board } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Chromo, PeaPlant } from './art'

const letters = (a: string, b: string, h: number, k: number) => <Board light><PeaPlant x={130} y={196} h={h} /><Atom x={mix(330, 270, k)} y={96} r={30} c="#15803d" a={a} /><Atom x={mix(330, 350, k)} y={96} r={30} c={b === 'T' ? '#15803d' : '#f59e0b'} a={b} /><Txt x={270} y={160} size={14}>from one parent</Txt><Txt x={350} y={182} size={14}>from the other</Txt></Board>
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'Gregor writes letters. What do they mean?', items: [
    { name: 'T and t', say: 'T stands for the plan “tall”, small t for the plan “short”.', draw: (k) => <Board light><PeaPlant x={130} y={196} h={150 * k + 10} /><Txt x={200} y={110} size={40}>T</Txt><PeaPlant x={320} y={196} h={50 * k + 10} /><Txt x={390} y={170} size={34}>t</Txt></Board> },
    { name: 'TT', say: 'Each plant has TWO letters, one from each parent. This one got T and T.', draw: (k) => letters('T', 'T', 150, k) },
    { name: 'tt', say: 'And this one got t and t. It is short.', draw: (k) => letters('t', 't', 55, k) },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Go inside a cell of the pea. Tap!', items: [
    { name: 'DNA', say: 'In each cell lies a very long thin thread: DNA. It holds the whole plan of the plant.', draw: (_k, t) => <Board>{Array.from({ length: 24 }, (_, i) => { const a = Math.sin(i * 0.5 + t) * 32; return <g key={i}><path d={`M${20 + i * 18} ${100 - a}V${100 + a}`} stroke="#94a3b8" strokeWidth="2" /><circle cx={20 + i * 18} cy={100 - a} r={6} fill="#f472b6" /><circle cx={20 + i * 18} cy={100 + a} r={6} fill="#a78bfa" /></g> })}</Board> },
    { name: 'Protein', say: 'Proteins are the builders and tools of a cell. They make the plant grow.', draw: (k) => <Board>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Atom key={i} x={mix(80 + i * 50, 200 + (i % 3) * 32, k)} y={mix(100, 70 + Math.floor(i / 3) * 32, k)} r={18} c={['#34d399', '#f59e0b', '#60a5fa'][i % 3]} />)}</Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What does the scientist see in a cell? Tap!', items: [
    { name: 'Chromosome', say: 'Before a cell divides, its DNA thread rolls up into short thick pieces: chromosomes.', draw: (k) => <Board light>{k < 0.5 ? <path d={`M${60 + k * 200} 100${Array.from({ length: 10 }, (_, i) => `q${(17 - k * 20)} ${i % 2 ? 50 : -50} ${34 - k * 40} 0`).join('')}`} stroke="#db2777" strokeWidth={4 + k * 14} fill="none" /> : <Chromo x={230} y={100} kind="X" s={1.3} />}</Board> },
    { name: '23 pairs', say: 'You have 23 pairs: in each pair one from your mother and one from your father.', draw: (k) => <Board light>{Array.from({ length: 23 }, (_, i) => <g key={i} opacity={k >= i / 23 ? 1 : 0.1}><path d={`M${36 + (i % 12) * 34} ${60 + Math.floor(i / 12) * 76}v${30 - (i % 12)}`} stroke="#db2777" strokeWidth="8" strokeLinecap="round" /><path d={`M${48 + (i % 12) * 34} ${60 + Math.floor(i / 12) * 76}v${30 - (i % 12)}`} stroke="#2563eb" strokeWidth="8" strokeLinecap="round" /></g>)}</Board> },
    { name: 'X and Y', say: 'Two of them have letters as names: the big X and the small Y.', draw: (k) => <Board light><Chromo x={160} y={100} kind="X" s={0.5 + k} /><Chromo x={310} y={100} kind="Y" s={0.5 + k} /></Board> },
  ] },
}
