import { mix } from '../game/ease'
import { Txt } from '../kit'
import { Board, Says } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'

// 👋 What Class 6 Chapter 5 asks is met first: a centimetre, the units of length, moving.
const bar = (n: number, k: number) => <g><rect x={80} y={90} width={300} height={44} rx={6} fill="#fcd34d" />{Array.from({ length: n + 1 }, (_, i) => <path key={i} d={`M${90 + (280 / n) * i} 90v${i % 5 ? 14 : 24}`} stroke="#3b2c05" strokeWidth={n > 50 ? 1 : 2.4} opacity={i / n <= k ? 1 : 0} />)}</g>
export const MEETS = {
  cm: { kind: 'meet', todo: 'What is a centimetre?', items: [
    { name: '1 centimetre', say: 'From one mark to the next: that is 1 centimetre. As wide as your little finger.', draw: (k) => <Board light>{bar(10, 1)}<path d={`M90 80Q104 ${80 - 40 * k} 118 80`} stroke="#16a34a" strokeWidth="5" fill="none" /><Txt x={104} y={40} size={18} fill="#15803d">1 cm</Txt></Board> },
  ] },
  km: { kind: 'meet', todo: 'How long is a kilometre?', items: [
    { name: '1 metre', say: 'One big step is about 1 metre.', draw: (k) => <Board light><path d="M80 150H380" stroke="#64748b" strokeWidth="5" /><ellipse cx={150} cy={142} rx={22} ry={9} fill="#7c3aed" /><ellipse cx={mix(150, 310, k)} cy={142 - Math.sin(k * 3.14) * 40} rx={22} ry={9} fill="#7c3aed" /><Says y={60} w={120}>1 metre</Says></Board> },
    { name: '1 kilometre', say: '1000 metres are 1 kilometre. You walk about 15 minutes.', draw: (k) => <Board light><path d="M50 140H410" stroke="#64748b" strokeWidth="12" /><path d="M50 140H410" stroke="#fff" strokeWidth="2" strokeDasharray="12 10" /><circle cx={mix(60, 400, k)} cy={118} r={9} fill="#7c3aed" /><Says y={60}>{`${Math.round(k * 1000)} metres`}</Says></Board> },
  ] },
  units: { kind: 'meet', todo: 'Four units. How long is each?', items: [
    { name: 'mm', say: '1 millimetre: as thick as a coin.', draw: () => <Board light><rect x={130} y={100} width={200} height={14} rx={5} fill="#94a3b8" /><path d="M350 100v14" stroke="#e11d48" strokeWidth="6" /><Says y={168}>a coin from the side</Says></Board> },
    { name: 'cm', say: '1 centimetre: as wide as your little finger.', draw: () => <Board light><rect x={206} y={30} width={48} height={110} rx={24} fill="#c68642" /><rect x={214} y={36} width={32} height={26} rx={13} fill="#f6d5b8" /><path d="M206 154H254" stroke="#e11d48" strokeWidth="6" /><Says y={184}>a little finger</Says></Board> },
    { name: 'm', say: '1 metre: one big step.', draw: (k) => <Board light><path d="M80 150H380" stroke="#64748b" strokeWidth="5" /><ellipse cx={150} cy={142} rx={22} ry={9} fill="#7c3aed" /><ellipse cx={mix(150, 310, k)} cy={142 - Math.sin(k * 3.14) * 40} rx={22} ry={9} fill="#7c3aed" /><Says y={60}>one big step</Says></Board> },
    { name: 'km', say: '1 kilometre: a walk of 15 minutes.', draw: (k) => <Board light><path d="M50 140H410" stroke="#64748b" strokeWidth="12" /><circle cx={mix(60, 400, k)} cy={118} r={9} fill="#7c3aed" /><Says y={60}>15 minutes on foot</Says></Board> },
  ] },
} satisfies Record<string, MeetPart>
