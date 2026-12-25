import { useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useFrames } from '../../../components/MagnetParts'
import { E, Tag } from '../../game/art'
import { kid } from '../../game/cast'
import { ease } from '../../game/ease'
import { Face, Kid } from '../../game/People'
import { cheer, click, thud } from '../../game/sounds'
import { range, spot, within } from '../../game/tools'
import { Stage, Txt } from '../../kit'
import { useRest, useScore } from '../../score'

// 🕵️ The scenes of the detective game: the outbreak, the cell scanner, the dive into the body, the line-up,
// the interviews, and the finale in which the student's choices decide what happens in the next 7 days.

type Win = { onWin: () => void }
const BIG = 'min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-40'
const Told = ({ ok, children }: { ok: boolean; children: ReactNode }) => <p role="status" className={`rounded-2xl bg-white px-4 py-2 text-lg font-bold ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>{children}</p>

// a part of a picture that can be tapped (also with the keyboard)
const Tap = ({ name, onTap, children }: { name: string; onTap: () => void; children: ReactNode }) => (
  <g role="button" tabIndex={0} aria-label={name} data-id={name} onClick={onTap} onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap() } }} style={{ cursor: 'pointer' }}>{children}</g>
)
const Comma = ({ x, y, s = 1, turn = 0 }: { x: number; y: number; s?: number; turn?: number }) => <path d="M-9 3Q0 -9 10 2" transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} fill="none" stroke="#be123c" strokeWidth="5.5" strokeLinecap="round" />

// ---------- level 1: the outbreak ----------

const PLACES = [
  { id: 'well', x: 230, y: 78, emoji: '', name: 'the well', then: 'The headman shouts: “Why the well? Where is your PROOF?” He opens it again.' },
  { id: 'curd', x: 70, y: 84, emoji: '🥣', name: 'the curd shop', then: 'You closed the curd shop. But people still fall ill!' },
  { id: 'bread', x: 390, y: 84, emoji: '🍞', name: 'the bakery', then: 'You closed the bakery. But people still fall ill!' },
  { id: 'pond', x: 390, y: 214, emoji: '🦆', name: 'the pond', then: 'You closed the pond. But people still fall ill!' },
]
const Well = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24 0V-34M24 0V-34" stroke="#78350f" strokeWidth="5" /><path d="M-34 -32L0 -52L34 -32Z" fill="#b45309" stroke="#78350f" strokeWidth="2" /><path d="M0 -36V-14" stroke="#475569" strokeWidth="2" /><rect x={-7} y={-16} width={14} height={11} rx={2} fill="#64748b" /><path d="M-28 -4H28V20Q0 28 -28 20Z" fill="#cbd5e1" stroke="#475569" strokeWidth="3" /><path d="M-28 8H28M-10 -4V8M12 -4V8M0 8V24" stroke="#64748b" strokeWidth="2" /></g>

export function Outbreak({ onWin }: Win) {
  const [t, setT] = useState(0)
  const [shut, setShut] = useState<{ i: number; at: number } | null>(null)
  const over = useRef(false)
  useRest(shut !== null)
  useFrames((dt) => {
    setT(t + dt)
    if (shut && t - shut.at > 4 && !over.current) { over.current = true; thud(); onWin() }
  })
  const ill = Math.min(24, 5 + Math.floor(t * 1.4))
  return (
    <div className="space-y-3">
      <Stage w={460} h={290} label={`The village. ${ill} people are ill.`}>
        <rect width={460} height={290} fill="#d9f99d" /><path d="M0 150H460M230 60V290" stroke="#fde68a" strokeWidth="34" />
        <ellipse cx={390} cy={222} rx={56} ry={30} fill="#38bdf8" />
        {range(24).map((i) => { const x = 24 + (i % 8) * 59 + spot(i) * 12; const y = 146 + Math.floor(i / 8) * 46 + spot(i, 2) * 10; return !(x > 320 && y > 180) && <E key={i} x={x} y={y + (i < ill ? 0 : Math.sin(t * 5 + i) * 3)} s={28}>{i < ill ? '🤢' : '🙂'}</E> })}
        {PLACES.map((p, i) => (
          <Tap key={p.id} name={p.name} onTap={() => { if (shut) return; click(); setShut({ i, at: t }) }}>
            <circle cx={p.x} cy={p.y} r={44} fill="#fff" stroke="#c026d3" strokeWidth="4" strokeDasharray="8 6" opacity={shut ? 0.75 : 0.85 + Math.sin(t * 5) * 0.15} />
            {p.emoji ? <E x={p.x} y={p.y} s={46}>{p.emoji}</E> : <Well x={p.x} y={p.y + 12} />}
            {shut?.i === i && !(p.id === 'well' && t - shut.at > 1.8) && <path d={`M${p.x - 32} ${p.y - 32}L${p.x + 32} ${p.y + 32}M${p.x + 32} ${p.y - 32}L${p.x - 32} ${p.y + 32}`} stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />}
          </Tap>
        ))}
        <Tag x={230} y={278} size={18} c="#be123c">{`${ill} people are ill`}</Tag>
      </Stage>
      {shut && <Told ok={false}>{PLACES[shut.i].then}</Told>}
    </div>
  )
}

// ---------- level 2: the cell scanner ----------

const PARTS = [{ id: 'wall', name: 'Thick wall' }, { id: 'nucleus', name: 'Nucleus' }, { id: 'green', name: 'Green grains' }] as const
const PartIcon = ({ id }: { id: string }) => <svg viewBox="-20 -20 40 40" className="h-9 w-9" aria-hidden="true">{id === 'wall' ? <rect x={-14} y={-14} width={28} height={28} rx={5} fill="#fff" stroke="#166534" strokeWidth="7" /> : id === 'nucleus' ? <circle r={11} fill="#7e22ce" /> : range(3).map((i) => <ellipse key={i} cx={i * 10 - 10} cy={i % 2 ? 7 : -5} rx={7} ry={5} fill="#16a34a" />)}</svg>
// what the machine prints for wall · nucleus · green grains
const PRINT: Record<string, [emoji: string, text: string]> = {
  '111': ['🍃', 'A LEAF'], '010': ['👄', 'A HUMAN MOUTH'], '100': ['🦠', 'A BACTERIUM'], '110': ['🧅', 'AN ONION'], '000': ['🎈', 'AN EMPTY BAG'],
  '011': ['🧟', 'A BOY WHO EATS SUNLIGHT'], '101': ['📦', 'A GREEN BOX WITHOUT A BOSS'], '001': ['🥬', 'GREEN SOUP'],
}
const SAMPLES: { is: string; wrong: string; draw: (t: number) => ReactNode }[] = [
  { is: '111', wrong: 'This cell has a thick wall, a dark ball and green grains.', draw: () => <g><rect x={-80} y={-66} width={160} height={132} rx={16} fill="#dcfce7" stroke="#166534" strokeWidth="11" /><rect x={-20} y={-34} width={74} height={74} rx={18} fill="#bae6fd" stroke="#0284c7" strokeWidth="2" /><circle cx={-48} cy={-30} r={17} fill="#7e22ce" />{[[-52, 12], [-46, 42], [0, -50], [34, -48], [64, -14], [62, 26], [20, 52]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={11} ry={7} fill="#16a34a" />)}</g> },
  { is: '010', wrong: 'This cell has only a thin skin. It has a dark ball, and nothing green.', draw: (t) => <g><path d={`M-80 6Q-78 -62 -10 -64Q66 ${-66 + Math.sin(t * 2) * 5} 80 -8Q82 56 14 62Q-70 66 -80 6Z`} fill="#fed7aa" stroke="#ea580c" strokeWidth="3" /><circle cx={6} cy={-2} r={19} fill="#7e22ce" />{range(12).map((i) => <circle key={i} cx={spot(i) * 110 - 55} cy={spot(i, 2) * 80 - 40} r={2.5} fill="#c2410c" />)}</g> },
  { is: '100', wrong: 'This one has a thick wall. The thread inside lies loose: it is not a round nucleus. Nothing is green.', draw: (t) => <g transform={`rotate(${Math.sin(t * 2) * 5})`}><path d="M-58 24Q0 -48 60 16" fill="none" stroke="#9f1239" strokeWidth="62" strokeLinecap="round" /><path d="M-58 24Q0 -48 60 16" fill="none" stroke="#fecdd3" strokeWidth="44" strokeLinecap="round" /><path d="M-48 14q10 -18 20 -8t18 -10t20 0t18 4t16 12" fill="none" stroke="#7e22ce" strokeWidth="3.5" /><path d={`M90 28q12 ${Math.sin(t * 12) * 14} 26 4t24 4`} fill="none" stroke="#9f1239" strokeWidth="4" /></g> },
]
export function Scanner({ onWin }: Win) {
  const [at, setAt] = useState(0)
  const [on, setOn] = useState<Record<string, boolean>>({})
  const [out, setOut] = useState<string | null>(null)
  const [t, setT] = useState(0)
  const { miss } = useScore()
  useFrames((dt) => setT((v) => v + dt))
  const s = SAMPLES[at]
  const ok = out === s.is
  const scan = () => {
    const code = PARTS.map((p) => (on[p.id] ? 1 : 0)).join('')
    setOut(code)
    if (code !== s.is) { thud(); return miss(`Your scan said “${PRINT[code][1].toLowerCase()}”. ${s.wrong}`) }
    if (at < SAMPLES.length - 1) return click()
    cheer()
    setTimeout(onWin, 1600)
  }
  return (
    <div className="space-y-3">
      <Stage w={460} h={230} label={`Cell ${at + 1} of 3 in the scanner`}>
        <rect width={460} height={230} fill="#0f172a" /><circle cx={150} cy={118} r={106} fill="#f8fafc" stroke="#64748b" strokeWidth="6" />
        <g transform="translate(150 118) scale(0.98)">{s.draw(t)}</g>
        <path d={`M52 ${118 + Math.sin(t * 2) * 84}H248`} stroke="#22d3ee" strokeWidth="3" opacity="0.6" />
        <rect x={282} y={34} width={160} height={162} rx={12} fill={out === null ? '#1e293b' : ok ? '#14532d' : '#7f1d1d'} stroke="#94a3b8" strokeWidth="4" />
        <E x={362} y={96} s={64}>{out ? PRINT[out][0] : '❓'}</E>
        {out && PRINT[out][1].split(/ (?=WHO|WITHOUT)/).map((line, i) => <Txt key={line} x={362} y={156 + i * 18} size={line.length > 15 ? 11 : 15} fill="#fff">{line}</Txt>)}
        <Txt x={24} y={26} size={16} fill="#fde68a">{at + 1} / 3</Txt>
      </Stage>
      <div role="group" aria-label="Switches" className="grid grid-cols-3 gap-2">
        {PARTS.map((p) => (
          <button key={p.id} data-id={p.id} aria-pressed={!!on[p.id]} disabled={ok} onClick={() => { click(); setOn({ ...on, [p.id]: !on[p.id] }); setOut(null) }} className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border-4 px-1 py-1 text-base font-extrabold leading-tight active:scale-95 ${on[p.id] ? 'border-emerald-600 bg-emerald-100 text-emerald-900' : 'border-slate-300 bg-white text-slate-700'}`}>
            <PartIcon id={p.id} />{p.name}<span>{on[p.id] ? '✅ YES' : '⬜ NO'}</span>
          </button>
        ))}
      </div>
      {out && <Told ok={ok}>{ok ? (at === 2 ? '🦠 The stranger! A wall, but no nucleus.' : `✅ Right: ${PRINT[out][1].toLowerCase()}.`) : `😂 That is not it. ${s.wrong}`}</Told>}
      {!ok && <button onClick={scan} className={BIG}>🖨️ Scan the cell</button>}
      {ok && at < 2 && <button onClick={() => { setAt(at + 1); setOut(null); setOn({}) }} className={BIG}>Next cell ➜</button>}
    </div>
  )
}

