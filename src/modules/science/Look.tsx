import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import { Compare } from '../game/People'
import type { Mood } from '../game/People'
import Sort from '../game/Sort'
import { cheer, click, thud } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useRest } from '../score'
import type { LevelProps } from '../types'
import { PowerClip } from './clips'
import Console from './Console'
import { CREW, YOU } from './crew'
import { INK, Mars, Rover } from './Rover'
import { ScienceStrip } from './ScienceSteps'
import { MEETS } from './meet'

// 👀 Level 1 goes on where the story stopped: the last photo of the rover is on the computer. The student taps the
// places that look wrong; the photo zooms in and shows what is really there. Then: what do YOU think stopped it?
// Any guess is fine, the tests come in level 3. Then the power chain, and: do I see it, or do I only think it?

type Spot = { id: string; x: number; y: number; r: number; bad: boolean; name: string; see: string; tag: string }
const SPOTS: Spot[] = [
  { id: 'camera', x: 200, y: 99, r: 20, bad: false, name: 'The camera', see: 'The camera is clean and whole.', tag: 'camera: clean' },
  { id: 'dust', x: 270, y: 127, r: 26, bad: true, name: 'The flat panel on top', see: 'Red dust covers the whole panel!', tag: 'dust on the panel' },
  { id: 'antenna', x: 233, y: 124, r: 13, bad: false, name: 'The antenna', see: 'The antenna is not broken.', tag: 'antenna: whole' },
  { id: 'light', x: 260, y: 161, r: 16, bad: true, name: 'The small light', see: 'A red light blinks. On working days it was green.', tag: 'red light' },
  { id: 'body', x: 212, y: 162, r: 22, bad: false, name: 'The body', see: 'The body has no crack and no hole.', tag: 'body: no crack' },
  { id: 'back', x: 192, y: 202, r: 22, bad: false, name: 'The wheels on the left', see: 'These wheels stand firmly on the ground.', tag: 'wheels: fine' },
  { id: 'sand', x: 278, y: 206, r: 24, bad: true, name: 'The wheel on the right', see: 'This wheel is deep in soft sand!', tag: 'wheel in the sand' },
]
const BAD = SPOTS.filter((s) => s.bad)
const THINK: Record<string, string> = { dust: '🟫 The dust', light: '🔴 The red light', sand: '⚙️ The sand' }
// what the four engineers did with the same photo
const FOUND: Record<string, { n: number; note: string; mood: Mood }> = {
  tara: { n: 0, note: '“Aliens! Done.”', mood: 'happy' },
  dev: { n: 1, note: '“Quick, press buttons!”', mood: 'puzzled' },
  om: { n: 0, note: '“Just bad luck.”', mood: 'sad' },
  nisha: { n: 3, note: '“Let me look closely.”', mood: 'happy' },
}
const ZOOM = 3

function Photo({ found, seen, at, onTap }: { found: string[]; seen: string[]; at: Spot | null; onTap: (s: Spot) => void }) {
  const [z, setZ] = useState(0) // 0: the whole photo, 1: close
  const [last, setLast] = useState<Spot>(SPOTS[0])
  if (at && at !== last) setLast(at)
  useFrames((dt) => {
    const to = at ? 1 : 0
    if (z !== to) setZ(at ? Math.min(1, z + dt * 1.8) : Math.max(0, z - dt * 2.4))
  })
  const k = z * z * (3 - 2 * z)
  const s = mix(1, ZOOM, k)
  const cx = mix(230, last.x, k)
  const cy = mix(120, last.y, k)
  return (
    <Stage w={460} h={240} label="The last photo of the rover on Mars">
      <g transform={`translate(${230 - cx * s} ${120 - cy * s}) scale(${s})`}>
        <Mars w={460} h={240} ground={200} />
        <rect y={239} width={460} height={60} fill="#c2410c" />
        <path d="M40 206H170M40 214H170" stroke="#7c2d12" strokeWidth="3" strokeDasharray="6 5" />
        <Rover x={230} y={200} dust={1} sunk />
        {/* what only a close look shows */}
        <g opacity={k}>
          {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={170 + ((i * 47) % 120)} cy={119.5 - ((i * 13) % 4) + ((i * 29) % 10)} r={0.7 + (i % 3) * 0.4} fill={i % 2 ? '#7c2d12' : '#f59e0b'} />)}
          <path d="M168 120Q180 114 196 119T228 118T262 118T292 120Z" fill="#b45309" />
        </g>
        <path d="M262 208Q270 199 280 203T298 208Q292 218 278 218T262 208Z" fill="#dc7a3e" stroke="#9a3412" strokeWidth="1" />
        <g opacity={k}>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={265 + ((i * 11) % 30)} cy={207 + ((i * 7) % 9)} r={0.9} fill="#7c2d12" />)}</g>
        {!at && z === 0 && SPOTS.map((p) => (
          <g key={p.id} role="button" tabIndex={0} aria-label={`${p.name}${seen.includes(p.id) ? `: ${p.tag}` : ''}`} onClick={() => onTap(p)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTap(p)} style={{ cursor: 'pointer' }}>
            <circle cx={p.x} cy={p.y} r={p.r} fill="#fff" opacity="0" />
          </g>
        ))}
      </g>
      {/* a ring on every defect that was found */}
      {!at && z === 0 && BAD.filter((p) => found.includes(p.id)).map((p) => <circle key={p.id} cx={p.x} cy={p.y} r={20} fill="none" stroke="#dc2626" strokeWidth="4" pointerEvents="none" />)}
      {at && k > 0.95 && (
        <g>
          <circle cx={230} cy={120} r={56} fill="none" stroke={at.bad ? '#dc2626' : '#16a34a'} strokeWidth="5" />
          <rect x={130} y={8} width={200} height={32} rx={14} fill={at.bad ? '#dc2626' : '#15803d'} />
          <Txt x={230} y={30} size={17} fill="#fff">{at.bad ? '⚠️ Defect found!' : '👍 This looks fine'}</Txt>
        </g>
      )}
      <rect x={344} y={208} width={108} height={26} rx={12} fill="#fff" stroke={INK} strokeWidth="2" />
      <Txt x={398} y={226} size={14}>🔍 {found.length} of {BAD.length}</Txt>
    </Stage>
  )
}

