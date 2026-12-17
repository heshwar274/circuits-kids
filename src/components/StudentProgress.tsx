import { useEffect, useState } from 'react'
import type { Answer, FinishedStep, StaffClass, Student } from '../cloud'
import { chapterItems } from '../badges'
import { isOpen, studentSteps } from '../openSteps'
import { CHAPTERS } from '../path'
import { when } from '../staffText'
import { Message, Popup } from './staff'

// ======================================================================
// One student's progress, chapter by chapter (for their teacher and their school).
// ======================================================================

export function StudentProgress({
  student,
  cls,
  now,
  load,
  onClose,
}: {
  student: Student
  cls: StaffClass | undefined
  now: number
  load: (id: string) => Promise<Answer<{ steps: FinishedStep[] }>>
  onClose: () => void
}) {
  const [done, setDone] = useState<Map<string, number> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const open = studentSteps(cls?.visible, student.grade)

  useEffect(() => {
    let alive = true
    void load(student.id).then((res) => {
      if (!alive) return
      if (res.ok) setDone(new Map(res.data.steps.map((s) => [s.id, s.at])))
      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [load, student.id])

  return (
    <Popup title={`${student.avatar} ${student.username}`} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        {cls?.name} · last played {when(student.last_seen_at, now)} · ⭐ {student.done} finished · 🔒 = not open for this student
      </p>
      {error && <Message kind="error">{error}</Message>}
      {!done && !error && <p className="font-semibold text-slate-500">Loading…</p>}
      {done && (
        <div className="space-y-2">
          {CHAPTERS.map((ch, ci) => {
            const items = chapterItems(ci)
            const count = items.filter((p) => done.has(p.id)).length
            return (
              <details key={ch.from} open={count > 0 && count < items.length} className="rounded-xl p-3 ring-1 ring-slate-200">
                <summary className="cursor-pointer font-extrabold text-slate-800">
                  {ch.emoji} {ch.title}{' '}
                  <span className="text-sm text-amber-700">
                    ⭐ {count} / {items.length}
                  </span>
                </summary>
                <ul className="mt-2 grid gap-x-4 sm:grid-cols-2">
                  {items.map((p) => {
                    const at = done.get(p.id)
                    const got = at !== undefined
                    return (
                      <li key={p.id} className={`flex gap-2 py-0.5 text-sm font-semibold ${got ? 'text-slate-800' : 'text-slate-400'}`}>
                        <span>{got ? '⭐' : isOpen(open, p.id) ? '⬜' : '🔒'}</span>
                        <span className="mr-auto">{p.title}</span>
                        {at ? <span className="whitespace-nowrap text-xs text-slate-500">{when(at, now)}</span> : null}
                      </li>
                    )
                  })}
                </ul>
              </details>
            )
          })}
        </div>
      )}
    </Popup>
  )
}
