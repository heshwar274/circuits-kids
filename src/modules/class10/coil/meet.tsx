import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Compass, Field, House } from './art'

const bar = (x: number, flip = false) => <g><rect x={x} y={76} width={62} height={48} fill={flip ? '#2563eb' : '#dc2626'} /><rect x={x + 62} y={76} width={62} height={48} fill={flip ? '#dc2626' : '#2563eb'} /><text x={x + 31} y={109} fontSize={24} fontWeight={900} textAnchor="middle" fill="#fff">{flip ? 'S' : 'N'}</text><text x={x + 93} y={109} fontSize={24} fontWeight={900} textAnchor="middle" fill="#fff">{flip ? 'N' : 'S'}</text></g>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What do you need to know about magnets? Tap!', items: [
    { name: 'Two poles', say: 'Every magnet has a north pole N and a south pole S. N and S pull each other.', draw: (k) => <Board>{bar(mix(30, 98, k))}{bar(mix(306, 238, k))}</Board> },
    { name: 'N and N', say: 'Two equal poles push each other away.', draw: (k) => <Board>{bar(mix(98, 30, k), true)}{bar(mix(238, 306, k))}</Board> },
    { name: 'Compass needle', say: 'A compass needle is a tiny magnet. Its red tip is a north pole.', draw: (_k, t) => <Board><Compass x={230} y={100} a={Math.sin(t * 3) * 14} s={2} /></Board> },
    { name: 'Magnetic field', say: 'The space round a magnet where it can turn a needle is its field. We draw it with lines.', draw: (k, t) => <Board><Field k={k} t={t} /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Three wires come out of the wall. Tap!', items: [
    { name: 'Live', say: 'The live wire brings the current. It is dangerous! Its colour here is red.', draw: () => <House wires={[1, 0, 0]} /> },
    { name: 'Neutral', say: 'The neutral wire is the way back. Its colour here is black.', draw: () => <House wires={[0, 1, 0]} /> },
    { name: 'Earth', say: 'The earth wire goes into the ground. Normally nothing flows in it. Its colour is green.', draw: () => <House wires={[0, 0, 1]} /> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'A small helper in the box. Tap!', items: [
    { name: 'Fuse', say: 'A fuse is a thin wire in a small case. All the current of the circuit runs through it. If it gets too hot, it melts.', draw: (k, t) => <Board><Way d="M30 100H150M310 100H430" c="#ef4444" w={8} /><rect x={150} y={70} width={160} height={60} rx={14} fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" /><path d={k < 0.75 ? 'M154 100H306' : 'M154 100H206M254 100H306'} stroke={k > 0.4 ? '#f97316' : '#64748b'} strokeWidth="5" />{k < 0.75 && [0, 1, 2, 3].map((i) => <circle key={i} cx={mix(30, 430, (t * 0.4 + i / 4) % 1)} cy={100} r={6} fill="#fde047" />)}<Says>{k > 0.75 ? 'melted: no current' : 'current flows'}</Says></Board> },
  ] },
}
