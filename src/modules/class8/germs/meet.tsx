import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Amoeba, AnimalCell, Mould, PlantCell, Rod, Virus, Yeast } from './art'

const box = (n: number, w: number) => <Board light>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={230 - (n * w) / 2 + i * w} y={50} width={w - 6} height={90} rx={9} fill="#fbcfe8" stroke="#be185d" strokeWidth="3" /><circle cx={230 - (n * w) / 2 + i * w + (w - 6) / 2} cy={95} r={10} fill="#7c3aed" /></g>)}</Board>
export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'A look into the very small. Tap!', items: [
    { name: 'Magnify', say: '200 × means: you see it 200 times bigger.', draw: (k) => <Board light><circle cx={120} cy={92} r={5} fill="#be185d" /><circle cx={300} cy={92} r={mix(5, 74, k)} fill="#fbcfe8" stroke="#be185d" strokeWidth="3" /><Says>much bigger</Says></Board> },
    { name: 'Cell', say: 'Every living thing is built of tiny rooms. One such room is a cell.', draw: () => box(5, 72) },
  ] },
  '2.1.1': { kind: 'meet', todo: 'Three parts of a cell. Tap!', items: [
    { name: 'Membrane', say: 'The membrane is the thin skin of the cell.', draw: () => <Board light><AnimalCell x={230} y={92} s={0.9} /><Says>thin skin</Says></Board> },
    { name: 'Nucleus', say: 'The nucleus is the round ball in the cell. It tells the cell what to do.', draw: (k) => <Board light><AnimalCell x={230} y={92} s={0.9} /><circle cx={230} cy={92} r={20 + k * 14} fill="none" stroke="#facc15" strokeWidth="6" /></Board> },
    { name: 'Cell wall', say: 'Plant cells have one more cover outside: a firm wall.', draw: () => <Board light><PlantCell x={230} y={92} s={0.62} on="wall" /></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Cells look very different. Tap!', items: [
    { name: 'Flat', say: 'Flat cells cover, like tiles.', draw: () => <Board light>{[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <g key={`${r}${c}`}><rect x={110 + c * 48} y={48 + r * 34} width={46} height={32} rx={8} fill="#fed7aa" stroke="#c2703a" strokeWidth="3" /><circle cx={133 + c * 48} cy={64 + r * 34} r={5} fill="#7c3aed" /></g>))}</Board> },
    { name: 'Long', say: 'Some cells are very long and thin, like a wire.', draw: () => <Board light><Way d="M90 92H370M370 92l24 -20M370 92l24 20M90 92l-26 -24M90 92l-26 24" c="#f59e0b" w={8} /><circle cx={104} cy={92} r={20} fill="#f59e0b" /><circle cx={104} cy={92} r={8} fill="#7c3aed" /></Board> },
    { name: 'Round', say: 'Red blood cells are small round discs. They swim in the blood.', draw: (_, t) => <Board light><path d="M0 50H460V136H0Z" fill="#fecaca" />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${(t * 50 + i * 100) % 480} ${76 + (i % 2) * 32})`}><ellipse rx={20} ry={13} fill="#dc2626" /><ellipse rx={9} ry={5} fill="#991b1b" /></g>)}</Board> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'From one cell to a whole body. Tap!', items: [
    { name: 'Tissue', say: 'Many equal cells that work together are a tissue.', draw: () => box(6, 62) },
    { name: 'Organ', say: 'Different tissues together make an organ. Your heart is an organ.', draw: (_, t) => <Board light><path transform={`translate(230 96) scale(${1 + Math.sin(t * 5) * 0.05})`} d="M0 52Q-66 4 -50 -30Q-26 -56 0 -22Q26 -56 50 -30Q66 4 0 52Z" fill="#dc2626" /></Board> },
    { name: 'Organ system', say: 'Several organs in one team are an organ system. Heart and blood vessels are one.', draw: () => <Board light><Way d="M230 92Q150 20 130 92T230 120Q310 160 330 92T230 92" c="#dc2626" w={9} /><path transform="translate(230 98) scale(0.6)" d="M0 52Q-66 4 -50 -30Q-26 -56 0 -22Q26 -56 50 -30Q66 4 0 52Z" fill="#991b1b" /><Says>a team of organs</Says></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Meet three families of tiny living things. Tap!', items: [
    { name: 'Bacteria', say: 'Bacteria are single cells without a real nucleus.', draw: (_, t) => <Board light><Rod x={150} y={70} t={t} /><Rod x={300} y={110} a={30} t={t} /><Says>no real nucleus</Says></Board> },
    { name: 'Fungi', say: 'Fungi are yeast, mould and mushrooms.', draw: () => <Board light><Yeast x={130} y={96} s={1.6} /><Mould x={320} y={150} s={0.7} /></Board> },
    { name: 'Protozoa', say: 'Protozoa are single cells with a nucleus. Many live in ponds.', draw: (_, t) => <Board light><Amoeba x={230} y={92} s={1} t={t} /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'And one that is very different. Tap!', items: [
    { name: 'Virus', say: 'A virus is much smaller than a bacterium, and it is not even a cell.', draw: (_, t) => <Board light><Rod x={280} y={92} s={1.6} t={t} /><Virus x={110} y={92} s={0.3} t={t} /><Says>the small one: a virus</Says></Board> },
    { name: 'Host', say: 'A living thing in which another one lives is its host.', draw: (k, t) => <Board light><AnimalCell x={280} y={92} s={0.95} /><Virus x={mix(90, 262, k)} y={92} s={0.35} t={t} /><Says>the cell is the host</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Two helpers in the soil. Tap!', items: [
    { name: 'Rhizobium', say: 'Rhizobium bacteria live in small knots on the roots of peas and beans.', draw: () => <Board light><rect y={70} width={460} height={194} fill="#8a5a34" /><Way d="M230 10V70M230 40Q190 40 180 18M230 50Q270 48 282 24" c="#3f9b2f" /><Way d="M230 70V160M230 90Q180 110 150 150M230 90Q280 110 310 150" c="#e7cfa3" />{[[186, 114], [160, 138], [274, 114], [300, 138], [230, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={11} fill="#f472b6" stroke="#be185d" strokeWidth="2" />)}</Board> },
    { name: 'Decomposers', say: 'Decomposers are bacteria and fungi that eat dead leaves and peels.', draw: (k) => <Board light><path transform={`translate(230 96) scale(${mix(1.6, 0.7, k)})`} d="M-50 0Q0 -44 50 0Q0 44 -50 0ZM-62 0H44" fill={k > 0.6 ? '#5b3a1e' : '#d97706'} stroke="#78350f" strokeWidth="3" />{[[150, 70], [310, 80], [190, 140], [280, 140]].map(([x, y]) => <Rod key={x} x={x} y={y} s={0.35} />)}</Board> },
  ] },
}
