import type { Meets } from '../../game/Meet'
import { Atom, Board, Glass, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Still } from './art'

const dots = (n: number, x: number, y: number, w: number, h: number, c: string, r: number, t = 0) => Array.from({ length: n }, (_, i) => <circle key={i} cx={x + ((i * 37) % 100) / 100 * w} cy={y + ((i * 61) % 100) / 100 * h + Math.sin(t * 2 + i) * 2} r={r} fill={c} />)
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Two kinds of mixtures. Tap!', items: [
    { name: 'Homogeneous', say: 'Homogeneous: it looks the same everywhere. You cannot see any parts.', draw: () => <Board light><circle cx={230} cy={92} r={76} fill="#bae6fd" stroke="#334155" strokeWidth="6" /><Says>the same everywhere</Says></Board> },
    { name: 'Heterogeneous', say: 'Heterogeneous: you can see different parts, sometimes only with a microscope.', draw: (_k, t) => <Board light><circle cx={230} cy={92} r={76} fill="#bae6fd" stroke="#334155" strokeWidth="6" />{dots(16, 182, 44, 96, 96, '#92400e', 6, t)}<Says>you see parts</Says></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'What does 10% mean? Tap!', items: [
    { name: 'Solution', say: 'Sugar dissolved in water is a solution. The sugar is the solute, the water is the solvent.', draw: (k, t) => <Board light><Glass x={230} y={170} w={130} h={130} /><g opacity={1 - k * 0.8}>{dots(12, 176, 100, 104, 60, '#fff', 7, t)}</g><Says x={380} y={60} w={130}>sugar + water</Says></Board> },
    { name: '10%', say: '10% means: 10 grams of sugar in 100 grams of the WHOLE solution.', draw: (k) => <Board light>{Array.from({ length: 100 }, (_, i) => <rect key={i} x={130 + (i % 20) * 10} y={50 + Math.floor(i / 20) * 20} width={8} height={18} fill={i < 10 && k > i / 11 ? '#db2777' : '#93c5fd'} />)}<Says>10 of 100</Says></Board> },
  ] },
  '1.2.2': { kind: 'meet', todo: 'One word. Tap!', items: [
    { name: 'Saturated', say: 'When no more sugar can dissolve, it stays on the bottom. The solution is saturated: full.', draw: (k, t) => <Board light><Glass x={230} y={170} w={130} h={130} />{dots(Math.round(4 + k * 18), 172, 156, 112, 10, '#fff', 6, t * 0)}</Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Two liquids, two boiling points. Tap!', items: [
    { name: 'Boiling point', say: 'Each liquid boils at its own temperature. Water boils at 100 degrees. The thinner already at 56.', draw: (k) => <Board light><rect x={218} y={20} width={24} height={150} rx={12} fill="#fff" stroke="#334155" strokeWidth="3" /><rect x={223} y={mix(160, 40, k)} width={14} height={mix(5, 125, k)} fill="#dc2626" /><Way d="M246 97H280M246 40H280" c="#334155" w={3} /><Says x={350} y={97} w={130}>56 °C thinner</Says><Says x={350} y={40} w={130}>100 °C water</Says></Board> },
    { name: 'Distillation', say: 'Heat the mixture. What boils first goes over as vapour, and becomes liquid again in the cold pipe.', draw: (k, t) => <Board light><Still k={k} t={t} hot /></Board>, },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Three new tricks to separate things. Tap!', items: [
    { name: 'Separating funnel', say: 'The denser liquid lies below. Open the tap: it runs out first.', draw: (k) => <Board light><path d="M170 24H290L240 130V150H220V130Z" fill="#fff" stroke="#334155" strokeWidth="4" /><path d={`M${mix(178, 184, k)} ${mix(40, 56, k)}H${mix(282, 276, k)}L${mix(262, 242, k)} ${mix(84, 126, k)}H${mix(198, 218, k)}Z`} fill="#fbbf24" /><path d={`M${mix(198, 218, k)} ${mix(84, 126, k)}H${mix(262, 242, k)}L240 130V148H220V130Z`} fill="#38bdf8" /><rect x={196} y={mix(196, 176, k)} width={68} height={mix(6, 26, k)} fill="#38bdf8" /><path d="M194 162V204H266V162" stroke="#334155" strokeWidth="4" fill="none" /><rect x={206} y={136} width={48} height={7} rx={3} fill="#dc2626" /></Board> },
    { name: 'Sublimation', say: 'Some solids, such as camphor, turn into vapour when warmed, without becoming liquid. That is sublimation.', draw: (k, t) => <Board light><ellipse cx={230} cy={150} rx={mix(50, 24, k)} ry={mix(18, 8, k)} fill="#fff" stroke="#94a3b8" strokeWidth="3" /><path d="M150 166H310" stroke="#334155" strokeWidth="6" />{[0, 1, 2].map((i) => <Way key={i} d={`M${206 + i * 24} ${126 - ((t * 24 + i * 20) % 70)}q-9 -12 0 -24`} c="#94a3b8" w={5} />)}{[0, 1, 2].map((i) => <path key={i} d={`M${206 + i * 24} 198q-9 -14 0 -26q9 12 0 26Z`} fill="#f97316" />)}</Board> },
    { name: 'Centrifuge', say: 'A centrifuge spins a tube very fast. Heavy parts are pressed to the bottom.', draw: (k, t) => <Board light><g transform={`rotate(${t * 400} 130 100)`}><path d="M60 100H200" stroke="#64748b" strokeWidth="12" /><rect x={44} y={86} width={34} height={28} rx={8} fill="#fca5a5" /><rect x={182} y={86} width={34} height={28} rx={8} fill="#fca5a5" /></g><circle cx={130} cy={100} r={12} fill="#334155" /><rect x={300} y={30} width={56} height={136} rx={26} fill="#fde68a" stroke="#334155" strokeWidth="4" />{Array.from({ length: 12 }, (_, i) => <Atom key={i} x={314 + (i % 3) * 14} y={mix(46 + i * 8, 126 + Math.floor(i / 3) * 9, k)} r={6} c="#dc2626" />)}</Board> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'What does a beam of light do in a liquid? Tap!', items: [
    { name: 'It goes through', say: 'In a true solution the particles are very tiny. The light goes straight through: from the side you see no beam.', draw: (k) => <Board><rect x={170} y={36} width={130} height={126} fill="#7dd3fc" opacity="0.5" /><Way d={`M30 100H${mix(30, 170, Math.min(1, k * 2))}`} c="#ef4444" />{k > 0.6 && <Way d="M300 100H430" c="#ef4444" />}<Says>no beam in the glass</Says></Board> },
    { name: 'It is scattered', say: 'Bigger particles throw the light to all sides: it is scattered. Now you see the beam.', draw: (k, t) => <Board><rect x={170} y={36} width={130} height={126} fill="#e2e8f0" opacity="0.4" /><Way d={`M30 100H${mix(30, 430, k)}`} c="#ef4444" />{k > 0.5 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${186 + i * 32} 100l${i % 2 ? 14 : -10} ${i % 2 ? -36 : 38}`} stroke="#fca5a5" strokeWidth="3" strokeDasharray="6 5" strokeDashoffset={-t * 30} />)}</Board> },
  ] },
}
