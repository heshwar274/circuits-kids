import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Module } from '../modules/types'
import { narrate, splitSentences } from '../narrator'
import type { Film, Scene } from '../teach/films/types'
import { Blackboard } from './Blackboard'
import GameDemo from './GameDemo'
import MissionDemo from './MissionDemo'
import type { DemoMode } from './MissionDemo'
import { turned } from './periodParts'
import { useClock } from './useClock'

// ======================================================================
// ▶ The whole chapter in one period, on the projector: the map → the film, topic by topic → the map again and the notebook
// → crack five questions together → what the students do next. The teacher explains; the film waits for her on every scene.
// → or a presenter's remote goes on, space stops and starts the picture.
// ======================================================================

const round = 'flex h-12 min-w-12 items-center justify-center rounded-full px-4 text-lg font-extrabold transition active:scale-95 disabled:opacity-30'
const soft = `${round} bg-slate-200 text-slate-700`
const big = 'rounded-full px-8 py-4 text-2xl font-extrabold text-white shadow-lg transition active:scale-95'

type Page = { tab: number } & ({ kind: 'map' | 'build' | 'join' | 'next' } | { kind: 'scene' | 'beyond'; topic: number; no: number } | { kind: 'look'; topic: number } | { kind: 'crack'; no: number })
const pagesOf = (film: Film): Page[] => [
  { kind: 'map', tab: 0 },
  ...film.topics.flatMap((x, topic): Page[] => [...x.scenes.map((_, no): Page => ({ kind: 'scene', topic, no, tab: topic + 1 })), ...(film.beyond ? film.beyond[topic].scenes.map((_, no): Page => ({ kind: 'beyond', topic, no, tab: topic + 1 })) : [{ kind: 'look', topic, tab: topic + 1 } as Page])]),
  ...(film.build ? [{ kind: 'build', tab: 6 } as Page] : []),
  { kind: 'join', tab: film.build ? 7 : 6 },
  ...film.crack.map((_, no): Page => ({ kind: 'crack', no, tab: film.build ? 8 : 7 })),
  { kind: 'next', tab: film.build ? 9 : 8 },
]

export const Picture = ({ scene, t = scene.secs + 1, className = 'w-full' }: { scene: Scene; t?: number; className?: string }) => (
  <svg viewBox="0 0 460 250" role="img" aria-label={scene.name} className={className}>{scene.draw(t)}</svg>
)

// a scene that moves by itself, for the pages of single lessons
export function MovingPicture({ scene, className }: { scene: Scene; className?: string }) {
  const { t } = useClock(0, true)
  return <Picture scene={scene} t={t} className={className} />
}

