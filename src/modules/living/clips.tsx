import Clip from '../game/Clip'
import { ease } from '../game/ease'
import { Txt } from '../kit'
import { Animal } from '../art/Creatures'
import { Herb, Leaf, Meadow, Paint, Roots, Shrub, Tree } from '../art/Nature'

// 🎬 One short clip for each level: one thing that moves, one short sentence for each part.

type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// 🌱 Level 1: the wind shows how soft or hard the three stems are
export function StemClip({ onEnd }: P) {
  return (
    <Clip
      title="The wind comes!"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'The herb is soft. It bends down.' },
        { at: 3.2, text: 'The shrub has many hard stems. It only shakes.' },
        { at: 6.4, text: 'The tree has one thick trunk. It stands strong.' },
      ]}
      draw={(t) => {
        const now = t < 3.2 ? 0 : t < 6.4 ? 1 : 2
        const gust = 0.7 + 0.3 * Math.sin(t * 5)
        return (
          <Meadow g={196} h={250}>
            <ellipse cx={[80, 224, 372][now]} cy={198} rx={64} ry={12} fill="#fff" opacity="0.45" />
            <Herb x={80} y={196} grow={1.35} sway={46 * gust} /><Shrub x={224} y={196} grow={1.35} sway={14 * gust * Math.sin(t * 7)} /><Tree x={372} y={196} grow={1.45} sway={3 * Math.sin(t * 4)} />
            {range(9).map((i) => { const x = ((t * (210 + i * 22) + i * 90) % 620) - 90; return <path key={i} d={`M${x} ${58 + i * 14}q22 -7 44 0t36 0`} stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.65" /> })}
            {['Herb', 'Shrub', 'Tree'].map((n, i) => <Txt key={n} x={[80, 224, 372][i]} y={232} size={22} fill={i === now ? '#fff3a6' : '#fff'}>{n}</Txt>)}
          </Meadow>
        )
      }}
    />
  )
}

const RAIN = range(16)
// 🌧️ Level 2: soil runs away, roots hold it, one long root drinks deep water
export function RootClip({ onEnd }: P) {
  return (
    <Clip
      title="What do roots do?"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'Rain falls on empty soil. The soil runs away.' },
        { at: 3.4, text: 'Many thin roots hold the soil like fingers.' },
        { at: 6.8, text: 'One long root drinks the water deep down.' },
      ]}
      draw={(t) => {
        const part = t < 3.4 ? 0 : t < 6.8 ? 1 : 2
        const sip = ease(t, 6.9, 8.6)
        return (
          <Meadow g={104} h={250} dim={part < 2 ? 'storm' : undefined} bare={part === 0}>
            {part < 2 && RAIN.map((i) => { const y = (t * 330 + i * 37) % 118; return <path key={i} d={`M${(i * 31 + 12) % 460} ${y - 14}l-3 14`} stroke="#cbe8ff" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" /> })}
            {part < 2 && range(22).map((i) => { const run = part === 0 ? ease(t, 0.7 + (i % 11) * 0.12, 3.3) : 0; return <circle key={i} cx={36 + (i % 11) * 39 + run * 190} cy={118 + Math.floor(i / 11) * 22 + Math.sin(run * 9) * 5} r={9.5} fill={i % 2 ? '#c98d52' : '#b0743c'} opacity={1 - run * 0.85} /> })}
            {part === 1 && [80, 180, 280, 380].map((x) => <g key={x}><Herb x={x} y={104} grow={1.15} sway={Math.sin(t * 4) * 6} /><Roots x={x} y={104} kind="fibrous" s={1.65} grow={ease(t, 3.4, 5)} /></g>)}
            {part === 2 && (
              <g>
                <path d="M0 214Q115 206 230 214T460 214V250H0Z" fill="url(#i2-water)" />
                <Tree x={230} y={104} grow={0.92} sway={Math.sin(t * 2) * 3} /><Roots x={230} y={104} kind="tap" s={1.3} />
                {range(5).map((i) => { const f = (t * 0.55 + i / 5) % 1; return sip > 0.2 && <circle key={i} cx={230} cy={222 - f * 118} r={5} fill="#8fe3fb" stroke="#fff" strokeWidth="1.4" /> })}
              </g>
            )}
          </Meadow>
        )
      }}
    />
  )
}

// 🍃 Level 3: water climbs from the roots into the leaf
export function VeinClip({ onEnd }: P) {
  return (
    <Clip
      title="Lines on a leaf"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'Water goes up from the roots into the leaf.' },
        { at: 3.2, text: 'One long root: the leaf has a web.' },
        { at: 6.2, text: 'Many thin roots: the leaf has lines side by side.' },
      ]}
      length={9.4}
      draw={(t) => {
        const flow = ease(t, 0.9, 3)
        const now = t < 3.2 ? 2 : t < 6.2 ? 0 : 1
        return (
          <Meadow g={162} h={250}>
            {([['net', 'tap', 126], ['lines', 'fibrous', 334]] as const).map(([kind, root, x], i) => (
              <g key={kind} opacity={now === 2 || now === i ? 1 : 0.35}>
                <Roots x={x} y={164} kind={root} s={root === 'tap' ? 0.85 : 1.6} />
                <path d={`M${x} 164V130`} stroke="#3f9f3c" strokeWidth="5" />
                <Leaf x={x} y={82} kind={kind} s={1.18} flow={flow} />
                {t < 3.2 && range(4).map((k) => { const f = (t * 0.8 + k / 4) % 1; return <circle key={k} cx={x} cy={226 - f * 92} r={4.4} fill="#8fe3fb" stroke="#fff" strokeWidth="1.2" /> })}
              </g>
            ))}
            {now === 0 && <><Txt x={176} y={62} size={21} anchor="start">a web</Txt><Txt x={164} y={214} size={18} anchor="start" fill="#fff">one long root</Txt></>}
            {now === 1 && <><Txt x={296} y={62} size={21} anchor="end">lines</Txt><Txt x={258} y={214} size={18} anchor="end" fill="#fff">many thin roots</Txt></>}
          </Meadow>
        )
      }}
    />
  )
}

