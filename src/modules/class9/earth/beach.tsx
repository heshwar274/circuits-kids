import type { MakePart } from '../../game/Make'
import { ease, mix } from '../../game/ease'
import { Buddy } from '../../art/Creatures'
import { Pill } from '../../game/ui'
import { Coast } from './art'
import { KAVI } from './cast'

// 🏖️ On the sand and in the sea, at noon and at night.
const DEG: Record<string, number> = { 'sand noon': 44, 'sea noon': 28, 'sand night': 19, 'sea night': 27 }
const FEEL: Record<string, { short: string; tell: string }> = {
  'sand noon': { short: 'sand at noon: 44 °C', tell: 'Ouch, 44 degrees! The sand is burning hot. And how is the sea at noon?' },
  'sea noon': { short: 'sea at noon: 28 °C', tell: 'Nice and cool, 28 degrees. The same Sun shines on both! And how is it at night?' },
  'sand night': { short: 'sand at night: 19 °C', tell: 'The sand is cold already: only 19 degrees. And how is the sea at night?' },
  'sea night': { short: 'sea at night: 27 °C', tell: 'Still 27 degrees! The sea hardly changed. Compare it with the sand.' },
}

export const BEACH: MakePart = {
  kind: 'make', todo: 'Walk with Kavi! Measure the sand and the sea, at noon and at night. Find all four temperatures.', hint: 'Choose the place and the time, then step on it. There are four pairs.',
  see: 'The sand went from 44 to 19 degrees. The sea only went from 28 to 27. Land heats up and cools down faster!',
  slots: [{ name: 'Where?', cols: 2, items: [{ id: 'sand', name: 'On the sand', art: <path d="M-28 16Q0 -14 28 16Z" fill="#dcb468" /> }, { id: 'sea', name: 'In the sea', art: <path d="M-28 -6q7 -9 14 0t14 0t14 0t14 0V18H-28Z" fill="#38a3e8" /> }] },
    { name: 'When?', cols: 2, items: [{ id: 'noon', name: 'Noon', art: <circle r={18} fill="#fbbf24" /> }, { id: 'night', name: 'Night', art: <path d="M6 -20A20 20 0 1 0 18 12A17 17 0 0 1 6 -20Z" fill="#475569" /> }] }],
  sfx: 'steps', go: '🦶 Step on it', secs: 2.2, need: Object.keys(FEEL),
  result: (pick) => ({ id: pick.join(' '), sfx: pick.join(' ') === 'sand noon' ? 'sizzle' : pick[0] === 'sea' ? 'splash' : undefined, ...FEEL[pick.join(' ')] }),
  draw: ([place, time], s, t) => {
    const k = ease(s, 0, 1.4)
    const sea = place === 'sea'
    const x = mix(250, sea ? 130 : 360, place ? k : 0)
    const deg = DEG[`${place} ${time}`]
    const hot = deg === 44 && s > 1.4
    return (
      <Coast night={time === 'night'} w={0} t={t}>
        <Buddy p={KAVI} x={x} y={(sea ? mix(192, 222, k) : mix(192, 178, place ? k : 0)) - (hot ? Math.abs(Math.sin(t * 9)) * 9 : 0)} s={1.1} t={t} walk={s > 0 && s < 1.4} flip={sea} feel={hot ? 'wow' : 'happy'} />
        {sea && k > 0.5 && <path d={`M${x - 46} 212q11 -8 22 0t22 0t22 0t22 0V240H${x - 46}Z`} fill={time === 'night' ? '#1d5a86' : '#38a3e8'} opacity="0.9" />}
        {s >= 1.4 && deg && <Pill x={x - 82} y={104} w={96} fill={deg > 40 ? '#fecaca' : '#fff'}>{`${deg} °C`}</Pill>}
      </Coast>
    )
  },
}
