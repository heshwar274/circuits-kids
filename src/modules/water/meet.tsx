import { ease } from '../game/ease'
import { Board, Says } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Bindu } from './parts'

// 👋 What Class 6 Chapter 8 asks is met first: the names of the four changes.
const turn = (a: 'ice' | 'water' | 'vapour', b: 'ice' | 'water' | 'vapour', k: number, t: number, heat: string) => <Board light><Bindu x={130} y={86} s={1.2} t={t} as={a} /><path d="M190 86H262M246 70L264 86L246 102" stroke="#334155" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><g opacity={ease(k, 0.3, 0.8)}><Bindu x={330} y={86} s={1.2} t={t} as={b} /></g><Says y={174}>{heat}</Says></Board>
export const MEETS = {
  names: { kind: 'meet', todo: 'Four changes have names. Meet them!', items: [
    { name: 'Melting', say: 'Ice gets warm and becomes water: melting.', draw: (k, t) => turn('ice', 'water', k, t, 'an ice cube in your hand') },
    { name: 'Freezing', say: 'Water gets very cold and becomes ice: freezing.', draw: (k, t) => turn('water', 'ice', k, t, 'a lake in winter') },
    { name: 'Evaporation', say: 'Water becomes vapour and goes into the air: evaporation.', draw: (k, t) => turn('water', 'vapour', k, t, 'wet hair gets dry') },
    { name: 'Condensation', say: 'Vapour gets cold and becomes water again: condensation.', draw: (k, t) => turn('vapour', 'water', k, t, 'glasses get wet over hot tea') },
  ] },
} satisfies Record<string, MeetPart>
