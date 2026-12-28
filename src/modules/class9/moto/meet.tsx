import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Drone, Graph, Hills, Jeep } from './art'

const tip = (x: number, y: number, l: number, c: string) => <g><Way d={`M${x} ${y}h${l}`} c={c} w={9} /><path d={`M${x + l} ${y - 12}l${l < 0 ? -18 : 18} 12l${l < 0 ? 18 : -18} 12Z`} fill={c} /></g>
const letter = (a: string, w: string, k: number) => <Board><Txt x={230} y={112} size={40 + 50 * k} fill="#fde047">{a}</Txt><Says>{w}</Says></Board>
export const MEETS: Meets = {
  '1.2.2': { kind: 'meet', todo: 'You walked and came back. Two different lengths! Tap!', items: [
    { name: 'Distance', say: 'Distance is the length of the WHOLE way that you have gone.', draw: (k) => <Board light><path d="M90 150Q130 20 230 90T370 60" stroke="#94a3b8" strokeWidth="4" strokeDasharray="8 8" fill="none" /><path d="M90 150Q130 20 230 90T370 60" pathLength={1} strokeDasharray={`${k} 1`} stroke="#f59e0b" strokeWidth="8" fill="none" /><Says>the whole way</Says></Board> },
    { name: 'Displacement', say: 'Displacement is the straight arrow from the start to the end, with its direction.', draw: (k) => <Board light><path d="M90 150Q130 20 230 90T370 60" stroke="#94a3b8" strokeWidth="4" strokeDasharray="8 8" fill="none" /><path d={`M90 150L${mix(90, 370, k)} ${mix(150, 60, k)}`} stroke="#2563eb" strokeWidth="9" strokeLinecap="round" /><circle cx={90} cy={150} r={11} fill="#dc2626" /><circle cx={370} cy={60} r={11} fill="#16a34a" /><Says>start to end</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Speed and velocity are not the same. Tap!', items: [
    { name: 'Speed', say: 'Speed tells only how fast: 10 metres in every second.', draw: (_k, t) => <Hills t={t}><Drone x={230} y={96} t={t} /><Says>10 m/s</Says></Hills> },
    { name: 'Velocity', say: 'Velocity tells how fast AND in which direction: 10 metres per second to the east.', draw: (k, t) => <Hills t={t}><Drone x={150} y={96} t={t} />{tip(210, 96, 30 + 80 * k, '#dc2626')}<Says>10 m/s east</Says></Hills> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Getting faster: how do we measure it? Tap!', items: [
    { name: 'Acceleration', say: 'Acceleration tells how much the velocity changes in each second.', draw: (k, t) => <Hills t={t}><Drone x={mix(60, 380, k * k)} y={90} t={t} tilt={10} /><Says>faster and faster</Says></Hills> },
    { name: '2 m/s²', say: '2 metres per second squared means: 2 metres per second faster in EACH second.', draw: (k) => <Board>{[0, 1, 2, 3].map((i) => <g key={i} opacity={k > i / 4.2 ? 1 : 0.1}><rect x={76 + i * 84} y={150 - i * 36} width={56} height={6 + i * 36} fill="#38bdf8" /><Txt x={104 + i * 84} y={142 - i * 36} size={16} fill="#fff">{`${i * 2} m/s`}</Txt><Txt x={104 + i * 84} y={182} size={15} fill="#cbd5e1">{`${i} s`}</Txt></g>)}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'How do you read such a line? Tap!', items: [
    { name: 'The two sides', say: 'To the right goes the time. Upwards goes the position: how far away the drone is.', draw: (k) => <Board light><Graph x={130} y={170} w={220} h={130} pts={[[0, 0], [1, 0.8]]} k={k * 0.02} xn="time" yn="position" /></Board> },
    { name: 'The line grows', say: 'As time goes on, the drone gets farther away. So the line goes up.', draw: (k, t) => <Board light><Graph x={90} y={170} w={180} h={130} pts={[[0, 0], [1, 0.8]]} k={k} xn="time" yn="position" /><path d="M390 170V30" stroke="#94a3b8" strokeWidth="4" /><Drone x={390} y={mix(160, 56, k)} s={0.6} t={t} /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'A new graph: velocity against time. Tap!', items: [
    { name: 'Look at the side', say: 'Now the VELOCITY goes upwards, not the position. A flat line means: always equally fast.', draw: (k) => <Board light><Graph x={130} y={170} w={220} h={130} pts={[[0, 0.6], [1, 0.6]]} k={k} xn="time" yn="velocity" /></Board> },
    { name: 'The box below', say: 'Velocity times time gives the way. That is the area of the box under the line.', draw: (k) => <Board light><rect x={130} y={92} width={220 * k} height={78} fill="#fde047" opacity="0.7" /><Graph x={130} y={170} w={220} h={130} pts={[[0, 0.6], [1, 0.6]]} k={1} xn="time" yn="velocity" /></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Four letters for motion. Tap!', items: [
    { name: 'u', say: 'u is the velocity at the START.', draw: (k) => letter('u', 'velocity at the start', k) },
    { name: 'v', say: 'v is the velocity at the END.', draw: (k) => letter('v', 'velocity at the end', k) },
    { name: 'a', say: 'a is the acceleration: the change in each second.', draw: (k) => letter('a', 'acceleration', k) },
    { name: 't', say: 't is the time in seconds. Together: v = u + a × t.', draw: (k) => letter(k > 0.6 ? 'v = u + at' : 't', 'time', k > 0.6 ? 0.5 : k) },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What happens when a jeep brakes? Tap!', items: [
    { name: 'Braking distance', say: 'A jeep cannot stop at once. The way it still rolls while braking is the braking distance.', draw: (k, t) => <Hills t={t}><Jeep x={mix(90, 330, 1 - (1 - k) * (1 - k))} y={150} t={k < 1 ? t : 0} /><path d={`M90 176H${mix(90, 330, 1 - (1 - k) * (1 - k))}`} stroke="#dc2626" strokeWidth="6" /></Hills> },
  ] },
}
