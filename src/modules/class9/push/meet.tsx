import type { Meets } from '../../game/Meet'
import { Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Force, Rink, Sled } from './art'

const letter = (a: string, w: string, k: number) => <Rink><rect x={150} y={24} width={160} height={120} rx={18} fill="#172033" /><Txt x={230} y={108} size={40 + 40 * k} fill="#fde047">{a}</Txt><Says>{w}</Says></Rink>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What is a force? Tap!', items: [
    { name: 'Force', say: 'A force is a push or a pull. We draw it as an arrow. The longer the arrow, the bigger the force.', draw: (k) => <Rink><Sled x={170} y={160} /><Force x={220} y={130} d={40 + 110 * k} /></Rink> },
    { name: 'Newton, N', say: 'We measure force in newton, N. You need about 1 newton to hold a small apple.', draw: () => <Rink><circle cx={230} cy={84} r={26} fill="#dc2626" /><path d="M230 58q2 -14 14 -16" stroke="#166534" strokeWidth="5" fill="none" /><path d="M176 116Q230 136 284 116L290 134Q230 160 170 134Z" fill="#c98a55" /><rect x={284} y={112} width={120} height={30} rx={12} fill="#2563eb" /><Says>about 1 N</Says></Rink> },
    { name: 'Net force', say: 'Forces in opposite directions work against each other. What is left over is the net force.', draw: (k) => <Rink><Sled x={230} y={160} /><Force x={280} y={130} d={110} /><Force x={180} y={130} d={-50} c="#2563eb" />{k > 0.5 && <Says>left over: to the right</Says>}</Rink> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'Who slows the sled? Tap!', items: [
    { name: 'Friction', say: 'Where two things rub on each other, there is a force that brakes. It is called friction.', draw: (k) => <Rink><Sled x={mix(100, 270, 1 - (1 - k) * (1 - k))} y={160} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={30 + i * 27} cy={170 + (i % 2) * 5} r={8} fill="#fff" />)}<Says y={30}>it rubs on the snow</Says></Rink> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'A new word for what you have just seen. Tap!', items: [
    { name: 'Inertia', say: 'Things do not like changes: what rests stays at rest, what moves goes on. This is inertia.', draw: (k) => <Rink><Sled x={mix(80, 370, k)} y={160} /><Says y={30}>it just goes on</Says></Rink> },
    { name: 'Mass', say: 'Mass tells how much matter is in a thing. We measure it in kilograms. More mass, more inertia.', draw: () => <Rink><Sled x={130} y={160} /><Sled x={320} y={160} load={3} /><Says x={130} y={36} w={120}>little mass</Says><Says x={320} y={36} w={120}>much mass</Says></Rink> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Three letters: F, m and a. Tap!', items: [
    { name: 'F', say: 'F is the force, in newton.', draw: (k) => letter('F', 'force, in N', k) },
    { name: 'm', say: 'm is the mass, in kilograms.', draw: (k) => letter('m', 'mass, in kg', k) },
    { name: 'a', say: 'a is the acceleration: how much faster in each second.', draw: (k) => letter('a', 'acceleration, in m/s²', k) },
  ] },
}
