import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { prepare } from '../../narrator'
import { spokenRule } from '../../voiceLines'
import { Stage } from '../kit'
import { useScore } from '../score'
import { clamp, useDrag } from '../useDrag'
import { useVoice } from '../voice'
import Clip from './Clip'
import type { ClipLine } from './Clip'
import Coach from './Coach'
import { All, Num, Sort } from './HardParts'
import type { AllPart, NumPart, SortPart } from './HardParts'
import Hot from './Hot'
import Make from './Make'
import type { MakePart } from './Make'
import { Meet } from './Meet'
import type { MeetPart } from './Meet'
import Same from './Same'
import { quiet, sfx, sfxOf } from './sfx'
import { beep, cheer, click, thud } from './sounds'
import Strip from './Strip'
import type { StripStep } from './Strip'
import { Cards, Go, Note } from './ui'
import { useClock } from './useClock'
import { useSteps } from './useSteps'

// 🧩 The parts of the modern chapter games (modern.tsx). Each step of a level is a list of parts, played one after the other:
// watch, choose, answer, tap, press, drag … A wrong move is explained at once (miss).

export type Item = { id: string; name: string; art: ReactNode; wrong?: string }
type Draw = (s: number, t: number) => ReactNode // s = seconds in this part (0 = not begun), t = seconds of the picture
type Told = { see?: string; todo: string; hint?: string; h?: number; sfx?: string } // sfx: the real sound (sfx.ts); with | one for each spot or card
type ClipPart = { sfx?: string; kind: 'clip'; todo: string; title: string; lines: ClipLine[]; length: number; draw: (t: number) => ReactNode }
// choose one; the picture shows what comes of it (secs long); a wrong one is explained and can be changed
type TryPart = Told & { kind: 'try'; items: Item[]; secs: number; cols?: 2 | 3 | 4; draw: (id: string, s: number, t: number) => ReactNode }
// short questions one after the other; k: 0 → 1 after the right answer
export type Round = { todo: string; right: string; wrong: string; items?: Item[]; draw?: (k: number, t: number) => ReactNode }
type QuizPart = { kind: 'quiz'; rounds: Round[]; items?: Item[]; cols?: 2 | 3 | 4; h?: number; pause?: number; draw?: (n: number, k: number, t: number) => ReactNode }
// tap places in the picture; age(i) = seconds since place i was tapped, −1 = not yet; a place with `wrong` is a trap
type Spot = { x: number; y: number; r: number; label: string; wrong?: string }
type TapPart = Told & { kind: 'tap'; spots: Spot[]; order?: boolean; hold?: number; draw: (age: (i: number) => number, t: number, all: number) => ReactNode }
// press the button (`times` times); k goes smoothly from 0 to times
type PumpPart = Told & { onPress?: (n: number) => void; kind: 'pump'; go: string; times: number; pace?: number; hold?: number; draw: (k: number, t: number, n: number) => ReactNode }
// one button, then a picture of `secs`
type RunPart = Told & { kind: 'run'; go: string; secs: number; draw: Draw }
// drag a thing along a line, then test it. judge: '' = right, otherwise the reason
type DragPart = Told & {
  onGo?: (v: number) => void // for sounds
  kind: 'drag'; from: [x: number, y: number]; to: [x: number, y: number]; min: number; max: number; step: number; start: number; go: string; secs: number
  label: string; show: (v: number) => string; judge: (v: number) => string; draw: (v: number, s: number, t: number) => ReactNode
}
type FreePart = Told & { kind: 'free'; Play: (p: { onOk: () => void }) => ReactNode }
export type Part = ClipPart | TryPart | QuizPart | TapPart | PumpPart | RunPart | DragPart | FreePart | NumPart | AllPart | SortPart | MeetPart | MakePart
export type Step = { rule: string; saw: string; means: string; patience?: number; parts: Part[] }
// 🎓 the harder step at the end of every level (Class 8: two ideas at once, Class 9: calculate and read graphs, Class 10: a case with linked steps)
// and harder decisions in the last mission; badge = the words above it
export type Hard = { badge: string; steps: Step[]; choices: Choice[] }

