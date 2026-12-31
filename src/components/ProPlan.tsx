import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Module } from '../modules/types'
import { bookInfo } from '../modules/subjects'
import { CAREERS, CHECK_WITH } from '../teach/pro/careers'
import type { Pro } from '../teach/pro/types'
import { TechPicture } from './ProTech'
import { btnMain, btnSoft } from './staff'

const P = 'font-semibold text-slate-700'

// 📝 The technologies of a chapter for the teacher: pictures, what to say, where it comes from. It can be printed.
export default function ProPlan({ module: m, pro, onShow, onClose }: { module: Module; pro: Pro; onShow: () => void; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  const topics = bookInfo(m.id)?.topics
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Prepare: beyond the book, ${m.title}`} className="print-sheet fixed inset-0 z-40 overflow-y-auto bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={onShow} className={btnMain}>▶ Show it to the class</button>
          <button onClick={() => window.print()} className={btnSoft}>🖨️ Print or save as PDF</button>
          <button onClick={onClose} className={btnSoft}>✕ Close</button>
        </div>
        <header>
          <p className="font-extrabold text-slate-500">Class {m.grade} Science · Chapter {m.no}: {m.title}</p>
          <h1 className="text-2xl font-extrabold text-slate-800">🚀 Beyond the book: {pro.length} technologies, explained like a pro</h1>
          <p className={P}>One technology belongs to one topic and takes 6 to 8 minutes. Show one at the end of a lesson, or all five in one period.</p>
          <p className={P}><b>How:</b> press → for the next step. The picture grows, you explain. Then comes “Think like a pro”, and “How do I become one?”.</p>
        </header>
        {pro.map((x, i) => {
          const job = CAREERS[x.job]
          return (
            <section key={x.name} className="space-y-3">
              <h2 className="text-xl font-extrabold text-violet-900">{x.e} {i + 1}. {x.name}</h2>
              {topics && <p className="text-sm font-bold text-slate-500">After the topic: {topics[i]}</p>}
              <div className="flex break-inside-avoid flex-col gap-4 sm:flex-row">
                <TechPicture tech={x} className="h-auto w-full shrink-0 self-start rounded-lg ring-1 ring-slate-200 sm:w-72" />
                <ol className={`list-decimal space-y-1 pl-5 ${P}`}>{x.how.map(([title, say]) => <li key={title}><b>{title}{/[?!]$/.test(title) ? '' : '.'}</b> {say}</li>)}</ol>
              </div>
              <div className={`break-inside-avoid space-y-1 rounded-xl bg-violet-50 p-3 ${P}`}>
                <p>🔢 <b>{x.num[0]}.</b> {x.num[1]}</p>
                <p>🌍 <b>Used for:</b> {x.uses.join(' · ')}</p>
                <p>🧩 <b>The hard problem:</b> {x.hard}</p>
                <p>💡 <b>Inventor’s question, no single right answer:</b> {x.think}</p>
              </div>
              <div className={`break-inside-avoid rounded-xl bg-emerald-50 p-3 ${P}`}>
                <p>{job.e} <b>{job.name}.</b> {job.does}</p>
                <p><b>Class 11 and 12:</b> {job.school}. <b>Exam:</b> {job.exam}. <b>Course:</b> {job.course}.</p>
                <p><b>Shorter way after Class 10:</b> {job.short}. <b>Start today:</b> {job.today}</p>
              </div>
              <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(x.wiki.replace(/ /g, '_'))}`} target="_blank" rel="noreferrer" className="break-all text-sm text-slate-500 underline">Read more: Wikipedia, “{x.wiki}”</a>
            </section>
          )
        })}
        <p className={P}>ℹ️ {CHECK_WITH}</p>
      </div>
    </div>,
    document.body,
  )
}
