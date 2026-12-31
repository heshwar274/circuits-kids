import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Module } from '../modules/types'
import { minutesOf } from '../teach/films'
import type { Film } from '../teach/films/types'
import { Blackboard } from './Blackboard'
import { Picture } from './RecapFilm'
import { btnMain, btnSoft } from './staff'

const P = 'font-semibold text-slate-700'

// 📝 The recap period for the teacher: every picture with the sentences to say, and all answers. It can be printed.
export default function RecapPlan({ module: m, film, onTeach, onClose }: { module: Module; film: Film; onTeach: () => void; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  const MIN = minutesOf(film)
  const source = ([name, url]: [string, string]) => <a href={url} target="_blank" rel="noreferrer" className="break-all text-sm text-slate-500 underline">Source: {name}</a>
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Prepare: ${m.title}, the whole chapter`} className="print-sheet fixed inset-0 z-40 overflow-y-auto bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={onTeach} className={btnMain}>▶ Teach</button>
          <button onClick={() => window.print()} className={btnSoft}>🖨️ Print or save as PDF</button>
          <button onClick={onClose} className={btnSoft}>✕ Close</button>
        </div>
        <header>
          <p className="font-extrabold text-slate-500">Class {m.grade} Science · Chapter {m.no} · 1 period of 40 minutes</p>
          <h1 className="text-2xl font-extrabold text-slate-800">{m.emoji} {m.title}: the whole chapter again</h1>
          <p className={P}>Use it when you have taught the chapter. The film shows, you explain. It waits for you after every picture.</p>
          <ol className={`mt-2 list-decimal pl-6 ${P}`}>
            <li>The map: all topics at a glance, {MIN.map} minutes</li>
            <li>The film: {film.topics.length} topics, {MIN.film} minutes</li>
            {film.beyond && <li>🚀 Beyond the book, after each topic: where people really use it, {MIN.beyond} minutes in all</li>}
            {film.build && <li>⚡ Build it together: {film.build.title}, {MIN.build} minutes</li>}
            <li>The map again, and the notebook, {MIN.join} minutes</li>
            <li>Crack the {film.crack.length} questions together, {MIN.crack} minutes</li>
            <li>What the students do next, {MIN.next} minutes</li>
          </ol>
          <p className={P}><b>Keys:</b> → next, ← back, space stops the picture. A presenter’s remote works too.</p>
        </header>
        {film.topics.map((x, i) => (
          <section key={x.title} className="space-y-3">
            <h2 className="text-xl font-extrabold text-sky-800">{x.emoji} {i + 1}. {x.title}</h2>
            {x.scenes.map((s) => (
              <div key={s.name} className="flex break-inside-avoid gap-4 rounded-xl p-3 ring-1 ring-slate-200">
                <Picture scene={s} className="h-auto w-40 shrink-0 self-start rounded-lg ring-1 ring-slate-200 sm:w-56" />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-slate-800">{s.name}</h3>
                  <p className={P}>{s.say}</p>
                </div>
              </div>
            ))}
            <p className={`break-inside-avoid rounded-xl bg-sky-50 p-3 ${P}`}>👀 <b>{film.beyond ? 'If there is time, ask:' : 'Ask:'}</b> {x.look[0]} <span className="text-emerald-700">✓ {x.look[1]}</span></p>
            {film.beyond?.[i] && (
              <div className="space-y-3 rounded-xl bg-violet-50 p-3 ring-1 ring-violet-200">
                <h3 className="font-extrabold text-violet-900">🚀 Beyond the book</h3>
                {film.beyond[i].scenes.map((s) => (
                  <div key={s.name} className="flex break-inside-avoid gap-4">
                    <Picture scene={s} className="h-auto w-40 shrink-0 self-start rounded-lg ring-1 ring-slate-200 sm:w-56" />
                    <div className="min-w-0"><h4 className="font-extrabold text-slate-800">{s.name}</h4><p className={P}>{s.say}</p>{source(s.source)}</div>
                  </div>
                ))}
                <p className={P}>👷 <b>Job:</b> {film.beyond[i].job}</p>
                <p className={P}>💡 <b>Inventor’s question, no single right answer:</b> {film.beyond[i].think}</p>
              </div>
            )}
          </section>
        ))}
        {film.build && (
          <section className="break-inside-avoid space-y-2">
            <h2 className="text-xl font-extrabold text-sky-800">⚡ Build it together: {film.build.title}</h2>
            <div className="flex gap-4">
              <Picture scene={film.build.scene} className="h-auto w-40 shrink-0 self-start rounded-lg ring-1 ring-slate-200 sm:w-56" />
              <div className={`min-w-0 ${P}`}><p>{film.build.scene.say}</p><p><b>Ask first:</b> {film.build.ask}</p><ul>{film.build.parts.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <p className={P}><b>▶ See it work</b> shows the finished circuit: press Start. <b>🔧 Build it together</b> starts with an empty board: students come to the front. It takes longer, so keep it for the next period if the time is short.</p>
          </section>
        )}
        <section className="space-y-2">
          <h2 className="text-xl font-extrabold text-sky-800">📋 The map again, and the notebook</h2>
          <p className={P}>{film.join}</p>
          <Blackboard lines={film.board} />
        </section>
        <section className="space-y-2">
          <h2 className="text-xl font-extrabold text-sky-800">🏆 Crack it together</h2>
          {film.crack.map(([, question, right, w1, w2, why], i) => (
            <p key={question} className={`break-inside-avoid ${P}`}>{i + 1}. {question} <span className="text-emerald-700">✓ {right}.</span> <span className="text-slate-500">Not: {w1}; {w2}. {why}</span></p>
          ))}
        </section>
      </div>
    </div>,
    document.body,
  )
}
