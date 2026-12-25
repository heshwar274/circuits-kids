import Clip from '../game/Clip'
import { ease } from '../game/ease'
import { Txt } from '../kit'
import { Rover } from './Rover'

// 🎬 The "inside view" clips of the rover game: each SHOWS how a part of the rover works, in about 10 seconds.

type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
type Pt = [number, number]
// a point a part f (0 to 1) of the way along a line of points
function along(pts: Pt[], f: number): Pt {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  let d = Math.max(0, Math.min(1, f)) * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const k = d / lens[i]
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]
    }
    d -= lens[i]
  }
  return pts[pts.length - 1]
}
const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('')

function Sun({ x, y, r = 22 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {range(8).map((k) => <path key={k} d={`M${x + Math.cos(k * 0.785) * (r + 4)} ${y + Math.sin(k * 0.785) * (r + 4)}L${x + Math.cos(k * 0.785) * (r + 12)} ${y + Math.sin(k * 0.785) * (r + 12)}`} stroke="#f59e0b" strokeWidth="3" />)}
      <circle cx={x} cy={y} r={r} fill="#facc15" stroke="#f59e0b" strokeWidth="3" />
    </g>
  )
}
function Battery({ x, y, fill, cold }: { x: number; y: number; fill: number; cold?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={40} height={56} rx={5} fill="#fff" stroke="#1f2937" strokeWidth="3" />
      <rect x={x + 13} y={y - 7} width={14} height={7} fill="#1f2937" />
      <rect x={x + 4} y={y + 52 - 48 * fill} width={32} height={48 * fill} rx={3} fill={fill > 0.5 ? '#22c55e' : '#f59e0b'} />
      {cold && <rect x={x} y={y} width={40} height={56} rx={5} fill="#bae6fd" opacity="0.6" />}
      {cold && <text x={x + 20} y={y + 36} fontSize="20" textAnchor="middle">❄️</text>}
    </g>
  )
}
export function Earth({ x, y, r = 18, glow }: { x: number; y: number; r?: number; glow?: boolean }) {
  return (
    <g>
      {glow && <circle cx={x} cy={y} r={r + 10} fill="#86efac" opacity="0.6" />}
      <circle cx={x} cy={y} r={r} fill="#2563eb" />
      <path d={`M${x - r * 0.6} ${y - r * 0.3}q${r * 0.5} -${r * 0.6} ${r} -${r * 0.1}q${r * 0.3} ${r * 0.6} -${r * 0.3} ${r * 0.8}z`} fill="#16a34a" />
    </g>
  )
}

