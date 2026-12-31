import { useState } from 'react'
import type { ReactNode } from 'react'
import { deny } from '../accessGate'
import { addMarks, useAuth } from '../auth'
import { unitState } from '../course/quick'
import type { Unit } from '../course/quick'
import { PATH } from '../path'
import QuickTest from './QuickTest'

type Props = { unit: Unit; heading: string; completed: string[]; locked?: boolean; denied?: boolean; onPick: (index: number) => void }

// 🚀 one Quick start week (or the basics): its missions, and the test to skip it
export default function QuickUnit({ unit, heading, completed, locked = false, denied = false, onPick }: Props) {
  const marks = useAuth((s) => s.marks)
  const [testing, setTesting] = useState(false)
  const [again, setAgain] = useState(false) // a finished week, opened again
  const st = unitState(unit, completed, marks)
  const pick = (id: string) => onPick(PATH.findIndex((p) => p.id === id))

  // (always in the same place beside the card: it stays open with its result when the quiz has just finished the week)
  const withTest = (card: ReactNode) => (
    <>
      {card}
      {testing && <QuickTest unit={unit} marks={marks} buildDone={st.build} onMarks={addMarks} onBuild={() => pick(unit.test)} onClose={() => setTesting(false)} />}
    </>
  )

  // 🔑 not opened by the owner
  if (denied)
    return (
      <button onClick={deny} className="mt-4 w-full rounded-3xl bg-slate-200 p-4 text-left text-lg font-extrabold text-slate-700">
        🔒 {heading}
      </button>
    )
  if (locked)
    return (
      <section className="mt-4 w-full rounded-3xl bg-slate-200 p-4" aria-label={heading}>
        <h2 className="text-lg font-extrabold text-slate-700">🔒 {heading}</h2>
        <p className="text-sm font-bold text-slate-600">Finish or skip the part before it first.</p>
      </section>
    )
  if (st.way && !again)
    return withTest(
      <section className="mt-4 flex w-full flex-wrap items-center gap-3 rounded-3xl bg-emerald-100 p-4" aria-label={heading}>
        <h2 className="mr-auto text-lg font-extrabold text-emerald-900">
          ✅ {heading} <span className="text-sm">({st.way === 'learned' ? 'finished' : st.way === 'tested' ? 'skipped: you showed it!' : 'skipped: your teacher says you know it'})</span>
        </h2>
        <button onClick={() => setAgain(true)} className="rounded-full bg-white px-4 py-2 font-extrabold text-emerald-900 shadow hover:bg-emerald-50">
          Play it anyway
        </button>
      </section>,
    )
  return withTest(
    <section className="mt-4 w-full rounded-3xl bg-amber-100 p-4 shadow-lg" aria-label={heading}>
      <h2 className="text-xl font-extrabold text-amber-900">
        {unit.emoji} {heading}
      </h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {unit.steps.map((id) => (
          <button key={id} onClick={() => pick(id)} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-left shadow transition hover:-translate-y-0.5 active:scale-95">
            <span className="flex-1 text-lg font-extrabold text-slate-800">{PATH.find((p) => p.id === id)!.title}</span>
            <span className="text-2xl">{completed.includes(id) ? '⭐' : '▶️'}</span>
          </button>
        ))}
      </div>
      {!st.way && (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-amber-400 p-3">
          <p className="font-extrabold text-amber-900">🎯 You know this already? Show it, and skip this part.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {st.quiz ? (
              <span className="rounded-full bg-emerald-100 px-4 py-2 font-extrabold text-emerald-900">✅ 1. Quiz passed</span>
            ) : (
              <button
                onClick={() => setTesting(true)}
                disabled={!st.canTry}
                className="rounded-full bg-amber-400 px-4 py-2 font-extrabold text-slate-900 shadow hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                1. Quiz: 5 questions
              </button>
            )}
            {st.build ? (
              <span className="rounded-full bg-emerald-100 px-4 py-2 font-extrabold text-emerald-900">✅ 2. Build passed</span>
            ) : (
              <button onClick={() => pick(unit.test)} className="rounded-full bg-white px-4 py-2 font-extrabold text-amber-900 shadow hover:bg-amber-50">
                2. Build: one circuit, no help
              </button>
            )}
          </div>
          {!st.canTry && !st.quiz && <p className="mt-2 text-sm font-bold text-amber-900">Good try! Finish one more mission above, then new questions wait for you.</p>}
        </div>
      )}
    </section>,
  )
}
