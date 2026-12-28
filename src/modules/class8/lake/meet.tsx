import type { Meets } from '../../game/Meet'
import { Board, Glass, Says } from '../../game/MeetArt'
import { mix, rnd } from '../../game/ease'
import { Txt } from '../../kit'
import { Beaker, Fish, Scale } from './art'

const dots = (n: number, r = 4) => Array.from({ length: n }, (_, i) => <circle key={i} cx={-46 + rnd(i, 3) * 92} cy={-10 - rnd(i, 5) * 62} r={r} fill="#ef4444" />)
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What happens to sugar in water? Tap!', items: [
    { name: 'Dissolve', say: 'Sugar breaks into pieces too small to see and spreads in the water. It dissolves.', draw: (k) => <Board light><Beaker x={230} y={158} w={130} h={120}><g>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-46 + (i % 6) * 16} y={-14 - ((i * 23) % 60) * k} width={9} height={9} fill="#fff" stroke="#94a3b8" opacity={1 - k} />)}</g></Beaker></Board> },
    { name: 'Solution', say: 'The clear drink you get is a solution. It tastes the same everywhere.', draw: () => <Board light><Beaker x={230} y={158} w={130} h={120} /><Says y={30}>clear</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'How much goes in? Tap!', items: [
    { name: 'Saturated', say: 'When nothing more can dissolve, the solution is full. We say: saturated.', draw: () => <Board light><Beaker x={230} y={158} w={130} h={120}><path d="M-50 -4Q0 -34 50 -4Z" fill="#fff" stroke="#94a3b8" strokeWidth="2" /></Beaker><Says y={30}>a rest stays below</Says></Board> },
  ] },
  '2.2.2': { kind: 'meet', todo: 'Little or much. Tap!', items: [
    { name: 'Dilute', say: 'Only a little is dissolved: the solution is dilute.', draw: () => <Board light><Glass x={230} y={158} w={120}>{dots(4)}</Glass></Board> },
    { name: 'Concentrated', say: 'Much is dissolved in the same water: it is concentrated.', draw: () => <Board light><Glass x={230} y={158} w={120}>{dots(30)}</Glass></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What do fish breathe? Tap!', items: [
    { name: 'Gas in water', say: 'A little oxygen from the air is dissolved in water. The red dots show it.', draw: () => <Board light><Glass x={230} y={158} w={170}>{dots(14)}</Glass></Board> },
    { name: 'Gills', say: 'Fish have gills behind the head. With them they take the oxygen out of the water.', draw: (_, t) => <Board light><rect width={460} height={264} fill="#7dd3fc" /><Fish x={230} y={92} s={2.6} t={t} /><Says>gills: behind the head</Says></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Same size, but …? Tap!', items: [
    { name: 'Volume', say: 'Volume is how much room a thing takes. This small cube is 1 cubic centimetre, 1 cm³.', draw: () => <Board light><rect x={196} y={60} width={64} height={64} fill="#f59e0b" stroke="#92400e" strokeWidth="3" /><Txt x={228} y={150} size={18}>1 cm</Txt></Board> },
    { name: 'Mass', say: 'Mass is how much matter is in it. The scale shows it in grams.', draw: () => <Board light><rect x={206} y={64} width={48} height={48} fill="#94a3b8" stroke="#334155" strokeWidth="3" /><Scale x={230} y={150} g="8 g" /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'How do you measure water? Tap!', items: [
    { name: 'Millilitre, mL', say: 'The lines on the glass show how much is in it, in millilitres, mL.', draw: (k) => <Board light><rect x={184} y={mix(150, 70, k)} width={92} height={156 - mix(150, 70, k)} fill="#7dd3fc" /><path d="M180 26V158H280V26" stroke="#475569" strokeWidth="5" fill="none" />{[1, 2, 3, 4].map((i) => <g key={i}><path d={`M180 ${158 - i * 28}h22`} stroke="#334155" strokeWidth="4" /><Txt x={148} y={164 - i * 28} size={16}>{`${i * 20}`}</Txt></g>)}</Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'One number tells you all. Tap!', items: [
    { name: 'Compare with 1', say: 'Water has the density 1. Less than 1 floats on it. More than 1 sinks.', draw: (k) => <Board light><rect y={76} width={460} height={188} fill="#7dd3fc" /><rect x={110} y={mix(20, 56, k)} width={50} height={44} fill="#d6a75c" /><rect x={300} y={mix(20, 140, k)} width={50} height={44} fill="#64748b" /><Txt x={135} y={mix(48, 84, k)} size={17}>0.7</Txt><Txt x={325} y={mix(48, 168, k)} size={17} fill="#fff">2.7</Txt></Board> },
  ] },
}