// 🐃 Level 4: a warm coat in the snow
export function CoatClip({ onEnd }: P) {
  return (
    <Clip
      title="A body for its home"
      onEnd={onEnd}
      length={6.4}
      lines={[
        { at: 0, text: 'It is very cold here. But the yak is warm!' },
        { at: 3.2, text: 'The wind cannot get through its thick fur.' },
      ]}
      draw={(t) => (
        <g>
          <Paint />
          <rect width={460} height={250} fill="url(#i2-grey)" /><path d="M0 170L70 90L130 150L210 60L300 160L370 96L460 176V250H0Z" fill="#aebfd2" /><path d="M210 60L236 90L216 84L204 96L190 82ZM70 90L88 108L72 104L58 104Z" fill="#fff" />
          <path d="M0 196Q120 178 240 194T460 190V250H0Z" fill="#fff" />
          <ellipse cx={238} cy={132} rx={112} ry={76} fill="#ffb13d" opacity={0.16 + 0.14 * ease(t, 3.2, 4.4)} />
          <Animal id="yak" x={232} y={216} s={2.5} t={t} />
          {range(8).map((i) => { const f = (t * 0.75 + i / 8) % 1; const x = -30 + f * 190; return <path key={i} d={`M${x} ${92 + (i % 4) * 30}q14 -6 28 0t${f > 0.75 ? 10 : 24} ${f > 0.75 ? -18 : 0}`} stroke="#4f9be0" strokeWidth="4" fill="none" strokeLinecap="round" opacity={f > 0.8 ? (1 - f) * 5 : 0.9} /> })}
          {range(18).map((i) => <circle key={i} cx={(i * 57 + t * 60) % 470} cy={(i * 41 + t * 46) % 250} r={2.4 + (i % 3)} fill="#fff" />)}
        </g>
      )}
    />
  )
}
