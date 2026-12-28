import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { Bottle, Lemon, Slip, Soap } from './art'
import { COLOR as C } from './cast'

export const MEETS: Meets = {
  '1.2.1': { kind: 'meet', todo: 'Three words for liquids. Tap!', items: [
    { name: 'Acid', say: 'Sour things like lemon and vinegar are acids.', draw: () => <Board light><Lemon x={230} y={92} s={1.8} /><Says>acid: sour</Says></Board> },
    { name: 'Base', say: 'Soap water is a base. Bases feel slippery.', draw: () => <Board light><Soap x={230} y={98} s={1.7} /><Says>base: slippery</Says></Board> },
    { name: 'Neutral', say: 'Pure water is no acid and no base. It is neutral.', draw: () => <Board light><Bottle x={230} y={154} c="#7dd3fc" s={1.4} /><Says>neutral</Says></Board> },
    { name: 'Litmus', say: 'Litmus is a paper that can change its colour. It comes in blue and in red.', draw: () => <Board light><g transform="translate(190 146) scale(1.5)"><Slip x={0} y={0} c={C.blue} /></g><g transform="translate(270 146) scale(1.5)"><Slip x={0} y={0} c={C.litmusRed} /></g></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Two things that farmers use. Tap!', items: [
    { name: 'Slaked lime', say: 'Slaked lime is a white powder. It is a base.', draw: () => <Board light><path d="M140 146Q230 30 320 146Z" fill="#fff" stroke="#94a3b8" strokeWidth="4" /><Says>a base</Says></Board> },
    { name: 'Compost', say: 'Compost is made of rotten leaves. It gives acids to the soil.', draw: () => <Board light><path d="M130 146Q230 30 330 146Z" fill="#6b4226" /><path d="M190 110q14 -20 30 0q-14 14 -30 0M250 122q14 -20 30 0q-14 14 -30 0" fill="#84a83a" /><Says>gives acids</Says></Board> },
  ] },
}