function Try({ p, onOk }: { p: TryPart; onOk: () => void }) {
  const [id, setId] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const it = p.items.find((x) => x.id === id)
  const t = useClock((dt) => {
    if (!it || (s >= p.secs && it.wrong)) return
    setS(s + dt)
    if (s >= p.secs || s + dt < p.secs) return
    if (it.wrong) { thud(); return miss(it.wrong) }
    cheer()
    setTimeout(onOk, 1100)
  })
  return (
    <>
      <Stage w={460} h={p.h ?? 250} label={it ? `${it.name}: look what happens` : p.todo}>{p.draw(id, s, t)}</Stage>
      <Cards ask={{ right: p.items.find((x) => !x.wrong)?.id }} cols={p.cols ?? 3} disabled={!!it && (s < p.secs || !it.wrong)} items={p.items.map((x) => ({ ...x, on: x.id === id && !x.wrong && s >= p.secs }))} onPick={(x) => { if (!sfx(sfxOf(p.sfx, p.items.findIndex((q) => q.id === x)))) click(); setId(x); setS(0) }} />
    </>
  )
}
function Quiz({ p, n, over, onNext }: { p: QuizPart; n: number; over: boolean; onNext: () => void }) {
  const r = p.rounds[n]
  const [s, setS] = useState(-1)
  const { miss } = useScore()
  const pause = p.pause ?? 1.4
  const t = useClock((dt) => {
    if (s < 0) return
    if (s + dt >= pause) { setS(-1); return onNext() }
    setS(s + dt)
  })
  const k = over ? 1 : s < 0 ? 0 : Math.min(1, s / (pause * 0.7))
  return (
    <>
      <Stage w={460} h={p.h ?? 210} label={r.todo}>{r.draw ? r.draw(k, t) : p.draw?.(n, k, t)}</Stage>
      {!over && <Cards ask={{ right: r.right, row: { n, sizes: p.rounds.map((x) => (x.items ?? p.items ?? []).length) } }} cols={p.cols ?? 3} disabled={s >= 0} items={(r.items ?? p.items ?? []).map((x) => ({ ...x, on: s >= 0 && x.id === r.right }))} onPick={(id) => { if (id === r.right) { cheer(); setS(0) } else { thud(); miss(r.wrong) } }} />}
    </>
  )
}
function Tap({ p, onOk }: { p: TapPart; onOk: () => void }) {
  const [at, setAt] = useState<Record<number, number>>({})
  const [all, setAll] = useState(0) // seconds since all are tapped
  const { miss } = useScore()
  const good = p.spots.flatMap((q, i) => (q.wrong ? [] : [i]))
  const next = good.find((i) => !(i in at))
  const t = useClock((dt, now) => {
    if (next !== undefined) return
    const hold = p.hold ?? 1.4
    if (all < hold && all + dt >= hold) { if (p.sfx) cheer(); onOk() } // the last real sound is heard to its end first
    if (!all && now && !p.sfx) cheer()
    setAll(all + dt)
  })
  const tap = (i: number) => {
    const why = p.spots[i].wrong
    if (why) { thud(); return miss(why) }
    if (!sfx(sfxOf(p.sfx, i))) { click(); beep() }
    setAt({ ...at, [i]: t })
  }
  return (
    <Stage w={460} h={p.h ?? 250} label={`${p.todo} ${Object.keys(at).length} of ${good.length}`}>
      {p.draw((i) => (i in at ? t - at[i] : -1), t, all)}
      {next !== undefined && p.spots.map((q, i) => !(i in at) && (!p.order || q.wrong || i === next) && <Hot key={q.label} x={q.x} y={q.y} r={q.r} label={q.label} onTap={() => tap(i)} />)}
    </Stage>
  )
}
function Pump({ p, onOk }: { p: PumpPart; onOk: () => void }) {
  const [n, setN] = useState(0)
  const [k, setK] = useState(0)
  const [rest, setRest] = useState(0)
  const t = useClock((dt) => {
    if (k < n) setK(Math.min(n, k + dt * (p.pace ?? 1.6)))
    if (k < p.times) return
    if (!rest) cheer()
    const hold = p.hold ?? 1.2
    if (rest < hold && rest + dt >= hold) onOk()
    setRest(rest + dt)
  })
  return (
    <>
      <Stage w={460} h={p.h ?? 250} label={`${p.todo} ${n} of ${p.times}`}>{p.draw(k, t, n)}</Stage>
      {n < p.times && <Go disabled={k < n - 0.4} onClick={() => { if (!sfx(sfxOf(p.sfx, n))) click(); p.onPress?.(n + 1); setN(n + 1) }}>{p.go}</Go>}
    </>
  )
}
function Run({ p, onOk }: { p: RunPart; onOk: () => void }) {
  const [s, setS] = useState(0)
  const t = useClock((dt) => {
    if (!s) return
    if (s < p.secs && s + dt >= p.secs) onOk()
    setS(s + dt)
  })
  return (
    <>
      <Stage w={460} h={p.h ?? 250} label={p.todo}>{p.draw(s, t)}</Stage>
      {!s && <Go onClick={() => { if (!sfx(p.sfx)) click(); setS(0.001) }}>{p.go}</Go>}
    </>
  )
}
function Drag({ p, onOk }: { p: DragPart; onOk: () => void }) {
  const [v, setV] = useState(p.start)
  const [s, setS] = useState(-1) // seconds of the test; −1 = not testing
  const { miss } = useScore()
  const last = useRef(p.start)
  const why = p.judge(v)
  const t = useClock((dt) => {
    if (s < 0 || (s >= p.secs && why)) return
    setS(s + dt)
    if (s >= p.secs || s + dt < p.secs) return
    if (why) { thud(); return miss(why) }
    cheer()
    setTimeout(onOk, 1100)
  })
  const [dx, dy] = [p.to[0] - p.from[0], p.to[1] - p.from[1]]
  const u = (v - p.min) / (p.max - p.min)
  const [x, y] = [p.from[0] + dx * u, p.from[1] + dy * u]
  const busy = s >= 0 && (s < p.secs || !why)
  const steps = (p.max - p.min) / p.step
  const drag = useDrag({ x, y }, (px, py) => {
    if (busy) return
    const w = clamp(((px - p.from[0]) * dx + (py - p.from[1]) * dy) / (dx * dx + dy * dy), 0, 1)
    const to = Number((p.min + Math.round(w * steps) * p.step).toFixed(4))
    if (to === last.current) return
    last.current = to
    setV(to)
    setS(-1)
  }, { step: Math.hypot(dx, dy) / steps })
  return (
    <>
      <Stage w={460} h={p.h ?? 250} label={`${p.label}: ${p.show(v)}`}>
        {p.draw(v, Math.max(0, s), t)}
        {!busy && <g>
          <path d={`M${p.from[0]} ${p.from[1]}L${p.to[0]} ${p.to[1]}`} stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" opacity="0.8" />
          <g role="slider" aria-label={p.label} aria-valuemin={p.min} aria-valuemax={p.max} aria-valuenow={v} aria-valuetext={p.show(v)} {...drag} style={{ cursor: 'grab', touchAction: 'none' }}><circle cx={x} cy={y} r={27} fill="#fff" opacity="0" /><circle cx={x} cy={y} r={18} fill="#fff" stroke="#f59e0b" strokeWidth="5"><animate attributeName="r" values="17;20;17" dur="1.4s" repeatCount="indefinite" /></circle><path d={Math.abs(dx) > Math.abs(dy) ? `M${x - 8} ${y - 5}l-5 5l5 5M${x + 8} ${y - 5}l5 5l-5 5` : `M${x - 5} ${y - 8}l5 -5l5 5M${x - 5} ${y + 8}l5 5l5 -5`} stroke="#b45309" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
        </g>}
      </Stage>
      <Go disabled={s >= 0} onClick={() => { if (!sfx(p.sfx)) click(); p.onGo?.(v); setS(0) }}>{p.go} · {p.show(v)}</Go>
    </>
  )
}

