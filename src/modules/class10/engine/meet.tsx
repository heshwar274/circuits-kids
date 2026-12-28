import type { Meets } from '../../game/Meet'
import { Atom, Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Bodies, Heart, Kidneys } from './art'

const pipe = (c: string, up: boolean, what: string, t: number) => <Board light><rect x={206} y={0} width={48} height={210} fill={c} opacity="0.35" stroke={c} strokeWidth="4" />{[0, 1, 2, 3].map((i) => { const u = (t * 0.3 + i / 4) % 1; return <Atom key={i} x={230} y={up ? mix(210, -10, u) : mix(-10, 210, u)} r={14} c={c} /> })}<Says x={350} y={100} w={150}>{what}</Says></Board>
export const MEETS: Meets = {
  '2.1.2': { kind: 'meet', todo: 'Who cuts the food into small pieces? Tap!', items: [
    { name: 'Enzyme', say: 'An enzyme is a tiny tool of the body. It cuts big food pieces into small ones.', draw: (k) => <Board light>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} transform={`translate(${130 + i * 34 + (i > 2 ? 34 * k : -20 * k)} 110)`} d="M-16 0L-8 -14H8L16 0L8 14H-8Z" fill="#fff" stroke="#f59e0b" strokeWidth="4" />)}<path d={`M${214} ${mix(20, 70, k)}L230 ${mix(60, 116, k)}L246 ${mix(20, 70, k)}Z`} fill="#7c3aed" /></Board> },
    { name: 'Amylase', say: 'Amylase is an enzyme in your spit. It works on starch.', draw: (k, t) => <Bodies><path d="M130 70Q230 20 330 70Q230 190 130 70Z" fill="#fb7185" stroke="#9f1239" strokeWidth="5" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={180 + i * 34} cy={84 + Math.sin(t * 3 + i) * 8} r={9 * k} fill="#7dd3fc" />)}<Says>in the mouth</Says></Bodies> },
    { name: 'Bile', say: 'Bile is a green juice. The liver makes it for the small intestine.', draw: (k) => <Bodies><path d="M110 60Q230 20 330 76Q270 130 150 120Q110 110 110 60Z" fill="#92402f" /><path d={`M230 118Q236 ${mix(120, 150, k)} 240 ${mix(120, 172, k)}`} stroke="#65a30d" strokeWidth="13" fill="none" strokeLinecap="round" /><Says x={350} y={150} w={120}>from the liver</Says></Bodies> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'The heart has four rooms. Tap!', items: [
    { name: 'Atrium', say: 'The two upper rooms are the atria. Blood comes IN here.', draw: (_k, t) => <Bodies><g transform="translate(35 -10) scale(0.85)"><Heart beat={Math.max(0, Math.sin(t * 6))} on={0} /></g><Says x={390} y={70} w={110}>upper: in</Says></Bodies> },
    { name: 'Ventricle', say: 'The two lower rooms are the ventricles. They pump the blood OUT.', draw: (_k, t) => <Bodies><g transform="translate(35 -10) scale(0.85)"><Heart beat={Math.max(0, Math.sin(t * 6))} on={1} /></g><Says x={390} y={140} w={120}>lower: pump</Says></Bodies> },
    { name: 'Red and blue', say: 'Full of oxygen, blood is bright red. With little oxygen it is dark red: we draw it blue.', draw: (k) => <Board light><Atom x={140} y={96} r={46} c="#ef4444" a="O₂" /><circle cx={320} cy={96} r={46} fill="#7f1d1d" /><circle cx={320} cy={96} r={46} fill="#2563eb" opacity={k} /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'A plant has two kinds of pipes. Tap!', items: [
    { name: 'Xylem', say: 'Xylem: the pipes for water and minerals, from the root upwards.', draw: (_k, t) => pipe('#2563eb', true, 'water, up', t) },
    { name: 'Phloem', say: 'Phloem: the pipes for food, from the leaf to every part.', draw: (_k, t) => pipe('#f59e0b', false, 'food, to all', t) },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Go close to a kidney. Tap!', items: [
    { name: 'Kidney', say: 'Two kidneys lie at your back. They clean the blood.', draw: (k, t) => <Bodies><Kidneys t={t} k={k} /></Bodies> },
    { name: 'Nephron', say: 'Inside are about a million tiny filters each: the nephrons.', draw: (k, t) => <Bodies><circle cx={150} cy={84} r={44} fill="#fecaca" stroke="#b91c1c" strokeWidth="4" /><path d="M122 74q14 -20 28 0t28 0M122 96q14 -20 28 0t28 0" stroke="#dc2626" strokeWidth="6" fill="none" /><path d="M194 84Q260 40 270 130Q276 190 300 130V30" stroke="#facc15" strokeWidth="13" fill="none" />{k > 0.2 && [0, 1, 2].map((i) => <circle key={i} cx={300} cy={mix(130, 40, (t * 0.4 + i / 3) % 1)} r={5} fill="#a16207" />)}</Bodies> },
  ] },
}
