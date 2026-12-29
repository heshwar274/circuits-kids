import type { MakePart } from '../../game/Make'
import { rnd } from '../../game/ease'
import { Pill } from '../../game/ui'
import { Glass } from './art'

// 🖋️ One drop of ink in water of your choice. The same minute for each glass.
const HEAT: Record<string, { deg: number; far: number; c: string }> = { cold: { deg: 5, far: 0.28, c: '#d6efff' }, room: { deg: 25, far: 0.55, c: '#e4f3ee' }, hot: { deg: 70, far: 1, c: '#ffe1dc' } }
const cup = (id: string) => <Glass x={0} y={20} s={0.42} c={HEAT[id].c} />

export const INK: MakePart = {
  kind: 'make', sfx: 'drip', todo: 'Drop ink into the water, and do not stir. How far does it spread in one minute? Test cold and hot water!', hint: 'Choose the water, then tap the ink button.',
  see: 'After one minute the hot glass was blue everywhere. In the cold glass the ink had only just started.',
  slots: [{ items: [{ id: 'cold', name: 'Ice water', art: cup('cold') }, { id: 'room', name: 'Tap water', art: cup('room') }, { id: 'hot', name: 'Hot water', art: cup('hot') }] }],
  go: '🖋️ Drop the ink', secs: 4, need: ['cold', 'hot'],
  result: ([id]) => ({ id, ...({
    cold: { short: '5 °C: a small cloud', tell: 'One minute is over, and there is only a small blue cloud. Cold particles move slowly. Try warmer water.' },
    room: { short: '25 °C: half of the glass', tell: 'Half of the glass is blue. Now try the coldest and the hottest water.' },
    hot: { short: '70 °C: blue everywhere', tell: 'The whole glass is blue already! Hot particles move fast. Now compare it with ice water.' },
  } as Record<string, { short: string; tell: string }>)[id] }),
  draw: ([id], s, t) => {
    const w = HEAT[id]
    const u = Math.min(1, s / 4)
    const far = (w?.far ?? 0) * Math.sqrt(u)
    return (
      <g>
        <rect width={460} height={264} fill="#f6f1e4" /><rect y={206} width={460} height={60} fill="#c98a52" />
        <Glass x={230} y={206} s={1.9} k={0.85} c={w?.c ?? '#e8eef2'}>
          {s > 0 && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 58 * Math.min(1, far * 1.3) + Math.sin(t * (1 + (w.deg / 25)) + i) * 1.6} cy={-70 + rnd(i, 2) * 62 * far + (1 - Math.min(1, s * 3)) * -26} r={3.2} fill="#1d4ed8" opacity={0.9 - far * 0.4} />)}
        </Glass>
        {id === 'hot' && [0, 1, 2].map((i) => <path key={i} d={`M${204 + i * 26} ${32 - ((t * 14 + i * 6) % 14)}q6 -8 0 -16`} stroke="#94a3b8" strokeWidth="4" fill="none" strokeLinecap="round" />)}
        {id === 'cold' && [-18, 14].map((d) => <rect key={d} x={222 + d} y={56} width={22} height={18} rx={4} fill="#fff" stroke="#93c5fd" strokeWidth="2.5" opacity="0.9" />)}
        {w && <Pill x={372} y={92} w={86}>{`${w.deg} °C`}</Pill>}{s > 0 && <Pill x={88} y={92} w={100}>{`⏱ ${Math.round(u * 60)} s`}</Pill>}
      </g>
    )
  },
}
