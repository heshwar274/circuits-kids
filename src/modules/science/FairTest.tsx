import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { useRest, useScore } from '../score'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import { Compare } from '../game/People'
import type { Mood } from '../game/People'
import { beep, cheer, click, thud } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { Results, Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { AntennaClip, Earth, WeakClip } from './clips'
import Console from './Console'
import { CREW, YOU } from './crew'
import { INK, Mars, Rover } from './Rover'
import { ScienceStrip } from './ScienceSteps'

// 🧪 Level 3: the fair test. The student sits at the computer and sends commands to Mars. Rover 1: the dust is the
// cause. Rover 2 looks dusty as well, but this time it is the antenna: only a fair test shows it.
// First a clip answers the question every student asks: how can a silent rover hear us? (Listening needs little power,
// sending needs a lot. The real Mars rovers were called like this too.)
// Several commands at once are allowed: then the rover may beep, but nobody knows why.

type Change = 'clean' | 'antenna' | 'heat'
const CHANGES: { id: Change; emoji: string; name: string }[] = [
  { id: 'clean', emoji: '🧹', name: 'Clean the panel' },
  { id: 'antenna', emoji: '📡', name: 'Turn the antenna' },
  { id: 'heat', emoji: '🔥', name: 'Warm the battery' },
]
const emojis = (list: Change[]) => list.map((c) => CHANGES.find((x) => x.id === c)?.emoji).join(' ')
// how the four engineers tested Rover 1
const CREW_TESTS: Record<string, { tests: number; note: string; label: string; mood: Mood }> = {
  tara: { tests: 0, note: 'no test', label: '❌ never checked', mood: 'happy' },
  dev: { tests: 0, note: 'all 3 at once', label: '❓ cannot tell', mood: 'puzzled' },
  om: { tests: 1, note: '1 fair test', label: '❌ gave up', mood: 'sad' },
  nisha: { tests: 3, note: '3 fair tests', label: '✅ found it', mood: 'happy' },
}
const FLY = 1.3 // seconds the command flies to Mars (in real life about 12 minutes)
const ACT = 1.4 // then the rover does it
const BACK = 1.3 // then we wait for a beep

type Run = { changed: Change[]; ok: boolean; fair: boolean }
type Props = { rover: 1 | 2; cause: Change; right: string; onFound: (fair: number, mixed: number) => void }
function Commands({ rover, cause, right, onFound }: Props) {
  const [on, setOn] = useState<Change[]>([])
  const [runs, setRuns] = useState<Run[]>([])
  const [t, setT] = useState<number | null>(null) // seconds since Send; null: nothing is on its way
  const [note, setNote] = useState('')
  const [found, setFound] = useState(false)
  const { miss } = useScore()
  const busy = t !== null
  useRest(busy)
  const ok = on.includes(cause)
  useFrames((dt) => {
    if (t === null || found) return
    const n = t + dt
    if (n < FLY + ACT + BACK) return setT(n)
    const run: Run = { changed: on, ok, fair: on.length === 1 }
    const all = [...runs, run]
    setRuns(all)
    if (run.ok && run.fair) {
      cheer()
      setFound(true)
      setNote(right)
      setTimeout(() => onFound(all.filter((r) => r.fair).length, all.filter((r) => !r.fair).length), 2600)
      return
    }
    thud()
    setT(null)
    setOn([])
    if (run.fair) return setNote('No beep. So that was not the cause. The rover puts it back. Try another one!')
    const why = run.ok ? 'A beep! But you sent more than one command. Which one did it? Nobody knows. Send ONE.' : 'No beep, and you sent more than one command. Send ONE at a time.'
    miss(why)
  })
  const toggle = (c: Change) => {
    if (busy) return
    click()
    setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c])
    setNote('')
  }
  const send = () => {
    if (!on.length) return setNote('First tap a command.')
    beep()
    setNote('')
    setT(0)
  }
  const now = t ?? 0
  const act = busy ? Math.max(0, Math.min(1, (now - FLY) / ACT)) : 0 // how far the rover has done it
  const has = (c: Change) => on.includes(c)
  const alive = busy && ok && now > FLY + ACT
  const old = { dust: rover === 1 ? 1 : 0.45, antenna: rover === 1 ? -30 : 78 }
  const sx = 420, sy = 38, rx = 236, ry = 96 // Earth and the antenna
  const f = now < FLY ? now / FLY : 0
  const g = alive || found ? (now * 0.9) % 1 : 0
  return (
    <>
      <Console title={`Rover ${rover}`} state={alive || found ? 'awake' : 'silent'}>
        <Stage w={460} h={240} label={`Rover ${rover} on Mars, and the Earth in the sky`}>
          <Mars w={460} h={240} ground={200} />
          <Earth x={sx} y={sy} r={20} glow={alive || found} />
          <Txt x={sx} y={76} size={13}>Earth</Txt>
          <Rover x={220} y={200} dust={has('clean') ? mix(old.dust, 0, act) : old.dust} antenna={has('antenna') ? mix(old.antenna, rover === 1 ? 10 : 20, act) : old.antenna} glow={has('heat') && act > 0.3} light={alive || found ? 'green' : 'red'} />
          {has('clean') && act > 0 && act < 1 && <text x={170 + act * 110} y={118} fontSize="26" textAnchor="middle">💨</text>}
          {has('heat') && act > 0.2 && <text x={220} y={172} fontSize="20" textAnchor="middle">🔥</text>}
          {f > 0 && (
            <g transform={`translate(${mix(sx - 24, rx, f)} ${mix(sy + 8, ry, f)})`}>
              <rect x={-24} y={-14} width={48} height={28} rx={9} fill="#fff" stroke={INK} strokeWidth="2" /><Txt x={0} y={6} size={16}>{on.length === 1 ? emojis(on) : `${on.length} ✉️`}</Txt>
            </g>
          )}
          {(alive || found) && <g transform={`translate(${mix(rx, sx - 28, g)} ${mix(ry, sy + 10, g)})`}><rect x={-27} y={-13} width={54} height={26} rx={12} fill="#16a34a" /><Txt x={0} y={6} size={15} fill="#fff">Beep!</Txt></g>}
          <rect x={8} y={8} width={286} height={30} rx={13} fill="#fff" stroke={INK} strokeWidth="2" />
          <Txt x={151} y={29} size={15}>{!busy ? '👂 It can hear us. Choose a command' : now < FLY ? '📨 The command flies to Mars' : now < FLY + ACT ? '👂 It heard us, and does it' : alive || found ? '🎉 It answers!' : '🤫 We wait… no beep'}</Txt>
        </Stage>
      </Console>
      {!found && (
        <>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Commands">
            {CHANGES.map((c) => (
              <button key={c.id} aria-pressed={has(c.id)} disabled={busy} onClick={() => toggle(c.id)} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 px-1 text-3xl transition active:scale-95 ${has(c.id) ? '-translate-y-1 border-amber-500 bg-amber-200 shadow-lg' : 'border-white bg-white shadow'}`}>
                {c.emoji}<span className="text-base font-extrabold leading-tight text-slate-800">{c.name}</span>
              </button>
            ))}
          </div>
          <button onClick={send} disabled={busy} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-50">📡 Send to Mars</button>
        </>
      )}
      {note && <p role="status" className="rounded-2xl bg-white px-4 py-3 text-lg font-bold text-slate-700">{note}</p>}
      {runs.length > 0 && !found && <Results title={`My tests on Rover ${rover}`} head={['Command', 'Beep?', 'Fair?']} rows={runs.map((r) => [emojis(r.changed), r.ok ? '✅ yes' : '— no', r.fair ? '✅ one change' : '❌ too many'])} />}
    </>
  )
}

export default function FairTest({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [mine, setMine] = useState<{ fair: number; mixed: number } | null>(null)
  const [clip, setClip] = useState(false)
  const [weak, setWeak] = useState(true)
  const results: Result[] = [
    { rule: 'Change ONE thing at a time', saw: 'You cleaned only the panel, and the rover answered. So you KNOW it was the dust. Dev sent all three commands at once: it beeped, but he cannot tell why.', means: 'In a fair test only one thing changes. Everything else stays the same.' },
    { rule: 'A fair test finds the cause', saw: 'Rover 2 looked dusty too, but your fair tests showed: this time it was the antenna. Guessing “dust again” would have been wrong!', means: 'The same signs do not always have the same cause. Only a fair test tells you for sure.' },
  ]
  const todo = step === 0
    ? done ? 'Who really knows the cause?' : weak ? 'Watch: can a silent rover still hear us?' : 'You are at the computer. Send ONE command to the rover and listen.'
    : clip ? 'Watch: how does the antenna reach Earth?' : 'Rover 2 is silent too, but its small antenna still hears us. Find out why, one command at a time.'
  return (
    <>
    <ScienceStrip at="Test" />
    <Coach step={step} steps={2} todo={todo} hint="Tap only one command, then Send. No beep? Try the next one." result={done ? results[step] : null} last="⭐ Finish the level" onNext={next} patience={35}>
      {step === 0 && !done && weak && <WeakClip onEnd={() => setWeak(false)} />}
      {step === 0 && !done && !weak && <Commands key="one" rover={1} cause="clean" right="BEEP! You only cleaned the panel, so you KNOW: it was the dust!" onFound={(fair, mixed) => { setMine({ fair, mixed }); finish(0) }} />}
      {step === 0 && done && mine && (
        <Compare
          title="Fair tests on Rover 1, and who knows the cause"
          unit="fair tests"
          rows={[...CREW.map((p) => ({ p, value: CREW_TESTS[p.id].tests, label: CREW_TESTS[p.id].label, note: CREW_TESTS[p.id].note, mood: CREW_TESTS[p.id].mood })), { p: YOU, value: mine.fair, label: '✅ found it', note: `${mine.fair} fair${mine.mixed ? `, ${mine.mixed} mixed` : ''}`, mood: 'happy' as Mood }]}
        />
      )}
      {step === 1 && !clip && <Commands key="two" rover={2} cause="antenna" right="BEEP! You only turned the antenna, so you KNOW: this time it was not the dust!" onFound={() => setClip(true)} />}
      {step === 1 && clip && <AntennaClip onEnd={() => finish(1)} />}
    </Coach>
    </>
  )
}
