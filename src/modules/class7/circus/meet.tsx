import type { Meets } from '../../game/Meet'
import { Board, Glass, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Candle } from './art'

export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'Is it still the same stuff? Tap!', items: [
    { name: 'Substance', say: 'A substance is what a thing is made of: paper, glass, water.', draw: () => <Board light><rect x={100} y={50} width={70} height={90} fill="#fff" stroke="#94a3b8" strokeWidth="3" /><path d="M210 50H260L252 140H218Z" fill="#d5effb" stroke="#8fc3dc" strokeWidth="4" /><path d="M334 44Q372 96 354 124Q334 146 314 124Q296 96 334 44Z" fill="#38bdf8" /></Board> },
    { name: 'New shape', say: 'Cut a potato: the shape is new, but it is still potato.', draw: (k) => <Board light>{[-1, 0, 1].map((i) => <path key={i} transform={`translate(${i * 54 * k} 0)`} d={['M205 54Q160 60 160 92Q160 126 205 132Z', 'M205 54H255V132H205Z', 'M255 54Q300 60 300 92Q300 126 255 132Z'][i + 1]} fill="#f3d58a" stroke="#a9793a" strokeWidth="4" />)}</Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'A liquid that finds a gas. Tap!', items: [
    { name: 'Lime water', say: 'Lime water looks like water. It turns white as milk with one gas only: carbon dioxide.', draw: (k) => <Board light><Glass x={230} y={156} w={130} c={k > 0.6 ? '#fff' : '#bae6fd'} /><Says>{k > 0.6 ? 'milky' : 'clear'}</Says></Board> },
  ] },
  '3.1.2': { kind: 'meet', todo: 'What does a fire eat and need? Tap!', items: [
    { name: 'Fuel', say: 'Fuel is what burns: wood, wax, paper, oil.', draw: () => <Board light><g transform="rotate(-12 230 100)"><rect x={140} y={86} width={180} height={34} rx={14} fill="#8a5a33" /><ellipse cx={312} cy={103} rx={10} ry={17} fill="#d8a86c" /></g></Board> },
    { name: 'Heat', say: 'A fire starts only when the fuel gets hot enough.', draw: (_, t) => <Board><Candle x={230} y={150} h={50} s={1.2} t={t} /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'There and back? Tap!', items: [
    { name: 'Back again', say: 'Some changes can go back. Let go of a rubber band, and it is short again.', draw: (_, t) => <Board light><ellipse cx={230} cy={90} rx={90 + Math.sin(t * 2) * 50} ry={24} fill="none" stroke="#e11d48" strokeWidth="9" /></Board> },
    { name: 'No way back', say: 'Some cannot. Ash never becomes wood again.', draw: (k) => <Board light><rect x={140} y={90} width={180} height={34} rx={14} fill="#8a5a33" opacity={1 - k} /><path d="M160 126Q230 70 300 126Z" fill="#6b7280" opacity={k} /><Way d={`M${mix(200, 230, k)} 40h50m-12 -9l12 9l-12 9`} c="#475569" /></Board> },
  ] },
}
