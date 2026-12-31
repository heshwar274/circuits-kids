import { lazy, Suspense, useEffect, useState } from 'react'
import type { Answer, BuildsApi, GamesApi, StaffClass, Student, StudentWork } from '../cloud'
import { LEVELS, howLevel } from '../howText'
import type { How, HowLevel, HowSum } from '../howText'
import { chapterItems } from '../badges'
import { REPORT, SEE_BOOK, SEE_BUILDS, canUse, hasBook } from '../access'
import type { Access } from '../access'
import { isOpen, studentSteps } from '../openSteps'
import { CHAPTERS, CHAPTER_ORDER } from '../path'
import { when } from '../staffText'
import { CodeReplay, HowBadge } from './CodeReplay'
import { BuildCards } from './ClassBuilds'
import { Message, Popup, btnSoft } from './staff'
import { StudentReport } from './StudentReport'
import type { ReportPlace } from './StudentReport'
import { studentReport } from '../studentReport'
import type { BookRow } from '../studentReport'

// ======================================================================
// One student's progress, chapter by chapter (for their teacher and their school).
// ======================================================================

const StudentGames = lazy(() => import('./ClassGames').then((m) => ({ default: m.StudentGames }))) // (brings all chapters along)

export function StudentProgress({
  student,
  cls,
  school,
  access,
  now,
  load,
  loadCode,
  builds,
  games,
  place,
  forOwner = false,
  sees,
  onClose,
}: {
  student: Student
  cls: StaffClass | undefined
  school?: ReportPlace // the school on the report 📄
  access: Access // what the owner opened for the school
  now: number
  load: (id: string) => Promise<Answer<StudentWork>>
  loadCode: (id: string, step: string) => Promise<Answer<{ how: How }>>
  builds: BuildsApi
  games: GamesApi
  place?: string // instead of the name of the class
  forOwner?: boolean // 🔐 /admin: the chapters and the free builds are open at once, also when the book is closed now
  sees?: string[] // 👁️ teacher page: the parts the owner ticked for this teacher
  onClose: () => void
}) {
  const withReport = sees ? sees.includes(REPORT) : canUse(access, REPORT) // 🔑 📄 only where the owner ticked it
  const bookOpen = hasBook(access) && (!sees || sees.includes(SEE_BOOK))
  const [done, setDone] = useState<Map<string, number> | null>(null)
  const [how, setHow] = useState<Map<string, HowSum>>(new Map()) // how the code of each mission was written
  const [replay, setReplay] = useState<{ id: string; title: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showBuilds, setShowBuilds] = useState(forOwner) // 🎨 loaded when opened
  const [showGames, setShowGames] = useState(forOwner) // 📖 loaded when opened
  const open = studentSteps({ visible: cls?.visible, grade: student.grade, teacherWeek: cls?.course_week ?? null, done: done ? [...done.keys()] : [], access })

  const [page, setPage] = useState<'report' | 'all'>(withReport ? 'report' : 'all')
  const [book, setBook] = useState<BookRow[] | null | 'loading'>('loading') // 📖 null = not for this school
  const withBook = withReport && bookOpen
  useEffect(() => {
    if (!withBook) return
    let alive = true
    void games({ student: student.id }).then((res) => {
      if (!alive) return
      if (res.ok) setBook(res.data.games)
      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [games, student.id, withBook])
  const rows = withBook ? book : null

  useEffect(() => {
    let alive = true
    void load(student.id).then((res) => {
      if (!alive) return
      if (res.ok) {
        setDone(new Map(res.data.steps.map((s) => [s.id, s.at])))
        setHow(new Map(res.data.how.map((h) => [h.id, h.sum])))
      }      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [load, student.id])

  const levels = [...how.values()].filter((h) => h.done).map(howLevel)
  return (
    <Popup title={page === 'report' ? '📄 Student report' : `${student.avatar} ${student.username}`} onClose={onClose}>
      {replay && <CodeReplay key={replay.id} title={replay.title} load={() => loadCode(student.id, replay.id)} onBack={() => setReplay(null)} />}
      {page === 'report' && error && <Message kind="error">{error}</Message>}
      {page === 'report' && !error && (!done || rows === 'loading') && <p className="font-semibold text-slate-500">Loading…</p>}
      {page === 'report' && !error && done && rows !== 'loading' && (
        <StudentReport
          student={student}
          place={{ school: '', ...school, className: cls?.name }}
          now={now}
          report={studentReport({ name: student.username, joined: student.created_at, lastSeen: student.last_seen_at, done, how, book: rows, open, now })}
          onAll={() => setPage('all')}
        />
      )}
      {page === 'all' && (
      <div className={replay ? 'hidden' : ''}>
      {withReport && <button onClick={() => setPage('report')} className={`${btnSoft} mb-3`}>⬅ Report</button>}
      <p className="mb-3 text-sm font-semibold text-slate-500">
        {place ?? cls?.name} · last played {when(student.last_seen_at, now)} · ⭐ {student.done} finished · 🔒 = not open for this student
      </p>
      {error && <Message kind="error">{error}</Message>}
      {!done && !error && <p className="font-semibold text-slate-500">Loading…</p>}
      {(bookOpen || forOwner) && (
        <details className="mb-3 rounded-xl p-3 ring-1 ring-slate-200" open={showGames} onToggle={(e) => setShowGames(e.currentTarget.open)}>
          <summary className="cursor-pointer font-extrabold text-slate-800">📖 {forOwner ? 'NCERT chapters' : 'My school book'} <span className="text-sm text-amber-700">⭐ {student.game_stars}</span></summary>
          {showGames && (
            <div className="mt-2">
              <Suspense fallback={<p className="font-semibold text-slate-500">Loading…</p>}>
                <StudentGames student={student} api={games} now={now} />
              </Suspense>
            </div>
          )}
        </details>
      )}
      {(!sees || sees.includes(SEE_BUILDS)) && (
      <details className="mb-3 rounded-xl p-3 ring-1 ring-slate-200" open={showBuilds} onToggle={(e) => setShowBuilds(e.currentTarget.open)}>
        <summary className="cursor-pointer font-extrabold text-slate-800">🎨 Free builds</summary>
        {showBuilds && (
          <div className="mt-2">
            <BuildCards of={{ student: student.id }} api={builds} />
          </div>
        )}
      </details>
      )}
      {done && levels.length > 0 && (
        <p className="mb-3 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-700">
          ✍️ Code written:
          {(Object.keys(LEVELS) as HowLevel[]).filter((l) => levels.includes(l)).map((l) => (
            <span key={l} className={`rounded-full px-3 py-1 font-extrabold ${LEVELS[l].look}`}>
              {LEVELS[l].icon} {LEVELS[l].label}: {levels.filter((x) => x === l).length}
            </span>
          ))}
          <span className="font-semibold text-slate-500">Tap ▶ beside a mission to see how it was written.</span>
        </p>
      )}
      {done && forOwner && <h3 className="mb-2 font-extrabold text-slate-800">🚀 Lessons, missions and NCERT experiments</h3>}
      {done && (
        <div className="space-y-2">
          {CHAPTER_ORDER.map((ci) => {
            const ch = CHAPTERS[ci]
            const items = chapterItems(ci)
            const count = items.filter((p) => done.has(p.id)).length
            if (ch.grade && !count && (forOwner || !bookOpen)) return null // 📖 this school does not have My school book
            return (
              <details key={ch.from} open={(count > 0 && count < items.length) || items.some((p) => how.has(p.id))} className="rounded-xl p-3 ring-1 ring-slate-200">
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
                    const sum = how.get(p.id)
                    return (
                      <li key={p.id} className={`flex flex-wrap items-center gap-x-2 py-0.5 text-sm font-semibold ${got ? 'text-slate-800' : 'text-slate-400'}`}>
                        <span>{got ? '⭐' : isOpen(open, p.id) ? '⬜' : '🔒'}</span>
                        <span className="mr-auto">{p.title}</span>
                        {sum && (
                          <button onClick={() => setReplay({ id: p.id, title: p.title })} title="See how the code was written" className="flex items-center gap-1 rounded-full pr-2 hover:bg-sky-100">
                            {sum.done ? <HowBadge sum={sum} /> : <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-sky-900">✍️ Working on it</span>}
                            <span className="text-xs font-extrabold text-sky-700">▶ See</span>
                          </button>
                        )}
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
      </div>
      )}
    </Popup>
  )
}
