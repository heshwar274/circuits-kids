import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'

const mirror = <rect x={110} y={170} width={240} height={12} fill="#bfdbfe" />
const lens = (x: number, fat: number) => <path d={`M${x} 34Q${x + fat} 100 ${x} 166Q${x - fat} 100 ${x} 34Z`} fill="#7dd3fc" fillOpacity="0.7" stroke="#38bdf8" strokeWidth="3" />
const bundle = (fat: number, f: number, k: number, label: string) => <Board><path d="M20 100H440" stroke="#64748b" strokeDasharray="6 6" />{[-44, -20, 20, 44].map((d) => <Way key={d} d={`M30 ${100 + d}H160L${mix(160, 160 + f, k)} ${mix(100 + d, 100, k)}`} w={4} />)}{lens(160, fat)}{k > 0.9 && <><circle cx={160 + f} cy={100} r={8} fill="#ef4444" /><Txt x={160 + f} y={134} size={20} fill="#fff">F</Txt></>}<Says y={188}>{label}</Says></Board>
const marks = (k: number, two: boolean) => <Board><path d="M20 100H440" stroke="#64748b" strokeDasharray="6 6" />{lens(230, 26)}{[-1, 1].map((d) => <g key={d}><circle cx={230 + d * 70} cy={100} r={7} fill="#facc15" /><Txt x={230 + d * 70} y={130} size={20} fill="#fff">F</Txt>{two && <g opacity={k}><circle cx={230 + d * 140} cy={100} r={7} fill="#4ade80" /><Txt x={230 + d * 140} y={130} size={20} fill="#fff">2F</Txt></g>}</g>)}</Board>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Three lines at a mirror. Tap!', items: [
    { name: 'Normal', say: 'The normal is a helping line. It stands straight up on the mirror, at a right angle.', draw: (k) => <Board>{mirror}<path d={`M230 170V${mix(170, 30, k)}`} stroke="#fff" strokeWidth="4" strokeDasharray="9 7" /><path d="M230 154H246V170" stroke="#fff" strokeWidth="2" fill="none" /></Board> },
    { name: 'Incidence', say: 'The angle between the incoming ray and the normal is the angle of incidence.', draw: (k) => <Board>{mirror}<path d="M230 170V30" stroke="#fff" strokeWidth="4" strokeDasharray="9 7" /><Way d={`M110 50L${mix(110, 230, k)} ${mix(50, 170, k)}`} />{k > 0.8 && <path d="M230 110A60 60 0 0 0 188 128" stroke="#ef4444" strokeWidth="6" fill="none" />}</Board> },
    { name: 'Reflection', say: 'The angle between the outgoing ray and the normal is the angle of reflection.', draw: (k) => <Board>{mirror}<path d="M230 170V30" stroke="#fff" strokeWidth="4" strokeDasharray="9 7" /><Way d={`M230 170L${mix(230, 320, k)} ${mix(170, 40, k)}`} />{k > 0.4 && <path d="M230 110A60 60 0 0 1 264 121" stroke="#4ade80" strokeWidth="6" fill="none" />}</Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'Two words about the hollow mirror. Tap!', items: [
    { name: 'R', say: 'The mirror is a piece of a ball. R is the radius: from the middle C of the ball to the mirror.', draw: (k) => <Board><circle cx={270} cy={104} r={90} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="7 7" /><path d="M200 48A90 90 0 0 0 200 160" stroke="#bfdbfe" strokeWidth="12" fill="none" /><circle cx={270} cy={104} r={7} fill="#facc15" /><Txt x={284} y={128} size={20} fill="#fff">C</Txt><Way d={`M270 104H${mix(270, 184, k)}`} c="#4ade80" /><Txt x={228} y={94} size={20} fill="#4ade80">R</Txt></Board> },
    { name: 'Parallel', say: 'Parallel rays run side by side. They never meet and never spread: a strong beam.', draw: (k) => <Board>{[60, 90, 120, 150].map((y) => <Way key={y} d={`M40 ${y}H${mix(40, 420, k)}`} />)}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'The marks on the bench. Tap!', items: [
    { name: 'F', say: 'F is the focus: parallel rays meet there behind the lens.', draw: (k) => bundle(26, 110, k, 'the focus F') },
    { name: '2F', say: '2F is twice as far from the lens as F. Both marks are on both sides.', draw: (k) => marks(k, true) },
    { name: 'Real image', say: 'A real image can be caught on a wall or a paper. A virtual one can only be seen by looking into the glass.', draw: (k) => <Board><path d="M60 150V96" stroke="#fff" strokeWidth="14" /><path d="M60 90Q48 76 60 56Q72 76 60 90Z" fill="#fb923c" />{lens(220, 24)}<rect x={390} y={30} width={14} height={150} fill="#e2e8f0" /><g opacity={k} transform="translate(382 100) rotate(180)"><path d="M0 30V-14" stroke="#fff" strokeWidth="11" /><path d="M0 -18Q-9 -30 0 -46Q9 -30 0 -18Z" fill="#fb923c" /></g></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What does “+2 D” on a lens mean? Tap!', items: [
    { name: 'A weak lens', say: 'A thin lens bends light a little. Its focus is far away: little power.', draw: (k) => bundle(12, 230, k, 'little power') },
    { name: 'A strong lens', say: 'A thick lens bends light a lot. Its focus is near: much power.', draw: (k) => bundle(44, 80, k, 'much power') },
    { name: 'D: dioptre', say: 'We measure the power in dioptres, D. A lens of 1 D has its focus at 1 metre.', draw: (k) => bundle(14, 250, k, '1 D: 1 metre') },
  ] },
}
