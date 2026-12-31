import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Game } from '../modules/GameMission'
import type { Module } from '../modules/types'
import type { PathItem } from '../path'
import { PARTS } from '../teach/periods'
import type { Period } from '../teach/periods/types'
import GameDemo from './GameDemo'
import Lesson from './Lesson'
import { Blackboard } from './Blackboard'
import MissionDemo from './MissionDemo'
import { MovingPicture } from './RecapFilm'
import ProOne from './ProOne'
import { useBeyond } from './useBeyond'
import { checksOf, missionsOf, turned, weekOf } from './periodParts'

// ======================================================================
// ▶ One period on the projector: wonder → guess → discover (game) → understand → build → today's world → check.
// → (or a presenter's remote) shows the next piece, so an answer never stands there too early.
// ======================================================================

const round = 'flex h-12 min-w-12 items-center justify-center rounded-full px-4 text-lg font-extrabold transition active:scale-95 disabled:opacity-30'
const box = 'rounded-3xl bg-white p-6 text-2xl font-bold leading-relaxed text-slate-800 shadow-lg'
const big = 'rounded-full px-8 py-4 text-2xl font-extrabold text-white shadow-lg transition active:scale-95'
const good = 'rounded-2xl bg-emerald-50 px-5 py-3 text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200'
// a new piece may be below the visible part of the page
const intoView = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })

function Options({ options, answer, show }: { options: string[]; answer: number; show: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {options.map((o, i) => (
        <p key={o} className={`rounded-3xl p-5 text-2xl font-bold shadow-lg ${!show ? 'bg-white text-slate-800' : i === answer ? 'bg-emerald-100 text-emerald-950 ring-4 ring-emerald-500' : 'bg-white text-slate-500'}`}>
          <span className="block text-4xl font-extrabold text-violet-700">{'ABCDE'[i]}</span>
          {show && i === answer && '✅ '}
          {o}
        </p>
      ))}
    </div>
  )
}

type Props = { module: Module; game: Game | null; period: Period; no: number; onTaught: () => void; onClose: () => void }

