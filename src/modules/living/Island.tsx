import type { ReactNode } from 'react'
import Strip from '../game/Strip'
import { Herb, Paint, Shrub, Tree } from '../art/Nature'
import { House } from '../art/Things'
import { ISLAND_STEPS } from './cast'

// 🏝️ The island of the chapter, 460 × 250: a sandy beach on the left, a green middle with a pond and modern houses, a
// snowy mountain on the right. The story, level 4 and the ending all use this one picture. A camera can move and zoom in.

export const IslandStrip = ({ at }: { at: number }) => <Strip steps={ISLAND_STEPS} at={at} label="What the island needs" />

export type Mood = 'day' | 'evening' | 'storm' | 'grey'
const SEA: Record<Mood, string> = { day: 'seaDay', evening: 'seaDark', storm: 'seaDark', grey: 'seaGrey' }
const TREES = [[186, 157, 0.52], [146, 163, 0.56], [262, 160, 0.5], [168, 186, 0.62], [212, 160, 0.46], [118, 172, 0.5]] as const
const SHRUBS = [[232, 166, 0.5], [286, 196, 0.6], [140, 199, 0.55]] as const
const GRASS = [[128, 186], [198, 174], [204, 201], [264, 205], [282, 176], [312, 202], [232, 208], [160, 208]] as const
const LEFT = [0, 6, 10, 12] // the few plants that the machines leave standing
const RAIN = Array.from({ length: 34 }, (_, i) => i)
const TOP = 'M26 184Q40 152 122 148Q236 136 340 149Q426 156 440 184Q424 207 330 212Q236 220 130 212Q44 207 26 184Z'
const SIDE = 'M26 184Q44 207 130 212Q236 220 330 212Q424 207 440 184L436 197Q418 221 330 227Q236 236 130 227Q46 221 30 197Z'

type Props = {
  mood?: Mood
  t?: number // seconds: sea, clouds, wind and rain
  green?: number // how far the plants have grown, 0 to 1
  wind?: number // degrees
  gone?: (i: number) => number // how far plant i has been torn away by the storm, 0 to 1
  cut?: number // the machines pull out the plants, one after the other; a hole stays, 0 to 1
  mud?: number // soil in the sea, 0 to 1
  wave?: number // how far the sea washes over the land, 0 to 1
  cam?: readonly [x: number, y: number, zoom: number] // the camera looks at (x, y)
  houses?: boolean
  children?: ReactNode
  front?: ReactNode // in front of the camera: does not move with it
}

