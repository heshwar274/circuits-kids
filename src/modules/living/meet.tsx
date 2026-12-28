import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'

// 👋 What Class 6 Chapter 2 asks is met first: the lines on a leaf.
const leaf = (web: boolean, k: number) => <g transform="translate(230 92)"><path d={web ? 'M0 -80Q66 -20 0 80Q-66 -20 0 -80Z' : 'M0 -84Q30 -20 0 80Q-30 -20 0 -84Z'} fill="#5fae3c" /><g stroke="#eaf7d8" strokeWidth="3.4" fill="none" strokeLinecap="round" opacity={0.25 + 0.75 * k}>{web ? <path d="M0 -72V74M0 -34L22 -50M0 -34L-22 -50M0 -4L30 -24M0 -4L-30 -24M0 28L24 8M0 28L-24 8M22 -50L16 -14M-22 -50L-16 -14" /> : <path d="M0 -76V72M-7 -58Q-15 0 -5 56M7 -58Q15 0 5 56" />}</g></g>
export const MEETS = {
  leaf: { kind: 'meet', todo: 'Look at two leaves!', items: [
    { name: 'A web', say: 'These lines go everywhere, like a net. That is a web.', draw: (k) => <Board light>{leaf(true, k)}</Board> },
    { name: 'Lines', say: 'These lines go side by side. They do not cross.', draw: (k) => <Board light>{leaf(false, k)}</Board> },
  ] },
} satisfies Record<string, MeetPart>
