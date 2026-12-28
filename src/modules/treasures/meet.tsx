import { mix } from '../game/ease'
import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Mill, Panel } from './parts'

// 👋 What Class 6 Chapter 11 asks is met first: the water under the ground, petrol, power from coal, sun and wind.
export const MEETS = {
  ground: { kind: 'meet', todo: 'What is under the ground?', items: [
    { name: 'Groundwater', say: 'Deep under our feet there is water between the stones and the sand.', draw: (k) => <Board light><rect y={50} width={460} height={160} fill="#8a5a33" /><rect y={40} width={460} height={14} fill="#4ea62b" /><rect y={130} width={460} height={80} fill="#38bdf8" opacity={0.3 + 0.5 * k} />{[60, 130, 210, 290, 370, 430].map((x, i) => <circle key={x} cx={x} cy={150 + (i % 2) * 26} r={12} fill="#6b4423" />)}</Board> },
  ] },
  fuel: { kind: 'meet', todo: 'What burns for us?', items: [
    { name: 'Power station', say: 'It burns coal and makes electricity for our lamps and fans.', draw: (k, t) => <Board light><rect x={150} y={80} width={110} height={86} fill="#94a3b8" /><rect x={170} y={30} width={26} height={54} fill="#c2410c" />{[0, 1, 2].map((i) => <circle key={i} cx={184 + ((t * 14 + i * 18) % 54)} cy={24 - ((t * 5 + i * 6) % 18)} r={9} fill="#64748b" opacity="0.5" />)}<path d="M260 110H340" stroke="#334155" strokeWidth="4" /><circle cx={360} cy={110} r={20} fill={k > 0.5 ? '#fde047' : '#e2e8f0'} stroke="#64748b" strokeWidth="3" /></Board> },
    { name: 'Oil', say: 'Deep in the rock there is black oil. We pump it up and make petrol from it.', draw: (k) => <Board light><rect y={60} width={460} height={150} fill="#a8764a" /><ellipse cx={230} cy={168} rx={110} ry={24} fill="#111827" /><rect x={224} y={40} width={12} height={130} fill="#cbd5e1" /><rect x={226} y={mix(168, 40, k)} width={8} height={mix(0, 128, k)} fill="#111827" /></Board> },
  ] },
  power: { kind: 'meet', todo: 'Two machines make electricity', items: [
    { name: 'Solar panel', say: 'It turns sunlight into electricity.', draw: (k) => <Board light><circle cx={120} cy={50} r={26} fill="#facc15" /><path d={`M146 64L${mix(146, 218, k)} ${mix(64, 110, k)}`} stroke="#facc15" strokeWidth="7" strokeLinecap="round" /><Panel x={260} y={130} s={2} /></Board> },
    { name: 'Windmill', say: 'The wind turns it, and it makes electricity.', draw: (_k, t) => <Board light><rect width={460} height={210} fill="#3b82c4" /><rect y={184} width={460} height={26} fill="#4ea62b" /><Mill x={230} y={190} s={1.1} turn={t * 90} />{[50, 90].map((y) => <path key={y} d={`M${((t * 90 + y) % 180) - 20} ${y}q18 -10 36 0t36 0`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />)}</Board> },
  ] },
} satisfies Record<string, MeetPart>