export default function Island({ mood = 'day', t = 0, green = 1, wind = 0, gone, cut = 0, mud = 0, wave = 0, cam = [230, 125, 1], houses = true, children, front }: Props) {
  const dark = mood === 'storm'
  const [cx, cy, z] = cam
  // the camera never shows what is outside the picture
  const tx = Math.min(0, Math.max(460 - 460 * z, 230 - cx * z))
  const ty = Math.min(0, Math.max(250 - 250 * z, 125 - cy * z))
  const lush = green * (1 - cut * 0.85)
  const plant = (i: number, x: number, y: number, what: (sway: number) => ReactNode) => {
    const k = gone?.(i) ?? 0
    const down = LEFT.includes(i) ? 0 : Math.min(1, Math.max(0, cut * 5 - (i % 4))) // it falls, then it is carried away
    if (down >= 1) return i < 6 && <g key={i}><ellipse cx={x} cy={y} rx={9} ry={3.4} fill="#4a2c14" /><path d={`M${x - 9} ${y}Q${x} ${y - 5} ${x + 9} ${y}`} stroke="#c79b66" strokeWidth="2" fill="none" /></g>
    const sway = wind + Math.sin(t * 1.6 + x * 0.05) * 2.5
    if (down > 0) return <g key={i} transform={`rotate(${down * 86} ${x} ${y})`} opacity={1 - Math.max(0, down - 0.7) * 3}>{what(0)}</g>
    return k < 1 && <g key={i} opacity={1 - k} transform={`translate(${k * 280} ${-k * 100}) rotate(${wind * 0.5 + k * 220} ${x} ${y})`}>{what(sway)}</g>
  }
  const plants = [
    ...TREES.map(([x, y, s], i) => ({ y, el: plant(i, x, y, (w) => <Tree x={x} y={y} grow={s * green} sway={w} neem={i % 2 === 1} fruit={i === 3 ? '#ffb52e' : undefined} />) })),
    ...SHRUBS.map(([x, y, s], i) => ({ y, el: plant(i + 6, x, y, (w) => <Shrub x={x} y={y} grow={s * green} sway={w} flower={['#ff5fa2', '#ff8a3d', '#c084fc'][i]} />) })),
    ...GRASS.map(([x, y], i) => ({ y, el: plant(i + 9, x, y, (w) => <Herb x={x} y={y} grow={0.42 * green} sway={w} />) })),
  ].sort((a, b) => a.y - b.y)
  return (
    <g>
      <Paint />
      <g transform={`translate(${tx} ${ty}) scale(${z})`}>
        <rect width={460} height={134} fill={`url(#i2-${mood})`} />
        {mood === 'day' && <><circle cx={62} cy={40} r={46} fill="#fff6b8" opacity="0.3" /><circle cx={62} cy={40} r={30} fill="#fff6b8" opacity="0.4" /><circle cx={62} cy={40} r={18} fill="url(#i2-sun)" /></>}
        {mood === 'evening' && <><circle cx={96} cy={118} r={44} fill="#fff1b0" opacity="0.35" /><circle cx={96} cy={118} r={22} fill="#fff1b0" /></>}
        {[[0, 34, 1], [170, 58, 0.7], [330, 26, 0.85]].map(([x, y, s]) => <g key={x} transform={`translate(${((x + t * 5 + 90) % 560) - 60} ${y}) scale(${s})`} fill={dark ? '#141d30' : mood === 'grey' ? '#eef2f6' : '#fff'} opacity={dark ? 0.9 : 0.88}><ellipse rx={36} ry={10} /><ellipse cx={-12} cy={-8} rx={15} ry={11} /><ellipse cx={9} cy={-11} rx={19} ry={15} /></g>)}
        <path d="M0 132Q26 118 58 126T120 132Z" fill={dark ? '#1f2c44' : '#79b7c9'} opacity="0.7" />
        <rect y={130} width={460} height={120} fill={`url(#i2-${SEA[mood]})`} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = ((i * 83 + t * (6 + i)) % 520) - 40; return <path key={i} d={`M${x} ${138 + i * 16}q9 -4 18 0t18 0`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity={dark ? 0.25 : 0.5} /> })}
        {mud > 0 && <ellipse cx={232} cy={212} rx={250} ry={36} fill="#8a5a2b" opacity={mud * 0.6} />}
        <path d="M18 190Q40 230 130 233Q236 242 332 233Q430 226 448 190" stroke="#fff" strokeWidth={5 + Math.sin(t * 1.8) * 2} strokeLinecap="round" fill="none" opacity={dark ? 0.35 : 0.65} />
        <path d={SIDE} fill="url(#i2-soil)" />
        <path d={TOP} fill="url(#i2-dry)" /><path d={TOP} fill="url(#i2-green)" opacity={lush} />
        <path d="M26 184Q40 152 112 149Q142 176 112 210.5Q44 206 26 184Z" fill="url(#i2-sand)" />
        <path d="M286 156Q318 118 350 40Q362 30 374 48Q400 116 434 164Q380 178 286 156Z" fill="url(#i2-rock)" />
        <path d="M356 36Q364 32 374 48Q400 116 434 164Q404 172 372 168Q352 120 356 36Z" fill="url(#i2-rockDark)" />
        <path d="M336 76Q346 52 350 40Q362 30 374 48L387 80L378 74L370 86L360 74L350 86L344 74Z" fill="#fff" /><path d="M356 36Q364 32 374 48L387 80L378 74L370 86L361 75Q357 56 356 36Z" fill="#c9d8e8" />
        <ellipse cx={238} cy={187} rx={36} ry={9.5} fill={lush > 0.1 ? 'url(#i2-water)' : '#9c8a6f'} />{lush > 0.1 && <path d="M216 185q8 -3 16 0M242 190q8 -3 14 0" stroke="#fff" strokeWidth="1.6" fill="none" opacity="0.8" strokeLinecap="round" />}
        {plants.filter((p) => p.y < 172).map((p) => p.el)}
        {houses && <><House x={316} y={184} lit={dark || mood === 'evening'} /><House x={360} y={190} lit={dark || mood === 'evening'} color="#ffd9c2" /></>}
        {plants.filter((p) => p.y >= 172).map((p) => p.el)}
        {children}
        {wave > 0 && <><path d={`M-10 250V${218 - wave * 46}${[0, 1, 2, 3].map((i) => `q30 ${-18 + Math.sin(t * 3 + i) * 5} 60 0t60 0`).join('')}V250Z`} fill="url(#i2-seaDark)" opacity="0.92" /><path d={`M-10 ${218 - wave * 46}${[0, 1, 2, 3].map((i) => `q30 ${-18 + Math.sin(t * 3 + i) * 5} 60 0t60 0`).join('')}`} stroke="#dcecf7" strokeWidth="4" fill="none" opacity="0.8" /></>}
        {mood === 'evening' && <rect width={460} height={250} fill="#5b2a86" opacity="0.16" />}
      </g>
      {dark && (
        <g>
          <rect width={460} height={250} fill="#0a1226" opacity="0.22" />
          {RAIN.map((i) => { const y = (t * 520 + i * 61) % 290; return <path key={i} d={`M${(i * 47 + y * 0.45) % 480} ${y - 30}l8 22`} stroke="#bfe0ff" strokeWidth={1 + (i % 3) * 0.7} strokeLinecap="round" opacity="0.55" /> })}
          {t % 2.1 > 1.9 && <><rect width={460} height={250} fill="#fff" opacity="0.35" /><path d="M112 0L96 44L112 42L88 104L138 34L118 37L136 0Z" fill="#fff7c2" /></>}
        </g>
      )}
      {front}
    </g>
  )
}
