import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { EyeCut } from './art'

const spot = (x: number, y: number, r: number, k: number) => <circle cx={x} cy={y} r={r} fill="none" stroke="#fde047" strokeWidth={3 + 4 * k} />
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Meet the parts of the eye. Tap!', items: [
    { name: 'Pupil', say: 'The pupil is the black hole in the coloured ring. Light comes in here.', draw: (k) => <EyeCut k={k}>{spot(150, 104, 24, k)}</EyeCut> },
    { name: 'Lens', say: 'Behind it sits the eye lens. It is soft and clear, and it bends the light.', draw: (k) => <EyeCut k={k}>{spot(172, 104, 46, k)}</EyeCut> },
    { name: 'Retina', say: 'The retina is the screen at the back. It feels the light.', draw: (k) => <EyeCut k={k}>{spot(326, 104, 40, k)}</EyeCut> },
    { name: 'Optic nerve', say: 'The optic nerve carries the picture to the brain.', draw: (k) => <EyeCut k={k}>{spot(400, 138, 34, k)}</EyeCut> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Who changes the shape of the lens? Tap!', items: [
    { name: 'Ciliary muscles', say: 'Small muscles hold the eye lens like a ring: the ciliary muscles. They can make it thick or thin.', draw: (k, t) => { const f = 18 + 16 * (0.5 + Math.sin(t * 2) / 2) * k; return <Board><path d={`M230 40Q${230 + f} 104 230 168Q${230 - f} 104 230 40Z`} fill="#7dd3fc" stroke="#38bdf8" strokeWidth="4" />{[36, 172].map((y) => <rect key={y} x={204} y={y - 10} width={52} height={20} rx={8} fill="#b45309" />)}<Says x={360} y={104} w={130}>thick and thin</Says></Board> } },
  ] },
  '3.2.1': { kind: 'meet', todo: 'Two things for the right glasses. Tap!', items: [
    { name: 'Far point', say: 'The far point is the farthest place where an eye still sees sharply. For a healthy eye it is as far as the stars.', draw: (k) => <Board light><ellipse cx={60} cy={100} rx={36} ry={22} fill="#fff" stroke="#334155" strokeWidth="4" /><circle cx={70} cy={100} r={12} fill="#7c4a1e" /><Way d={`M110 100H${mix(110, 400, k)}`} c="#2563eb" /><Txt x={420} y={108} size={30}>★</Txt></Board> },
    { name: 'P in dioptres', say: 'Power P is 1 divided by the focal length in metres. The unit is dioptre, D.', draw: (k) => <Board light><Txt x={230} y={90} size={44}>P = 1 ÷ f</Txt>{k > 0.4 && <Says y={150} w={260}>f = 1 m gives 1 D</Says>}</Board> },
    { name: 'Plus or minus', say: 'Plus is for a lens that collects light. Minus is for a lens that spreads it.', draw: (k) => <Board>{[[120, 1], [330, -1]].map(([x, q]) => <g key={x}>{[-30, 30].map((d) => <Way key={d} d={`M${x - 80} ${96 + d}H${x}L${mix(x, x + 80, k)} ${mix(96 + d, q > 0 ? 96 + d * 0.1 : 96 + d * 1.8, k)}`} w={4} />)}<path d={q > 0 ? `M${x} 46Q${x + 24} 96 ${x} 146Q${x - 24} 96 ${x} 46Z` : `M${x - 15} 46H${x + 15}Q${x} 96 ${x + 15} 146H${x - 15}Q${x} 96 ${x - 15} 46Z`} fill="#7dd3fc" fillOpacity="0.7" stroke="#38bdf8" strokeWidth="3" /><Txt x={x} y={186} size={34} fill="#fff">{q > 0 ? '+' : '−'}</Txt></g>)}</Board> },
  ] },
}