// ---------- level 3: the dive ----------

const LADDER = ['Body', 'Organ system', 'Organ', 'Tissue', 'Cell']
const ring = { stroke: '#c026d3', strokeWidth: 3.5, strokeDasharray: '7 6' }
type Dove = { clue: string; right: string; parts: { name: string; hint: string; shape: ReactNode }[]; back: ReactNode }
const DIVES: Dove[] = [
  { clue: 'His belly hurts, and he loses a lot of water. Which system is it?', right: 'Digestive system',
    back: <g><rect width={460} height={270} fill="#fff7ed" /><path d="M170 270V190Q120 210 104 270M290 270V190Q340 210 356 270" fill="none" stroke="#e0ac69" strokeWidth="30" strokeLinecap="round" /><path d="M165 128Q230 100 295 128V270H165Z" fill="#e0ac69" /><rect x={212} y={84} width={36} height={34} fill="#e0ac69" /><circle cx={230} cy={56} r={44} fill="#e0ac69" /><path d="M214 72q16 -10 32 0" stroke="#1f2937" strokeWidth="3" fill="none" /><circle cx={214} cy={54} r={4} /><circle cx={246} cy={54} r={4} /></g>,
    parts: [
      { name: 'Nervous system', hint: 'The brain works well: he can tell you where it hurts.', shape: <ellipse cx={230} cy={28} rx={34} ry={17} fill="#c4b5fd" {...ring} /> },
      { name: 'Breathing system', hint: 'His lungs work well: he does not cough.', shape: <g fill="#fda4af"><path d="M222 126Q184 128 186 186Q214 190 222 176Z" {...ring} /><path d="M238 126Q276 128 274 186Q246 190 238 176Z" {...ring} /></g> },
      { name: 'Digestive system', hint: '', shape: <g><rect x={180} y={198} width={100} height={66} rx={26} fill="#fb923c" {...ring} /><path d="M196 216h66q8 8 0 14h-60q-10 8 0 14h62" fill="none" stroke="#9a3412" strokeWidth="6" strokeLinecap="round" /></g> },
    ] },
  { clue: 'The germs sit in the long, folded tube after the stomach.', right: 'Small intestine',
    back: <g><rect width={460} height={270} fill="#ffedd5" /><path d="M200 0V52" stroke="#f472b6" strokeWidth="20" /></g>,
    parts: [
      { name: 'Stomach', hint: 'This is the bag where the food arrives first. Go on, to the folded tube.', shape: <path d="M190 44Q200 36 214 48Q230 80 268 60Q306 48 300 88Q290 128 236 122Q192 112 190 44Z" fill="#fb7185" {...ring} /> },
      { name: 'Large intestine', hint: 'This wide tube runs around the outside. The folded tube is inside it.', shape: <path d="M130 240V150Q130 136 146 136H314Q330 136 330 150V236" fill="none" stroke="#c2410c" strokeWidth="26" strokeLinecap="round" /> },
      { name: 'Small intestine', hint: '', shape: <g><rect x={158} y={160} width={144} height={100} rx={20} fill="#fecaca" {...ring} /><path d="M172 176h106q12 9 0 18H186q-12 9 0 18h92q12 9 0 18H186" fill="none" stroke="#db2777" strokeWidth="11" strokeLinecap="round" /></g> },
    ] },
  { clue: 'You are in the wall of the tube. The germs are on the side that touches the food.', right: 'Inner lining',
    back: <g><rect width={460} height={270} fill="#fef3c7" /><E x={120} y={26} s={30}>🍚</E><E x={330} y={26} s={30}>🍛</E></g>,
    parts: [
      { name: 'Inner lining', hint: '', shape: <path d={`M20 130V84${range(7).map(() => 'q0 -36 15 -36t15 36q0 20 15 20t15 -20').join('')}V130Z`} fill="#f9a8d4" {...ring} /> },
      { name: 'Muscle layer', hint: 'These muscles push the food along. They do not touch the food.', shape: <g><rect x={20} y={138} width={420} height={56} rx={8} fill="#f87171" {...ring} />{range(9).map((i) => <path key={i} d={`M${34 + i * 45} 166q20 -14 40 0q-20 14 -40 0Z`} fill="#fca5a5" />)}</g> },
      { name: 'Outer cover', hint: 'This is the outside of the tube. The food is on the other side.', shape: <rect x={20} y={202} width={420} height={44} rx={8} fill="#fde68a" {...ring} /> },
    ] },
  { clue: 'Now find the cell with the germs on it!', right: 'Cell with germs',
    back: <rect width={460} height={270} fill="#fff1f2" />,
    parts: range(4).map((i) => ({ name: i === 2 ? 'Cell with germs' : `Clean cell ${i + 1}`, hint: 'This cell is clean. Look for little red commas on top.',
      shape: <g transform={`translate(${28 + i * 104} 90)`}><rect width={92} height={150} rx={14} fill="#fbcfe8" {...ring} />{range(9).map((k) => <path key={k} d={`M${8 + k * 9.5} 0v-14`} stroke="#db2777" strokeWidth="4" strokeLinecap="round" />)}<circle cx={46} cy={96} r={17} fill="#7e22ce" />{i === 2 && range(5).map((k) => <Comma key={k} x={12 + k * 17} y={-24 - (k % 2) * 12} turn={k * 40} />)}</g> })) },
]
export function Dive({ onWin }: Win) {
  const [at, setAt] = useState(0)
  const [bad, setBad] = useState('')
  const [zoom, setZoom] = useState(1) // 0 … 1: the new picture grows
  const [won, setWon] = useState(false)
  const { miss } = useScore()
  useFrames((dt) => { if (zoom < 1) setZoom(Math.min(1, zoom + dt * 1.6)) })
  const d = DIVES[at]
  const tap = (name: string, hint: string) => {
    if (won || zoom < 1) return
    if (name !== d.right) { thud(); setBad(`${name}? ${hint}`); return miss(`You tapped: ${name.toLowerCase()}. ${hint}`) }
    setBad('')
    if (at === DIVES.length - 1) { setWon(true); cheer(); setTimeout(onWin, 1500); return }
    click()
    setAt(at + 1)
    setZoom(0)
  }
  const deep = won ? 4 : at
  return (
    <div className="space-y-3">
      <ol aria-label="How deep you are" className="flex items-stretch gap-1">
        {LADDER.map((l, i) => <li key={l} className={`flex min-h-11 flex-1 items-center justify-center rounded-lg px-0.5 text-center text-sm font-extrabold leading-tight ${i <= deep ? 'bg-fuchsia-600 text-white' : 'bg-white text-slate-500'}`}>{l}</li>)}
      </ol>
      <Stage w={460} h={270} label={d.clue}>
        <rect width={460} height={270} fill="#fda4af" />
        <g transform={`translate(230 135) scale(${0.15 + 0.85 * ease(zoom, 0, 1)}) translate(-230 -135)`} opacity={0.3 + 0.7 * zoom}>
          {d.back}
          {d.parts.map((p) => <Tap key={p.name} name={p.name} onTap={() => tap(p.name, p.hint)}>{p.shape}</Tap>)}
        </g>
      </Stage>
      <p className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">🔎 {d.clue}</p>
      {bad && <Told ok={false}>{bad}</Told>}
      {won && <Told ok>🦠 Found! The germs sit on the cells of the small intestine.</Told>}
    </div>
  )
}

