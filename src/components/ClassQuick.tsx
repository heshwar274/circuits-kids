import { useEffect, useState } from 'react'
import { TeacherApi } from '../cloud'
import type { QuickRow, StaffClass } from '../cloud'
import { BASICS, quickUnits, unitState } from '../course/quick'
import { bookGradeOf } from '../schoolBooks'
import { Message, Popup, btnSoft } from './staff'

// 🚀 who has learned, shown or skipped each part of the Quick start, and which questions were hard
export default function ClassQuick({ cls, onClose }: { cls: StaffClass; onClose: () => void }) {
  const [rows, setRows] = useState<QuickRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [round, setRound] = useState(0)

  useEffect(() => {
    let alive = true
    void TeacherApi.quickResults(cls.code).then((res) => {
      if (!alive) return
      if (res.ok) setRows(res.data.students)
      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [cls.code, round])

  const skip = async (r: QuickRow, unit: string, title: string) => {
    if (!confirm(`Let ${r.username} skip "${title}" without the test? This cannot be undone, but they can still play its missions.`)) return
    const res = await TeacherApi.quickSkip(r.id, unit)
    if (!res.ok) return setError(res.error)
    setRound(round + 1)
  }

  // the questions that most students of the class got wrong
  const units = [BASICS, ...new Map((rows ?? []).flatMap((r) => quickUnits(bookGradeOf(r.grade))).map((u) => [u.id, u])).values()]
  const hard = units
    .flatMap((u) => u.quiz.map((q, n) => ({ u, q, count: (rows ?? []).filter((r) => r.marks.includes(`${u.id}-miss${n}`)).length })))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  return (
    <Popup title={`🚀 Quick start: ${cls.name}`} onClose={onClose}>
      {error && <Message kind="error">{error}</Message>}
      {!rows && !error && <p className="font-semibold text-slate-500">Loading…</p>}
      {rows?.length === 0 && <p className="font-semibold text-slate-500">No students in this class yet.</p>}
      {!!rows?.length && (
        <>
          <p className="mb-3 text-sm font-semibold text-slate-500">To skip a part, a student answers 4 of 5 questions and builds one circuit without help. You can also let a student skip.</p>
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.id} className="rounded-xl p-3 ring-1 ring-slate-200">
                <p className="font-extrabold text-slate-800">
                  {r.avatar} {r.username} <span className="text-sm text-slate-500">{r.grade}</span>
                </p>
                <ul className="mt-1 space-y-1">
                  {[BASICS, ...quickUnits(bookGradeOf(r.grade))].map((u) => {
                    const st = unitState(u, r.completed, r.marks)
                    const tries = r.marks.filter((m) => m.startsWith(`${u.id}-try`)).length
                    const learning = [`learning, ${st.done} of ${u.steps.length} done`, st.quiz && 'quiz passed', st.build && 'build passed', tries && `quiz tried ${tries}×`].filter(Boolean).join(' · ')
                    return (
                      <li key={u.id} className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
                        <span className="mr-auto">
                          {u.emoji} {u.title}: <b>{st.way === 'learned' ? '⭐ did the missions' : st.way === 'tested' ? '✅ passed the test' : st.way === 'teacher' ? '✅ you let them skip' : learning}</b>
                        </span>
                        {!st.way && (
                          <button onClick={() => void skip(r, u.id, u.title)} className={btnSoft}>
                            Let skip
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
          {hard.length > 0 && (
            <>
              <h3 className="mt-4 font-extrabold text-slate-800">🤔 Questions to talk about</h3>
              <ul className="mt-1 space-y-2">
                {hard.map(({ u, q, count }) => (
                  <li key={`${u.id}${q.q}${q.code ?? ''}`} className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                    <b>
                      {count} student{count === 1 ? '' : 's'}:
                    </b>{' '}
                    {q.q}
                    {q.code && <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 px-2 py-1 font-mono text-xs text-green-300">{q.code}</pre>}
                    <span className="block">
                      Right: {q.options[0]}. {q.why}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Popup>
  )
}
