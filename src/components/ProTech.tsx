import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ease } from '../modules/game/ease'
import type { Module } from '../modules/types'
import { CAREERS, CHECK_WITH } from '../teach/pro/careers'
import type { Pro, Tech } from '../teach/pro/types'
import { useClock } from './useClock'

// ======================================================================
// 🚀 Beyond the book, like a pro, on the projector. For each technology: the picture grows in four steps, the teacher explains
// → think like a pro (a number, uses, the hard problem, the inventor's question) → how do I become one?
// → or a presenter's remote goes on, space stops and starts the picture. Esc closes.
// ======================================================================

const round = 'flex h-12 min-w-12 items-center justify-center rounded-full px-4 text-lg font-extrabold transition active:scale-95 disabled:opacity-30'
const soft = `${round} bg-slate-200 text-slate-700`
const card = 'rounded-3xl bg-white p-4 text-lg font-bold leading-snug text-slate-800 shadow sm:text-xl'
const BEATS = 6 // four steps, think like a pro, become one
const ALL = [1, 1, 1, 1]

export const TechPicture = ({ tech, t = 14.3, k = ALL, className = 'w-full' }: { tech: Tech; t?: number; k?: number[]; className?: string }) => (
  <svg viewBox="0 0 460 250" role="img" aria-label={tech.name} className={className}>{tech.draw(t, k)}</svg>
)