export type Look = { steps: readonly StripStep[]; label: string } // the strip above every level: where are we in the story?
export function LevelPlay({ look, at, steps, hard, onDone }: { look: Look; at: number; steps: Step[]; hard?: string; onDone: () => void }) {
  const { step, done, finish, next } = useSteps(steps.length, onDone)
  const [part, setPart] = useState(0)
  const [n, setN] = useState(0) // the round of a quiz
  const now = steps[step]
  const p = now.parts[Math.min(part, now.parts.length - 1)]
  // 👀 THE RULE (owner, 2026-12-29): after something was done, the picture stays and one sentence says what was seen.
  // The student goes on with the button; nothing jumps away.
  const [seen, setSeen] = useState(false)
  const see = seen ? (p as Told).see : undefined
  const go = () => { quiet(); setSeen(false); setN(0); setPart(part + 1) }
  const ok = () => {
    if (part >= now.parts.length - 1) return finish(step)
    if ((p as Told).see) return setSeen(true)
    go()
  }
  const round = p.kind === 'quiz' ? p.rounds[n] : null
  const key = `${step}-${part}`
  // the voices of this step, before they are needed
  useEffect(() => {
    prepare([
      ...now.parts.flatMap((q) => (q.kind === 'clip' ? [q.todo, ...q.lines.map((l) => l.text)] : q.kind === 'quiz' ? q.rounds.map((r) => r.todo) : [(q as Told).todo, (q as Told).see ?? ''])),
      `${spokenRule(now.rule)} ${now.means}`,
    ])
  }, [now])
  return (
    <>
      <Strip steps={look.steps} at={at} label={look.label} />
      {hard && step === steps.length - 1 && <p className="rounded-2xl bg-violet-700 px-4 py-2 text-center text-lg font-extrabold text-white">{hard}</p>}
      <Coach step={step} steps={steps.length} seen={!!see} todo={see ?? (round ? round.todo : (p as Told).todo)} hint={round ? round.wrong : (p as Told).hint ?? ''} patience={now.patience ?? (p.kind === 'drag' ? 35 : undefined)} result={done ? now : null} last="⭐ Finish the level" onNext={() => { quiet(); setPart(0); setN(0); next() }}>
        {p.kind === 'clip' && <Clip key={key} title={p.title} lines={p.lines} length={p.length} draw={p.draw} sfx={p.sfx} onEnd={done ? undefined : ok} />}
        {p.kind === 'try' && <Try key={key} p={p} onOk={ok} />}
        {p.kind === 'quiz' && <Quiz key={key} p={p} n={n} over={done} onNext={() => { if (n === p.rounds.length - 1) ok(); else setN(n + 1) }} />}
        {p.kind === 'tap' && <Tap key={key} p={p} onOk={ok} />}
        {p.kind === 'pump' && <Pump key={key} p={p} onOk={ok} />}
        {p.kind === 'run' && <Run key={key} p={p} onOk={ok} />}
        {p.kind === 'drag' && <Drag key={key} p={p} onOk={ok} />}
        {p.kind === 'num' && <Num key={key} p={p} onOk={ok} />}
        {p.kind === 'all' && <All key={key} p={p} onOk={ok} />}
        {p.kind === 'sort' && <Sort key={key} p={p} onOk={ok} />}
        {p.kind === 'meet' && <Meet key={key} p={p} onOk={ok} />}
        {p.kind === 'make' && <Make key={key} p={p} onOk={ok} />}
        {p.kind === 'free' && <p.Play key={key} onOk={ok} />}
        {see && <Go onClick={() => { click(); go() }}>Next ➜</Go>}
      </Coach>
    </>
  )
}

