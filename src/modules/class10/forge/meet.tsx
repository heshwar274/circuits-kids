import type { Meets } from '../../game/Meet'
import { Atom, Battery, Board, Paper, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Atom as Shells } from '../../class9/atom/art'
import { Ore } from './art'

const plate = (x: number, sign: string, c: string) => <g><rect x={x - 12} y={70} width={24} height={104} fill="#c2602a" /><Atom x={x} y={52} r={17} c={c} a={sign} /></g>
const cell = (k: number, t: number, to: 1 | -1) => <Board><rect x={90} y={86} width={280} height={106} rx={8} fill="#2563eb" opacity="0.45" /><Way d="M130 70V24H330V70" c="#fbbf24" w={5} /><Battery x={230} y={36} />{plate(130, '+', '#ef4444')}{plate(330, '−', '#2563eb')}{to > 0 ? [0, 1, 2].map((i) => <Atom key={i} x={mix(160, 306, (t * 0.35 + i / 3) % 1)} y={112 + i * 28} r={12} c="#fb923c" a="+" />) : <rect x={118} y={70} width={24} height={104} fill="none" stroke="#fde047" strokeWidth={6 * k} />}</Board>
export const MEETS: Meets = {
  '2.2.1': { kind: 'meet', todo: 'Do you remember the test strips? Tap!', items: [
    { name: 'Oxide', say: 'When something burns, it takes up oxygen. What is made is called an oxide.', draw: (k) => <Board><Atom x={200} y={96} r={36} c="#94a3b8" /><Atom x={mix(420, 262, k)} y={96} r={26} c="#ef4444" a="O" /><Says>an oxide</Says></Board> },
    { name: 'Acidic', say: 'Something acidic turns the blue strip red.', draw: (k) => <Board light><Paper x={230} y={160} from="#3b82f6" to="#ef4444" k={k} name="blue strip" /></Board> },
    { name: 'Basic', say: 'Something basic turns the red strip blue.', draw: (k) => <Board light><Paper x={230} y={160} from="#ef4444" to="#3b82f6" k={k} name="red strip" /></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What do 2, 8, 1 mean? Look at the rings!', items: [
    { name: '2, 8, 1', say: 'Electrons go round in rings called shells. Sodium: 2 inside, then 8, and one alone outside.', draw: (_k, t) => <Board><Shells x={230} y={104} sh={[2, 8, 1]} p={11} n={12} t={t} s={1.05} gap={23} r0={28} /></Board> },
    { name: 'A full shell', say: 'With 8 electrons outside an atom is content. It does not look for partners any more.', draw: (_k, t) => <Board><Shells x={230} y={104} sh={[2, 8]} p={10} n={10} t={t} s={1.05} gap={23} r0={28} /><Says>8 outside: content</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Not every ore is the same. Tap both!', items: [
    { name: 'Carbonate ore', say: 'In a carbonate ore the metal holds carbon dioxide. It goes away by heat alone.', draw: (k) => <Board><Ore x={160} y={130} s={1.6} c="#cbd5e1" />{[0, 1, 2].map((i) => <Atom key={i} x={mix(180, 300 + i * 46, k)} y={mix(120, 50 + i * 26, k)} r={22} c="#475569" a="CO₂" />)}</Board> },
    { name: 'Sulphide ore', say: 'In a sulphide ore the metal holds sulphur. The sulphur must burn, and burning needs air.', draw: (k) => <Board><Ore x={160} y={130} s={1.6} c="#a8a29e" />{[0, 1, 2].map((i) => <Atom key={i} x={mix(180, 300 + i * 46, k)} y={mix(120, 50 + i * 26, k)} r={20} c="#ca8a04" a="S" />)}</Board> },
  ] },
  '5.2.2': { kind: 'meet', todo: 'Two plates in the bath, joined to a battery. Tap!', items: [
    { name: 'Anode (+)', say: 'The plate at the plus side of the battery is the anode.', draw: (k, t) => cell(k, t, -1) },
    { name: 'Cathode (−)', say: 'The plate at the minus side is the cathode. Plus and minus attract each other: plus ions swim to it.', draw: (k, t) => cell(k, t, 1) },
  ] },
}
