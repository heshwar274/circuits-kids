import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { TEACH } from '../modules/teach'
import type { Module } from '../modules/types'
import { btnMain, btnSoft } from './staff'
import { partName, useGame } from './useGame'

// 📝 Everything a teacher needs for one chapter with its game: how to start, each level with its idea and questions,
// a class activity, the common mistake, homework and the summary. It can be printed.
const H = 'text-lg font-extrabold text-sky-800'
const P = 'font-semibold text-slate-700'

export default function ChapterGuide({ module: m, onShow, onClose }: { module: Module; onShow: (level: number) => void; onClose: () => void }) {
  const game = useGame(m)
  const teach = TEACH[m.id]
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  const questions = (k: number) => m.test.filter((q) => q.topic === k)
  const asked = (k: number) => (
    <ul className="mt-1 space-y-1">
      {questions(k).map((q) => (
        <li key={q.question} className={P}>
          ❓ {q.question} <span className="text-emerald-700">✓ {q.options[q.answer]}.</span> <span className="text-slate-500">{q.why}</span>
        </li>
      ))}
    </ul>
  )
  const box = 'break-inside-avoid rounded-xl p-3 ring-1 ring-slate-200'
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Teacher guide: ${m.title}`} className="print-sheet fixed inset-0 z-50 overflow-y-auto bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={() => window.print()} className={btnMain}>🖨️ Print or save as PDF</button>
          <button onClick={() => onShow(0)} className={btnSoft}>▶ Show the game to the class</button>
          <button onClick={onClose} className={btnSoft}>✕ Close</button>
        </div>
        <header>
          <p className="font-extrabold text-slate-500">Teacher guide · Class {m.grade} Science · Chapter {m.no}</p>
          <h1 className="text-2xl font-extrabold text-slate-800">{m.emoji} {m.title}</h1>
          <p className={P}>Game: {m.mission?.emoji} {m.mission?.title}. {game?.intro}</p>
        </header>

        <section className={box}>
          <h2 className={H}>🗓️ Plan for the chapter</h2>
          <ol className={`mt-1 list-decimal space-y-1 pl-6 ${P}`}>
            <li><b>Start (5 minutes):</b> ask the question below and collect answers. Do not say yet who is right.</li>
            <li><b>Teach one level at a time (about 10 minutes each):</b> show the level on the projector, let the class decide each step, then ask the questions of that level.</li>
            <li><b>Do the activity</b> with the class, so they see it for real.</li>
            <li><b>Students play</b> the same levels on their own phone or computer, then take the chapter test.</li>
            <li><b>Look at 🎮 Game results</b> of your class: it shows which level was hard and why. Teach that part again.</li>
          </ol>
        </section>

        {teach && (
          <>
            <section className={box}>
              <h2 className={H}>💬 Start with a question</h2>
              <p className="mt-1 text-xl font-extrabold text-slate-800">“{teach.ask}”</p>
            </section>
            <section className={box}>
              <h2 className={H}>🖐️ Class activity: {teach.activity[0]}</h2>
              <p className={P}><b>You need:</b> {teach.activity[1]}</p>
              <p className={P}><b>What to do:</b> {teach.activity[2]}</p>
              <p className={P}><b>What the class should see:</b> {teach.activity[3]}</p>
              {teach.care && <p className="mt-1 font-bold text-rose-700">⚠️ {teach.care}</p>}
            </section>
            <section className={box}>
              <h2 className={H}>🤔 A mistake many students make</h2>
              <p className={P}><b>They think:</b> {teach.mistake[0]}</p>
              <p className={P}><b>In fact:</b> {teach.mistake[1]}</p>
            </section>
          </>
        )}

        <h2 className="text-xl font-extrabold text-slate-800">🎮 The levels</h2>
        {!game && <p className={P}>Loading the levels…</p>}
        {game?.levels.map((l, i) => (
          <section key={l.title} className={box}>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`mr-auto ${H}`}>{l.emoji} {i + 1}. {l.title}: {l.idea}</h3>
              <button onClick={() => onShow(i)} className={`no-print ${btnSoft}`}>▶ Show level {i + 1}</button>
            </div>
            <p className={P}>{l.story}</p>
            <p className="mt-1 rounded-lg bg-violet-50 px-3 py-2 font-extrabold text-violet-900">{l.sum.concept}: {l.sum.short}</p>
            <ul className={`mt-1 list-disc pl-6 ${P}`}>{l.sum.learnt.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className={P}>🌍 In real life: {l.sum.real}</p>
            {!m.topics.length && asked(i)}
          </section>
        ))}
        {m.topics.map((topic, k) => questions(k).length > 0 && (
          <section key={topic.id} className={box}>
            <h3 className={H}>❓ Questions: {partName(m, game, k)}</h3>
            {asked(k)}
          </section>
        ))}

        {game && (
          <section className={box}>
            <h2 className={H}>🏠 Homework</h2>
            <p className={P}>Find these at home and tell the class next time:</p>
            <ul className={`list-disc pl-6 ${P}`}>{game.life.spot.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        <section className={box}>
          <h2 className={H}>📄 The chapter on one page</h2>
          <ol className={`list-decimal pl-6 ${P}`}>{m.sheet.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>
      </div>
    </div>,
    document.body,
  )
}
