import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Food } from '../art/Food'
import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix } from '../game/ease'
import { Txt } from '../kit'
import { Block, Gut, GUT, MuscleView } from './Body'
import { Ground, Pitch } from './Ground'
import { player } from './team'

// 🎬 One short clip for each level: one thing that moves, one short sentence for each part.

type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ⚡ rice → stomach → blood → legs, then he runs
export function EnergyClip({ onEnd }: P) {
  return (
    <Clip
      title="From rice to running"
      onEnd={onEnd}
      length={9}
      lines={[{ at: 0, text: 'Kabir eats rice. His stomach breaks it into sugar.' }, { at: 3.4, text: 'The blood carries the sugar to his muscles.' }, { at: 6.2, text: 'Now they have energy. Kabir runs!' }]}
      draw={(t) => t < 6.2 ? (
        <g>
          <Paint /><rect width={460} height={250} fill="url(#i2-night)" />
          <g transform="translate(230 246)">
            <path d="M-62 0V-104Q-62 -146 -20 -150V-164H20V-150Q62 -146 62 -104V0Z" fill="#2f5d86" /><ellipse cy={-196} rx={35} ry={40} fill="#2f5d86" />
            <path d="M0 -186V-126" stroke="#ff9d8f" strokeWidth="11" strokeLinecap="round" /><path d="M-6 -126Q36 -132 32 -96Q26 -72 -8 -80Q-12 -102 -6 -126Z" fill="url(#i2-gut)" />
            {[-38, 38].map((x) => <path key={x} d={`M${x * 0.3} -78Q${x} -66 ${x} -30V10`} stroke="#ef4056" strokeWidth="8" fill="none" strokeLinecap="round" />)}
            {[-38, 38].map((x) => <ellipse key={x} cx={x} cy={-18} rx={17} ry={24} fill="#ffcf3f" opacity={ease(t, 4.4, 6) * 0.75} />)}
          </g>
          <g transform={`translate(${mix(70, 226, ease(t, 0, 1.2))} ${mix(76, 62, ease(t, 0, 1.2))})`} opacity={1 - ease(t, 1.1, 1.4)}><Food id="rice" x={0} y={0} s={mix(1.2, 0.5, ease(t, 0, 1.2))} /></g>
          {t > 1.3 && t < 3.6 && range(9).map((i) => <circle key={i} cx={230 + Math.sin(t * 3 + i * 2) * (10 + (i % 3) * 5) + 8} cy={mix(74, 148, ease(t, 1.3 + i * 0.06, 2.3 + i * 0.06)) + Math.cos(t * 4 + i) * 5} r={3.6} fill={t > 2.6 ? '#ffcf3f' : '#fff'} />)}
          {t >= 3.3 && [-38, 38].map((x) => range(6).map((i) => { const f = ((t - 3.3) * 0.6 + i / 6) % 1; return <circle key={`${x}${i}`} cx={230 + (f < 0.4 ? mix(x * 0.3, x, f / 0.4) : x)} cy={246 - 78 + f * 82} r={5} fill="#ffcf3f" stroke="#fff" strokeWidth="1.2" /> }))}
          {t > 2.2 && t < 3.6 && <Txt x={330} y={140} size={20} anchor="start" fill="#ffe07a">sugar</Txt>}{t > 3.7 && <><Txt x={330} y={176} size={20} anchor="start" fill="#ffb0b8">blood</Txt><Txt x={330} y={228} size={20} anchor="start" fill="#ffe07a">muscle</Txt></>}
        </g>
      ) : (
        <Ground t={t} cheerful cam={[mix(120, 320, (t - 6.2) / 2.8), 145, 1.3]}><Pitch /><Buddy p={player('kabir')} x={mix(60, 380, (t - 6.2) / 2.8)} y={228} s={1.15} t={t * 1.3} walk />{range(4).map((i) => <path key={i} d={`M${mix(60, 380, (t - 6.2) / 2.8) - 40 - i * 9} ${160 + i * 14}h-24`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />)}</Ground>
      )}
    />
  )
}

// 💪 small blocks of protein close the torn muscle
export function ProteinClip({ onEnd }: P) {
  return (
    <Clip
      title="Inside the torn muscle"
      onEnd={onEnd}
      length={6.6}
      lines={[{ at: 0, text: 'Protein breaks into tiny blocks.' }, { at: 2.6, text: 'The blocks close the torn muscle, thread by thread.' }]}
      draw={(t) => (
        <g>
          <Paint />
          <MuscleView heal={ease(t, 2.6, 6)} t={t}>
            {range(26).map((i) => { const from = 0.3 + (i % 13) * 0.16; const f = ease(t, from + 1.2, from + 3); const x = mix((i * 71) % 460, 230 + ((i % 5) - 2) * 9, f); const y = mix(-14 + Math.min(1, t / 1.4) * (24 + (i % 4) * 9), 66 + (i % 4) * 21, f); return f < 0.98 && <Block key={i} x={x} y={y} i={i} /> })}
          </MuscleView>
        </g>
      )}
    />
  )
}

// 🌀 dry food is stuck; with fibre and water it slides
export function GutClip({ onEnd }: P) {
  const [path, setPath] = useState<SVGPathElement | null>(null)
  return (
    <Clip
      title="Why did it hurt?"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'Dry food without fibre gets stuck.' }, { at: 2.8, text: 'Fibre and water make it soft. Now it slides through.' }]}
      draw={(t) => { const soft = ease(t, 2.8, 3.8); return <g><Paint /><path ref={setPath} d={GUT} fill="none" /><Gut path={path} at={t < 2.8 ? 0.36 + Math.sin(t * 8) * 0.004 : mix(0.36, 1, ease(t, 3.4, 6.8))} soft={soft} t={t} />{t < 2.8 && <Txt x={404} y={146} size={19} fill="#c81e4b">stuck!</Txt>}{t >= 3 && <><Food id="leaves" x={414} y={104} s={0.9} /><Food id="water" x={414} y={176} s={0.9} /></>}</g> }}
    />
  )
}