type Props = { module: Module; film: Film; onTaught: () => void; onClose: () => void }
export default function RecapFilm({ module: m, film, onTaught, onClose }: Props) {
  const pages = useMemo(() => pagesOf(film), [film])
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false) // the answer of a question is shown
  const [stopped, setStopped] = useState(false)
  const [notes, setNotes] = useState(false)
  const [voice, setVoice] = useState(false)
  const [line, setLine] = useState('')
  const [game, setGame] = useState(false) // the game is open on top
  const [demo, setDemo] = useState<DemoMode | null>(null) // ⚡ the class builds the circuit
  const playing = game || !!demo
  const KEEP = `recap-at:${m.id}`
  const [last] = useState(() => { const n = Number(localStorage.getItem(KEEP)); return Number.isInteger(n) && n > 1 && n < pages.length - 1 ? n : 0 })
  const page = pages[at]
  const beyond = page.kind === 'beyond' ? film.beyond?.[page.topic] : undefined
  const scene: Scene | null = page.kind === 'scene' ? film.topics[page.topic].scenes[page.no] : page.kind === 'beyond' && beyond ? beyond.scenes[page.no] : page.kind === 'build' && film.build ? film.build.scene : null
  const { t, again } = useClock(at, !!scene && !stopped && !playing)
  const asks = page.kind === 'look' || page.kind === 'crack'

  const goTo = useCallback((n: number, show = false) => {
    setAt(n)
    setOpen(show)
    setStopped(false)
    if (n > 0) localStorage.setItem(KEEP, String(n))
  }, [KEEP])
  const next = () => (asks && !open ? setOpen(true) : at < pages.length - 1 && goTo(at + 1))
  const back = () => (asks && open ? setOpen(false) : at > 0 && goTo(at - 1, true))

  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])

  // keyboard and presenter remotes (they send Page Up / Page Down)
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = (e) => {
      if (playing) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') next()
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') back()
      else if (e.key === ' ' && scene && !(e.target instanceof HTMLButtonElement)) setStopped(!stopped)
      else return
      e.preventDefault()
    }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 🔊 reads the teacher's sentences aloud; a sentence that is not recorded yet is only shown
  const words = scene?.say ?? ''
  useEffect(() => {
    if (!voice || !words || playing) return
    const said = splitSentences(words)
    return narrate(said, 0, false, (i) => setLine(said[i]), () => setLine(''))
  }, [voice, words, playing])

  const tabs = ['🗺️', ...film.topics.map((x) => x.emoji), ...(film.build ? ['⚡'] : []), '📋', '🏆', '🚀']
  const names = ['The map', ...film.topics.map((x) => x.title), ...(film.build ? ['Build it'] : []), 'Notebook', 'Crack it', 'Your turn']

  const map = (joined: boolean) => (
    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {film.topics.map((x, i) => (
        <button key={x.title} onClick={() => goTo(pages.findIndex((p) => p.tab === i + 1))} className="overflow-hidden rounded-3xl bg-white text-left shadow-lg ring-2 ring-sky-200 transition hover:ring-sky-500 active:scale-95">
          <Picture scene={x.scenes[x.face]} />
          <span className="block p-3 text-xl font-extrabold leading-tight text-slate-800">{joined ? '✅' : `${i + 1}.`} {x.title}</span>
        </button>
      ))}
    </div>
  )

  const body = () => {
    if (page.kind === 'build' && film.build && scene)
      return (
        <div className="mx-auto grid max-w-7xl items-center gap-4 lg:grid-cols-2">
          <div className="space-y-2"><Picture scene={scene} t={t} className="w-full rounded-2xl bg-white shadow-lg" /><p className="text-center text-xl font-bold text-slate-700">{film.build.more}</p></div>
          <div className="space-y-4">
            <h1 className="text-3xl font-extrabold text-sky-900">⚡ Now we build it: {film.build.title}</h1>
            <p className="rounded-3xl bg-white p-5 text-2xl font-bold text-slate-800 shadow-lg">{film.build.ask}</p>
            <ol className="space-y-2">{film.build.parts.map((x) => <li key={x} className="rounded-2xl bg-white px-4 py-2 text-xl font-bold text-slate-800">{x}</li>)}</ol>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setDemo('finished')} className={`${big} bg-green-700 hover:bg-green-600`}>▶ See it work</button>
              <button onClick={() => setDemo('build')} className={`${big} bg-sky-700 hover:bg-sky-600`}>🔧 Build it together</button>
            </div>
          </div>
          {notes && <p className="rounded-2xl bg-amber-100 px-5 py-2 text-lg font-semibold text-amber-950 lg:col-span-2">👩‍🏫 {scene.say}</p>}
        </div>
      )
    if ((page.kind === 'scene' || page.kind === 'beyond') && scene)
      return (
        <div className="flex h-full flex-col items-center gap-2">
          {beyond && <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg font-extrabold sm:text-xl"><span className="rounded-full bg-violet-700 px-4 py-1 text-white">🚀 Beyond the book</span><span className="text-violet-900">👷 {beyond.job}</span></p>}
          <div className="flex min-h-0 w-full flex-1 justify-center"><Picture scene={scene} t={t} className="h-full max-w-full rounded-2xl sm:bg-white sm:shadow-lg" /></div>
          <div className="h-1.5 w-full max-w-4xl rounded bg-slate-300" aria-hidden="true"><div className="h-full rounded bg-sky-600" style={{ width: `${Math.min(1, t / scene.secs) * 100}%` }} /></div>
          <h1 className="text-center text-2xl font-extrabold text-sky-900 sm:text-3xl">{scene.name}</h1>
          {voice && line && <p className="max-w-5xl text-center text-xl font-bold text-slate-700">🔊 {line}</p>}
          {notes && <p className="max-w-5xl rounded-2xl bg-amber-100 px-5 py-2 text-lg font-semibold text-amber-950">👩‍🏫 {scene.say}</p>}
        </div>
      )
    if (page.kind === 'look') {
      const x = film.topics[page.topic]
      return (
        <div className="mx-auto max-w-5xl space-y-4">
          <p className="text-center text-2xl font-extrabold text-sky-800">{x.emoji} {x.title}</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{x.scenes.slice(0, 4).map((s) => <Picture key={s.name} scene={s} className="w-full rounded-2xl bg-white shadow" />)}</div>
          <p className="rounded-3xl bg-white p-6 text-center text-3xl font-extrabold text-slate-800 shadow-lg">👀 {x.look[0]}</p>
          {open && <p className="rounded-2xl bg-emerald-50 px-5 py-4 text-center text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200">✅ {x.look[1]}</p>}
        </div>
      )
    }
    if (page.kind === 'crack') {
      const [topicNo, question, right, w1, w2, why] = film.crack[page.no]
      const q = turned(question, [right, w1, w2], 0)
      return (
        <div className="mx-auto max-w-5xl space-y-5">
          <p className="text-center text-2xl font-extrabold text-sky-800">🏆 Crack it together: {page.no + 1} of {film.crack.length} · {film.topics[topicNo].title}</p>
          <p className="rounded-3xl bg-white p-6 text-3xl font-extrabold leading-snug text-slate-800 shadow-lg">{question}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {q.options.map((o, i) => (
              <p key={o} className={`rounded-3xl p-5 text-2xl font-bold shadow-lg ${open && i === q.answer ? 'bg-emerald-100 text-emerald-950 ring-4 ring-emerald-500' : 'bg-white text-slate-800'}`}>
                <span className="block text-4xl font-extrabold text-violet-700">{'ABC'[i]}</span>{open && i === q.answer && '✅ '}{o}
              </p>
            ))}
          </div>
          {open && <p className="rounded-2xl bg-emerald-50 px-5 py-4 text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200">{why}</p>}
        </div>
      )
    }
    if (page.kind === 'join')
      return (
        <div className="space-y-5">
          <p className="mx-auto max-w-5xl text-center text-2xl font-extrabold leading-snug text-sky-900">{film.join}</p>
          {map(true)}
          <div className="mx-auto max-w-5xl"><p className="mb-2 text-2xl font-extrabold text-sky-800">📋 Write this into your notebook</p><Blackboard lines={film.board} big /></div>
        </div>
      )
    if (page.kind === 'next')
      return (
        <div className="mx-auto max-w-4xl space-y-5 text-center">
          <h1 className="text-4xl font-extrabold text-sky-900">🚀 Now you can crack it!</h1>
          <div className="rounded-3xl bg-white p-6 text-left text-2xl font-bold leading-relaxed text-slate-800 shadow-lg">
            <p>1. 🎮 Play the game of this chapter: “{m.mission?.title}”, all {m.mission?.levels ?? 5} levels.</p>
            <p>2. 📝 Do the chapter test in the school book.</p>
            <p>3. 📗 Solve the exercises at the end of the NCERT chapter.</p>
            {film.beyond && <p>4. 💡 Invent: {film.beyond[film.beyond.length - 1].think}</p>}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => setGame(true)} className={`${big} bg-sky-700 hover:bg-sky-600`}>🎮 Show the game</button>
            <button onClick={() => { localStorage.removeItem(KEEP); onTaught() }} className={`${big} bg-green-700 hover:bg-green-600`}>✅ Taught</button>
          </div>
        </div>
      )
    return (
      <div className="space-y-5">
        <h1 className="text-center text-3xl font-extrabold text-sky-900 sm:text-4xl">{m.emoji} {m.title}</h1>
        <p className="text-center text-xl font-bold text-slate-600">The whole chapter in one period: {film.topics.length} topics</p>
        {map(false)}
        <p className="flex flex-wrap justify-center gap-3">
          <button onClick={() => goTo(1)} className={`${big} bg-green-700 hover:bg-green-600`}>▶ Start the film</button>
          {last > 0 && <button onClick={() => goTo(last)} className={`${big} bg-sky-700 hover:bg-sky-600`}>Go on where you stopped: {names[pages[last].tab]}</button>}
        </p>
      </div>
    )
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${m.title}: the whole chapter`} className="fixed inset-0 z-50 flex flex-col bg-sky-100">
      <header className="flex items-center gap-2 bg-white px-3 py-2 shadow">
        <button onClick={onClose} aria-label="Close" className={soft}>✕</button>
        <p className="min-w-0 flex-1 truncate text-lg font-extrabold text-slate-800">{m.emoji} {m.title} · {names[page.tab]}</p>
        <button onClick={() => { setVoice(!voice); setLine('') }} aria-pressed={voice} title="A voice explains the pictures" className={voice ? `${round} bg-sky-700 text-white` : soft}>{voice ? '🔊' : '🔈'}<span className="ml-1 hidden sm:inline">Voice</span></button>
        <button onClick={() => setNotes(!notes)} aria-pressed={notes} title="What to say. The class can see it" className={notes ? `${round} bg-amber-400 text-slate-900` : soft}>👩‍🏫<span className="ml-1 hidden sm:inline">Notes</span></button>
        <button onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} title="Full screen" aria-label="Full screen" className={soft}>⛶</button>
      </header>
      <main key={at} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{body()}</main>
      <footer className="flex items-center gap-2 bg-slate-800 px-3 py-2 text-white">
        <button onClick={back} disabled={at === 0} aria-label="Back" className={`${round} hover:bg-slate-700`}>←</button>
        <button onClick={() => setStopped(!stopped)} disabled={!scene} aria-label={stopped ? 'Play' : 'Pause'} className={`${round} hover:bg-slate-700`}>{stopped ? '▶' : '⏸'}</button>
        <button onClick={() => { again(); setStopped(false) }} disabled={!scene} aria-label="Play this scene again" className={`${round} hover:bg-slate-700`}>🔁</button>
        <p className="flex-1 text-center font-extrabold sm:hidden">{at + 1} of {pages.length}</p>
        <div className="mx-1 hidden min-w-0 flex-1 gap-1 sm:flex">
          {tabs.map((x, i) => (
            <button key={names[i]} onClick={() => goTo(pages.findIndex((p) => p.tab === i))} title={names[i]} aria-label={names[i]} aria-current={i === page.tab ? 'step' : undefined} className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg text-xl ${i === page.tab ? 'bg-amber-400' : i < page.tab ? 'bg-emerald-800' : 'bg-slate-700 hover:bg-slate-600'}`}>{x}</button>
          ))}
        </div>
        <button onClick={next} disabled={at === pages.length - 1} className={`${round} whitespace-nowrap bg-green-700 hover:bg-green-600`}>{asks && !open ? 'Answer' : 'Next →'}</button>
      </footer>
      {game && <GameDemo module={m} level={0} exitLabel="⬅ Back to the lesson" onClose={() => setGame(false)} />}
      {demo && film.build && <MissionDemo id={film.build.mission} mode={demo} exitLabel="⬅ Back to the lesson" onClose={() => setDemo(null)} />}
    </div>,
    document.body,
  )
}
