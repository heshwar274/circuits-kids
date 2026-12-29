import type { MakePart } from '../../game/Make'
import { Pill } from '../../game/ui'
import { Txt } from '../../kit'
import { Rock, Site } from './art'

// 🛒 Send the same cart into the sand at three speeds and measure how far it ploughs.
const V: Record<string, number> = { one: 1, two: 2, three: 3 }
const UNIT = 27 // picture units for one metre of sand
const big = (a: string) => <Txt x={0} y={8} size={24}>{a}</Txt>

export const CARTS: MakePart = {
  kind: 'make', sfx: 'roll+sand@0.8', todo: 'Send the cart into the sand at three speeds. How many metres does it plough each time?', hint: 'Choose a speed and let it roll. Then try the other two.',
  see: 'Speed 1: 1 metre. Speed 2: 4 metres. Speed 3: 9 metres! The energy grows with the speed squared.',
  slots: [{ items: [{ id: 'one', name: '1 m/s', art: big('1×') }, { id: 'two', name: '2 m/s', art: big('2×') }, { id: 'three', name: '3 m/s', art: big('3×') }] }],
  go: '🛒 Let it roll', secs: 3, need: ['one', 'two', 'three'],
  result: ([id]) => ({ id, ...({
    one: { short: '1 m/s → 1 m', tell: 'One metre into the sand. Guess first: how far will it go at twice the speed?' },
    two: { short: '2 m/s → 4 m', tell: 'Four metres! Compare it with the cart at 1 metre per second.' },
    three: { short: '3 m/s → 9 m', tell: 'Nine metres! Compare it with the slower carts.' },
  } as Record<string, { short: string; tell: string }>)[id] }),
  draw: ([id], s, t) => {
    const v = V[id] ?? 0
    const EDGE = 150 // where the sand begins (front of the cart)
    const D = v * v * UNIT
    const roll = v ? 0.9 / v + 0.2 : 1 // seconds to the sand
    const stop = v ? (2 * D) / (100 * v) : 1
    const a = Math.min(1, s / roll)
    const b = Math.max(0, Math.min(1, (s - roll) / Math.min(stop, 3 - roll - 0.1)))
    const front = 66 + a * (EDGE - 66) + D * (1 - (1 - b) * (1 - b))
    return (
      <Site tower={0} t={t}>
        <rect x={EDGE} y={186} width={310} height={26} fill="#e8c98a" /><path d={`M0 200H${EDGE}`} stroke="#92602f" strokeWidth="6" />
        {b > 0 && <rect x={EDGE} y={186} width={front - EDGE} height={9} fill="#b98a48" />}
        {Array.from({ length: 11 }, (_, m) => <g key={m}><path d={`M${EDGE + m * UNIT} 214v10`} stroke="#5b3413" strokeWidth="3" />{m % 3 === 0 && <Txt x={EDGE + m * UNIT} y={242} size={17}>{`${m} m`}</Txt>}</g>)}
        <Rock x={front - 26} y={182} w={48} h={30} /><circle cx={front - 40} cy={188} r={10} fill="#7c2d12" /><circle cx={front - 12} cy={188} r={10} fill="#7c2d12" />
        {b > 0 && <path d={`M${front} 188q10 -${10 + v * 5} 24 0Z`} fill="#c9a45c" />}
        {s >= 3 && v > 0 && <Pill x={EDGE + 80} y={100} w={90} fill="#fde68a">{`${v * v} m`}</Pill>}
      </Site>
    )
  },
}
