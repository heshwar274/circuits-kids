import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Bowl, Loco, Rail, Sundial, Swing } from './art'

const run = (xs: number[], x: number, t: number) => <Board light><Rail y={140} />{xs.map((q) => <g key={q}><path d={`M${q} 138V84`} stroke="#334155" strokeWidth="3" /><path d={`M${q} 84l22 8l-22 8Z`} fill="#16a34a" /></g>)}<Loco x={x} y={138} s={0.6} cars={0} t={t} go /></Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Two very old clocks. Tap!', items: [
    { name: 'Sundial', say: 'The Sun throws the shadow of a stick. The shadow shows the time.', draw: (k) => <Board light><circle cx={mix(110, 350, k)} cy={56 - Math.sin(k * 3.14) * 24} r={20} fill="#facc15" /><Sundial x={230} y={134} s={1.2} a={mix(1.1, -1.1, k)} /></Board> },
    { name: 'Water bowl', say: 'A bowl with a tiny hole fills slowly and sinks. It always needs the same time.', draw: (k, t) => <Board light><Bowl x={230} y={150} k={k} t={t} s={0.9} /></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'How do you count a swing? Tap!', items: [
    { name: 'One swing', say: 'There and back again: that is one full swing. We call it one oscillation.', draw: (_, t) => <Board light><Swing x={230} y={10} m={1} a={Math.cos(t * 3.14) * 26} scale={100} /></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'How do you write it short? Tap!', items: [
    { name: 'Symbol', say: 'A symbol is a short sign for a unit. For metre all the world writes m.', draw: () => <Board light><Txt x={230} y={84} size={30}>5 metre</Txt><Txt x={230} y={142} size={40} fill="#16a34a">5 m</Txt></Board> },
    { name: 'Keep it so', say: 'The symbol stays the same for one or for many. No full stop, no extra letter.', draw: () => <Board light><Txt x={230} y={78} size={34} fill="#16a34a">1 m</Txt><Txt x={230} y={136} size={34} fill="#16a34a">20 m</Txt></Board> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'What is in one minute? Tap!', items: [
    { name: '60 seconds', say: 'The thin hand goes round once: 60 seconds. That is 1 minute.', draw: (k) => <Board light><circle cx={230} cy={84} r={60} fill="#fff" stroke="#334155" strokeWidth="6" /><path d="M230 84V34" stroke="#ef4444" strokeWidth="5" transform={`rotate(${k * 360} 230 84)`} /><Says>{`${Math.round(k * 60)} s`}</Says></Board> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'What does speed mean? Tap!', items: [
    { name: 'Speed', say: 'Speed tells how far you get in one hour or in one second.', draw: (k, t) => <Board light><Rail y={140} /><Loco x={mix(90, 340, k)} y={138} s={0.7} cars={0} t={t} go /><Txt x={90} y={60} size={18}>0 km</Txt><Txt x={340} y={60} size={18}>50 km</Txt><Says>in 1 hour</Says></Board> },
    { name: 'km/h and m/s', say: '50 km/h means: 50 kilometres in one hour. 5 m/s means: 5 metres in one second.', draw: () => <Board light><Txt x={230} y={80} size={32}>50 km/h</Txt><Txt x={230} y={136} size={32}>5 m/s</Txt></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'Two names for two ways to move. Tap!', items: [
    { name: 'Uniform', say: 'Always the same speed on a straight way: uniform.', draw: (k, t) => run([80, 150, 220, 290, 360], mix(80, 370, k), t) },
    { name: 'Non-uniform', say: 'Faster or slower on the way: non-uniform.', draw: (k, t) => run([80, 96, 140, 220, 340], mix(80, 370, k * k), t) },
  ] },
}
