import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Dough, Thermo, Watch } from './art'

const bars = (h: number[]) => <Board light>{h.map((v, i) => <rect key={i} x={130 + i * 74} y={150 - v * 18} width={52} height={v * 18} rx={5} fill={['#f59e0b', '#ef4444', '#38bdf8'][i]} />)}<path d="M110 150H350" stroke="#334155" strokeWidth="5" /></Board>
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'A plan has three jobs. Tap!', items: [
    { name: 'Change', say: 'One thing you change yourself, on purpose.', draw: (k) => <Board light><Thermo x={230} y={150} temp={mix(150, 200, k)} h={110} /><Says>I change this</Says></Board> },
    { name: 'Measure', say: 'One thing you measure. It is your result.', draw: (k) => <Board light><Watch x={230} y={86} sec={k * 9} s={1.5} /><Says>I measure this</Says></Board> },
    { name: 'Keep the same', say: 'All other things stay as they are.', draw: () => <Board light><Dough x={130} y={92} mm={2} /><Dough x={330} y={92} mm={2} /><Says>always the same</Says></Board> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'What do you do with three different numbers? Tap!', items: [
    { name: 'Average', say: 'Imagine you share all bars equally. The height you get is the average.', draw: (k) => bars([mix(2, 4, k), mix(6, 4, k), 4]) },
    { name: 'How to count it', say: 'Add all numbers. Then divide by how many there are. 2 + 6 + 4 = 12, and 12 ÷ 3 = 4.', draw: () => <Board light><Txt x={230} y={78} size={30}>2 + 6 + 4 = 12</Txt><Txt x={230} y={132} size={30}>12 ÷ 3 = 4</Txt></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'How do you read such a picture of dots? Tap!', items: [
    { name: 'One dot', say: 'Each dot is one test. Go down for the oil, and to the left for the seconds.', draw: () => <Board light><path d="M120 20V150H380" stroke="#334155" strokeWidth="5" fill="none" /><path d="M250 84V150M250 84H120" stroke="#f59e0b" strokeWidth="4" strokeDasharray="8 7" /><circle cx={250} cy={84} r={10} fill="#ef4444" /><Txt x={250} y={174} size={18}>180 °C</Txt><Txt x={84} y={90} size={18}>6 s</Txt></Board> },
  ] },
}
