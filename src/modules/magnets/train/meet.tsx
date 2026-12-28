import { Board, Says } from '../../game/MeetArt'
import type { MeetPart } from '../../game/Meet'
import { Magnet } from '../../art/Things'

// 👋 What Class 6 Chapter 4 asks is met first: the two ends of a magnet.
export const MEETS = {
  ends: { kind: 'meet', todo: 'Look at a magnet!', items: [
    { name: 'Two ends', say: 'A magnet has two ends. One is N, the other is S.', draw: (k) => <Board light><Magnet x={230} y={90} w={220} h={56} s={0.9 + 0.1 * k} /><Says y={170}>N and S</Says></Board> },
  ] },
} satisfies Record<string, MeetPart>
