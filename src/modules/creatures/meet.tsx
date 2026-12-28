import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Frog } from './parts'

// 👋 What Class 6 Chapter 10 asks is met first: the four faces of a frog.
export const MEETS = {
  frog: { kind: 'meet', todo: 'One frog has four faces. Meet them!', items: [
    { name: 'Froglet', say: 'A froglet: it has legs and still a tail.', draw: (k) => <Board light><g transform={`translate(230 96) scale(${1.8 + 0.4 * k})`}><Frog id="pupa" /></g></Board> },
    { name: 'Eggs', say: 'Frog eggs: small soft balls in the water.', draw: (k) => <Board light><g transform={`translate(230 96) scale(${1.8 + 0.4 * k})`}><Frog id="egg" /></g></Board> },
    { name: 'Frog', say: 'A frog: four legs and no tail.', draw: (k) => <Board light><g transform={`translate(230 96) scale(${1.8 + 0.4 * k})`}><Frog id="adult" /></g></Board> },
    { name: 'Tadpole', say: 'A tadpole: only a tail, no legs. It swims like a fish.', draw: (k) => <Board light><g transform={`translate(230 96) scale(${1.8 + 0.4 * k})`}><Frog id="larva" /></g></Board> },
  ] },
} satisfies Record<string, MeetPart>
