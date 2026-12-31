import { cheer, beep, click, thud } from '../game/sounds'
import { ease, lin, mix } from '../game/ease'
import { Kid } from '../game/People'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Txt } from '../kit'
import { Earth } from './clips'
import ControlRoom, { Rock } from './ControlRoom'
import { CREW } from './crew'
import { INK, Mars, Rover } from './Rover'
import { SciencePicture } from './ScienceSteps'

// 🎬 Before level 1: a pen that stops writing (the same thinking, at home), then the life of the rover:
// what it is, launch, journey, landing, driving, weeks of photos, and one morning without an answer.
// Level 1 goes on with the last photo. The story shows dust, cold nights and soft sand, but never says which of
// them was the cause: the student finds that out in the levels.

const W = 460
const H = 250
const G = 200 // the ground on Mars
const SPACE = '#0f172a'
const STARS = Array.from({ length: 40 }, (_, i) => [(i * 137) % W, (i * 89) % H, 0.6 + (i % 3) * 0.5])

const Stars = () => <g>{STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.8" />)}</g>
const MarsBall = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#c2410c" />
    <circle cx={x - r * 0.35} cy={y - r * 0.3} r={r * 0.2} fill="#9a3412" />
    <circle cx={x + r * 0.35} cy={y + r * 0.15} r={r * 0.14} fill="#9a3412" />
    <circle cx={x - r * 0.1} cy={y + r * 0.5} r={r * 0.12} fill="#9a3412" />
  </g>
)

// ---------- the pen ----------

