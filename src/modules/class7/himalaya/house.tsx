import type { MakePart } from '../../game/Make'
import { mix } from '../../game/ease'
import { Pill } from '../../game/ui'
import { Buddy } from '../../art/Creatures'
import { Peaks } from './art'
import { TENZIN } from './cast'

// 🏠 Build the walls, put out the stove and read the thermometer every hour of a cold night.
const END: Record<string, number> = { tin: 2, brick: 11, hollow: 17 }
const after = (id: string, h: number) => Math.round(END[id] + (20 - END[id]) * Math.exp(-h * 0.9) * (1 - h / 4) )
const block = (holes: boolean) => <g><rect x={-28} y={-15} width={56} height={30} rx={3} fill="#c2571a" />{holes && <g fill="#fff"><rect x={-21} y={-8} width={17} height={16} rx={3} /><rect x={4} y={-8} width={17} height={16} rx={3} /></g>}</g>

export const HOUSE: MakePart = {
  kind: 'make', sfx: 'wind', todo: 'Build a warm house for Tenzin! Choose the wall. The stove is off now. Read the thermometer every hour.', hint: 'Choose a wall, then tap the clock button four times. Compare at least two walls.',
  see: 'Behind thin metal it got freezing cold. The bricks with air inside kept the room warm!',
  slots: [{ items: [{ id: 'tin', name: 'Thin metal', art: <path d="M-26 -18L-18 -14L-10 -18L-2 -14L6 -18L14 -14L24 -18V18H-26Z" fill="#cbd5e1" /> }, { id: 'brick', name: 'Full bricks', art: block(false) }, { id: 'hollow', name: 'Bricks with air inside', art: block(true) }] }],
  go: '🕐 Wait one hour', secs: 5, steps: 4, need: ['cold', 'warm'],
  feel: ([id], n) => `${n} h: ${after(id, n)} °C`,
  result: ([id]) => id === 'tin' ? { id: 'cold', short: '🥶 metal: 2 °C', sfx: 'shiver', tell: 'Brrr, only 2 degrees! Metal lets the heat run out. Tear it down and build another wall.' }
    : id === 'brick' ? { id: 'middle', short: '😐 full bricks: 11 °C', tell: 'Better: 11 degrees. But can a wall keep even more heat inside? Try another one.' }
      : { id: 'warm', short: '😊 air inside: 17 °C', tell: 'Still 17 degrees! The air inside the bricks holds the heat back. Now try the metal wall and compare.' },
  draw: ([id], s, t) => {
    const h = (s / 5) * 4
    const deg = id ? after(id, h) : 20
    const w = id === 'tin' ? 8 : 26
    const c = id === 'tin' ? '#aebccb' : '#c2571a'
    const lost = id === 'tin' ? 4 : id === 'brick' ? 2 : 1
    const warm = Math.max(0, Math.min(1, deg / 20))
    return (
      <Peaks t={t} night>
        <rect x={130} y={80} width={200} height={130} fill="#ffb060" /><rect x={130} y={80} width={200} height={130} fill="#6fa8dc" opacity={(1 - warm) * 0.85} />
        <path d="M100 84L230 20L360 84Z" fill="#6b4226" />
        {id ? [130 - w, 330].map((x) => <g key={x}><rect x={x} y={80} width={w} height={130} fill={c} />{id !== 'tin' && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x} ${80 + i * 26}h${w}`} stroke="#8f3d10" strokeWidth="2" />)}{id === 'hollow' && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 6} y={87 + i * 26} width={14} height={13} rx={2} fill="#fff" />)}</g>)
          : [104, 330].map((x) => <rect key={x} x={x} y={82} width={26} height={126} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="7 6" />)}
        <Buddy p={TENZIN} x={186} y={208} s={0.95} t={t} feel={deg < 8 ? 'sad' : 'happy'} />
        <rect x={276} y={104} width={14} height={74} rx={7} fill="#fff" stroke="#475569" strokeWidth="2.5" /><circle cx={283} cy={184} r={11} fill="#dc2626" stroke="#475569" strokeWidth="2.5" /><rect x={279.5} y={mix(174, 110, deg / 24)} width={7} height={184 - mix(174, 110, deg / 24)} fill="#dc2626" />
        {id && s > 0 && s < 5 && Array.from({ length: lost }, (_, i) => { const u = (t * 0.7 + i / lost) % 1; return <g key={i} stroke="#ff7a1a" strokeWidth="5" fill="none" strokeLinecap="round" opacity={1 - u}><path d={`M${362 + u * 46} ${100 + i * 26}q8 9 0 18`} /><path d={`M${98 - u * 46} ${100 + i * 26}q-8 9 0 18`} /></g> })}
        <Pill x={400} y={40} w={92}>{`${deg} °C`}</Pill>{s > 0 && <Pill x={52} y={40} w={76}>{`${Math.floor(h + 0.01)} h`}</Pill>}
      </Peaks>
    )
  },
}