// ⚡ Level 1: the power chain of the rover: Sun → panel → battery → radio → Earth
const WIRE: Pt[] = [[160, 124], [160, 160]]
const RADIO: Pt[] = [[180, 200], [330, 200], [330, 150]]
export function PowerClip({ onEnd }: P) {
  return (
    <Clip
      title="How does the rover get its power?"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'Sunlight falls on the solar panel on top of the rover.' },
        { at: 2.5, text: 'The panel turns light into electricity. It flows into the battery.' },
        { at: 5, text: 'The battery runs the radio. The antenna sends messages to Earth.' },
        { at: 7.5, text: 'Sun, panel, battery, antenna, Earth: if ONE link breaks, the rover goes silent.' },
      ]}
      draw={(t) => {
        const fill = 0.1 + 0.85 * ease(t, 2.5, 5.5)
        return (
          <g>
            <rect width={460} height={250} fill="#fde2c6" />
            <rect y={226} width={460} height={24} fill="#c2410c" />
            <Sun x={50} y={44} />
            {/* rays */}
            {range(6).map((i) => {
              const f = ((t * 0.9 + i / 6) % 1)
              const end: Pt = [100 + i * 24, 110]
              const p = along([[60, 54], end], f)
              return <g key={i}><path d={line([[60, 54], end])} stroke="#facc15" strokeWidth="2" opacity="0.5" /><circle cx={p[0]} cy={p[1]} r={4} fill="#facc15" /></g>
            })}
            <rect x={90} y={110} width={140} height={14} fill="#1e3a8a" stroke="#1f2937" strokeWidth="2" />
            {range(5).map((k) => <path key={k} d={`M${110 + k * 25} 110V124`} stroke="#60a5fa" />)}
            <Txt x={160} y={102} size={12} fill="#1e3a8a">solar panel</Txt>
            {/* panel → battery */}
            <path d={line(WIRE)} stroke="#1f2937" strokeWidth="4" />
            {t > 2.5 && range(3).map((i) => { const p = along(WIRE, ((t * 1.2 + i / 3) % 1)); return <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="#fde047" stroke="#a16207" /> })}
            <Battery x={140} y={166} fill={fill} />
            <Txt x={110} y={200} size={12} anchor="end" fill="#14532d">battery</Txt>
            {/* battery → radio → antenna */}
            <path d={line(RADIO)} stroke="#1f2937" strokeWidth="4" fill="none" opacity={t > 5 ? 1 : 0.3} />
            {t > 5 && range(4).map((i) => { const p = along(RADIO, ((t * 0.8 + i / 4) % 1)); return <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="#fde047" stroke="#a16207" /> })}
            <rect x={312} y={186} width={36} height={26} rx={4} fill="#e5e7eb" stroke="#1f2937" strokeWidth="2" />
            <Txt x={330} y={204} size={11}>radio</Txt>
            <path d="M330 150l-16 -26h32z" fill="#d1d5db" stroke="#1f2937" strokeWidth="2" />
            <Txt x={360} y={150} size={12} anchor="start">antenna</Txt>
            {t > 5.5 && range(4).map((k) => { const r = ((t - 5.5) * 40 + k * 22) % 88; return <path key={k} d={`M${330 + r * 0.7} ${120 - r * 0.7 - 8}a${12 + r * 0.2} ${12 + r * 0.2} 0 0 1 ${16} ${8}`} stroke="#2563eb" strokeWidth="2.5" fill="none" opacity={1 - r / 90} /> })}
            <Earth x={430} y={36} glow={t > 6.5} />
            <Txt x={430} y={72} size={12} fill="#1e3a8a">Earth</Txt>
            {t > 7.5 && (
              <g className="pop-in">
                <rect x={60} y={6} width={340} height={26} rx={13} fill="#fff" stroke="#1f2937" strokeWidth="2" />
                <Txt x={230} y={24} size={14} fill="#0f172a">☀️ → 🟦 → 🔋 → 📡 → 🌍  one chain</Txt>
              </g>
            )}
          </g>
        )
      }}
    />
  )
}

// 🔎 Level 2: three suspects, each breaks a different link of the chain
export function SuspectsClip({ onEnd }: P) {
  const cols = [
    { x: 0, name: '🟫 Dust?', from: 2.5 },
    { x: 155, name: '📡 Antenna?', from: 5 },
    { x: 310, name: '❄️ Cold battery?', from: 7.5 },
  ]
  return (
    <Clip
      title="Three suspects: where could the chain break?"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'The crew has three ideas. Each one breaks a different link.' },
        { at: 2.5, text: 'Dust: the light stops on the dust and never reaches the panel.' },
        { at: 5, text: 'Antenna turned away: the message flies off into space.' },
        { at: 7.5, text: 'A frozen battery cannot store power. Each idea can be TESTED.' },
      ]}
      draw={(t) => (
        <g>
          <rect width={460} height={250} fill="#fde2c6" />
          {cols.map((c, ci) => {
            const on = t >= c.from
            const k = ease(t, c.from, c.from + 1.5)
            const fillB = ci === 0 ? 0.6 - 0.5 * k : ci === 2 ? 0.15 : 0.9
            return (
              <g key={c.name} transform={`translate(${c.x} 0)`} opacity={t < 2.5 || on ? 1 : 0.45}>
                <rect x={5} y={6} width={140} height={238} rx={12} fill="#fff" opacity="0.55" stroke={on && t < c.from + 2.5 ? '#dc2626' : 'none'} strokeWidth="4" />
                <Txt x={75} y={28} size={14} fill="#7c2d12">{c.name}</Txt>
                <Sun x={30} y={58} r={12} />
                {range(3).map((i) => {
                  const stop = ci === 0 && on ? 104 : 118
                  const f = ((t * 0.9 + i / 3) % 1)
                  const p = along([[36, 66], [60 + i * 18, stop]], f)
                  return <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill="#facc15" />
                })}
                {ci === 0 && <rect x={46} y={104} width={60} height={14 * k} fill="#92400e" opacity="0.9" />}
                <rect x={46} y={118} width={60} height={9} fill="#1e3a8a" />
                <path d="M76 127V150" stroke="#1f2937" strokeWidth="3" />
                <g transform="translate(-74 -16) scale(0.75)">
                  <Battery x={180} y={225} fill={fillB} cold={ci === 2 && on} />
                </g>
                {ci === 2 && on && range(2).map((i) => { const p = along([[76, 130], [76, 150]], (((t - c.from) * 0.15 + i / 2) % 1)); return <circle key={i} cx={p[0]} cy={p[1]} r={3} fill="#fde047" stroke="#a16207" /> })}
                {/* antenna and its waves */}
                <g transform={`translate(118 196) rotate(${ci === 1 ? -90 * k : 0})`}>
                  <path d="M0 0l-9 -16h18z" fill="#d1d5db" stroke="#1f2937" strokeWidth="1.5" />
                </g>
                {range(3).map((i) => {
                  const r = ((t * 30 + i * 16) % 48)
                  const ang = ci === 1 ? (-90 - 90 * k) * (Math.PI / 180) : -Math.PI / 2
                  return <circle key={i} cx={118 + Math.cos(ang) * (16 + r)} cy={186 + Math.sin(ang) * (16 + r)} r={3} fill="#2563eb" opacity={1 - r / 50} />
                })}
                <Txt x={75} y={236} size={12} fill={on ? '#b91c1c' : '#334155'}>{!on ? '?' : ci === 0 ? 'light blocked' : ci === 1 ? 'misses Earth' : 'cannot charge'}</Txt>
              </g>
            )
          })}
        </g>
      )}
    />
  )
}