function Watching() {
  useRest() // looking closely is not being stuck
  return null
}

export default function Look({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [seen, setSeen] = useState<string[]>([])
  const [at, setAt] = useState<Spot | null>(null)
  const [think, setThink] = useState<string | null>(null)
  const [clip, setClip] = useState(true)
  const found = seen.filter((id) => BAD.some((b) => b.id === id))
  const all = found.length === BAD.length
  const tap = (s: Spot) => {
    if (done) return
    if (s.bad) thud()
    else click()
    setAt(s)
    if (!seen.includes(s.id)) setSeen([...seen, s.id])
  }
  const back = () => {
    click()
    setAt(null)
  }
  const pick = (id: string) => {
    cheer()
    setThink(id)
    finish(0)
  }
  const results: Result[] = [
    { rule: '👀 Look closely first', saw: `You found 3 defects: dust, a red light and a wheel in the sand. You think: ${think ? THINK[think].slice(3).trim().toLowerCase() : ''} did it. That is your guess. You will test it soon!`, means: 'Scientists start by looking carefully. What you notice is called an observation.' },
    { rule: 'See it = observation · think it = guess', saw: 'You put what you can see in one box, and what you only think in the other.', means: 'An observation is what you see, hear or measure. A guess may be right or wrong: you still have to test it.' },
  ]
  const todo = step === 0
    ? at ? at.see : all ? 'Which one stopped the rover? What do YOU think?' : found.length ? 'Good eyes! Find the next defect.' : 'Why did it stop? Tap the place where you see a defect.'
    : clip ? 'Watch: how does the rover get its power?' : 'Sort: what you SEE, and what you only THINK.'
  return (
    <>
    <ScienceStrip at={step === 0 && all && !at ? 'Ask' : 'Look'} />
    <Coach
      meet={{ 1: MEETS.see }}
      step={step}
      steps={2}
      todo={todo}
      hint={step === 0 ? (all ? 'Just say what you think. We test it later.' : 'Look at the panel on top, the small light and the wheels.') : 'Can you see it in the photo? Then it is an observation.'}
      result={done ? results[step] : null}
      last="⭐ Finish the level"
      onNext={next}
    >
      {step === 0 && !done && (
        <>
          {at && <Watching />}
          <Console title="Last photo · day 90" state="silent"><Photo found={found} seen={seen} at={at} onTap={tap} /></Console>
          {at && <button onClick={back} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">{all ? '✅ I found all defects' : '🔎 Back to the photo'}</button>}
          {all && !at && (
            <div role="group" aria-label="What do you think stopped the rover?" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {BAD.map((b) => <button key={b.id} onClick={() => pick(b.id)} className="min-h-14 rounded-2xl border-4 border-amber-300 bg-white px-3 py-2 text-xl font-extrabold text-slate-800 shadow active:scale-95">{THINK[b.id]}</button>)}
            </div>
          )}
        </>
      )}
      {step === 0 && done && (
        <Compare
          title="The crew looked at the same photo"
          unit="defects"
          rows={[...CREW.map((p) => ({ p, value: FOUND[p.id].n, label: `${FOUND[p.id].n} 🔍`, note: FOUND[p.id].note, mood: FOUND[p.id].mood })), { p: YOU, value: 3, label: '3 🔍', note: 'looked closely', mood: 'happy' as Mood }]}
        />
      )}
      {step === 1 && clip && <PowerClip onEnd={() => setClip(false)} />}
      {step === 1 && !clip && (
        <Sort
          bins={[{ id: 'see', emoji: '👀', label: 'I can SEE it (observation)' }, { id: 'think', emoji: '💭', label: 'I only THINK it (guess)' }]}
          items={[
            { id: 'a', emoji: '🟫', name: 'Red dust covers the panel', bin: 'see', hint: 'You can see the dust in the photo.' },
            { id: 'b', emoji: '🔴', name: 'A red light blinks', bin: 'see', hint: 'You saw the light blink.' },
            { id: 'c', emoji: '⚙️', name: 'One wheel is deep in sand', bin: 'see', hint: 'You can see the wheel in the sand.' },
            { id: 'd', emoji: '🟫', name: 'Dev: “The dust broke it”', bin: 'think', hint: 'You see the dust. But did it break the rover? You do not know yet.' },
            { id: 'e', emoji: '🔋', name: '“The battery is empty”', bin: 'think', hint: 'You cannot see inside the battery.' },
            { id: 'f', emoji: '👽', name: 'Tara: “Aliens took its brain”', bin: 'think', hint: 'Nobody saw any aliens!' },
          ]}
          onSorted={() => finish(1)}
        />
      )}
    </Coach>
    </>
  )
}
