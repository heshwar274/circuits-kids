import { ease } from '../game/ease'
import { Txt } from '../kit'
import { Board, Says } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'

// 👋 What Class 6 Chapter 1 asks is met first: a guess you can test, seeing and thinking, a graph.
const cloud = (x: number, y: number) => <g transform={`translate(${x} ${y})`} fill="#94a3b8"><circle cx={-24} r={18} /><circle cy={-8} r={24} /><circle cx={26} r={18} /><rect x={-40} y={0} width={82} height={18} rx={9} /></g>
const bulb = (on: number) => <g transform="translate(230 84)"><circle r={52} fill="#fde047" opacity={on * 0.45} /><circle r={30} fill={on ? '#fde047' : '#e2e8f0'} stroke="#64748b" strokeWidth="4" /><rect x={-13} y={28} width={26} height={24} rx={4} fill="#64748b" /></g>
export const MEETS = {
  see: { kind: 'meet', todo: 'See, or only think?', items: [
    { name: 'I see it', say: 'You see a wet road. Your eyes tell you.', draw: (k) => <Board light><rect y={120} width={460} height={90} fill="#64748b" /><ellipse cx={170} cy={156} rx={74 * k + 10} ry={13} fill="#7dd3fc" /><ellipse cx={320} cy={140} rx={44 * k + 6} ry={8} fill="#7dd3fc" /><Says y={60}>a wet road</Says></Board> },
    { name: 'I think it', say: '“It rained.” That is a guess. Maybe a water truck came!', draw: (k) => <Board light>{cloud(150, 70)}<Txt x={230} y={86} size={34}>?</Txt><g opacity={ease(k, 0.4, 0.8)} transform="translate(326 78)"><rect x={-44} y={-24} width={60} height={40} rx={16} fill="#38bdf8" /><path d="M18 -16H36L46 0V16H18Z" fill="#f59e0b" /><circle cx={-24} cy={20} r={9} fill="#1f2937" /><circle cx={28} cy={20} r={9} fill="#1f2937" /></g><Says y={150}>only a guess</Says></Board> },
  ] },
  test: { kind: 'meet', todo: 'Can we test a guess?', items: [
    { name: 'Yes', say: 'The lamp is dark. “The bulb is broken!” Put in a new bulb and look. That is a test.', draw: (k) => <Board light>{bulb(k > 0.6 ? 1 : 0)}<Says y={176}>{k > 0.6 ? 'new bulb: light!' : 'old bulb: dark'}</Says></Board> },
    { name: 'No', say: '“The lamp is sad.” Nobody can check that. No test!', draw: () => <Board light>{bulb(0)}<path d="M218 90Q230 78 242 90M221 74v5M239 74v5" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" /><Says y={176}>how will you check?</Says></Board> },
  ] },
  graph: { kind: 'meet', todo: 'What is a graph?', items: [
    { name: 'A graph', say: 'High line: much. Low line: little. Here a mango grows heavy, day after day.', draw: (k) => <Board light><path d="M110 30V160H370" stroke="#334155" strokeWidth="5" fill="none" /><path d="M116 150Q220 140 270 90T360 44" stroke="#16a34a" strokeWidth="7" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} /><Txt x={80} y={44} size={15}>heavy</Txt><Txt x={80} y={158} size={15}>light</Txt><Txt x={240} y={184} size={15}>days ➜</Txt></Board> },
  ] },
} satisfies Record<string, MeetPart>