// the ending: some big decisions, then the end of the story (told and shown), then the story next to the own life
export type Choice = { text: string; right: string; wrong: string; items: Item[]; cols?: 2 | 3 | 4; draw: (k: number, t: number, s: number) => ReactNode }
type Tale = { sfx?: string; text: string; go: string; draw: (s: number, t: number) => ReactNode; cheer?: boolean }
export type End = { choices: Choice[]; secs?: number; h?: number; tale: Tale[]; same: { title: string; text: string; heads: [string, string]; rows: [string, string][]; go: string } }
export function EndPlay({ look, choices, secs = 2.8, h = 256, tale, same, onOver }: End & { look: Look; onOver: () => void }) {
  const [at, setAt] = useState(0) // the choices, then the tale, then the comparison
  const [s, setS] = useState(-1)
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const telling = at - choices.length
  const c = choices[at]
  const l = tale[telling]
  const t = useClock((dt) => {
    if (s < 0) return
    if (c && s + dt >= secs) { setAt(at + 1); return setS(at + 1 < choices.length ? -1 : 0) }
    setS(s + dt)
  })
  const text = c?.text ?? l?.text ?? ''
  const sound = l?.sfx
  useEffect(() => { sfx(sound) }, [sound, telling])
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  const strip = <Strip steps={look.steps} at={look.steps.length} label={look.label} />
  if (!c && !l) return <>{strip}<Same {...same} steps={look.steps} onOk={onOver} /></>
  return (
    <div className="space-y-3">
      {strip}
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={h} label={text}>{c ? c.draw(s < 0 ? 0 : Math.min(1, s / (secs * 0.85)), t, Math.max(0, s)) : l.draw(s, t)}</Stage>
      {c && <Cards ask={{ right: c.right, row: { n: at, sizes: choices.map((x) => x.items.length) } }} cols={c.cols ?? 3} disabled={s >= 0} items={c.items} onPick={(id) => { if (id !== c.right) { thud(); setNote(c.wrong); return say(c.wrong) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {l && <Go key={at} onClick={() => { if (l.cheer) cheer(); else click(); setAt(at + 1); setS(0) }}>{l.go}</Go>}
    </div>
  )
}
