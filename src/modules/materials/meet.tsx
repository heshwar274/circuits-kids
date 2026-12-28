import { mix } from '../game/ease'
import { Txt } from '../kit'
import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'

// 👋 What Class 6 Chapter 6 asks is met first: hard and soft, to dissolve, matter.
const balance = (a: number) => <g transform="translate(230 60)"><path d="M0 0V100M-34 100H34" stroke="#8a5a33" strokeWidth="8" strokeLinecap="round" /><g transform={`rotate(${a})`}><path d="M-110 0H110" stroke="#a8764a" strokeWidth="7" strokeLinecap="round" /></g></g>
export const MEETS = {
  hard: { kind: 'meet', todo: 'Hard or soft?', items: [
    { name: 'Soft', say: 'Press a sponge. It goes in. It is soft.', draw: (k) => <Board light><path d={`M130 ${90 + 26 * k}Q230 ${90 + 50 * k} 330 ${90 + 26 * k}V150H130Z`} fill="#fbbf24" /><rect x={206} y={20 + 40 * k} width={48} height={60} rx={22} fill="#c68642" /></Board> },
    { name: 'Hard', say: 'Press a steel plate. Nothing happens. It is hard.', draw: () => <Board light><rect x={130} y={104} width={200} height={26} rx={5} fill="#94a3b8" /><rect x={206} y={44} width={48} height={60} rx={22} fill="#c68642" /></Board> },
  ] },
  melt: { kind: 'meet', todo: 'What does “dissolve” mean?', items: [
    { name: 'Dissolve', say: 'A sweet in water gets smaller and smaller. Its bits hide in the water. It dissolves.', draw: (k) => <Board light><path d="M160 30L170 170H290L300 30" fill="#dbeafe" stroke="#64748b" strokeWidth="4" /><path d="M164 60L171 167H289L296 60Z" fill={`rgba(244,114,182,${0.1 + k * 0.4})`} /><circle cx={230} cy={150 - 4} r={22 * (1 - k * 0.95)} fill="#ec4899" /></Board> },
  ] },
  matter: { kind: 'meet', todo: 'What is matter?', items: [
    { name: 'Needs space', say: 'A book needs a place on the shelf. Nothing else fits there.', draw: (k) => <Board light><path d="M90 140H370" stroke="#8a5a33" strokeWidth="10" /><rect x={mix(330, 206, k)} y={64} width={48} height={70} rx={4} fill="#e11d48" /><rect x={150} y={64} width={50} height={70} rx={4} fill="#2563eb" /><rect x={260} y={64} width={50} height={70} rx={4} fill="#16a34a" opacity={k} /></Board> },
    { name: 'Has weight', say: 'Put it on a balance. That side goes down.', draw: (k) => <Board light>{balance(12 * k)}<rect x={312} y={62 + 22 * k} width={48} height={34} rx={4} fill="#e11d48" /></Board> },
    { name: 'Matter', say: 'Needs space AND has weight: this is matter.', draw: () => <Board light><Txt x={230} y={76} size={24}>space + weight</Txt><Txt x={230} y={124} size={30} fill="#15803d">= matter</Txt></Board> },
  ] },
} satisfies Record<string, MeetPart>