// ---------- level 4: the line-up ----------

type Suspect = { id: string; name: string; kind: string; says: Record<string, boolean>; draw: (t: number) => ReactNode }
const SUSPECTS: Suspect[] = [
  { id: 'mould', name: 'Bread mould', kind: 'a fungus', says: { nucleus: true, alone: true, green: false, thread: true }, draw: () => <g>{range(4).map((i) => <g key={i}><path d={`M${i * 16 - 24} 34V${-8 - (i % 2) * 14}`} stroke="#57534e" strokeWidth="4" /><circle cx={i * 16 - 24} cy={-14 - (i % 2) * 14} r={9} fill="#292524" /></g>)}<path d="M-34 34H34" stroke="#57534e" strokeWidth="5" /></g> },
  { id: 'virus', name: 'Flu virus', kind: 'a virus', says: { nucleus: false, alone: false, green: false, thread: false }, draw: (t) => <g transform={`rotate(${t * 25})`}>{range(8).map((i) => <path key={i} d="M0 -14V-27" stroke="#0f766e" strokeWidth="5" transform={`rotate(${i * 45})`} />)}<circle r={17} fill="#5eead4" stroke="#0f766e" strokeWidth="3" /></g> },
  { id: 'amoeba', name: 'Amoeba', kind: 'a protozoan', says: { nucleus: true, alone: true, green: false, thread: false }, draw: (t) => <g><path d={`M-34 0Q${-40 + Math.sin(t * 2) * 8} -30 -8 -26Q20 ${-40 + Math.cos(t * 2) * 8} 34 -8Q${44 + Math.sin(t * 2.4) * 6} 20 12 24Q-20 38 -34 0Z`} fill="#fde68a" stroke="#b45309" strokeWidth="3" /><circle r={9} fill="#7e22ce" /></g> },
  { id: 'comma', name: 'Comma germ', kind: 'a bacterium', says: { nucleus: false, alone: true, green: false, thread: false }, draw: (t) => <g transform={`rotate(${Math.sin(t * 3) * 10})`}><path d="M-22 9Q0 -20 22 6" fill="none" stroke="#9f1239" strokeWidth="24" strokeLinecap="round" /><path d="M-22 9Q0 -20 22 6" fill="none" stroke="#fda4af" strokeWidth="16" strokeLinecap="round" /></g> },
  { id: 'alga', name: 'Spirogyra', kind: 'an alga', says: { nucleus: true, alone: true, green: true, thread: true }, draw: () => <g transform="rotate(90)">{range(3).map((i) => <g key={i}><rect x={-45 + i * 30} y={-13} width={30} height={26} fill="#ecfccb" stroke="#3f6212" strokeWidth="3" /><path d={`M${-42 + i * 30} 8q12 -28 24 0`} stroke="#16a34a" strokeWidth="5" fill="none" /></g>)}</g> },
]
// wanted: what the germ from the patient would answer
const QUESTIONS = [
  { id: 'green', q: '🌞 Are you green, and do you make food from sunlight?', wanted: false, left: 'The wanted germ is not green.' },
  { id: 'nucleus', q: '🟣 Do you have a nucleus?', wanted: false, left: 'The wanted germ has no nucleus.' },
  { id: 'thread', q: '🧵 Do you grow as a thread?', wanted: false, left: 'The wanted germ is one short cell.' },
  { id: 'alone', q: '👯 Can you multiply in food or water, without a host?', wanted: true, left: 'The wanted germ multiplied in the water by itself.' },
]
export function LineUp({ onWin }: Win) {
  const [asked, setAsked] = useState<string[]>([])
  const [t, setT] = useState(0)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [won, setWon] = useState(false)
  const { miss } = useScore()
  useFrames((dt) => setT((v) => v + dt))
  const out = (s: Suspect, list = asked) => QUESTIONS.some((q) => list.includes(q.id) && s.says[q.id] !== q.wanted)
  const left = SUSPECTS.filter((s) => !out(s))
  const stuck = asked.length === 3 && left.length > 1
  const ask = (q: (typeof QUESTIONS)[number]) => {
    const list = [...asked, q.id]
    const gone = SUSPECTS.filter((s) => out(s, list) && !out(s))
    const rest = SUSPECTS.filter((s) => !out(s, list))
    setAsked(list)
    click()
    if (list.length === 3 && rest.length > 1) {
      thud()
      const text = `3 questions, and still ${rest.length} suspects: ${rest.map((s) => s.name).join(' and ')}. What is different between them?`
      miss(text)
      return setNote({ ok: false, text })
    }
    setNote({ ok: true, text: `${q.left} ${gone.length ? `Go home: ${gone.map((s) => `${s.name} (${s.kind})`).join(', ')}.` : 'Nobody new can go home.'}` })
  }
  const arrest = (s: Suspect) => {
    if (won) return
    if (left.length > 1 || out(s)) { thud(); setNote({ ok: false, text: out(s) ? `${s.name} is already free.` : `Not yet! ${left.length} suspects are left. Ask a question first.` }); return }
    setWon(true)
    cheer()
    setTimeout(onWin, 1800)
  }
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border-4 border-amber-900 bg-amber-100 p-2 text-center font-extrabold text-amber-950">
        <p className="text-2xl tracking-widest">WANTED</p>
        <p className="text-base">No nucleus · not green · one short cell · multiplies by itself in water</p>
      </div>
      <Stage w={460} h={190} label="Five suspects, not drawn to scale">
        <rect width={460} height={190} fill="#e2e8f0" />{range(5).map((i) => <path key={i} d={`M0 ${24 + i * 30}H460`} stroke="#cbd5e1" strokeWidth="2" />)}
        {SUSPECTS.map((s, i) => (
          <Tap key={s.id} name={s.name} onTap={() => arrest(s)}>
            <rect x={4 + i * 91} y={10} width={88} height={170} rx={10} fill={won && !out(s) ? '#fecaca' : '#fff'} opacity={out(s) ? 0.3 : 0.75} stroke={left.length === 1 && !out(s) ? '#c026d3' : '#94a3b8'} strokeWidth={left.length === 1 && !out(s) ? 5 : 2} />
            <g transform={`translate(${48 + i * 91} 82)`} opacity={out(s) ? 0.25 : 1}>{s.draw(t)}</g>
            <Txt x={48 + i * 91} y={146} size={13}>{s.name}</Txt>
            {out(s) && <Txt x={48 + i * 91} y={166} size={13} fill="#15803d">{s.kind}</Txt>}
            {won && !out(s) && <path d={range(5).map((k) => `M${14 + i * 91 + k * 17} 12V178`).join('')} stroke="#334155" strokeWidth="5" />}
          </Tap>
        ))}
      </Stage>
      {note && <Told ok={note.ok}>{note.text}</Told>}
      {won ? <Told ok>⛓️ Caught: the comma germ, a bacterium!</Told> : left.length === 1 ? <p className="rounded-2xl bg-fuchsia-600 px-4 py-3 text-center text-xl font-extrabold text-white">👆 One is left. Tap it!</p> : stuck ? <button onClick={() => { setAsked([]); setNote(null) }} className={BIG}>🔁 Start the line-up again</button> : (
        <div role="group" aria-label={`Questions, ${3 - asked.length} left`} className="space-y-2">
          <p className="text-lg font-extrabold text-slate-800">Questions left: {3 - asked.length}</p>
          {QUESTIONS.map((q) => <button key={q.id} data-id={q.id} disabled={asked.includes(q.id)} onClick={() => ask(q)} className="block min-h-14 w-full rounded-2xl border-4 border-slate-200 bg-white px-4 py-2 text-left text-lg font-extrabold text-slate-800 active:scale-[0.99] disabled:opacity-40">{q.q}</button>)}
        </div>
      )}
    </div>
  )
}