export default function PeriodLesson({ module: m, game, period: p, no, onTaught, onClose }: Props) {
  const [at, setAt] = useState(0)
  const [beat, setBeat] = useState(0)
  const [notes, setNotes] = useState(false)
  const [playing, setPlaying] = useState(false) // the game is open on top
  const [demo, setDemo] = useState<PathItem | null>(null) // a mission or a lesson is open on top
  const level = game?.levels[no]
  const checks = checksOf(m, no)
  const beyond = useBeyond(m.id, no) // 🚀 what the book does not tell: moving pictures instead of the text
  const lastBeats = [1, 1, 0, p.board ? 3 : 2, 0, beyond ? beyond.scenes.length : 0, checks.length * 2]
  const last = lastBeats[at]
  const [expert, setExpert] = useState(false) // 🚀 the technology is open on top
  const covered = playing || !!demo || expert

  const goTo = useCallback((part: number, b = 0) => {
    setAt(part)
    setBeat(b)
  }, [])
  const next = () => (beat < last ? setBeat(beat + 1) : at < PARTS.length - 1 && goTo(at + 1))
  const back = () => (beat > 0 ? setBeat(beat - 1) : at > 0 && goTo(at - 1, lastBeats[at - 1]))

  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])

  // keyboard and presenter remotes (they send Page Up / Page Down)
  useEffect(() => {
    if (covered) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') next()
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') back()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const missionButton = (item: PathItem) => (
    <button key={item.id} onClick={() => setDemo(item)} className="rounded-2xl bg-sky-700 px-5 py-3 text-left text-xl font-extrabold text-white shadow transition hover:bg-sky-600 active:scale-95">
      {item.kind === 'lesson' ? '🎬' : '▶'} {item.title}
    </button>
  )

  const missions = missionsOf(p)
  const week = weekOf(p, m.grade)
  const guess = turned(p.guess[0], p.guess[1], p.guess[2])

  // for the teacher only: hidden until 👩‍🏫 is pressed, because the class sees this screen
  const note: ReactNode[] = [
    <>Take three answers and do not say yet who is right. <b>Nobody answers?</b> {p.stuck}</>,
    <>Everybody votes with a raised hand. Press Next only after the vote.</>,
    <>Let the class decide every step, and let students come to the front. A wrong move is welcome: ask why it went wrong.</>,
    <><b>In your words:</b> {p.say} {p.again && <><b>Many are lost?</b> {p.again[0]}</>}</>,
    <><b>Choose one.</b> The class should see: {p.act[2]}</>,
    beyond ? <>{beyond.scenes[beat]?.say ?? 'There is no single right answer. Praise every idea, and ask how it could work. Good ideas go on a poster.'}</> : <>Ask: who has seen this? Which of these jobs would you like to try?</>,
    <><b>🟢 Easier:</b> {p.easy} <b>🔴 Harder:</b> {p.hard}</>,
  ]

  const body = () => {
    switch (at) {
      case 0:
        return (
          <>
            <div className="rounded-3xl bg-slate-900 p-8 text-slate-100 shadow-2xl ring-4 ring-violet-400">
              <p className="text-center text-8xl">{p.see[0]}</p>
              <p className="mt-4 text-center text-3xl font-extrabold text-white">{p.see[1]}</p>
              <p className="mt-3 text-2xl font-semibold leading-relaxed">{p.see[2]}</p>
            </div>
            {beat >= 1 && <p ref={intoView} className={`${box} text-center !text-3xl`}>💬 {p.see[3]}</p>}
          </>
        )
      case 1:
        return (
          <>
            <p className={box}>{p.guess[0]}</p>
            <Options options={guess.options} answer={guess.answer} show={beat >= 1} />
            {beat >= 1 && <p ref={intoView} className={good}>✅ {p.guess[3]}</p>}
          </>
        )
      case 2:
        return (
          <div className={`${box} space-y-4 text-center`}>
            <p className="text-8xl">{level?.emoji ?? m.mission?.emoji}</p>
            <p className="text-3xl font-extrabold text-sky-800">{level?.title ?? m.mission?.title}</p>
            <p>{level?.story}</p>
            <button onClick={() => setPlaying(true)} className={`${big} bg-green-700 hover:bg-green-600`}>▶ Play level {no + 1} together</button>
          </div>
        )
      case 3:
        return (
          <>
            <div className={box}>
              <p className="text-3xl font-extrabold text-violet-800">{level?.sum.concept ?? 'The idea'}</p>
              <p className="mt-2">{level?.sum.short ?? p.say}</p>
              <ul className="mt-3 space-y-1">{level?.sum.learnt.map((x) => <li key={x}>▸ {x}</li>)}</ul>
            </div>
            {beat >= 1 && <p ref={beat === 1 ? intoView : undefined} className="rounded-2xl bg-amber-50 px-5 py-3 text-2xl font-bold text-amber-950 ring-2 ring-amber-200">🤔 Many people think: “{p.trap[0]}” Is that right?</p>}
            {beat >= 2 && <p ref={beat === 2 ? intoView : undefined} className={good}>✅ In fact: {p.trap[1]}</p>}
            {beat >= 3 && p.board && <div ref={intoView}><p className="mb-2 text-2xl font-extrabold text-sky-800">📋 Write this into your notebook</p><Blackboard lines={p.board} big /></div>}
          </>
        )
      case 4:
        return (
          <div className={`grid gap-4 ${missions.length || week.length ? 'lg:grid-cols-2' : ''}`}>
            <div className={`${box} space-y-3 !text-xl`}>
              <p className="text-2xl font-extrabold text-sky-800">🖐️ On the table</p>
              <p><b>You need:</b> {p.act[0]}</p>
              <p>{p.act[1]}</p>
              {p.act[3] && <p className="rounded-2xl bg-rose-50 px-4 py-2 text-rose-950 ring-2 ring-rose-200">⚠️ {p.act[3]}</p>}
            </div>
            {(missions.length > 0 || week.length > 0) && (
              <div className={`${box} space-y-3 !text-xl`}>
                {missions.length > 0 && <p className="text-2xl font-extrabold text-sky-800">🔧 Build it on the screen</p>}
                {missions.length > 0 && <div className="flex flex-col gap-2">{missions.map(missionButton)}</div>}
                {p.code && (
                  <>
                    <p className="text-2xl font-extrabold text-orange-800">🤖 Arduino course, week {p.code[0]}</p>
                    <p>{p.code[1]}</p>
                    <div className="flex flex-col gap-2">{week.map(missionButton)}</div>
                  </>
                )}
              </div>
            )}
          </div>
        )
      case 5: {
        const use = beyond?.scenes[beat]
        if (beyond && use)
          return (
            <div className="space-y-3 text-center">
              <p className="text-xl font-extrabold"><span className="rounded-full bg-violet-700 px-4 py-1 text-white">🚀 Beyond the book: {beat + 1} of {beyond.scenes.length}</span></p>
              <MovingPicture key={use.name} scene={use} className="mx-auto max-h-[48vh] w-full" />
              <p className="text-3xl font-extrabold text-sky-900">{use.name}</p>
            </div>
          )
        if (beyond)
          return (
            <>
              <div className="rounded-3xl bg-violet-100 p-6 text-2xl font-bold leading-relaxed text-violet-950 shadow-lg ring-4 ring-violet-300">
                <p className="text-3xl font-extrabold">💡 You are the inventor</p>
                <p className="mt-2">{beyond.think}</p>
              </div>
              <p className={box}>👷 {beyond.job}</p>
              {level && <p className={good}>🏠 Near you: {level.sum.real}</p>}
            </>
          )
        return (
          <>
            <div className={box}>
              <p className="text-3xl font-extrabold text-sky-800">🌍 {p.now[0]}</p>
              <p className="mt-2">{p.now[1]}</p>
            </div>
            <div className={box}>
              <p className="mb-2 font-extrabold text-violet-800">👷 People who work on this</p>
              <p>{p.now[2]}</p>
            </div>
            {level && <p className={good}>🏠 Near you: {level.sum.real}</p>}
          </>
        )
      }
      default: {
        const k = Math.floor(beat / 2)
        const q = checks[k]
        if (q) {
          const t = turned(q.question, q.options, q.answer)
          return (
            <>
              <p className={box}>❓ {k + 1} of {checks.length}. {q.question}</p>
              <Options options={t.options} answer={t.answer} show={beat % 2 === 1} />
              {beat % 2 === 1 && <p ref={intoView} className={good}>✅ {q.why}</p>}
            </>
          )
        }
        return (
          <>
            <div className={box}>
              <p className="font-extrabold text-sky-800">🎯 Now you can</p>
              <p>{p.goal}.</p>
            </div>
            <div className={box}>
              <p className="font-extrabold text-sky-800">🏠 For next time</p>
              <p>{p.home}</p>
              <p className="mt-2">🎮 Play level {no + 1} of “{m.mission?.title}” yourself.</p>
            </div>
            <p className="text-center">
              <button onClick={onTaught} className={`${big} bg-green-700 hover:bg-green-600`}>✅ Taught</button>
            </p>
          </>
        )
      }
    }
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${m.title}, period ${no + 1}`} className="fixed inset-0 z-50 flex flex-col bg-sky-100">
      <header className="flex items-center gap-2 bg-white px-3 py-2 shadow">
        <button onClick={onClose} aria-label="Close" className={`${round} bg-slate-200 text-slate-700`}>✕</button>
        <p className="min-w-0 flex-1 truncate text-lg font-extrabold text-slate-800">{m.emoji} {m.title} · Period {no + 1}</p>
        <button onClick={() => setNotes(!notes)} aria-pressed={notes} title="Notes for the teacher. The class can see them" className={`${round} whitespace-nowrap ${notes ? 'bg-amber-400 text-slate-900' : 'bg-slate-200 text-slate-700'}`}>
          👩‍🏫 <span className="ml-1 hidden sm:inline">Notes</span>
        </button>
        <button onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} title="Full screen" aria-label="Full screen" className={`${round} bg-slate-200 text-slate-700`}>⛶</button>
      </header>

      <main key={at} className="flex-1 overflow-y-auto px-4 py-6">
        <h1 className="mb-5 text-center text-3xl font-extrabold text-sky-800 sm:text-4xl">
          {PARTS[at].emoji} {PARTS[at].name} <span className="whitespace-nowrap text-lg text-slate-500">about {PARTS[at].minutes} min</span>
        </h1>
        <div className="mx-auto max-w-5xl space-y-5">
          {notes && <p className="rounded-2xl bg-amber-100 px-5 py-3 text-lg font-semibold text-amber-950">👩‍🏫 {note[at]}</p>}
          {body()}
          {at === 5 && beat === last && <ProOne key={m.id} module={m} no={no} onOpen={setExpert} />}
        </div>
      </main>

      <footer className="flex items-center gap-2 bg-slate-800 px-3 py-2 text-white">
        <button onClick={back} disabled={at === 0 && beat === 0} aria-label="Back" className={`${round} hover:bg-slate-700`}>←</button>
        <div className="mx-1 flex min-w-0 flex-1 gap-1">
          {PARTS.map((x, i) => (
            <button key={x.name} onClick={() => goTo(i)} title={x.name} aria-label={x.name} aria-current={i === at ? 'step' : undefined} className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg text-lg font-extrabold ${i === at ? 'bg-amber-400 text-slate-900' : i < at ? 'bg-sky-700' : 'bg-slate-700'}`}>
              {x.emoji}<span className="ml-1 hidden truncate text-sm lg:inline">{x.name}</span>
            </button>
          ))}
        </div>
        <button onClick={next} disabled={at === PARTS.length - 1 && beat >= last} className={`${round} whitespace-nowrap bg-green-700 hover:bg-green-600`}>Next →</button>
      </footer>

      {playing && <GameDemo module={m} level={no} exitLabel="⬅ Back to the lesson" onClose={() => setPlaying(false)} />}
      {demo?.kind === 'mission' && <MissionDemo id={demo.id} mode="build" exitLabel="← Back to the lesson" onClose={() => setDemo(null)} />}
      {demo?.kind === 'lesson' && <Lesson lesson={demo.lesson} nextLabel="Back to the lesson ➜" onNext={() => setDemo(null)} onExit={() => setDemo(null)} />}
    </div>,
    document.body,
  )
}
