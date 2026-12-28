import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { Txt } from '../../kit'
import { Cell, Led, Ring, Sign } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What is in the torch? Tap!', items: [
    { name: 'Cell', say: 'This is a cell. It pushes the electricity.', draw: () => <Board light><Cell x={230} y={92} s={2.2} plus={false} /></Board> },
    { name: 'Plus and minus', say: 'It has two ends: the cap is plus, the flat side is minus.', draw: () => <Board light><Cell x={230} y={86} s={2.2} /><Txt x={110} y={98} size={34}>−</Txt><Txt x={352} y={98} size={34}>+</Txt></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'A new kind of lamp. Tap!', items: [
    { name: 'LED', say: 'An LED is a tiny lamp with two wires. One is longer.', draw: () => <Board light><Led x={230} y={92} s={1.5} /></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What runs through the wire? Tap!', items: [
    { name: 'Current', say: 'Electricity that flows is a current. The yellow dots show it.', draw: (_, t) => <Board light><g transform="translate(50 4) scale(0.78)"><Ring t={t} on={1} /></g></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'How do you draw a torch quickly? Tap!', items: [
    { name: 'Signs', say: 'Every part has a small sign. Then nobody must be good at drawing.', draw: () => <Board light><Sign id="cell" x={130} y={92} s={1.4} /><Sign id="lamp" x={330} y={92} s={1.4} /><Says>cell and lamp</Says></Board> },
    { name: 'Open and closed', say: 'This is a switch. Flap up: there is a gap. Flap down: the way is closed.', draw: (k) => <Board light><Sign id={k > 0.5 ? 'on' : 'off'} x={230} y={92} s={1.8} /><Says>{k > 0.5 ? 'closed: ON' : 'open: OFF'}</Says></Board> },
  ] },
}
