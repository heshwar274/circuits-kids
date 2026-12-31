import { useState } from 'react'
import type { Module } from '../modules/types'
import { filmOf } from '../teach/films'
import type { Film } from '../teach/films/types'
import RecapFilm from './RecapFilm'
import RecapPlan from './RecapPlan'
import { btnSoft } from './staff'
import { useTaught } from './useTaught'

// ▶ The big button: the whole chapter in one period, after the teacher has taught it
export default function ChapterRecap({ module: m }: { module: Module }) {
  const [film, setFilm] = useState<Film | null>(null)
  const [view, setView] = useState<'plan' | 'teach' | null>(null)
  const [state, setState] = useState<'' | 'loading' | 'failed'>('')
  const [taught, mark] = useTaught()
  const load = filmOf(m.id)
  if (!load) return null
  const id = `${m.id}-recap`
  const done = taught.includes(id)
  const open = async (what: 'plan' | 'teach') => {
    if (!film) {
      setState('loading')
      try {
        setFilm((await load()).default)
      } catch {
        return setState('failed')
      }
      setState('')
    }
    setView(what)
  }
  return (
    <div className="mt-4 rounded-2xl bg-emerald-50 p-4 ring-2 ring-emerald-300">
      <p className="text-lg font-extrabold text-emerald-950">🎬 The whole chapter in 1 period</p>
      <p className="mb-3 text-sm font-semibold text-emerald-900">For after you have taught the chapter. A film shows all topics again and you explain the pictures. Then the students are ready for the game and the test.</p>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => void open('teach')} disabled={state === 'loading'} className="rounded-full bg-green-700 px-6 py-3 text-lg font-extrabold text-white shadow transition hover:bg-green-600 active:scale-95 disabled:opacity-60">▶ Teach the whole chapter</button>
        <button onClick={() => void open('plan')} disabled={state === 'loading'} className={btnSoft} aria-label="Prepare the whole chapter">📝 Prepare</button>
        <button onClick={() => mark(id, !done)} aria-pressed={done} title="A note for you, on this computer only" className={`${btnSoft} ${done ? '!bg-emerald-200 !text-emerald-950' : ''}`}>{done ? '✅ Taught' : 'Not taught yet'}</button>
      </div>
      {state === 'loading' && <p role="status" className="mt-2 text-sm font-bold text-emerald-900">The film is loading…</p>}
      {state === 'failed' && <p role="alert" className="mt-2 text-sm font-bold text-rose-700">The film did not load. Check the internet and press the button again.</p>}
      {film && view === 'plan' && <RecapPlan module={m} film={film} onTeach={() => setView('teach')} onClose={() => setView(null)} />}
      {film && view === 'teach' && <RecapFilm module={m} film={film} onTaught={() => { mark(id, true); setView(null) }} onClose={() => setView(null)} />}
    </div>
  )
}