type Props = { module: Module; pro: Pro; only?: number /* just this one, inside a lesson */; onClose: () => void }
export default function ProTech({ module: m, pro, only, onClose }: Props) {
  const first = only === undefined ? 0 : 1 + only * BEATS
  const last = only === undefined ? pro.length * BEATS : only * BEATS + BEATS
  const [at, setAt] = useState(first) // 0 = the map
  const [stopped, setStopped] = useState(false)
  const [notes, setNotes] = useState(false)
  const no = at === 0 ? -1 : Math.floor((at - 1) / BEATS)
  const beat = at === 0 ? 0 : (at - 1) % BEATS
  const tech = pro[no]
  const world = useClock(no, no >= 0 && !stopped)
  const step = useClock(at, no >= 0 && !stopped)
  const k = ALL.map((_, i) => (i < beat ? 1 : i > beat ? 0 : ease(step.t, 0, 1.4)))

  const goTo = useCallback((n: number) => { setAt(Math.max(first, Math.min(last, n))); setStopped(false) }, [first, last])
  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(at + 1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(at - 1)
      else if (e.key === 'Escape') onClose()
      else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) setStopped(!stopped)
      else return
      e.preventDefault()
    }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const body = () => {
    if (!tech)
      return (
        <div className="space-y-5">
          <h1 className="text-center text-3xl font-extrabold text-violet-950 sm:text-4xl">🚀 Beyond the book: {pro.length} technologies</h1>
          <p className="text-center text-xl font-bold text-slate-600">{m.emoji} Chapter {m.no}, {m.title}. How it works, who builds it, and how you become one of them.</p>
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {pro.map((x, i) => (
              <button key={x.name} onClick={() => goTo(1 + i * BEATS)} className="overflow-hidden rounded-3xl bg-white text-left shadow-lg ring-2 ring-violet-200 transition hover:ring-violet-500 active:scale-95">
                <TechPicture tech={x} />
                <span className="block p-3 text-lg font-extrabold leading-tight text-slate-800">{x.e} {x.name}</span>
              </button>
            ))}
          </div>
        </div>
      )
    if (beat < 4)
      return (
        <div className="flex h-full flex-col items-center gap-2">
          <h1 className="text-center text-2xl font-extrabold text-violet-950 sm:text-3xl">{tech.e} {tech.name}</h1>
          <div className="flex min-h-0 w-full flex-1 justify-center"><TechPicture tech={tech} t={world.t} k={k} className="h-full max-w-full rounded-2xl" /></div>
          <ol className="grid w-full max-w-6xl grid-cols-2 gap-2 lg:grid-cols-4">
            {tech.how.map(([title], i) => (
              <li key={title}>
                <button onClick={() => goTo(1 + no * BEATS + i)} aria-current={i === beat ? 'step' : undefined} className={`h-full w-full rounded-2xl px-3 py-2 text-base font-extrabold leading-tight sm:text-lg ${i === beat ? 'bg-violet-700 text-white' : i < beat ? 'bg-white text-violet-950' : 'bg-violet-100 text-violet-400'}`}>{i + 1}. {i <= beat ? title : '…'}</button>
              </li>
            ))}
          </ol>
          {notes && <p className="max-w-5xl rounded-2xl bg-amber-100 px-5 py-2 text-lg font-semibold text-amber-950">👩‍🏫 {tech.how[beat][1]}</p>}
        </div>
      )
    if (beat === 4)
      return (
        <div className="mx-auto max-w-6xl space-y-3">
          <h1 className="text-center text-2xl font-extrabold text-violet-950 sm:text-3xl">🧠 Think like a pro: {tech.name}</h1>
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="space-y-3">
              <TechPicture tech={tech} t={world.t} className="w-full rounded-2xl shadow" />
              <div className="rounded-3xl bg-violet-700 p-4 text-white shadow"><p className="text-4xl font-extrabold">{tech.num[0]}</p><p className="mt-1 text-lg font-bold leading-snug">{tech.num[1]}</p></div>
            </div>
            <div className={card}><p className="mb-2 font-extrabold text-violet-800">🌍 Where it is used</p><ul className="space-y-3">{tech.uses.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="space-y-3">
              <div className={card}><p className="mb-1 font-extrabold text-rose-700">🧩 The hard problem</p><p>{tech.hard}</p></div>
              <div className="rounded-3xl bg-amber-100 p-4 text-lg font-bold leading-snug text-amber-950 shadow ring-2 ring-amber-300 sm:text-xl"><p className="mb-1 font-extrabold">💡 You are the inventor</p><p>{tech.think}</p></div>
            </div>
          </div>
        </div>
      )
    const job = CAREERS[tech.job]
    return (
      <div className="mx-auto max-w-5xl space-y-3">
        <p className="text-center text-xl font-extrabold text-violet-800">Who builds “{tech.name}”? How do I become one?</p>
        <h1 className="text-center text-3xl font-extrabold text-violet-950 sm:text-4xl">{job.e} {job.name}</h1>
        <p className="text-center text-xl font-bold text-slate-700">{job.does}</p>
        <ol className="grid gap-3 sm:grid-cols-3">
          <li className={card}><p className="font-extrabold text-violet-800">1. Class 11 and 12</p><p>{job.school}</p></li>
          <li className={card}><p className="font-extrabold text-violet-800">2. The exam</p><p>{job.exam}</p></li>
          <li className={card}><p className="font-extrabold text-violet-800">3. The course</p><p>{job.course}</p></li>
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={card}><p className="font-extrabold text-sky-800">🛠️ A shorter way, after Class 10</p><p>{job.short}</p></div>
          <div className="rounded-3xl bg-emerald-100 p-4 text-lg font-bold leading-snug text-emerald-950 shadow ring-2 ring-emerald-300 sm:text-xl"><p className="font-extrabold">🌱 Start today</p><p>{job.today}</p></div>
        </div>
        <p className="text-center text-base font-semibold text-slate-600">ℹ️ {CHECK_WITH}</p>
      </div>
    )
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Beyond the book: ${m.title}`} className="fixed inset-0 z-50 flex flex-col bg-violet-50">
      <header className="flex items-center gap-2 bg-white px-3 py-2 shadow">
        <button onClick={onClose} aria-label="Close" className={soft}>✕</button>
        <p className="min-w-0 flex-1 truncate text-lg font-extrabold text-slate-800">🚀 Beyond the book{tech ? only === undefined ? ` · ${no + 1} of ${pro.length}` : ` · ${m.title}` : ''}</p>
        <button onClick={() => setNotes(!notes)} aria-pressed={notes} title="What to say. The class can see it" className={notes ? `${round} bg-amber-400 text-slate-900` : soft}>👩‍🏫<span className="ml-1 hidden sm:inline">Notes</span></button>
        <button onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} title="Full screen" aria-label="Full screen" className={soft}>⛶</button>
      </header>
      <main key={at < 1 ? 'map' : `${no}-${beat < 4 ? 'how' : beat}`} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{body()}</main>
      <footer className="flex items-center gap-2 bg-slate-800 px-3 py-2 text-white">
        <button onClick={() => goTo(at - 1)} disabled={at === first} aria-label="Back" className={`${round} hover:bg-slate-700`}>←</button>
        <button onClick={() => setStopped(!stopped)} disabled={!tech || beat === 5} aria-label={stopped ? 'Play' : 'Pause'} className={`${round} hover:bg-slate-700`}>{stopped ? '▶' : '⏸'}</button>
        <div className="mx-1 flex min-w-0 flex-1 gap-1">
          {only === undefined && [-1, ...pro.keys()].map((i) => (
            <button key={i} onClick={() => goTo(i < 0 ? 0 : 1 + i * BEATS)} title={i < 0 ? 'The map' : pro[i].name} aria-label={i < 0 ? 'The map' : pro[i].name} aria-current={i === no ? 'step' : undefined} className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg text-xl ${i === no ? 'bg-amber-400' : i < no ? 'bg-emerald-800' : 'bg-slate-700 hover:bg-slate-600'}`}>{i < 0 ? '🗺️' : pro[i].e}</button>
          ))}
        </div>
        {at === last
          ? <button onClick={onClose} className={`${round} whitespace-nowrap bg-green-700 hover:bg-green-600`}>✅ Finish</button>
          : <button onClick={() => goTo(at + 1)} className={`${round} whitespace-nowrap bg-green-700 hover:bg-green-600`}>Next →</button>}
      </footer>
    </div>,
    document.body,
  )
}
