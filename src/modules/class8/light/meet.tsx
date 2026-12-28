import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Beam, Hall, Lens, Plate } from './art'

const bow = (d: string, a: string) => <Board light><path d={d} stroke="#94a3b8" strokeWidth="14" fill="none" strokeLinecap="round" /><path d={d} stroke="#e0f2fe" strokeWidth="5" fill="none" strokeLinecap="round" /><Txt x={84} y={98} size={18}>you look</Txt><Way d="M164 92H204m-12 -10l12 10l-12 10" c="#f59e0b" /><Says>{a}</Says></Board>
const glass = (kind: 'convex' | 'concave', a: string) => <Board light><Lens x={230} y={86} kind={kind} s={1.15} /><Says>{a}</Says></Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What does a mirror do with light? Tap!', items: [
    { name: 'Reflect', say: 'Light goes straight. A mirror throws it back: it reflects the light.', draw: (k) => <Hall><Plate x={230} y={150} a={0} /><Beam x1={110} y1={20} x2={230} y2={146} k={Math.min(1, k * 2)} />{k > 0.5 && <Beam x1={230} y1={146} x2={350} y2={20} k={k * 2 - 1} />}</Hall> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'How do we measure the way of the beam? Tap!', items: [
    { name: 'The dashed line', say: 'We draw a line that stands straight on the mirror. From this line we measure.', draw: () => <Hall><Plate x={230} y={150} a={0} /><path d="M230 144V20" stroke="#fff" strokeWidth="4" strokeDasharray="8 7" /></Hall> },
    { name: 'Two angles', say: 'The beam comes in at one angle: incidence. It leaves at the other: reflection.', draw: () => <Hall><Plate x={230} y={150} a={0} /><path d="M230 144V20" stroke="#fff" strokeWidth="4" strokeDasharray="8 7" /><Beam x1={130} y1={30} x2={230} y2={146} w={6} /><Beam x1={230} y1={146} x2={330} y2={30} w={6} /><Txt x={204} y={64} size={18} fill="#fde047">in</Txt><Txt x={258} y={64} size={18} fill="#fde047">out</Txt></Hall> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Three shapes of mirrors, seen from the side. Tap!', items: [
    { name: 'Plane', say: 'A plane mirror is flat, like the one in your bathroom.', draw: () => bow('M270 20V164', 'flat') },
    { name: 'Concave', say: 'A concave mirror curves inwards, like a cave.', draw: () => bow('M240 20Q330 92 240 164', 'curved inwards') },
    { name: 'Convex', say: 'A convex mirror bulges out towards you.', draw: () => bow('M300 20Q210 92 300 164', 'bulges out') },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What does a hollow mirror do with sunlight? Tap!', items: [
    { name: 'Focus', say: 'All rays from the Sun come together in one point. This point is the focus.', draw: (k) => <Board><path d="M130 100Q230 200 330 100" stroke="#cbd5e1" strokeWidth="9" fill="none" />{[-70, -35, 35, 70].map((d) => { const y = 150 - (d * d) / 100; return <g key={d}><path d={`M${230 + d} 0V${y}`} stroke="#fde047" strokeWidth="4" />{k > 0.2 && <path d={`M${230 + d} ${y}L${mix(230 + d, 230, k)} ${mix(y, 84, k)}`} stroke="#f97316" strokeWidth="4" />}</g> })}{k > 0.9 && <circle cx={230} cy={84} r={10} fill="#fff" />}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Glass can be curved, too. Tap!', items: [
    { name: 'Lens', say: 'A lens is a piece of clear glass with curved sides. Light goes through it.', draw: (k) => <Board><path d={`M40 86H${mix(50, 420, k)}`} stroke="#fde047" strokeWidth="6" /><Lens x={230} y={86} kind="convex" s={1.1} /></Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'Two lenses, two names. Tap!', items: [
    { name: 'Convex lens', say: 'Thick in the middle: a convex lens.', draw: () => glass('convex', 'thick in the middle') },
    { name: 'Concave lens', say: 'Thin in the middle: a concave lens.', draw: () => glass('concave', 'thin in the middle') },
  ] },
}
