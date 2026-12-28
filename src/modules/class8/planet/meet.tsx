import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { EarthBall } from '../../art/Space'
import { Txt } from '../../kit'
import { Air, Pup, Star } from './art'

const cell = (x: number, c: string) => <g><circle cx={x} cy={92} r={30} fill={c} stroke="#334155" strokeWidth="3" /><circle cx={x} cy={92} r={10} fill="#334155" /></g>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What does a star do to a planet? Tap!', items: [
    { name: 'Star', say: 'A star is a giant hot ball that shines. Our Sun is a star.', draw: (_, t) => <Board><Star x={230} y={92} r={56} t={t} /></Board> },
    { name: 'Near and far', say: 'Near a star it is hot. Far away it is cold, as with a fire.', draw: (_, t) => <Board><Star x={20} y={92} r={56} t={t} /><circle cx={150} cy={92} r={20} fill="#ef4444" /><circle cx={390} cy={92} r={20} fill="#bae6fd" /><Txt x={150} y={140} size={18} fill="#fff">hot</Txt><Txt x={390} y={140} size={18} fill="#fff">cold</Txt></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'What holds the air? Tap!', items: [
    { name: 'Gravity', say: 'A planet pulls everything towards it, even air. This pull is gravity.', draw: () => <Board><EarthBall x={230} y={92} r={40} />{[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a} 230 92)`}><Way d="M330 92H282m12 -10l-12 10l12 10" c="#facc15" w={5} /></g>)}</Board> },
    { name: 'Atmosphere', say: 'The cover of air around a planet is its atmosphere.', draw: (_, t) => <Board><EarthBall x={230} y={92} r={52} /><Air x={230} y={92} r={52} n={70} t={t} /></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The Sun sends more than light. Tap!', items: [
    { name: 'UV rays', say: 'UV rays come from the Sun. You cannot see them, but they can burn your skin.', draw: (_, t) => <Board><Star x={60} y={40} r={30} t={t} />{[0, 1, 2].map((i) => <Way key={i} d={`M${100 + i * 20} ${70 - i * 16}l240 ${70}`} c="#a78bfa" />)}</Board> },
    { name: 'Ozone', say: 'Ozone is a gas high up in the air. It lies there like a thin blanket.', draw: () => <Board><EarthBall x={230} y={250} r={150} /><path d="M66 190A176 176 0 0 1 394 190" stroke="#38bdf8" strokeWidth="9" fill="none" opacity="0.8" /></Board> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'One more shield. Tap!', items: [
    { name: 'Particles', say: 'The Sun also throws out tiny fast particles.', draw: (_, t) => <Board><Star x={20} y={92} r={50} t={t} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={80 + ((t * 120 + i * 47) % 380)} cy={24 + ((i * 37) % 136)} r={4} fill="#fb7185" />)}</Board> },
    { name: 'Magnetic field', say: 'The Earth is a big magnet. The space where it works is its magnetic field.', draw: () => <Board>{[60, 100].map((r) => [-1, 1].map((q) => <ellipse key={`${r}${q}`} cx={230 + q * r * 0.7} cy={92} rx={r * 0.7} ry={r * 0.72} fill="none" stroke="#60a5fa" strokeWidth="4" />))}<EarthBall x={230} y={92} r={30} /></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'How can air keep a planet warm? Tap!', items: [
    { name: 'Greenhouse gas', say: 'Some gases hold back heat, like a blanket. Carbon dioxide, CO₂, is one of them.', draw: (_, t) => <Board><EarthBall x={230} y={92} r={46} /><circle cx={230} cy={92} r={64} fill="none" stroke="#fde68a" strokeWidth="12" opacity="0.6" />{[0, 1, 2, 3].map((i) => <g key={i} transform={`rotate(${i * 90 + 45} 230 92)`}><circle cx={280 + Math.abs(Math.sin(t * 2)) * 8} cy={92} r={5} fill="#f87171" /></g>)}</Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Three problems of the Earth. Tap!', items: [
    { name: 'Climate change', say: 'Climate change: the whole Earth gets warmer, and the weather changes.', draw: (k) => <Board light><rect x={214} y={20} width={32} height={110} rx={16} fill="#fff" stroke="#334155" strokeWidth="4" /><rect x={224} y={mix(110, 44, k)} width={12} height={136 - mix(110, 44, k)} fill="#ef4444" /><circle cx={230} cy={140} r={20} fill="#ef4444" /></Board> },
    { name: 'Biodiversity', say: 'Biodiversity means many kinds of plants and animals. When kinds die out, we lose it.', draw: (k) => <Board light>{['#ef4444', '#f59e0b', '#22c55e', '#0284c7', '#a855f7'].map((c, i) => <g key={c} opacity={i > 1 && k > 0.5 ? 0.12 : 1} transform={`translate(${90 + i * 70} 92)`}><path d="M-22 0Q-4 -16 12 0Q-4 16 -22 0ZM10 0l16 -12v24Z" fill={c} /></g>)}</Board> },
    { name: 'Pollution', say: 'Pollution: waste and poison get into air, water and soil.', draw: () => <Board light><rect y={90} width={460} height={174} fill="#7c8f7a" />{[110, 220, 330].map((x) => <g key={x} transform={`translate(${x} 104) rotate(${x})`}><rect x={-9} y={-20} width={18} height={38} rx={5} fill="#bae6fd" stroke="#0284c7" strokeWidth="2" /></g>)}</Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'How does a puppy begin? Tap!', items: [
    { name: 'Gamete', say: 'Mother and father each give one tiny cell. Such a cell is a gamete.', draw: () => <Board light>{cell(150, '#c08a4a')}{cell(310, '#fff')}<Says>one from each</Says></Board> },
    { name: 'Two become one', say: 'The two cells join. A new life begins, with something of both.', draw: (k) => <Board light>{cell(mix(150, 220, k), '#c08a4a')}{cell(mix(310, 240, k), '#fff')}</Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Are all of one kind equal? Tap!', items: [
    { name: 'Variation', say: 'No! Small differences within one kind are called variation.', draw: () => <Board light><Pup x={110} y={130} s={1.1} /><Pup x={240} y={130} s={1.3} c="#fff" ear="#111827" spot /><Pup x={370} y={130} s={0.9} c="#e8cf9a" /></Board> },
  ] },
}
