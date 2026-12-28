import type { Meets } from '../../game/Meet'
import { Board, Glass, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Mouth, Pot, Skin } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What is in the soil? Tap!', items: [
    { name: 'Minerals', say: 'Soil has tiny stuffs that plants need, such as salts of iron. They are minerals.', draw: (_, t) => <Board light><rect y={96} width={460} height={168} fill="#7a4d2c" /><Pot x={230} y={136} s={0.7} t={t} pot={false} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={24 + i * 28} cy={116 + ((i * 37) % 64)} r={4} fill="#fde047" />)}</Board> },
    { name: 'Washed sand', say: 'In washed sand there are no minerals.', draw: () => <Board light><rect y={96} width={460} height={168} fill="#ecd9a4" /><Says>only sand</Says></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'A gas that you know. Tap!', items: [
    { name: 'Carbon dioxide', say: 'You breathe out carbon dioxide. A little of it is always in the air.', draw: (_, t) => <Board>{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${(i * 71 + t * 18) % 460} ${36 + ((i * 53) % 112)})`}><circle cx={-13} r={9} fill="#94a3b8" /><circle cx={13} r={9} fill="#94a3b8" /><circle r={10} fill="#334155" stroke="#94a3b8" /></g>)}</Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What do we look for? Tap!', items: [
    { name: 'Starch', say: 'The leaf turns sugar into starch and stores it. Rice and potatoes are full of starch.', draw: () => <Board light><ellipse cx={170} cy={92} rx={56} ry={40} fill="#d8a860" />{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={280 + (i % 4) * 24} cy={74 + Math.floor(i / 4) * 20} rx={11} ry={5} fill="#fff" stroke="#cbd5e1" strokeWidth="2" />)}</Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'Two kinds of pipes. Tap!', items: [
    { name: 'Xylem', say: 'Xylem is the pipe for water. It goes up from the roots.', draw: (k) => <Board light><rect x={190} y={0} width={80} height={264} fill="#6fb552" /><rect x={218} width={24} height={264} fill="#dbeafe" /><rect x={218} y={mix(180, 0, k)} width={24} height={264} fill="#38a3e8" /><Way d="M320 130V50m-12 14l12 -14l12 14" c="#38a3e8" /></Board> },
    { name: 'Phloem', say: 'Phloem is the pipe for food. It goes from the leaves to all parts.', draw: (k) => <Board light><rect x={190} y={0} width={80} height={264} fill="#6fb552" /><rect x={218} width={24} height={264} fill="#fef3c7" /><rect x={218} width={24} height={mix(0, 200, k)} fill="#f59e0b" /><Way d="M320 50V130m-12 -14l12 14l12 -14" c="#f59e0b" /></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'The skin of a leaf. Tap!', items: [
    { name: 'Tiny doors', say: 'The skin of a leaf has tiny openings. They can open and close, like a mouth.', draw: (_, t) => <Skin><Mouth x={230} y={96} s={1.5} open={0.5 + Math.sin(t * 2) * 0.5} /></Skin> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Who breathes here? A test! Tap!', items: [
    { name: 'Lime water', say: 'Lime water is clear. With carbon dioxide it gets white like milk.', draw: (k) => <Board light><Glass x={230} y={156} w={130} c={k > 0.6 ? '#fff' : '#bae6fd'} /><Says>{k > 0.6 ? 'milky' : 'clear'}</Says></Board> },
  ] },
}