// 📡 Level 3: the antenna sends a narrow beam, like a torch
export function AntennaClip({ onEnd }: P) {
  return (
    <Clip
      title="How does the antenna talk to Earth?"
      length={8}
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'The antenna sends the message in a narrow beam, like a torch.' },
        { at: 2.5, text: 'Pointed the wrong way, the beam misses Earth. Nobody hears it.' },
        { at: 5, text: 'Turn it to face Earth, and the message gets through!' },
      ]}
      draw={(t) => {
        const aim = -Math.atan2(200 - 50, 400 - 70) // towards Earth
        const ang = -0.2 + (aim + 0.2) * ease(t, 5, 6.5) // from almost flat to Earth
        const hit = t > 6.5
        return (
          <g>
            <rect width={460} height={250} fill="#0f172a" />
            {range(14).map((i) => <circle key={i} cx={(i * 67) % 460} cy={(i * 41) % 180} r={1.4} fill="#fff" />)}
            <rect y={210} width={460} height={40} fill="#c2410c" />
            <path d={`M70 200L${70 + Math.cos(ang - 0.12) * 460} ${200 + Math.sin(ang - 0.12) * 460}L${70 + Math.cos(ang + 0.12) * 460} ${200 + Math.sin(ang + 0.12) * 460}Z`} fill="#60a5fa" opacity="0.18" />
            {range(5).map((i) => {
              const r = ((t * 120 + i * 80) % 400) + 20
              return <path key={i} d={`M${70 + Math.cos(ang - 0.1) * r} ${200 + Math.sin(ang - 0.1) * r}Q${70 + Math.cos(ang) * (r + 8)} ${200 + Math.sin(ang) * (r + 8)} ${70 + Math.cos(ang + 0.1) * r} ${200 + Math.sin(ang + 0.1) * r}`} stroke="#93c5fd" strokeWidth="3" fill="none" />
            })}
            <g transform={`translate(70 200) rotate(${(ang * 180) / Math.PI + 90})`}>
              <path d="M0 0l-14 -24h28z" fill="#d1d5db" stroke="#fff" strokeWidth="2" />
            </g>
            <rect x={48} y={200} width={44} height={14} rx={3} fill="#e5e7eb" />
            <Earth x={400} y={50} r={22} glow={hit} />
            <Txt x={384} y={92} size={13} fill={hit ? '#86efac' : '#bae6fd'}>{hit ? '✅ Message received!' : 'Earth: …silence'}</Txt>
          </g>
        )
      }}
    />
  )
}

