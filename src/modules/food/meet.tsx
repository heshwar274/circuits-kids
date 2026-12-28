import { Txt } from '../kit'
import { Board, Says } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Food } from '../art/Food'

// 👋 What Class 6 Chapter 3 asks is met first: protein, the helpers in food, fibre.
export const MEETS = {
  protein: { kind: 'meet', todo: 'What is protein?', items: [
    { name: 'Muscle', say: 'A muscle is made of thin threads. It moves your arm.', draw: () => <Board light><g transform="translate(230 96)">{[-24, -12, 0, 12, 24].map((y) => <path key={y} d={`M-120 ${y}H120`} stroke="#d64a55" strokeWidth="10" strokeLinecap="round" />)}</g><Says y={170}>a muscle, very near</Says></Board> },
    { name: 'Protein', say: 'Protein is in some foods. The body builds muscles with it, like bricks.', draw: (k) => <Board light>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => k * 9 > i && <rect key={i} x={134 + (i % 3) * 66} y={120 - Math.floor(i / 3) * 34} width={62} height={30} rx={5} fill="#8b5cf6" />)}<Says y={180}>bricks for the body</Says></Board> },
  ] },
  helpers: { kind: 'meet', todo: 'Small helpers in food. Meet four!', items: [
    { name: 'Vitamin A', say: 'Carrots have vitamin A. It is good for the eyes.', draw: () => <Board light><ellipse cx={230} cy={146} rx={96} ry={16} fill="#fff" /><Food id="carrot" x={230} y={136} s={2.2} /></Board> },
    { name: 'Vitamin C', say: 'Amla has vitamin C. It is good for the gums, around your teeth.', draw: () => <Board light><ellipse cx={230} cy={146} rx={96} ry={16} fill="#fff" /><Food id="amla" x={230} y={136} s={2.2} /></Board> },
    { name: 'Iron', say: 'Green leaves have iron. The blood needs it.', draw: () => <Board light><ellipse cx={230} cy={146} rx={96} ry={16} fill="#fff" /><Food id="leaves" x={230} y={136} s={2.2} /></Board> },
    { name: 'Calcium', say: 'Milk has calcium. It makes bones hard.', draw: () => <Board light><ellipse cx={230} cy={146} rx={96} ry={16} fill="#fff" /><Food id="milk" x={230} y={136} s={2.2} /></Board> },
  ] },
  fibre: { kind: 'meet', todo: 'What is fibre?', items: [
    { name: 'Fibre', say: 'Pull a bean apart. You see thin threads. That is fibre!', draw: (k) => <Board light><path d={`M${190 - 30 * k} 96Q140 60 90 96Q140 130 ${190 - 30 * k} 96Z`} fill="#4ea62b" /><path d={`M${270 + 30 * k} 96Q320 60 370 96Q320 130 ${270 + 30 * k} 96Z`} fill="#4ea62b" />{[-14, -6, 2, 10].map((y) => <path key={y} d={`M${186 - 30 * k} ${96 + y}H${274 + 30 * k}`} stroke="#b9dc8c" strokeWidth="3" />)}<Says y={170}>threads of a plant</Says></Board> },
    { name: 'Where?', say: 'Plants have fibre. Cola has none.', draw: () => <Board light><Food id="orange" x={150} y={116} s={1.8} /><Food id="cola" x={310} y={116} s={1.8} /><Txt x={150} y={176} size={20} fill="#15803d">fibre</Txt><Txt x={310} y={176} size={20} fill="#be123c">none</Txt></Board> },
  ] },
} satisfies Record<string, MeetPart>
