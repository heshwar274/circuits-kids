import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Drop, Test } from './art'

export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'What is a test? Tap!', items: [
    { name: 'Test it', say: 'To test means: try it out, then look or measure.', draw: (k) => <Test sec={k * 3}><Drop x={250} y={mix(60, 200, k)} w={80} /></Test> },
    { name: 'No test', say: 'What you only like or feel, nobody can measure.', draw: () => <Board light><circle cx={170} cy={86} r={32} fill="#38bdf8" /><circle cx={290} cy={86} r={32} fill="#f472b6" /><Says>Which is nicer?</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'How do you compare in a fair way? Tap!', items: [
    { name: 'A fair race', say: 'Two children race. A fair race has the same start and the same way for both.', draw: (k) => <Board light><path d="M80 40V150M390 40V150" stroke="#334155" strokeWidth="5" />{[70, 120].map((y, i) => <circle key={y} cx={mix(80, i ? 380 : 340, k)} cy={y} r={16} fill={i ? '#f59e0b' : '#2563eb'} />)}<Says>same start, same way</Says></Board> },
  ] },
  '3.1.2': { kind: 'meet', todo: 'Three numbers, but you want one. Tap!', items: [
    { name: 'Average', say: 'Share all bars equally. The height you get is the average.', draw: (k) => <Board light>{[mix(2, 4, k), mix(6, 4, k), 4].map((v, i) => <rect key={i} x={130 + i * 74} y={150 - v * 18} width={52} height={v * 18} rx={5} fill={['#f59e0b', '#ef4444', '#38bdf8'][i]} />)}<path d="M110 150H350" stroke="#334155" strokeWidth="5" /></Board> },
    { name: 'How to count it', say: 'Add them all. Then divide by how many there are.', draw: () => <Board light><Txt x={230} y={78} size={30}>2 + 6 + 4 = 12</Txt><Txt x={230} y={132} size={30}>12 ÷ 3 = 4</Txt></Board> },
  ] },
}