// ☀️ Level 4: why noon gives the most power; and what dust does
export function SunAngleClip({ onEnd }: P) {
  return (
    <Clip
      title="Why is noon the best time?"
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'Early morning: the Sun is low. Its light comes slanting, so only a few rays land on the panel.' },
        { at: 3.5, text: 'At noon the Sun is high. Light falls straight down: the most rays hit the panel.' },
        { at: 6.5, text: 'With dust on top, most rays are stopped. Only about a quarter get through.' },
      ]}
      draw={(t) => {
        const deg = 15 + 75 * ease(t, 0.5, 4.5)
        const th = (deg * Math.PI) / 180
        const dusty = t > 6.5
        const gap = 18 / Math.sin(th)
        const hits = range(30).map((k) => 130 + 6 + k * gap).filter((x) => x <= 330)
        const through = hits.filter((x) => !dusty || x > 280)
        const sx = 230 - Math.cos(th) * 190
        const sy = 206 - Math.sin(th) * 170
        return (
          <g>
            <rect width={460} height={250} fill="#fde2c6" />
            <rect y={214} width={460} height={36} fill="#c2410c" />
            {hits.map((x) => {
              const blocked = dusty && x <= 280
              const end = blocked ? 196 : 200
              return <path key={x} d={`M${x - Math.cos(th) * 260} ${end - Math.sin(th) * 260}L${x} ${end}`} stroke={blocked ? '#d6a35c' : '#facc15'} strokeWidth="3" opacity={blocked ? 0.5 : 0.95} />
            })}
            <Sun x={sx} y={sy} r={18} />
            <rect x={130} y={200} width={200} height={12} fill="#1e3a8a" stroke="#1f2937" strokeWidth="2" />
            {dusty && <rect x={130} y={192} width={150} height={9} fill="#92400e" className="pop-in" />}
            <rect x={300} y={8} width={152} height={52} rx={10} fill="#fff" stroke="#1f2937" strokeWidth="2" />
            <Txt x={376} y={28} size={13}>{deg < 50 ? '🌅 morning' : dusty ? '🟫 noon, dusty' : '☀️ noon'}</Txt>
            <Txt x={376} y={50} size={15} fill="#15803d">rays on panel: {through.length}</Txt>
          </g>
        )
      }}
    />
  )
}

// 📨 Level 5: the beep of the rover flies to Earth at the speed of light, and still takes minutes
export function RadioClip({ onEnd }: P) {
  return (
    <Clip
      title="How does the beep reach Earth?"
      length={9}
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'The beep leaves the antenna of the rover as radio waves.' },
        { at: 2.5, text: 'Radio waves fly at the speed of light: 3 lakh kilometres every second!' },
        { at: 5.5, text: 'But Mars is so far away that it still takes about 12 minutes to reach Earth.' },
      ]}
      draw={(t) => {
        const f = ease(t, 0.8, 7.5)
        const x = 80 + f * 300
        return (
          <g>
            <rect width={460} height={250} fill="#0f172a" />
            {range(18).map((i) => <circle key={i} cx={(i * 53) % 460} cy={20 + ((i * 37) % 210)} r={1.4} fill="#fff" />)}
            <circle cx={50} cy={130} r={30} fill="#c2410c" />
            <Txt x={50} y={182} size={13} fill="#fde68a">Mars</Txt>
            <Earth x={410} y={130} r={30} glow={f >= 1} />
            <Txt x={410} y={182} size={13} fill="#bae6fd">Earth</Txt>
            <path d={`M80 130H${x}`} stroke="#facc15" strokeWidth="2" strokeDasharray="6 6" />
            {range(3).map((k) => <path key={k} d={`M${x - k * 12} 116q8 14 0 28`} stroke="#fde047" strokeWidth="3" fill="none" opacity={1 - k * 0.3} />)}
            <Txt x={230} y={40} size={16} fill="#fff">{f < 1 ? `⏱️ ${Math.round(f * 12)} minutes…` : '✅ Earth got it after 12 minutes'}</Txt>
            <Txt x={230} y={228} size={13} fill="#94a3b8">about 22 crore km away (it changes as the planets move)</Txt>
          </g>
        )
      }}
    />
  )
}

