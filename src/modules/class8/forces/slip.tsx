import type { MakePart } from '../../game/Make'
import { mix, rnd } from '../../game/ease'
import { Buddy } from '../../art/Creatures'
import { Deck } from './art'
import { APPU, DEVI } from './cast'

// 🧽 What do you put on the wet deck, so that Appu can run?
const drop = (c: string) => <path d="M0 -24Q20 0 12 14Q0 24 -12 14Q-20 0 0 -24Z" fill={c} />
const FAR: Record<string, number> = { water: 60, oil: 14, sand: 190 }

export const SLIP_DECK: MakePart = {
  kind: 'make', sfx: 'running', todo: 'Appu wants to run to the captain on this wet deck. What do you put under the feet? Try it out!', hint: 'Choose one, then let Appu run. Try at least two.',
  see: 'On oil the feet slipped, and Appu stayed on the spot. On sand the feet could push, and Appu ran!',
  slots: [{ items: [{ id: 'water', name: 'More water', art: drop('#38bdf8') }, { id: 'oil', name: 'Oil', art: drop('#facc15') }, { id: 'sand', name: 'Sand', art: <g fill="#d9b679">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-22 + rnd(i) * 44} cy={-14 + rnd(i, 2) * 30} r={3.4} />)}</g> }] }],
  go: '🏃 Run, Appu!', secs: 2.8, need: ['slip', 'run'],
  result: ([id]) => id === 'sand'
    ? { id: 'run', short: '🏃 sand: Appu runs', tell: 'The rough sand gives friction, so the feet can push. Now try something smooth and compare.' }
    : { id: 'slip', short: '😵 smooth: Appu slips', sfx: 'thump', tell: id === 'oil' ? 'Whoops! Oil makes the deck even smoother. The feet find no hold.' : 'More water, and the feet still slip. Find something that gives more friction.' },
  draw: ([id], s, t) => {
    const u = s / 2.8
    const slips = !!id && id !== 'sand'
    const x = 130 + (FAR[id] ?? 0) * Math.min(1, u * 1.1)
    const fall = slips && u > 0.75 ? Math.min(1, (u - 0.75) / 0.15) : 0
    return (
      <Deck t={t}>
        <rect x={-60} y={204} width={580} height={9} fill={{ oil: '#e8c61a', sand: '#d9b679' }[id] ?? '#a5e3ff'} />
        {id === 'sand' && Array.from({ length: 50 }, (_, i) => <circle key={i} cx={rnd(i) * 460} cy={204 + rnd(i, 2) * 8} r={2.4} fill="#b98f4e" />)}
        <Buddy p={DEVI} x={400} y={206} s={1.4} t={t} wave={u === 1 && id === 'sand'} />
        <g transform={`rotate(${-68 * fall} ${x} 204)`}><Buddy p={APPU} x={x} y={206} s={1.3} t={slips ? t * 2 : t} walk={u > 0 && u < 1 && !fall} feel={slips && u > 0.3 ? 'wow' : 'happy'} /></g>
        {slips && u > 0.1 && u < 0.75 && [0, 1, 2].map((i) => <path key={i} d={`M${x - 30 - i * 12} ${198 - i * 5}h-14`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity={mix(1, 0.4, i / 2)} />)}
      </Deck>
    )
  },
}
