import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Buddy } from '../../art/Creatures'
import { Food, Room } from './art'
import { ISHAN, NISHA } from './cast'

export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'Who sends the messages? Tap!', items: [
    { name: 'Gland', say: 'A gland is a small part of the body that makes juices or messengers.', draw: (_, t) => <Board light><path d="M190 60Q230 30 270 60Q290 96 250 118Q230 126 210 118Q170 96 190 60Z" fill="#f9a8d4" stroke="#be185d" strokeWidth="4" />{[0, 1, 2].map((i) => <circle key={i} cx={210 + i * 20} cy={128 + ((t * 24 + i * 12) % 40)} r={6} fill="#7c3aed" />)}</Board> },
    { name: 'Hormone', say: 'These messengers are called hormones. They travel with the blood.', draw: (_, t) => <Board light><rect y={66} width={460} height={52} fill="#fecaca" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={(t * 70 + i * 115) % 460} cy={92} r={10} fill="#7c3aed" />)}<Says>in the blood</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'What happens in a girl’s body? Tap!', items: [
    { name: 'Womb', say: 'The womb is the place in a woman’s tummy where a baby can grow.', draw: () => <Board light><path d="M176 48Q230 30 284 48Q276 104 246 132H214Q184 104 176 48Z" fill="#fda4af" stroke="#be123c" strokeWidth="5" /><Way d="M176 54Q130 40 112 76M284 54Q330 40 348 76" c="#fb7185" w={8} /></Board> },
    { name: 'Period', say: 'Each month it makes a soft layer. If it is not needed, it leaves the body with a little blood. That is a period.', draw: (k) => <Board light><path d="M176 48Q230 30 284 48Q276 104 246 132H214Q184 104 176 48Z" fill="#ffe4e6" stroke="#be123c" strokeWidth="5" /><path d="M192 58Q230 46 268 58Q262 98 240 120H220Q198 98 192 58Z" fill="none" stroke="#e11d48" strokeWidth={mix(12, 2, k)} />{k > 0.5 && <path d="M230 142q8 12 0 17q-8 -5 0 -17Z" fill="#e11d48" />}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Three helpers in your food. Tap!', items: [
    { name: 'Calcium', say: 'Calcium makes bones hard. It is in milk, curd and ragi.', draw: () => <Board light><g transform="translate(230 100) scale(1.7)"><Food id="milk" /></g></Board> },
    { name: 'Iron', say: 'The blood needs iron. It is in green leaves and jaggery.', draw: () => <Board light><g transform="translate(230 96) scale(1.7)"><Food id="spinach" /></g></Board> },
    { name: 'Protein', say: 'Muscles are built of protein. It is in dal, eggs and beans.', draw: () => <Board light><g transform="translate(230 96) scale(1.7)"><Food id="dal" /></g></Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'Why is “only one” dangerous? Tap!', items: [
    { name: 'Addiction', say: 'The body begins to want it again and again. You cannot stop easily. This is addiction.', draw: (k, t) => <Room><Buddy p={ISHAN} x={150} y={186} s={1.1} t={t} feel="tired" />{Array.from({ length: Math.ceil(k * 5) }, (_, i) => <g key={i} transform={`translate(${220 + i * 40} 100)`}><rect width={28} height={7} fill="#fff" stroke="#94a3b8" /><rect x={23} width={6} height={7} fill="#f97316" /></g>)}<Says>again and again</Says></Room> },
    { name: 'Your no', say: 'You may always say no. You need no reason.', draw: (_, t) => <Room><Buddy p={NISHA} x={230} y={186} s={1.2} t={t} wave feel="happy" /></Room> },
  ] },
}
