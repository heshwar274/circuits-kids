import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Game } from '../modules/GameMission'
import type { Module } from '../modules/types'
import { EXAM_MARKS, REASON_CHOICES } from '../teach/exams'
import type { Exam, Marked } from '../teach/exams'
import type { Period, QA } from '../teach/periods/types'
import { turned } from './periodParts'
import { btnMain, btnSoft } from './staff'

// 🖨️ The papers of a chapter: a worksheet for each lesson and an exam of 25 marks.
// The students' paper never shows an answer; the answers and the marking scheme are a paper of their own.
export type Paper = { kind: 'sheet'; no: number } | { kind: 'exam' }

const P = 'font-semibold text-slate-800'
const Lines = ({ n }: { n: number }) => <div aria-hidden>{Array.from({ length: n }, (_, i) => <div key={i} className="h-8 border-b border-slate-300" />)}</div>
const Mark = ({ n }: { n: number }) => <span className="float-right ml-3 font-extrabold text-slate-500">[{n}]</span>

function Sheet({ period, answers }: { period: Period; answers: boolean }) {
  const parts: [string, QA[], number][] = [['🟢 Warm up', period.sheet!.easy, 1], ['🟡 Practise', period.sheet!.normal, 2], ['🔴 Think further', period.sheet!.hard, 4]]
  let no = 0
  return (
    <>
      {parts.map(([title, list, lines]) => (
        <section key={title} className="space-y-3">
          <h2 className="break-after-avoid text-lg font-extrabold text-slate-900">{title}</h2>
          {list.map(([q, a]) => (
            <div key={q} className="break-inside-avoid">
              <p className={P}><b>{++no}.</b> {q}</p>
              {answers ? <p className="font-bold text-emerald-800">✓ {a}</p> : <Lines n={lines} />}
            </div>
          ))}
        </section>
      ))}
    </>
  )
}

function ExamPaper({ module: m, exam: x, answers }: { module: Module; exam: Exam; answers: boolean }) {
  // one question of the chapter's test for each level: the last one
  const choice = [0, 1, 2, 3, 4].flatMap((k) => m.test.filter((q) => q.topic === k).slice(-1))
  const start = { reason: choice.length + 1, short: choice.length + 3, medium: choice.length + 6, case: choice.length + 7, long: choice.length + 8 }
  const part = (letter: string, title: string, marks: string, body: ReactNode) => (
    <section key={letter} className="space-y-3">
      <h2 className="break-after-avoid border-b-2 border-slate-800 text-lg font-extrabold text-slate-900">Section {letter}: {title} <span className="float-right text-base">{marks}</span></h2>
      {body}
    </section>
  )
  const written = (q: Marked, no: number, lines: number) => (
    <div key={q.q} className="break-inside-avoid">
      <p className={P}><Mark n={q.marks.length} /><b>{no}.</b> {q.q}</p>
      {answers ? <ul className="list-disc pl-6 font-bold text-emerald-800">{q.marks.map((k) => <li key={k}>{k} <span className="text-slate-500">(1)</span></li>)}</ul> : <Lines n={lines} />}
    </div>
  )
  return (
    <>
      {part('A', 'choose the right answer', '5 × 1 = 5', choice.map((q, i) => {
        const t = turned(q.question, q.options, q.answer)
        return (
          <div key={q.question} className="break-inside-avoid">
            <p className={P}><Mark n={1} /><b>{i + 1}.</b> {q.question}</p>
            <ul className={`grid gap-x-6 pl-6 sm:grid-cols-2 ${P}`}>{t.options.map((o, k) => <li key={o} className={answers && k === t.answer ? 'font-extrabold text-emerald-800' : ''}>({'abcde'[k]}) {o}{answers && k === t.answer && ' ✓'}</li>)}</ul>
          </div>
        )
      }))}
      {part('B', 'assertion and reason', '2 × 1 = 2', (
        <>
          <ul className={`pl-2 text-sm ${P}`}>{REASON_CHOICES.map((c, i) => <li key={c}>({'abcd'[i]}) {c}</li>)}</ul>
          {x.reason.map(([a, r, right], i) => (
            <div key={a} className="break-inside-avoid">
              <p className={P}><Mark n={1} /><b>{start.reason + i}.</b> <b>Assertion:</b> {a}</p>
              <p className={`pl-6 ${P}`}><b>Reason:</b> {r}</p>
              <p className={`pl-6 font-bold ${answers ? 'text-emerald-800' : 'text-slate-800'}`}>Answer: {answers ? `(${right}) ✓ ${REASON_CHOICES['abcd'.indexOf(right)]}` : '______'}</p>
            </div>
          ))}
        </>
      ))}
      {part('C', 'short answers', '3 × 2 = 6', x.short.map((q, i) => written(q, start.short + i, 3)))}
      {part('D', 'explain or work out', '1 × 3 = 3', written(x.medium, start.medium, 5))}
      {part('E', 'read and answer', '4 × 1 = 4', (
        <>
          <p className={`rounded-xl p-3 ring-1 ring-slate-400 ${P}`}><b>{start.case}.</b> {x.case.text}</p>
          {x.case.asks.map(([q, a], i) => (
            <div key={q} className="break-inside-avoid">
              <p className={P}><Mark n={1} />({'abcd'[i]}) {q}</p>
              {answers ? <p className="font-bold text-emerald-800">✓ {a}</p> : <Lines n={1} />}
            </div>
          ))}
        </>
      ))}
      {part('F', 'long answer', '1 × 5 = 5', written(x.long, start.long, 10))}
    </>
  )
}

export default function ChapterPapers({ module: m, game, periods, exam, paper, onClose }: { module: Module; game: Game | null; periods: Period[]; exam?: Exam; paper: Paper; onClose: () => void }) {
  const [answers, setAnswers] = useState(false)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  const name = paper.kind === 'exam' ? 'Chapter test' : `Worksheet ${paper.no + 1}: ${game?.levels[paper.no]?.sum.concept ?? ''}`
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${name}, ${m.title}`} className="print-sheet fixed inset-0 z-50 overflow-y-auto bg-white p-4 sm:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={() => window.print()} className={btnMain}>🖨️ Print or save as PDF</button>
          <button onClick={() => setAnswers(!answers)} aria-pressed={answers} className={`${btnSoft} ${answers ? '!bg-emerald-100 !text-emerald-900' : ''}`}>{answers ? '👧 Show the paper for students' : paper.kind === 'exam' ? '🔑 Show the marking scheme' : '🔑 Show the answers'}</button>
          <button onClick={onClose} className={btnSoft}>✕ Close</button>
        </div>
        <header className="space-y-2">
          <p className="font-extrabold text-slate-500">Class {m.grade} Science · Chapter {m.no}: {m.title}</p>
          <h1 className="text-2xl font-extrabold text-slate-900">{name}{answers && (paper.kind === 'exam' ? ' · marking scheme (teacher only)' : ' · answers (teacher only)')}</h1>
          {!answers && <p className={P}>Name: ______________________ &nbsp; Class: ________ &nbsp; Date: ____________{paper.kind === 'exam' && <> &nbsp; Marks: _____ / {EXAM_MARKS}</>}</p>}
          {paper.kind === 'exam' && <p className={P}>Time: 45 minutes · {EXAM_MARKS} marks · Answer all questions.{answers && ' Other wordings and other correct examples also earn the mark.'}</p>}
        </header>
        {paper.kind === 'exam' ? exam && <ExamPaper module={m} exam={exam} answers={answers} /> : <Sheet period={periods[paper.no]} answers={answers} />}
      </div>
    </div>,
    document.body,
  )
}
