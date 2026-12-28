import type { Meets } from '../../game/Meet'
import { Atom, Board, Glass, Paper, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'

const [RED, BLUE] = ['#ef4444', '#3b82f6']
const strips = (red: string, blue: string, k: number) => <g><Paper x={310} y={156} from={RED} to={red} k={k} name="red strip" /><Paper x={390} y={156} from={BLUE} to={blue} k={k} name="blue strip" /></g>
const wave = (k: number, c: string, a: string, t: number) => <g>{[0, 1, 2, 3].map((i) => <Atom key={i} x={mix(230, 90 + i * 94, k)} y={90 + Math.sin(t * 2 + i) * 16} r={24} c={c} a={a} />)}</g>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'First test three things you know. Tap each one!', items: [
    { name: 'Acid: lemon juice', say: 'Lemon juice is sour: it is an acid. An acid turns the BLUE strip red.', draw: (k) => <Board light><ellipse cx={130} cy={110} rx={62} ry={44} fill="#fde047" stroke="#ca8a04" strokeWidth="4" />{strips(RED, RED, k)}</Board> },
    { name: 'Base: soap water', say: 'Soap water feels slippery: it is a base. A base turns the RED strip blue.', draw: (k, t) => <Board light><rect x={76} y={96} width={108} height={56} rx={14} fill="#f9a8d4" stroke="#db2777" strokeWidth="3" />{[0, 1, 2].map((i) => <circle key={i} cx={100 + i * 30} cy={84 - Math.sin(t * 2 + i) * 6} r={12} fill="#fff" stroke="#bae6fd" strokeWidth="2" />)}{strips(BLUE, BLUE, k)}</Board> },
    { name: 'Neutral: pure water', say: 'Pure water is neither acid nor base. It is neutral: no strip changes.', draw: (k) => <Board light><Glass x={130} y={170} />{strips(RED, BLUE, k)}</Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What moves in the glass? Meet the tiny ones!', items: [
    { name: 'Ion', say: 'An ion is an atom, or a group of atoms, with an electric charge: plus or minus.', draw: (k, t) => <Board><Atom x={mix(230, 130, k)} y={100 + Math.sin(t * 2) * 6} r={38} c="#ef4444" a="+" /><Atom x={mix(230, 330, k)} y={100 - Math.sin(t * 2) * 6} r={38} c="#2563eb" a="−" /></Board> },
    { name: 'H⁺', say: 'H plus: a hydrogen ion. All acids give it to the water.', draw: (k, t) => <Board>{wave(k, '#ef4444', 'H⁺', t)}<Says>from acids</Says></Board> },
    { name: 'OH⁻', say: 'OH minus: a hydroxide ion. Bases give it to the water.', draw: (k, t) => <Board>{wave(k, '#2563eb', 'OH⁻', t)}<Says>from bases</Says></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What does “a salt” mean in chemistry? Tap!', items: [
    { name: 'A salt', say: 'When an acid and a base meet, a salt and water are made. Kitchen salt is only one of many.', draw: (k) => <Board light><Atom x={mix(90, 190, k)} y={96} r={44} c={RED} /><Txt x={mix(90, 190, k)} y={102} size={20} fill="#fff">acid</Txt><Atom x={mix(370, 270, k)} y={96} r={44} c={BLUE} /><Txt x={mix(370, 270, k)} y={102} size={20} fill="#fff">base</Txt>{k > 0.7 && <Says>salt + water</Says>}</Board> },
    { name: 'Gypsum', say: 'Gypsum is a soft white stone from the ground. Heated gently, it becomes a white powder.', draw: (k) => <Board light><path d="M110 170L140 96L210 80L250 130L236 170Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" opacity={1 - k * 0.5} />{k > 0.3 && <path d={`M280 170Q340 ${170 - 90 * k} 400 170Z`} fill="#fff" stroke="#94a3b8" strokeWidth="3" />}</Board> },
  ] },
}
