import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Cone, Drop, Peaks } from './art'

const soil = (r: number, gap: number, c: string, name: string) => <Board light><clipPath id={`hm-${name}`}><rect x={110} y={30} width={240} height={116} /></clipPath><g clipPath={`url(#hm-${name})`}><rect x={110} y={30} width={240} height={116} fill="#efe3cf" />{Array.from({ length: Math.ceil(240 / gap) * Math.ceil(116 / gap) }, (_, i) => { const n = Math.ceil(240 / gap); return <circle key={i} cx={110 + gap / 2 + (i % n) * gap} cy={30 + gap / 2 + Math.floor(i / n) * gap} r={r} fill={c} /> })}</g><Says>{name}</Says></Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What does heat do? Tap!', items: [
    { name: 'From hot to cold', say: 'Heat always goes from the hot thing to the cold thing.', draw: (k) => <Board light><rect x={110} y={60} width={110} height={70} rx={8} fill="#ef4444" /><rect x={220} y={60} width={110} height={70} rx={8} fill={k > 0.6 ? '#fb923c' : '#60a5fa'} /><Way d={`M${mix(150, 200, k)} 94h70m-14 -11l14 11l-14 11`} c="#fff" /></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What is a ray? Tap!', items: [
    { name: 'Ray', say: 'A ray flies out in a straight line. It needs nothing to carry it.', draw: (k) => <Board><circle cx={110} cy={92} r={34} fill="#f97316" />{[-40, 0, 40].map((d) => <Way key={d} d={`M150 ${92 + d * 0.4}L${mix(150, 400, k)} ${92 + d * mix(0.4, 1.4, k)}`} c="#fde047" w={5} />)}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Three kinds of ground. Tap!', items: [
    { name: 'Clay', say: 'Clay has the tiniest grains. They lie very close.', draw: () => soil(4.6, 9, '#9a4a24', 'clay') },
    { name: 'Sand', say: 'Sand has bigger grains.', draw: () => soil(9, 20, '#d9a94a', 'sand') },
    { name: 'Gravel', say: 'Gravel is made of small stones.', draw: () => soil(18, 40, '#94a3b8', 'gravel') },
  ] },
  '5.1.1': { kind: 'meet', todo: 'How can water fly? Tap!', items: [
    { name: 'Vapour', say: 'The Sun warms water. It becomes vapour, a gas that you cannot see, and goes up.', draw: (_, t) => <Board light><circle cx={80} cy={40} r={24} fill="#facc15" /><rect y={130} width={460} height={134} fill="#38a3e8" />{[0, 1, 2, 3].map((i) => <Way key={i} d={`M${170 + i * 50} ${124 - ((t * 24 + i * 17) % 60)}q8 -9 0 -18t0 -18`} c="#7dd3fc" w={5} />)}</Board> },
    { name: 'Cloud', say: 'High up it is cold. The vapour turns into tiny drops: a cloud.', draw: (k) => <Board light><g opacity={k}><path d="M150 110a34 34 0 0 1 12 -66a46 46 0 0 1 86 -6a36 36 0 0 1 60 34a22 22 0 0 1 -6 38Z" fill="#fff" stroke="#94a3b8" strokeWidth="3" />{[190, 230, 270].map((x) => <Drop key={x} x={x} y={84} r={7} />)}</g></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Water that waits. Tap!', items: [
    { name: 'Surface', say: 'The surface is the outside of a thing. The Sun can only warm what it touches there.', draw: () => <Peaks><Cone x={230} y={186} s={1} /><Txt x={330} y={120} size={18}>the outside</Txt></Peaks> },
  ] },
}
