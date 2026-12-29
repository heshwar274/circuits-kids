import type { MakePart } from '../../game/Make'
import { lin, mix, rnd } from '../../game/ease'
import { Pill } from '../../game/ui'
import { Paint } from '../../art/Nature'

// 🚪 Cover an iron gate, leave it in the rain for eight weeks, and feel it every two weeks.
const pot = (c: string) => <g><rect x={-16} y={-14} width={32} height={34} rx={4} fill="#94a3b8" /><path d="M-16 -14H16V0Q8 10 4 0Q-4 14 -10 0H-16Z" fill={c} /></g>
const COLOUR: Record<string, string> = { paint: '#e11d48', zinc: '#aeb9c7', chalk: '#7cb8e8' }
const rusty = (id: string) => id === 'none' || id === 'chalk'

export const GATE: MakePart = {
  kind: 'make', sfx: 'rain', todo: 'Put a cover on the iron gate and leave it in the rain. Feel it every two weeks. Which cover keeps the rust away?', hint: 'Choose a cover, then tap the rain button four times. Try a bad cover, too.',
  see: 'Bare iron got rough and brown. Under oil paint or zinc, the gate stayed smooth!',
  slots: [{ cols: 4, items: [{ id: 'none', name: 'Nothing', art: <path d="M-16 -16L16 16M16 -16L-16 16" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" /> }, { id: 'chalk', name: 'Chalk colour', art: pot('#7cb8e8') }, { id: 'paint', name: 'Oil paint', art: pot('#e11d48') }, { id: 'zinc', name: 'Zinc', art: pot('#e2e8f0') }] }],
  go: '🌧️ Wait two weeks, then touch', secs: 6, steps: 4, need: ['rust', 'clean'],
  feel: ([id], n) => `Week ${n * 2}: ${!rusty(id) ? '🙂 smooth' : n < (id === 'none' ? 2 : 3) ? '🤔 a little rough' : '🟤 rough, brown'}`,
  result: ([id]) => rusty(id)
    ? { id: 'rust', short: '🟤 rusty', sfx: 'crunch', tell: id === 'none' ? 'The bare iron is brown and rough. Water and air ate it! Now find a better cover.' : 'The rain washed the chalk colour away, and the iron rusted. Now find a better cover.' }
    : { id: 'clean', short: '✨ smooth', sfx: 'clang', tell: 'Smooth and strong! Water and air could not touch the iron. Now leave a gate with nothing on it, and compare.' },
  draw: ([id], s) => {
    const k = s / 6
    const rust = rusty(id) ? lin(k, id === 'none' ? 0 : 0.25, 0.95) : 0
    const cover = id === 'chalk' ? 1 - lin(k, 0, 0.35) : id && id !== 'none' ? 1 : 0
    const rain = s > 0 && k < 1 && (k * 4) % 1 > 0.01
    const bars = (c: string, o: number) => <g stroke={c} opacity={o} strokeWidth="9" fill="none"><path d="M120 210V74H340V210M120 102H340M120 186H340" />{[160, 200, 240, 280, 316].map((x) => <path key={x} d={`M${x} 60V210`} strokeLinecap="round" />)}</g>
    return (
      <g>
        <Paint /><rect width={460} height={264} fill={rain ? '#9db4c6' : '#bfe3f5'} /><rect y={206} width={460} height={60} fill="url(#i2-green)" />
        <rect x={78} y={56} width={34} height={152} fill="#c98a5c" /><rect x={348} y={56} width={34} height={152} fill="#c98a5c" />
        {bars('#7d8ea3', 1)}{bars(COLOUR[id] ?? '#7d8ea3', cover)}{bars('#a9501f', rust)}
        {rust > 0.3 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={122 + rnd(i) * 216} cy={210 + rnd(i, 2) * 8} r={2.6} fill="#a9501f" opacity={rust} />)}
        {rain && Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${rnd(i) * 470} ${(rnd(i, 2) * 250 + s * 260) % 250}l-4 14`} stroke="#e8f6ff" strokeWidth="2.6" strokeLinecap="round" />)}
        {s > 0 && <Pill x={230} y={30} w={90}>{`Week ${Math.round(mix(0, 8, k))}`}</Pill>}
      </g>
    )
  },
}
