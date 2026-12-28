import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Mirror, Oil } from './art'

const pane = (o: number, c: string, a: string) => <Board light><circle cx={230} cy={84} r={34} fill="#ef4444" /><path d="M230 60V108M206 84H254" stroke="#fff" strokeWidth="7" /><rect x={160} y={24} width={140} height={124} rx={6} fill={c} fillOpacity={o} stroke="#64748b" strokeWidth="4" /><Says>{a}</Says></Board>
export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'Own light or borrowed light? Tap!', items: [
    { name: 'Own light', say: 'A torch makes light itself. You see it in a dark room.', draw: () => <Board><path d="M150 92L400 20V164Z" fill="#fde68a" opacity="0.6" /><rect x={70} y={78} width={64} height={28} rx={5} fill="#ef4444" /><path d="M134 72H152V112H134Z" fill="#b91c1c" /></Board> },
    { name: 'Borrowed light', say: 'A book only throws back light. Without a lamp you do not see it.', draw: (k) => <Board><rect x={170} y={50} width={120} height={84} rx={6} fill="#2563eb" opacity={mix(1, 0.08, k)} /><path d="M184 50V134" stroke="#93c5fd" strokeWidth="5" opacity={mix(1, 0.08, k)} /><Says>{k > 0.5 ? 'lamp off' : 'lamp on'}</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Three words for what you see through. Tap!', items: [
    { name: 'Transparent', say: 'You see everything clearly through it.', draw: () => pane(0.15, '#bae6fd', 'transparent: clear') },
    { name: 'Translucent', say: 'Some light comes through, but you do not see clearly.', draw: () => pane(0.75, '#f8fafc', 'translucent: a little') },
    { name: 'Opaque', say: 'No light comes through. You see nothing behind it.', draw: () => pane(1, '#8a5a33', 'opaque: nothing') },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What is a shadow? Tap!', items: [
    { name: 'Shadow', say: 'A thing stops the light. Behind it there is a dark place: its shadow.', draw: (_, t) => <Board><path d="M96 92L400 20V164Z" fill="#fde68a" opacity="0.5" /><path d="M200 76L400 50V134L200 108Z" fill="#111827" /><circle cx={200} cy={92} r={17} fill="#38bdf8" /><path d="M400 14V170" stroke="#fff1c4" strokeWidth="10" /><path d="M400 50V134" stroke="#111827" strokeWidth="10" /><Oil x={80} y={118} s={0.9} t={t} /></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What does a mirror do? Tap!', items: [
    { name: 'Reflection', say: 'Light hits the mirror and jumps off in a new direction, like a ball from a wall.', draw: (k) => <Board><path d={`M80 40L${mix(80, 230, Math.min(1, k * 2))} ${mix(40, 140, Math.min(1, k * 2))}`} stroke="#ffe27a" strokeWidth="9" strokeLinecap="round" />{k > 0.5 && <path d={`M230 140L${mix(230, 380, k * 2 - 1)} ${mix(140, 40, k * 2 - 1)}`} stroke="#ffe27a" strokeWidth="9" strokeLinecap="round" />}<Mirror x={230} y={150} a={0} /></Board> },
  ] },
}
