import type { Meets } from '../../game/Meet'
import { Atom, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Bend, Brain, Inside } from './art'

const wire = (from: string, to: string, c: string, t: number) => <Inside><Way d="M110 100H350" c={c} w={9} /><circle cx={mix(110, 350, (t * 0.6) % 1)} cy={100} r={11} fill="#fde047" /><Says x={80} y={60} w={110}>{from}</Says><Says x={370} y={60} w={110}>{to}</Says></Inside>
const body = (y: number, c: string, name: string, k: number, t: number) => <Inside><circle cx={230} cy={26} r={24} fill="#6d5bb0" /><path d="M170 210V80Q170 54 200 54H260Q290 54 290 80V210Z" fill="#6d5bb0" /><circle cx={230} cy={y} r={13} fill={c} stroke="#fff" strokeWidth="3" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={230 + Math.cos(i * 1.3) * 46 * k} cy={y + Math.sin(i * 1.3 + t) * 40 * k} r={5} fill={c} />)}<Says x={380} y={y} w={120}>{name}</Says></Inside>
export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'Who is on the way? Tap!', items: [
    { name: 'Receptor', say: 'A receptor in the skin feels: hot!', draw: (k, t) => <Inside><rect y={130} width={460} height={134} fill="#c98a55" /><circle cx={230} cy={150} r={12 + k * 5} fill="#fde047" /><Way d={`M200 ${100 - Math.sin(t * 4) * 5}q-9 -12 0 -24M230 100q-9 -12 0 -24M260 ${100 + Math.sin(t * 4) * 5}q-9 -12 0 -24`} c="#fb923c" /><Says x={350} y={60} w={150}>feels the heat</Says></Inside> },
    { name: 'Sensory nerve', say: 'A sensory nerve carries the message from the skin inwards.', draw: (_k, t) => wire('skin', 'spinal cord', '#38bdf8', t) },
    { name: 'Spinal cord', say: 'The spinal cord is the thick bundle of nerves inside your backbone.', draw: (k) => <Inside><rect x={206} y={0} width={48} height={210} fill="#fde8d0" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={212} y={8 + i * 40} width={36} height={26} rx={6} fill="#fff" stroke="#c9a27a" strokeWidth="2" />)}<Way d="M230 0V210" c="#fbbf24" w={4 + k * 6} /></Inside> },
    { name: 'Motor nerve', say: 'A motor nerve carries the order out to the muscle.', draw: (_k, t) => wire('spinal cord', 'muscle', '#fb923c', t) },
  ] },
  '3.1.1': { kind: 'meet', todo: 'Meet three parts of the brain. Tap!', items: [
    { name: 'Cerebrum', say: 'Cerebrum: the biggest part. It thinks, feels and remembers.', draw: () => <Inside><Brain on={2} /></Inside> },
    { name: 'Cerebellum', say: 'Cerebellum: small, at the back. It keeps your balance.', draw: () => <Inside><Brain on={0} /></Inside> },
    { name: 'Medulla', say: 'Medulla: the stem. It keeps breath and heartbeat going, even while you sleep.', draw: () => <Inside><Brain on={1} /></Inside> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'A plant has messengers, too. Tap!', items: [
    { name: 'Plant hormone', say: 'A hormone is a messenger. It tells the cells of the plant what to do.', draw: (k, t) => <Inside>{[0, 1, 2].map((i) => <rect key={i} x={120 + i * 76} y={70} width={68} height={70} rx={10} fill="#4ade80" stroke="#166534" strokeWidth="4" />)}{[0, 1, 2].map((i) => <circle key={i} cx={mix(90, 154 + i * 76, k)} cy={105 + Math.sin(t * 3 + i) * 8} r={9} fill="#f472b6" />)}</Inside> },
    { name: 'Auxin', say: 'The hormone auxin makes cells grow longer.', draw: (k) => <Inside><rect x={196} y={mix(110, 50, k)} width={68} height={mix(60, 120, k)} rx={10} fill="#4ade80" stroke="#166534" strokeWidth="4" />{[0, 1, 2].map((i) => <circle key={i} cx={214 + i * 16} cy={140} r={7} fill="#f472b6" />)}</Inside> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'Two more messengers. Tap!', items: [
    { name: 'Growth hormones', say: 'Auxin, gibberellin and cytokinin all say: grow!', draw: (k) => <Bend lamp={1} k={k * 0.2} /> },
    { name: 'Abscisic acid', say: 'Abscisic acid says: stop growing, and close the small mouths of the leaf.', draw: (k) => <Inside>{[130, 230, 330].map((x) => <g key={x}><ellipse cx={x} cy={100} rx={mix(15, 2, k)} ry={34} fill="#052e16" /><path d={`M${x - mix(15, 2, k)} 62Q${x - 40} 100 ${x - mix(15, 2, k)} 138M${x + mix(15, 2, k)} 62Q${x + 40} 100 ${x + mix(15, 2, k)} 138`} stroke="#4ade80" strokeWidth="11" fill="none" /></g>)}</Inside> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Meet three messengers in the blood. Tap!', items: [
    { name: 'Adrenaline', say: 'Adrenaline: for danger. It makes the heart fast and the muscles ready.', draw: (k, t) => body(130, '#ef4444', 'danger!', k, t) },
    { name: 'Insulin', say: 'Insulin: from the pancreas. It moves sugar out of the blood into the cells.', draw: (k, t) => body(120, '#38bdf8', 'less sugar', k, t) },
    { name: 'Thyroxin', say: 'Thyroxin: from the thyroid in the neck. It sets how fast your body works. It is built with iodine.', draw: (k, t) => <g>{body(58, '#a3e635', 'needs iodine', k, t)}<Atom x={80} y={58} r={20} c="#7c3aed" a="I" /></g> },
  ] },
}