// ---------- level 5: the interviews ----------

const HAD = [{ id: 'curd', emoji: '🥣', name: 'Bina’s curd' }, { id: 'bread', emoji: '🍞', name: 'Bread' }, { id: 'well', emoji: '💧', name: 'Well water, not boiled' }]
const PEOPLE = [
  { p: kid('Asha', 1, '#db2777', true), had: ['curd', 'well'], ill: true },
  { p: kid('Ravi', 2, '#2563eb'), had: ['curd'], ill: false },
  { p: kid('Meena', 3, '#7c3aed', true), had: ['well'], ill: true },
  { p: kid('Gopi', 4, '#ea580c'), had: ['bread', 'well'], ill: true },
  { p: kid('Latha', 5, '#0f766e', true), had: ['curd', 'bread'], ill: false },
  { p: kid('Imran', 6, '#ca8a04'), had: ['bread'], ill: false },
  { p: kid('Sunil', 7, '#dc2626'), had: ['curd', 'well'], ill: true },
  { p: kid('Tara', 8, '#0284c7', true), had: [], ill: false },
]
const WHY_NOT: Record<string, string> = { curd: 'Ravi and Latha ate curd, and they are healthy. Meena and Gopi ate none, and they are ill.', bread: 'Latha and Imran ate bread, and they are healthy. Asha ate none, and she is ill.' }
export function Interviews({ onWin }: Win) {
  const [seen, setSeen] = useState<string[]>([])
  const [pick, setPick] = useState('')
  const { miss } = useScore()
  const all = seen.length === PEOPLE.length
  const answer = (id: string) => {
    if (pick === 'well') return
    setPick(id)
    if (id === 'well') { cheer(); setTimeout(onWin, 1600) } else { thud(); miss(`You blamed ${id === 'curd' ? 'the curd' : 'the bread'}. ${WHY_NOT[id]}`) }
  }
  return (
    <div className="space-y-3">
      <div role="group" aria-label="People" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PEOPLE.map(({ p, had, ill }) => {
          const on = seen.includes(p.id)
          return (
            <button key={p.id} data-id={p.id} aria-label={on ? `${p.name}: ${ill ? 'ill' : 'healthy'}. Had: ${had.map((h) => HAD.find((x) => x.id === h)?.name).join(', ') || 'only boiled water'}` : `Ask ${p.name}`} onClick={() => { if (!on) { click(); setSeen([...seen, p.id]) } }} className={`flex min-h-20 items-center gap-2 rounded-2xl border-4 p-2 text-left active:scale-95 ${on ? (ill ? 'border-rose-500 bg-rose-50' : 'border-emerald-500 bg-emerald-50') : 'border-fuchsia-400 bg-white'}`}>
              <Face p={p} mood={on && ill ? 'sick' : 'happy'} size={44} />
              <span className="min-w-0 text-base font-extrabold leading-tight text-slate-800">{p.name}<span className="block text-xl">{on ? had.map((h) => HAD.find((x) => x.id === h)?.emoji).join(' ') || '—' : '💬 ?'}</span><span className={`block text-sm ${ill ? 'text-rose-700' : 'text-emerald-700'}`}>{on && (ill ? 'ILL' : 'healthy')}</span></span>
            </button>
          )
        })}
      </div>
      <p className="rounded-2xl bg-white px-3 py-2 text-center text-base font-extrabold text-slate-700">🥣 curd · 🍞 bread · 💧 well water, not boiled</p>
      {all && (
        <div role="group" aria-label="The cause" className="space-y-2">
          <p className="text-xl font-extrabold text-slate-800">What made them ill?</p>
          <div className="grid grid-cols-3 gap-2">{HAD.map((h) => <button key={h.id} data-id={h.id} onClick={() => answer(h.id)} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 bg-white px-1 text-base font-extrabold leading-tight text-slate-800 active:scale-95 ${pick === h.id ? (h.id === 'well' ? 'border-emerald-600' : 'border-rose-500') : 'border-slate-200'}`}><span className="text-3xl">{h.emoji}</span>{h.name}</button>)}</div>
        </div>
      )}
      {pick && <Told ok={pick === 'well'}>{pick === 'well' ? '✅ Every ill person drank it, and no healthy person did. Free Bina!' : `Look again! ${WHY_NOT[pick]}`}</Told>}
    </div>
  )
}

// ---------- the finale: three choices, seven days ----------

const ACTS = [
  { id: 'curd', emoji: '🥣', name: 'Throw away all the curd', note: 'The curd is gone. The germ laughs: it lives in the well.' },
  { id: 'boil', emoji: '🔥', name: 'Everyone boils the drinking water', note: 'Boiling kills the germs in the drinking water.' },
  { id: 'kill', emoji: '☠️', name: 'Kill every germ in the village', note: 'No curd, no soft bread, and the waste piles up. And new germs come from the pit.' },
  { id: 'pit', emoji: '🔧', name: 'Repair the toilet pit, clean the well', note: 'No new germs leak into the well.' },
  { id: 'doctor', emoji: '🧂', name: 'Doctor and ORS for the ill', note: 'ORS gives back the water and salts they lost.' },
  { id: 'guard', emoji: '👮', name: 'A guard for the bakery', note: 'The guard eats a lot of bread. Nothing else changes.' },
]
// how many are ill on each of the 7 days. A simple model, not real numbers
const days = (did: string[]) => {
  const fresh = 14 - (did.includes('boil') ? 8 : 0) - (did.includes('pit') ? 6 : 0)
  const heal = did.includes('doctor') ? 0.35 : 0.08
  const list = [40]
  for (let d = 0; d < 7; d++) list.push(list[d] * (1 - heal) + fresh)
  return list.map(Math.round)
}
const BINA = kid('Bina', 5, '#db2777', true)
export function StopIt({ onOver }: { best?: number; onOver: () => void }) {
  const [did, setDid] = useState<string[]>([])
  const [day, setDay] = useState(-1) // -1 = still choosing
  const [t, setT] = useState(0)
  const told = useRef(false)
  const list = days(did)
  const over = day >= 7
  const won = over && list[7] < 5
  useFrames((dt) => {
    setT(t + dt)
    if (day < 0 || over) return
    const n = Math.min(7, day + dt * 0.9)
    setDay(n)
    if (n < 7 || told.current) return
    told.current = true
    if (list[7] < 5) cheer()
    else thud()
  })
  const at = within(day, 0, 7)
  const now = Math.round(list[Math.floor(at)] + ((list[Math.floor(at) + 1] ?? list[7]) - list[Math.floor(at)]) * (at % 1))
  const leak = !(did.includes('pit') && day > 1)
  const max = Math.max(60, ...list)
  return (
    <div className="space-y-3">
      <Coachless>{day < 0 ? 'Choose 3 actions. Then watch the next 7 days!' : over ? (won ? 'The village is healthy again!' : 'Many people are still ill. Choose again!') : `Day ${Math.floor(at) + 1} of 7 …`}</Coachless>
      <Stage w={460} h={270} label={`Under the village: a toilet pit leaks into the well. ${now} people are ill.`}>
        <rect width={460} height={96} fill="#bae6fd" /><rect y={92} width={460} height={178} fill="#a16207" /><rect y={90} width={460} height={8} fill="#65a30d" />
        <rect y={206} width={460} height={64} fill="#0284c7" opacity="0.55" />
        <rect x={296} y={98} width={48} height={150} fill="#38bdf8" stroke="#475569" strokeWidth="5" /><Well x={320} y={74} />
        <rect x={62} y={34} width={56} height={60} fill="#e2e8f0" stroke="#475569" strokeWidth="3" /><path d="M54 36L90 14L126 36Z" fill="#b45309" /><E x={90} y={66} s={32}>🚽</E>
        <rect x={50} y={98} width={80} height={62} rx={6} fill="#713f12" stroke={leak ? '#dc2626' : '#cbd5e1'} strokeWidth={leak ? 4 : 9} strokeDasharray={leak ? '14 8' : undefined} />
        {leak && range(9).map((i) => { const k = (t * 0.16 + i / 9) % 1; return <Comma key={i} x={130 + k * 166} y={146 + Math.sin(k * 3) * 46} turn={i * 60 + t * 40} s={0.8} /> })}
        {range(did.includes('pit') && day > 0 ? Math.max(0, Math.round(8 - day * 3)) : 8).map((i) => <Comma key={i} x={306 + spot(i) * 28} y={124 + spot(i, 2) * 112} turn={i * 70 + t * 30} s={0.8} />)}
        {did.includes('boil') && day >= 0 && <g><E x={414} y={62} s={38}>🍲</E><E x={414 + Math.sin(t * 4) * 3} y={30} s={20}>♨️</E></g>}
        <Tag x={210} y={34} size={18} c="#be123c">{`🤢 ${day < 0 ? 40 : now} ill`}</Tag>
        {day < 0 && <Txt x={212} y={124} size={14} fill="#fff">leak!</Txt>}
      </Stage>
      {day >= 0 && (
        <Stage w={460} h={120} label="How many people are ill, day by day">
          <rect width={460} height={120} fill="#fff" />
          {list.map((n, d) => d <= at && <g key={d}><rect x={18 + d * 55} y={98 - (n / max) * 74} width={38} height={(n / max) * 74} rx={4} fill={n < 5 ? '#16a34a' : '#e11d48'} /><Txt x={37 + d * 55} y={92 - (n / max) * 74} size={14}>{n}</Txt><Txt x={37 + d * 55} y={114} size={12}>{d ? `day ${d}` : 'now'}</Txt></g>)}
        </Stage>
      )}
      {day < 0 && (
        <>
          <div role="group" aria-label="Actions" className="grid grid-cols-2 gap-2">
            {ACTS.map((a) => { const on = did.includes(a.id); return <button key={a.id} data-id={a.id} aria-pressed={on} disabled={!on && did.length === 3} onClick={() => { click(); setDid(on ? did.filter((x) => x !== a.id) : [...did, a.id]) }} className={`flex min-h-20 items-center gap-2 rounded-2xl border-4 px-2 py-1 text-left text-base font-extrabold leading-tight text-slate-800 active:scale-95 disabled:opacity-50 ${on ? 'border-emerald-600 bg-emerald-100' : 'border-slate-200 bg-white'}`}><span className="text-3xl">{a.emoji}</span>{a.name}</button> })}
          </div>
          <button disabled={did.length < 3} onClick={() => { click(); told.current = false; setDay(0) }} className={BIG}>{did.length < 3 ? `Choose ${3 - did.length} more` : '▶ Start the 7 days'}</button>
        </>
      )}
      {day >= 0 && <ul className="space-y-1 rounded-2xl bg-white p-3 text-lg font-bold text-slate-700">{ACTS.filter((a) => did.includes(a.id)).map((a) => <li key={a.id}>{a.emoji} {a.note}</li>)}</ul>}
      {over && !won && <button onClick={() => { setDid([]); setDay(-1) }} className={BIG}>🔁 Go back 7 days</button>}
      {won && (
        <div className="pop-in rounded-xl border-4 border-slate-800 bg-[#fdf6e3] p-4 text-center text-slate-900">
          <p className="border-b-2 border-slate-800 pb-1 font-serif text-xl font-bold">📰 The Chandpur Times</p>
          <p className="mt-2 font-serif text-2xl font-bold leading-tight">YOUNG DETECTIVE SAVES THE VILLAGE</p>
          <div className="mt-2 flex items-center gap-3"><svg viewBox="-40 -112 80 116" className="h-28 w-20 shrink-0" aria-hidden="true"><Kid p={BINA} x={0} y={0} /></svg><p className="text-left text-lg font-bold">“I am free!” says Bina. “Curd for everyone!” The constable says sorry, and eats three bowls.</p></div>
          <button onClick={onOver} className={`mt-3 ${BIG}`}>📌 Case closed!</button>
        </div>
      )}
    </div>
  )
}
const Coachless = ({ children }: { children: ReactNode }) => <div role="status" className="rounded-2xl bg-amber-200 px-4 py-3 text-2xl font-extrabold text-slate-800">👉 {children}</div>
