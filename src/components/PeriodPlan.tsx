import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Game } from '../modules/GameMission'
import type { Module } from '../modules/types'
import { PARTS } from '../teach/periods'
import { CHECKED } from '../teach/periods/types'
import type { Period } from '../teach/periods/types'
import { Picture } from './RecapFilm'
import { useBeyond } from './useBeyond'
import { checksOf, missionsOf, turned, weekOf } from './periodParts'
import { btnMain, btnSoft } from './staff'
import { Blackboard } from './Blackboard'

const P = 'font-semibold text-slate-700'

// 📝 The plan of one period for the teacher, with all answers. It can be printed.
export default function PeriodPlan({ module: m, game, period: p, no, onTeach, onClose }: { module: Module; game: Game | null; period: Period; no: number; onTeach: () => void; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  const level = game?.levels[no]
  const beyond = useBeyond(m.id, no)
  const missions = missionsOf(p)
  const week = weekOf(p, m.grade)
  const guess = turned(p.guess[0], p.guess[1], p.guess[2])
  const part = (k: number, body: ReactNode) => {
    const { emoji, name, minutes } = PARTS[k]
    const from = PARTS.slice(0, k).reduce((n, x) => n + x.minutes, 0)
    return (
      <section key={name} className="break-inside-avoid rounded-xl p-3 ring-1 ring-slate-200">
        <h2 className="text-lg font-extrabold text-sky-800">
          {emoji} {k + 1}. {name} <span className="text-sm text-slate-500">minute {from} to {from + minutes}</span>
        </h2>
        <div className={`mt-1 space-y-1 ${P}`}>{body}</div>
      </section>
    )
  }
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Plan: ${m.title}, period ${no + 1}`} className="print-sheet fixed inset-0 z-40 overflow-y-auto bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={onTeach} className={btnMain}>▶ Teach</button>
          <button onClick={() => window.print()} className={btnSoft}>🖨️ Print or save as PDF</button>
          <button onClick={onClose} className={btnSoft}>✕ Close</button>
        </div>
        <header>
          <p className="font-extrabold text-slate-500">Class {m.grade} Science · Chapter {m.no}: {m.title} · Period {no + 1} · 40 minutes</p>
          <h1 className="text-2xl font-extrabold text-slate-800">{level ? `${level.emoji} ${level.sum.concept}` : `Period ${no + 1}`}</h1>
          <p className={P}>🎯 At the end the students can {p.goal}.</p>
          <p className={P}><b>🎒 Bring:</b> {p.act[0]}</p>
        </header>
        {part(0, <>
          <p><b>{p.see[0]} {p.see[1]}{/[?!]$/.test(p.see[1]) ? '' : '.'}</b> {p.see[2]}</p>
          <p><b>Ask:</b> “{p.see[3]}” Collect answers. Do not say yet who is right.</p>
          <p><b>Nobody answers?</b> {p.stuck}</p>
        </>)}
        {part(1, <>
          <p>{p.guess[0]}</p>
          <p>{guess.options.map((o, i) => `${'ABC'[i]}: ${o}`).join(' · ')}</p>
          <p className="text-emerald-700">✓ {'ABC'[guess.answer]}. {p.guess[3]}</p>
        </>)}
        {part(2, <p>{level ? `Show level ${no + 1} of the game, “${level.title}”. ${level.story} Let the class decide every step.` : 'Show the level of the game.'}</p>)}
        {part(3, <>
          {level && <p><b>The rule:</b> {level.sum.short}</p>}
          {level && <ul className="list-disc pl-6">{level.sum.learnt.map((x) => <li key={x}>{x}</li>)}</ul>}
          <p><b>In your words:</b> {p.say}</p>
          <p><b>Many students think:</b> {p.trap[0]} <b>In fact:</b> {p.trap[1]}</p>
          {p.board && <><p><b>📋 Write on the board:</b></p><Blackboard lines={p.board} /></>}
        </>)}
        {part(4, <>
          <p>Choose one. The others are for the next days, or for groups that are ready.</p>
          <p><b>🖐️ On the table (no kit, no internet needed):</b> {p.act[1]}</p>
          <p><b>What the class should see:</b> {p.act[2]}</p>
          {p.act[3] && <p className="font-bold text-rose-700">⚠️ {p.act[3]}</p>}
          {missions.length > 0 && <p><b>🔧 On the screen:</b> {missions.map((x) => x.title).join(' · ')}</p>}
          {p.code && <p><b>🤖 My Arduino course, week {p.code[0]}</b> ({week.map((x) => x.title).join(' · ')}): {p.code[1]}</p>}
        </>)}
        {part(5, <>{beyond ? <>
          <p><b>🚀 Beyond the book.</b> The pictures move, you explain:</p>
          {beyond.scenes.map((s) => (
            <div key={s.name} className="flex break-inside-avoid gap-3">
              <Picture scene={s} className="h-auto w-36 shrink-0 self-start rounded-lg ring-1 ring-slate-200 sm:w-48" />
              <p><b>{s.name}{/[?!]$/.test(s.name) ? '' : '.'}</b> {s.say} <a href={s.source[1]} target="_blank" rel="noreferrer" className="break-all text-sm text-slate-500 underline">Source: {s.source[0]}</a></p>
            </div>
          ))}
          <p><b>👷 Job:</b> {beyond.job}</p>
          <p><b>💡 Inventor’s question, no single right answer:</b> {beyond.think}</p>
        </> : <>
          <p><b>{p.now[0]}.</b> {p.now[1]}</p>
          <p><b>👷 Jobs:</b> {p.now[2]}</p>
          <p className="break-all text-sm text-slate-500">Source, opened on {m.grade === 8 ? '25 December 2026' : CHECKED}: {p.now[3]}</p>
        </>}
          <p><b>🚀 More time?</b> The violet button at the end of this part shows the technology behind this topic and how a student can become such an expert (6 to 8 minutes). Read it before: 🚀 Beyond the book → 📝 Prepare.</p>
        </>)}
        {part(6, checksOf(m, no).map((q) => (
          <p key={q.question}>❓ {q.question} <span className="text-emerald-700">✓ {q.options[q.answer]}.</span> <span className="text-slate-500">{q.why}</span></p>
        )))}
        <section className="break-inside-avoid rounded-xl p-3 ring-1 ring-slate-200">
          <h2 className="text-lg font-extrabold text-sky-800">👧 For every student</h2>
          <p className={P}><b>🟢 Easier:</b> {p.easy}</p>
          <p className={P}><b>🔴 Harder:</b> {p.hard}</p>
          <p className={P}><b>🏠 Homework:</b> {p.home} Then play level {no + 1} of the game.</p>
          {p.sheet && <p className={P}><b>📄 Worksheet {no + 1}:</b> 2 easy, 2 normal and {p.sheet.hard.length} hard question{p.sheet.hard.length > 1 && 's'}, with answers. Open it from the list of lessons.</p>}
          <p className={P}><b>📊 Next lesson:</b> open 🎮 Game results of your class. Teach again what was hard for many.</p>
        </section>
        {p.again && (
          <section className="break-inside-avoid rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200">
            <h2 className="text-lg font-extrabold text-rose-900">🔁 If the class did not get it: another way, 10 minutes</h2>
            <p className={P}>{p.again[0]}</p>
            <p className={P}><b>Then ask:</b> {p.again[1]} <span className="text-emerald-700">✓ {p.again[2]}</span></p>
          </section>
        )}
      </div>
    </div>,
    document.body,
  )
}
