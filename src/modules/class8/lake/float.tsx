import type { MakePart } from '../../game/Make'
import { ease, mix } from '../../game/ease'
import { Pill } from '../../game/ui'
import { Beaker, Salt } from './art'

// 🧊 Throw three things into water with a density of 1.0.
const DENSE: Record<string, number> = { ice: 0.92, stone: 3, oil: 0.9 }
const ice = <rect x={-22} y={-20} width={44} height={40} rx={7} fill="#f0fbff" stroke="#93c5fd" strokeWidth="4" />
const stone = <path d="M-24 14Q-26 -6 -8 -16Q12 -20 22 -4Q28 14 14 18H-16Z" fill="#94a3b8" stroke="#64748b" strokeWidth="3" />
const oil = <path d="M0 -24Q20 0 13 13Q0 24 -13 13Q-20 0 0 -24Z" fill="#facc15" />

export const FLOAT: MakePart = {
  kind: 'make', sfx: 'splash@0.5', todo: 'The water has a density of 1.0. Put all three things in, one after the other. What floats, and what sinks?', hint: 'Look at the number of each thing. Then let it fall into the water.',
  see: 'Ice (0.92) and oil (0.9) stayed on top. The stone (3) went down. Water has 1.0!',
  slots: [{ items: [{ id: 'ice', name: 'Ice: 0.92', art: ice }, { id: 'stone', name: 'Stone: 3', art: stone }, { id: 'oil', name: 'Oil: 0.9', art: oil }] }],
  go: '💦 Into the water', secs: 2.6, need: ['ice', 'stone', 'oil'],
  result: ([id]) => ({ id, ...({
    ice: { short: 'ice floats', tell: 'The ice floats, but most of it is under water. 0.92 is a little less than 1. Try the next one.' },
    stone: { short: 'stone sinks', sfx: 'thump', tell: 'Down to the bottom! 3 is much more than 1. Try the next one.' },
    oil: { short: 'oil floats', tell: 'The oil lies on top as a yellow layer. 0.9 is less than 1. Try the next one.' },
  } as Record<string, { short: string; tell: string; sfx?: string }>)[id] }),
  draw: ([id], s, t) => {
    const top = 86 // the surface of the water
    const fall = ease(s, 0, 0.5)
    const rest = id === 'stone' ? 188 : top + 14
    const y = s < 0.5 ? mix(34, top, fall) : id === 'stone' ? mix(top, rest, ease(s, 0.5, 1.5)) : mix(top, rest, Math.min(1, (s - 0.5) * 3)) + Math.sin(s * 7) * 10 * Math.max(0, 1 - (s - 0.5) / 1.4) + Math.sin(t * 2) * 1.5
    return (
      <Salt t={t} y={140}>
        <Beaker x={230} y={206} w={180} h={160} k={0.75}>{id === 'oil' && s > 0.5 && <rect x={-86} y={-120 - 15 * ease(s, 0.5, 2)} width={172} height={17 * ease(s, 0.5, 2)} rx={5} fill="#facc15" opacity="0.95" />}</Beaker>
        {id && !(id === 'oil' && s > 0.6) && <g transform={`translate(230 ${s ? y : 34})`}>{{ ice, stone, oil }[id]}</g>}
        {id && <Pill x={390} y={70} w={86} fill="#ffd23f">{String(DENSE[id])}</Pill>}<Pill x={390} y={170} w={104} fill="#bae6fd">water 1.0</Pill>
      </Salt>
    )
  },
}
