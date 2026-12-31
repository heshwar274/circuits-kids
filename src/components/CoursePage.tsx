import { useEffect } from 'react'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { useAuth } from '../auth'
import ClassPicker from './ClassPicker'
import QuickUnit from './QuickUnit'
import { coursePlace } from '../course'
import { BASICS, quickUnits, unitState } from '../course/quick'
import type { CourseWeek } from '../course/kit'
import { PATH } from '../path'
import { courseCap } from '../access'
import { deny } from '../accessGate'
import { coursesOf, openWeeks, useAccess, useTeacherWeek } from '../openSteps'

// where the student is in the course, so leaving a mission comes back to the same week
export type CoursePlace = { grade: number; week?: number }

type CoursePageProps = {
  completed: string[]
  place: CoursePlace | null // null = just opened: start at the student's own class
  onPlace: (place: CoursePlace) => void
  onPick: (index: number) => void
  onHome: () => void
}

const weekId = (no: number) => `course-week-${no}`
const indexOf = (id: string) => PATH.findIndex((p) => p.id === id)

// 🤖 My Arduino course: 32 weeks for the student's own class, two missions a week
export default function CoursePage({ completed, place, onPlace, onPick, onHome }: CoursePageProps) {
  const dark = useScreenTheme((s) => s.dark)
  const guest = useAuth((s) => s.status === 'guest')
  const marks = useAuth((s) => s.marks)
  const quickOn = useAuth((s) => !s.account?.class || !!s.account.class.quick) // in a class: when the teacher says so
  const myClass = useAuth((s) => s.account?.grade)
  const teacherWeek = useTeacherWeek()
  const access = useAccess() // 🔑 what the owner opened
  const courses = coursesOf({ grade: myClass, teacherWeek, guest, access })
  const course = courses.find((c) => c.grade === place?.grade) ?? courses[0]

  // back from a mission: show its week again (only when the page opens)
  useEffect(() => {
    if (place?.week) document.getElementById(weekId(place.week))?.scrollIntoView({ block: 'center' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const done = (id: string) => completed.includes(id)
  const weekDone = (w: CourseWeek) => w.ids.every(done)
  // 🚀 before week 1: the basics, then the Quick start of this class. Each part is learned, or skipped with its test.
  // Without a teacher they come one after the other, and week 1 waits for them. In a class the teacher leads, and a guest may look around.
  const units = [BASICS, ...(quickOn && course ? quickUnits(course.grade) : [])]
  const firstOpen = units.findIndex((u) => !unitState(u, completed, marks).way)
  const inOrder = !guest && teacherWeek === null && firstOpen !== -1
  const ready = !inOrder || !!course?.missions.some((m) => done(m.mission.id)) // (who has begun the course goes on)
  const cap = course ? courseCap(access, course.grade) : 0 // the owner's last open week
  const open = course && ready ? Math.min(cap, openWeeks(course, teacherWeek, completed)) : 0
  // this week: the first open week that is not finished, or the last open one
  const current = course && (course.weeks.slice(0, open).find((w) => !weekDone(w)) ?? course.weeks[open - 1])
  const stars = course ? course.missions.filter((m) => done(m.mission.id)).length : 0
  const currentDone = !!current && weekDone(current)

  const pick = (id: string) => {
    const at = coursePlace(id)
    if (at) onPlace(at)
    onPick(indexOf(id))
  }
  const missionButton = (id: string, big = false) => {
    const title = PATH[indexOf(id)].title
    return (
      <button
        key={id}
        onClick={() => pick(id)}
        className={`flex items-center gap-3 rounded-2xl text-left shadow transition hover:-translate-y-0.5 active:scale-95 ${big ? 'bg-white p-4' : 'bg-orange-100 p-3 hover:bg-orange-50'}`}
      >
        <span className="flex-1">
          <span className="block text-sm font-extrabold text-slate-500">{title.startsWith('🐞') ? 'Find the bug' : id.endsWith('a') ? 'Learn it' : 'Use it'}</span>
          <span className={`block font-extrabold text-slate-800 ${big ? 'text-xl' : 'text-base'}`}>{title}</span>
        </span>
        <span className={big ? 'text-3xl' : 'text-2xl'}>{done(id) ? '⭐' : '▶️'}</span>
      </button>
    )
  }

  return (
    <div className={`h-dvh overflow-y-auto bg-sky-100 px-4 py-6 sm:px-6 sm:py-8 ${dark ? 'screen-dark' : ''}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <div className="flex w-full items-center justify-between">
          <button onClick={onHome} className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
            ⬅ Home
          </button>
          <ThemeButton />
        </div>
        <h1 className="mt-2 text-center text-4xl font-extrabold text-sky-700">🤖 My Arduino course</h1>

        {!guest && !myClass && (
          <div className="mt-6 w-full max-w-sm rounded-3xl bg-white p-5 shadow-lg">
            <p className="mb-3 text-center text-xl font-extrabold text-sky-800">🎒 Which class do you study in?</p>
            <ClassPicker />
          </div>
        )}
        {myClass && !course && <p className="mt-5 text-center text-lg font-bold text-slate-600">The Arduino course for your class is not open yet.</p>}

        {courses.length > 1 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {courses.map((c) => (
              <button
                key={c.grade}
                aria-pressed={c === course}
                onClick={() => onPlace({ grade: c.grade })}
                className={`rounded-full px-4 py-2 text-lg font-extrabold shadow transition active:scale-95 ${c === course ? 'bg-sky-500 text-white' : 'bg-white text-sky-700 hover:bg-sky-50'}`}
              >
                Class {c.grade}
              </button>
            ))}
          </div>
        )}

        {course && (
          <>
            <p className="mt-4 max-w-2xl text-center text-lg font-bold text-slate-600">
              Class {course.grade}: {course.about}
            </p>
            <p className="mt-1 font-extrabold text-amber-700">
              ⭐ {stars} / {course.missions.length} missions
            </p>

            {units.map((u, i) => (
              <QuickUnit
                key={`${course.grade}${u.id}`}
                unit={u}
                heading={i === 0 ? 'Before week 1: the basics' : `Quick start ${i} of ${units.length - 1}: ${u.title}`}
                completed={completed}
                locked={inOrder && i > firstOpen}
                denied={!cap}
                onPick={onPick}
              />
            ))}
            {!ready && <p className="mt-4 text-center font-extrabold text-slate-600">Then your course starts with week 1.</p>}

            {current && (
              <section className="mt-5 w-full rounded-3xl border-4 border-white bg-orange-300 p-4 shadow-lg sm:p-5" aria-label="This week">
                <h2 className="text-2xl font-extrabold text-slate-900">📅 This week: {current.title}</h2>
                <p className="font-bold text-slate-800">
                  Week {current.no} of {course.weeks.length} · {course.months[current.month].emoji} {course.months[current.month].title}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">{current.ids.map((id) => missionButton(id, true))}</div>
                {currentDone && (
                  <p className="mt-3 font-extrabold text-slate-900">
                    {current.no === course.weeks.length ? '🏆 You finished the whole year. Wow!' : open >= cap ? '🎉 All done! Contact the admin for the next week.' : '🎉 All done! Your teacher opens the next week.'}
                  </p>
                )}
              </section>
            )}

            {course.months.map((m, mi) => {
              const weeks = course.weeks.filter((w) => w.month === mi)
              return (
                <section key={m.title} className="mt-8 w-full">
                  <h2 className="text-2xl font-extrabold text-sky-800">
                    {m.emoji} Month {mi + 1}: {m.title}
                  </h2>
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {weeks.map((w) => {
                      const canOpen = w.no <= open
                      if (w.no > cap)
                        return (
                          <button key={w.no} id={weekId(w.no)} onClick={deny} className="flex items-center gap-2 rounded-3xl bg-slate-200 p-4 text-left text-lg font-extrabold text-slate-700">
                            <span className="flex-1">
                              Week {w.no}: {w.title}
                            </span>
                            <span>🔒</span>
                          </button>
                        )
                      return (
                        <div key={w.no} id={weekId(w.no)} className={`rounded-3xl p-4 ${canOpen ? 'bg-white shadow-lg' : 'bg-slate-200'} ${w === current ? 'ring-4 ring-orange-300' : ''}`}>
                          <p className="flex items-center gap-2 text-lg font-extrabold text-slate-800">
                            <span className="flex-1">
                              Week {w.no}: {w.title}
                            </span>
                            <span>{!canOpen ? '🔒' : weekDone(w) ? '⭐⭐' : ''}</span>
                          </p>
                          {canOpen ? (
                            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">{w.ids.map((id) => missionButton(id))}</div>
                          ) : (
                            <p className="text-sm font-bold text-slate-600">{teacherWeek !== null ? 'Your teacher opens this week.' : w.no === 1 ? 'Finish the part before week 1 first.' : `Finish week ${w.no - 1} first.`}</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