// 👂 Level 3: how can a silent rover hear a command? Listening needs little power, a beep to Earth needs a lot.
export function WeakClip({ onEnd }: P) {
  return (
    <Clip
      title="Can a silent rover still hear us?"
      length={12}
      onEnd={onEnd}
      lines={[
        { at: 0, text: 'The rover is not dead. It is only very weak: its battery is almost empty.' },
        { at: 3, text: 'Listening needs very little power. So it can still hear us!' },
        { at: 6, text: 'A beep to Earth needs a lot of power. That is why it stays silent.' },
        { at: 9, text: 'When you are very ill, you can hear your mother, but you cannot shout. It is the same!' },
      ]}
      draw={(t) => {
        const need = t < 6 ? ease(t, 3.2, 4.4) * 0.12 : 0.12 + ease(t, 6.2, 7.6) * 0.8 // how much power it needs
        if (t >= 9)
          return (
            <g>
              <rect width={460} height={250} fill="#fef3c7" />
              <rect x={24} y={150} width={220} height={60} rx={10} fill="#60a5fa" stroke="#1f2937" strokeWidth="3" /><rect x={24} y={128} width={64} height={34} rx={12} fill="#fff" stroke="#1f2937" strokeWidth="2.5" />
              <path d="M30 210V228M238 210V228" stroke="#78350f" strokeWidth="8" />
              <text x={82} y={150} fontSize="56" textAnchor="middle">🤒</text>
              <text x={385} y={170} fontSize="92" textAnchor="middle">👩🏽</text>
              {range(3).map((i) => { const f = (t * 0.5 + i / 3) % 1; return <path key={i} d="M8 -14Q-4 0 8 14" transform={`translate(${330 - f * 190} 118)`} stroke="#16a34a" strokeWidth="4" fill="none" opacity={1 - f * 0.6} /> })}
              <Txt x={236} y={84} size={17} fill="#15803d">👂 “How are you?” I can hear it</Txt>
              {t > 10.2 && <Txt x={150} y={240} size={17} fill="#b91c1c">🤫 but I cannot shout</Txt>}
            </g>
          )
        return (
          <g>
            <rect width={460} height={250} fill="#fde2c6" /><rect y={206} width={460} height={44} fill="#c2410c" />
            <Earth x={420} y={40} r={22} />
            <svg x={0} y={70} width={250} height={150} viewBox="100 62 250 150"><Rover x={215} y={198} dust={1} light="red" /></svg>
            {/* the battery, and the power that it needs */}
            <Battery x={360} y={120} fill={0.14} />
            <Txt x={380} y={200} size={15}>almost empty</Txt>
            {t > 3 && t < 6 && range(3).map((i) => { const f = (t * 0.45 + i / 3) % 1; return <path key={i} d="M8 -12Q-4 0 8 12" transform={`translate(${392 - f * 230} ${48 + f * 58}) rotate(-14)`} stroke="#2563eb" strokeWidth="4" fill="none" /> })}
            {t > 6.6 && t < 9 && range(2).map((i) => { const f = ((t - 6.6) * 0.6 + i / 2) % 1; return <path key={i} d="M-6 -10Q5 0 -6 10" transform={`translate(${170 + f * 60} ${98 - f * 14}) rotate(-14)`} stroke="#dc2626" strokeWidth="4" fill="none" opacity={1 - f} /> })}
            {t > 3 && (
              <g>
                <rect x={20} y={12} width={300} height={48} rx={12} fill="#fff" stroke="#1f2937" strokeWidth="2" />
                <Txt x={32} y={32} size={16} anchor="start">{t < 6 ? '👂 to listen' : '📡 to send a beep'}</Txt>
                <Txt x={308} y={32} size={16} anchor="end" fill={t < 6 ? '#15803d' : '#b91c1c'}>{t < 6 ? 'little power ✓' : 'much power ✗'}</Txt>
                <rect x={32} y={40} width={276} height={12} rx={6} fill="#e2e8f0" /><rect x={32} y={40} width={276 * need} height={12} rx={6} fill={t < 6 ? '#16a34a' : '#dc2626'} />
              </g>
            )}
          </g>
        )
      }}
    />
  )
}