const WORDS = 'My science book'
const CH = 17 // the width of one letter
function Writing({ n, faint }: { n: number; faint?: boolean }) {
  return (
    <g>
      <rect width={W} height={H} fill="#fef9c3" />
      {[70, 115, 160, 205].map((y) => <path key={y} d={`M0 ${y}H${W}`} stroke="#93c5fd" strokeWidth="2" />)}
      <path d="M50 0V250" stroke="#fca5a5" strokeWidth="2" />
      {[...WORDS].slice(0, Math.floor(n)).map((c, i) => (
        <text key={i} x={70 + i * CH} y={110} fontSize="28" fontFamily="monospace" fontWeight="700" fill="#1d4ed8" opacity={faint ? Math.max(0.05, 1 - Math.max(0, i - 3) * 0.24) : 1}>{c}</text>
      ))}
    </g>
  )
}
// (x, y) = the tip
const Pen = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) rotate(35)`}>
    <path d="M0 0L-7 -20H7Z" fill="#fbbf24" stroke={INK} strokeWidth="2" />
    <rect x={-8} y={-120} width={16} height={100} rx={3} fill="#2563eb" stroke={INK} strokeWidth="2" />
    <rect x={-8} y={-128} width={16} height={12} rx={3} fill="#1e3a8a" />
  </g>
)
const PenInside = ({ t }: { t: number }) => (
  <g>
    <rect width={W} height={H} fill="#e0f2fe" />
    <g transform={`translate(0 ${mix(-60, 0, ease(t, 0, 0.8))})`}>
      <path d="M50 125L100 103V147Z" fill="#fbbf24" stroke={INK} strokeWidth="3" />
      <rect x={100} y={99} width={300} height={52} rx={10} fill="#fff" fillOpacity="0.7" stroke={INK} strokeWidth="3" />
      <rect x={104} y={115} width={250} height={20} rx={6} fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
      <rect x={104} y={117} width={10} height={16} fill="#1d4ed8" />
    </g>
    {t > 1 && <g className="pop-in"><circle cx={225} cy={125} r={44} fill="none" stroke="#f59e0b" strokeWidth="6" /><path d="M257 157L290 192" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" /></g>}
    {t > 1.4 && <Txt x={225} y={52} size={20} fill="#b91c1c">No ink inside!</Txt>}
  </g>
)

// ---------- the rocket ----------

// (x, y) = the middle of its bottom
function Rocket({ x, y, s = 1, turn = 0, flame }: { x: number; y: number; s?: number; turn?: number; flame?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
      {flame && <path d="M-14 0Q0 62 14 0Z" fill="#f97316"><animate attributeName="d" values="M-14 0Q0 62 14 0Z;M-14 0Q0 84 14 0Z;M-14 0Q0 62 14 0Z" dur="0.25s" repeatCount="indefinite" /></path>}
      {flame && <path d="M-7 0Q0 34 7 0Z" fill="#fde047" />}
      <path d="M-22 -34L-40 0H-22ZM22 -34L40 0H22Z" fill="#dc2626" stroke={INK} strokeWidth="2" />
      <rect x={-22} y={-120} width={44} height={120} fill="#f8fafc" stroke={INK} strokeWidth="2.5" />
      <path d="M-22 -120Q-20 -160 0 -172Q20 -160 22 -120Z" fill="#dc2626" stroke={INK} strokeWidth="2.5" />
      <rect x={-18} y={-108} width={36} height={36} rx={5} fill="#bae6fd" stroke={INK} strokeWidth="2" />
      <g transform="translate(0 -77) scale(0.25)"><Rover x={0} y={0} light="green" /></g>
    </g>
  )
}
const Pad = () => (
  <g>
    <rect width={W} height={H} fill="#7dd3fc" />
    <circle cx={60} cy={45} r={22} fill="#facc15" />
    <rect y={215} width={W} height={35} fill="#4d7c0f" />
    <rect x={165} y={205} width={130} height={12} fill="#475569" />
    <path d="M170 205V60M185 205V60M170 60H185M170 95L185 75M170 135L185 115M170 175L185 155" stroke="#64748b" strokeWidth="4" />
  </g>
)

// 🇮🇳 the flag of India in a raised hand: saffron on top, white with the blue wheel of 24 spokes, green. (0, 0) = the hand
function Flag({ t }: { t: number }) {
  const a = Math.sin(t * 7) * 3 // the cloth ripples
  const band = (y: number) => `M0 ${y}C12 ${y - a} 24 ${y + a} 36 ${y}V${y + 8}C24 ${y + 8 + a} 12 ${y + 8 - a} 0 ${y + 8}Z`
  return (
    <g transform={`rotate(${Math.sin(t * 5) * 13})`}>
      <path d="M0 6V-66" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
      <path d={band(-64)} fill="#ff9933" />
      <path d={band(-56)} fill="#fff" />
      <path d={band(-48)} fill="#138808" />
      <g transform="translate(18 -52)" stroke="#000080" fill="none">
        <circle r={3.4} strokeWidth="0.9" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -3.4V3.4" strokeWidth="0.25" transform={`rotate(${i * 15})`} />)}
      </g>
    </g>
  )
}
// the crew at the launch. After lift-off (up: seconds since then) some of them raise a flag and wave; the others watch
const WAVES = ['tara', 'om']
const LaunchCrew = ({ up }: { up: number }) => (
  <g>
    {CREW.map((p, i) => (
      <g key={p.id} transform={`translate(${318 + i * 37} 238) scale(0.7)`}>
        <Kid p={p} x={0} y={0} mood="happy" />
        {up > 0.2 && WAVES.includes(p.id) && (
          <g>
            <path d="M13 -61L23 -80" stroke={p.skin} strokeWidth="6" strokeLinecap="round" />
            <g transform={`translate(23 -82) scale(${ease(up, 0.2, 0.7)})`}><Flag t={up + i * 0.35} /></g>
          </g>
        )}
      </g>
    ))}
  </g>
)

function Launch({ t }: { t: number }) {
  const up = Math.max(0, t - 3)
  return (
    <g>
      <Pad />
      <LaunchCrew up={up} />
      {up > 0 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={190 + i * 20} cy={208} r={10 + 8 * Math.min(1.6, up) + (i % 2) * 5} fill="#f1f5f9" opacity={Math.max(0, 0.95 - up * 0.22)} />)}
      <Rocket x={230} y={205 - 34 * up * up} flame={t > 2.4} />
      {t < 3 && <text x={370} y={95} fontSize="80" fontWeight="900" textAnchor="middle" fill="#b91c1c">{3 - Math.floor(t)}</text>}
      {up > 0 && up < 2 && <Txt x={370} y={85} size={28} fill="#b91c1c">GO!</Txt>}
    </g>
  )
}

// from the Earth to Mars, then round and round it
const MX = 360
const MY = 115
function Journey({ t }: { t: number }) {
  const go = ease(t, 0, 4.5)
  const round = Math.max(0, t - 4.5) * 1.5
  const flying = t < 4.5
  const x = flying ? mix(70, MX - 72, go) : MX - 72 * Math.cos(round)
  const y = flying ? 175 - Math.sin(go * Math.PI) * 90 - 60 * go : MY - 72 * Math.sin(round)
  const slope = -Math.cos(go * Math.PI) * 90 * Math.PI - 60
  const turn = flying ? (Math.atan2(slope, MX - 142) * 180) / Math.PI + 90 : (Math.atan2(-Math.cos(round), Math.sin(round)) * 180) / Math.PI + 90
  return (
    <g>
      <rect width={W} height={H} fill={SPACE} />
      <Stars />
      <Earth x={60} y={185} r={30} />
      <Txt x={60} y={236} size={15} fill="#bfdbfe">Earth</Txt>
      <MarsBall x={MX} y={MY} r={42} />
      <Txt x={MX} y={232} size={15} fill="#fdba74">Mars</Txt>
      <circle cx={MX} cy={MY} r={72} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 6" opacity={flying ? 0 : 1} />
      <Rocket x={x} y={y} s={0.22} turn={turn} flame={flying} />
      <rect x={130} y={12} width={150} height={32} rx={14} fill="#fff" />
      <Txt x={205} y={34} size={17} fill="#0f172a">🗓️ Month {Math.max(1, Math.ceil(go * 7))}</Txt>
    </g>
  )
}

// ---------- on Mars ----------

const Ground = () => <Mars w={W} h={H} ground={G} />
const Chute = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-60 -60L-30 0M60 -60L30 0M0 -60V0" stroke={INK} strokeWidth="2" />
    <path d="M-64 -58Q-60 -118 0 -120Q60 -118 64 -58Q48 -70 32 -58Q16 -70 0 -58Q-16 -70 -32 -58Q-48 -70 -64 -58Z" fill="#f97316" stroke={INK} strokeWidth="2.5" />
    <path d="M-32 -58Q-28 -104 0 -120Q28 -104 32 -58Q16 -70 0 -58Q-16 -70 -32 -58Z" fill="#fff" stroke={INK} strokeWidth="2" />
  </g>
)
function Falling({ t }: { t: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#fde2c6" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { // the air rushes past
        const y = H - ((t * 420 + i * 67) % (H + 60))
        return <path key={i} d={`M${30 + i * 57} ${y}v44`} stroke="#fff" strokeWidth="4" opacity="0.9" />
      })}
      <g transform={`translate(230 ${140 + Math.sin(t * 9) * 5}) rotate(${Math.sin(t * 7) * 5}) scale(0.7)`}><Rover x={0} y={0} light="green" /></g>
      <path d="M190 158Q230 190 270 158Q262 200 230 214Q198 200 190 158Z" fill="#f97316" opacity="0.7" />
      <Txt x={380} y={60} size={24} fill="#b91c1c">Too fast!</Txt>
    </g>
  )
}
function Landing({ t }: { t: number }) {
  const y = mix(60, G, ease(t, 0, 4.2))
  const s = mix(0.45, 1, ease(t, 0, 4.2)) // it comes closer
  const off = lin(t, 3.2, 5)
  return (
    <g>
      <Ground />
      <g opacity={1 - off}><Chute x={230 + off * 160} y={y - 80 * s - off * 60} k={Math.min(0.7, 0.2 + t)} /></g>
      {t > 2 && t < 4.2 && [-30, 30].map((dx) => <path key={dx} d={`M${230 + dx * s - 7} ${y - 6}q7 40 14 0z`} fill="#f97316" />)}
      {t > 3.4 && t < 5.2 && [150, 185, 275, 310].map((x) => <circle key={x} cx={x} cy={G} r={9 + (t - 3.4) * 9} fill="#fdba74" opacity={Math.max(0, 0.8 - (t - 3.4) * 0.45)} />)}
      <g transform={`translate(230 ${y}) scale(${s})`}><Rover x={0} y={0} light="green" /></g>
      {t > 4.4 && <Txt x={370} y={50} size={22} fill="#15803d">Landed!</Txt>}
    </g>
  )
}

const Signal = ({ bars }: { bars: number }) => (
  <g>
    <rect x={318} y={8} width={134} height={34} rx={12} fill="#fff" stroke={INK} strokeWidth="2" />
    <Txt x={330} y={31} size={14} anchor="start">{bars > 0 ? 'Beep!' : 'Silent'}</Txt>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={390 + i * 14} y={32 - i * 5 - 5} width={9} height={i * 5 + 5} rx={2} fill={i < bars ? '#16a34a' : '#cbd5e1'} />)}
  </g>
)

const PARTS: [at: number, x: number, y: number, text: string, line: string][] = [
  [0.8, 90, 42, '📷 a camera to see', 'M120 50L200 96'],
  [1.7, 345, 74, '📡 talks to Earth', 'M320 80L262 118'],
  [2.6, 370, 238, '⚙️ wheels to drive', 'M325 226L290 208'],
]
function Meet({ t }: { t: number }) {
  return (
    <g>
      <Ground />
      <Rover x={230} y={G} light="green" antenna={0} />
      {PARTS.filter((p) => t > p[0]).map(([, x, y, text, line]) => (
        <g key={text} className="pop-in">
          <path d={line} stroke="#fff" strokeWidth="4" /><path d={line} stroke={INK} strokeWidth="2" />
          <rect x={x - 76} y={y - 17} width={152} height={25} rx={11} fill="#fff" stroke={INK} strokeWidth="2" />
          <Txt x={x} y={y} size={14}>{text}</Txt>
        </g>
      ))}
    </g>
  )
}
function Drive({ t }: { t: number }) {
  const x = mix(80, 300, ease(t, 0.3, 3.8))
  return (
    <g>
      <Ground /><Rock />
      <path d={`M40 206H${x - 48}M40 214H${x - 48}`} stroke="#7c2d12" strokeWidth="3" strokeDasharray="6 5" />
      <Rover x={x} y={G} light="green" antenna={0} wheel={x / 10} />
      <Signal bars={4} />
    </g>
  )
}
// weeks go by: every day a new photo flies to Earth. Days and nights, a little dust, soft sand: nothing is explained.
const LAST = 90
const SHOTS = 6
const SHOT_NAMES = ['a rock', 'a hill', 'a sunset', 'a crater', 'stones', 'my wheel tracks']
// one small photo, 100 wide and 56 high
function Snap({ i }: { i: number }) {
  return (
    <g>
      <rect width={100} height={56} fill={i === 2 ? '#94a3b8' : '#fde2c6'} />
      {i === 2 && <g><circle cx={50} cy={34} r={16} fill="#93c5fd" opacity="0.8" /><circle cx={50} cy={34} r={6} fill="#fff" /></g>}
      {i === 1 && <path d="M10 42L42 10L58 24L92 42Z" fill="#9a3412" />}
      <rect y={36} width={100} height={20} fill="#c2410c" />
      {i === 0 && <path d="M34 46L40 22L58 16L70 44Z" fill="#7c2d12" stroke={INK} strokeWidth="1.5" />}
      {i === 3 && <g><ellipse cx={50} cy={46} rx={32} ry={7} fill="#7c2d12" /><ellipse cx={50} cy={48} rx={25} ry={4} fill="#451a03" /></g>}
      {i === 4 && [[20, 46, 6], [38, 50, 4], [56, 44, 8], [78, 49, 5]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#7c2d12" />)}
      {i === 5 && <path d="M30 56L46 36M54 36L70 56" stroke="#7c2d12" strokeWidth="4" strokeDasharray="4 3" />}
    </g>
  )
}
// the screen on Earth that shows the newest photo; n: how many have come (0 to SHOTS)
function EarthScreen({ n, count, dead }: { n: number; count: number; dead?: boolean }) {
  return (
    <g>
      <rect x={308} y={6} width={146} height={112} rx={8} fill="#0f172a" stroke="#fff" strokeWidth="2.5" />
      <Txt x={381} y={23} size={13} fill="#fff">🌍 On Earth</Txt>
      <svg x={331} y={30} width={100} height={56} viewBox="0 0 100 56">{!dead && n > 0 ? <Snap i={n - 1} /> : <rect width={100} height={56} fill="#1e293b" />}</svg>
      {dead && <Txt x={381} y={63} size={14} fill="#fca5a5">no photo</Txt>}
      <Txt x={381} y={107} size={13} fill={dead ? '#fca5a5' : '#86efac'}>{dead ? 'No beep today' : `📷 ${count} photos`}</Txt>
    </g>
  )
}
function Weeks({ t, length }: { t: number; length: number }) {
  const k = lin(t, 0, length)
  const x = mix(70, 230, k)
  const night = k < 1 ? (1 - Math.cos(k * Math.PI * 2 * SHOTS)) / 2 : 0
  const at = Math.min(SHOTS - 1, Math.floor(k * SHOTS)) // this photo is taken now
  const local = k < 1 ? k * SHOTS - at : 1
  const fly = lin(local, 0.3, 0.8)
  const n = at + (local >= 0.8 ? 1 : 0)
  return (
    <g>
      <Ground />
      <path d={`M20 206H${x - 60}M20 214H${x - 60}`} stroke="#7c2d12" strokeWidth="3" strokeDasharray="6 5" />
      <Rover x={x} y={G} dust={k} light="green" antenna={-30 * k} wheel={x / 10} sunk={k > 0.9} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <circle key={i} cx={(i * 53 + t * 30) % W} cy={40 + ((i * 41 + t * 22) % 150)} r={2} fill="#b45309" opacity="0.6" />)}
      <rect width={W} height={H} fill="#0f172a" opacity={night * 0.5} />
      <rect x={8} y={8} width={108} height={34} rx={12} fill="#fff" stroke={INK} strokeWidth="2" />
      <Txt x={62} y={31} size={17}>☀️ Day {Math.max(1, Math.round(k * LAST))}</Txt>
      <EarthScreen n={n} count={Math.round((n / SHOTS) * 240)} />
      {local > 0.12 && local < 0.26 && <circle cx={x - 26} cy={G - 100} r={16} fill="#fff" opacity="0.9" />}
      {fly > 0 && fly < 1 && (
        <g transform={`translate(${mix(x - 26, 352, fly)} ${mix(G - 104, 48, fly) - Math.sin(fly * Math.PI) * 30}) scale(0.42)`}>
          <rect x={-3} y={-3} width={106} height={62} fill="#fff" stroke={INK} strokeWidth="3" /><Snap i={at} />
        </g>
      )}
      <rect x={8} y={222} width={196} height={22} rx={10} fill="#fff" opacity="0.92" />
      <Txt x={106} y={238} size={13}>📸 {SHOT_NAMES[at]}</Txt>
    </g>
  )
}
// day 91. Earth calls: the waves go to the rover, nothing comes back
function Silent({ t }: { t: number }) {
  return (
    <g>
      <Ground />
      <path d="M40 206H170M40 214H170" stroke="#7c2d12" strokeWidth="3" strokeDasharray="6 5" />
      <Rover x={230} y={G} dust={1} sunk />
      <rect x={8} y={8} width={108} height={34} rx={12} fill="#fff" stroke={INK} strokeWidth="2" />
      <Txt x={62} y={31} size={17}>☀️ Day {LAST + 1}</Txt>
      <EarthScreen n={0} count={0} dead />
      {[0, 1, 2].map((i) => { const f = (t * 0.5 + i / 3) % 1; return <path key={i} d="M-7 -9Q0 0 -7 9" transform={`translate(${mix(302, 252, f)} ${mix(92, 116, f)}) rotate(154)`} stroke="#2563eb" strokeWidth="3" fill="none" opacity={1 - f} /> })}
      {t > 1.6 && <Txt x={130} y={96} size={30} fill="#7c2d12">…</Txt>}
    </g>
  )
}

const WEEKS = 10
const STEPS: StoryStep[] = [
  { sfx: 'scratch@0.4', text: 'You are writing, and your pen stops. What is wrong?', length: 3.2, go: '🔍 Look inside the pen', draw: (t) => <><Writing n={Math.min(9, t * 3.5)} faint /><Pen x={70 + Math.min(9, t * 3.5) * CH + (t > 2.6 ? Math.sin(t * 14) * 5 : 0)} y={110} /></> },
  { text: 'The ink is finished! What can you try?', length: 2.6, go: '🖊️ Put in new ink', draw: (t) => <PenInside t={t} /> },
  { sfx: 'scratch@0.4', text: 'It writes again! You looked, you guessed, you tried. Scientists do the same!', length: 3, go: 'Scientists? ➜', sounds: [[2.4, cheer]], draw: (t) => <><Writing n={7 + Math.min(8, t * 3.5)} /><Pen x={70 + (7 + Math.min(8, t * 3.5)) * CH} y={110} /></> },
  { text: 'This is science: a way to find answers. It works at home, and even on Mars!', length: 3.6, go: '🔴 Show me Mars', draw: (t) => <SciencePicture t={t} /> },
  { text: 'This is a rover: a robot car for the planet Mars. No person has ever been there.', length: 3.4, go: '🚀 Take it to the rocket', draw: (t) => <Meet t={t} /> },
  { text: 'The rover sits inside the rocket. Everybody is ready. You start it!', length: 4.5, go: '🔴 Launch!', draw: () => <><Pad /><LaunchCrew up={0} /><Rocket x={230} y={205} /></> },
  { sfx: 'rocket@3', text: 'Three, two, one, go! The rocket flies up and up. Goodbye, Earth!', length: 5.6, at: [0, 3, 4.5], go: '✨ Fly to Mars', sounds: [[0.02, beep], [1, beep], [2, beep], [3, thud]], draw: (t) => <Launch t={t} /> },
  { text: 'The trip takes about 7 months. That is a very long way! Then the rocket goes around Mars.', length: 7, at: [0, 2.4, 4.5], go: '⬇️ Go down to Mars', draw: (t) => <Journey t={t} /> },
  { sfx: 'whoosh@0.4+whoosh@1.4', text: 'It falls very fast! Quick, help it!', length: 2.8, go: '🪂 Open the parachute', draw: (t) => <Falling t={t} /> },
  { sfx: 'rocket@2', text: 'The parachute and small rockets slow it down. A soft landing!', length: 5, go: '🕹️ Drive the rover', sounds: [[4.4, cheer]], draw: (t) => <Landing t={t} /> },
  { sfx: 'motor@0.8', text: 'It works! The rover drives to a rock.', length: 4, go: '📸 Take a photo', sounds: [[0.3, beep], [3.8, beep]], draw: (t) => <Drive t={t} /> },
  { sfx: 'applause@2.6', text: 'Your photo reaches the control room on Earth. Everybody cheers!', length: 4.6, go: '🗓️ Go on working', sounds: [[0.02, click], [3.5, cheer]], draw: (t) => <ControlRoom t={t} /> },
  { text: 'It works every day. It drives, takes photos and sends them all to Earth! A rock, a hill, a sunset, and many more. Every evening there is a new photo.', length: WEEKS, go: '🌅 Next morning', sounds: Array.from({ length: SHOTS }, (_, i): [number, () => void] => [((i + 0.8) / SHOTS) * WEEKS, beep]), draw: (t) => <Weeks t={t} length={WEEKS} /> },
  { text: 'But this morning no photo comes. The rover stands still.', length: 3, go: '📞 Call the rover', draw: (t) => <Silent t={t} /> },
  { text: 'Earth calls again and again. Hello, rover? No answer.', length: 5.2, go: '🔍 Look at its last photo', sounds: [[0.1, beep], [1.6, beep], [3.2, beep]], draw: (t) => <ControlRoom t={t} silent /> },
]

export default function Before(props: StoryProps) {
  return <Story {...props} title="The story of the rover" steps={STEPS} />
}
