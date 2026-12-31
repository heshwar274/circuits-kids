import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { FILMS, GUIDES, PLANS, PRO, SEE_BOOK, SEE_BUILDS, SEE_COURSE, SEE_DEMO, SEE_SESSIONS, hasBook, hasCourse } from '../access'
import { fitExtras } from '../extras'
import { TeacherApi, teacherBuilds, teacherGames } from '../cloud'
import type { StaffClass, Student, TeacherHome } from '../cloud'
import { openSteps } from '../openSteps'
import { coursePlace } from '../course'
import { LESSON_PATH } from '../path'
import ClassBuilds from './ClassBuilds'
import { ClassBooks } from './ClassBooks'
import { ClassLessons } from './ClassLessons'
import { StudentProgress } from './StudentProgress'
import { Card, ChangePassword, Code, CopyButton, CourseWeeks, LoginBox, Message, Seats, Shell, StudentsTable, btnMain, btnSoft, input } from './staff'

// ======================================================================
// 👩‍🏫 /teacher: ask for an account (with the school code), log in, and see your students' progress.
// ======================================================================

// the teaching sessions are a big file: loaded only for schools with "Teach by teacher"
const Sessions = lazy(() => import('./Sessions'))
const ClassGames = lazy(() => import('./ClassGames'))
const ChapterGames = lazy(() => import('./ChapterGames'))
const MissionPicker = lazy(() => import('./MissionPicker'))
const ClassQuick = lazy(() => import('./ClassQuick'))

function RequestForm({ onBack }: { onBack: () => void }) {
  const [f, setF] = useState({ name: '', email: '', schoolCode: '', phone: '', message: '' })
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (sent)
    return (
      <div className="space-y-3">
        <Message kind="good">
          ✅ Your request was sent to <b>{sent}</b>. When they approve it, they will give you your password. Then come back here and log in.
        </Message>
        <button onClick={onBack} className={`${btnSoft} w-full`}>
          ← Back to log in
        </button>
      </div>
    )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const res = await TeacherApi.request(f)
    setBusy(false)
    if (!res.ok) return setError(res.error)
    setSent(res.data.school)
  }
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-xl font-extrabold text-slate-800">Ask for a teacher account</h2>
      <p className="text-sm font-semibold text-slate-500">You need your school's Circuit Kids <b>school code</b>. Ask the person at your school who looks after Circuit Kids.</p>
      <input value={f.schoolCode} onChange={set('schoolCode')} placeholder="school code, e.g. ABC-123" className={`${input} font-mono uppercase tracking-wider`} />
      <input value={f.name} onChange={set('name')} placeholder="your name" autoComplete="name" className={input} />
      <input type="email" value={f.email} onChange={set('email')} placeholder="your email" autoComplete="email" className={input} />
      <input value={f.phone} onChange={set('phone')} placeholder="phone (optional)" autoComplete="tel" className={input} />
      <textarea value={f.message} onChange={set('message')} placeholder="which classes you teach (optional)" rows={2} className={input} />
      {error && <Message kind="error">{error}</Message>}
      <button disabled={busy} className={`${btnMain} w-full py-2.5`}>
        {busy ? 'Sending…' : 'Send request'}
      </button>
      <button type="button" onClick={onBack} className="w-full text-center text-sm font-bold text-sky-700 underline">
        ← I already have an account
      </button>
    </form>
  )
}

export default function TeacherPage() {
  const [data, setData] = useState<TeacherHome | null>(null)
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading')
  const [asking, setAsking] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [gamesFor, setGamesFor] = useState<StaffClass | null>(null) // 📖 book results of a class
  const [picking, setPicking] = useState(false) // choosing a mission to show
  const [lessonsFor, setLessonsFor] = useState<StaffClass | null>(null)
  const [quickFor, setQuickFor] = useState<StaffClass | null>(null) // 🚀 results of the Quick start
  const [buildsFor, setBuildsFor] = useState<StaffClass | null>(null) // 🎨 Free builds of a class
  const [booksFor, setBooksFor] = useState<StaffClass | null>(null)
  const [student, setStudent] = useState<Student | null>(null)

  // 🆕 this school has other new lessons than the page was started with: start it again, once, when the page opens
  const access = data?.teacher.access
  const fitted = useRef(false)
  useEffect(() => {
    if (access === undefined || fitted.current) return
    fitted.current = true
    fitExtras(access)
  }, [access])

  const load = async () => {
    const res = await TeacherApi.me()
    if (res.ok) {
      setData(res.data)
      setState('in')
    } else setState('out')
  }
  useEffect(() => {
    let alive = true
    void TeacherApi.me().then((res) => {
      if (!alive) return
      if (res.ok) setData(res.data)
      setState(res.ok ? 'in' : 'out')
    })
    return () => {
      alive = false
    }
  }, [])

  // back on this page (a student may have joined meanwhile): look again
  useEffect(() => {
    if (state !== 'in') return
    const again = () => {
      if (document.visibilityState === 'visible') void TeacherApi.me().then((res) => res.ok && setData(res.data))
    }
    document.addEventListener('visibilitychange', again)
    window.addEventListener('focus', again)
    return () => {
      document.removeEventListener('visibilitychange', again)
      window.removeEventListener('focus', again)
    }
  }, [state])

  if (state === 'loading') return <Shell title="👩‍🏫 Circuit Kids for teachers">{null}</Shell>

  if (state === 'out' || !data)
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
          <p className="mb-4 text-center text-2xl font-extrabold text-sky-700">Circuit Kids ⚡ teachers</p>
          {asking ? (
            <RequestForm onBack={() => setAsking(false)} />
          ) : (
            <LoginBox
              title="Teacher log in"
              hint="Your school gives you your password when it approves your account."
              onLogin={async (email, password) => {
                const res = await TeacherApi.login(email, password)
                if (!res.ok) return res.error
                await load()
                return null
              }}
              below={
                <button type="button" onClick={() => setAsking(true)} className="w-full text-center text-sm font-bold text-sky-700 underline">
                  New teacher? Ask for an account
                </button>
              }
            />
          )}
          <a href="/" className="mt-4 block text-center text-sm font-semibold text-slate-500 underline">
            ⬅ Student login
          </a>
        </div>
      </div>
    )

  const { teacher, classes, students, counts, now } = data
  // 🔑 a shared or forgotten password
  const newPassword = async (s: Student) => {
    if (!confirm(`Give ${s.username} a new password? The old one stops working, and ${s.username} is logged out on every device. Their stars and code stay.`)) return
    const res = await TeacherApi.studentPassword(s.id)
    if (!res.ok) return setError(res.error)
    setNote(`New password for ${s.username}: ${res.data.password}  (give it only to ${s.username}; they can change it in ⚙️ My account)`)
    void load()
  }
  const teachFirst = teacher.teachMode === 'teacher'
  // 👁️ the owner ticks what each teacher sees (access.ts)
  const sees = (key: string) => teacher.sees.includes(key)
  const showBook = hasBook(teacher.access) && sees(SEE_BOOK)
  const showCourse = hasCourse(teacher.access) && sees(SEE_COURSE)
  return (
    <Shell
      title={`👩‍🏫 ${teacher.name}`}
      subtitle={`${teacher.school} · ${teacher.email}`}
      actions={
        <>
          <button onClick={() => void load()} className={btnSoft}>
            🔄 Refresh
          </button>
          <ChangePassword save={TeacherApi.changePassword} />
          <button
            onClick={async () => {
              await TeacherApi.logout()
              setState('out')
              setData(null)
            }}
            className={btnSoft}
          >
            🚪 Log out
          </button>
        </>
      }
    >
      {note && (
        <Message kind="good" onClose={() => setNote(null)}>
          {note}
        </Message>
      )}
      {error && (
        <Message kind="error" onClose={() => setError(null)}>
          {error}
        </Message>
      )}

      <Card
        title="🏫 My classes"
        right={
          <button
            onClick={async () => {
              const name = prompt('Name of the new class (e.g. "Class 5A"):')
              if (!name) return
              const res = await TeacherApi.addClass(name)
              if (!res.ok) return setError(res.error)
              setNote(`New class "${name}": the code for your students is ${res.data.code}`)
              void load()
            }}
            className={btnSoft}
          >
            ➕ New class
          </button>
        }
      >
        <p className="mb-3 text-sm font-semibold text-slate-500">
          Give each class its code. Students type it when they make their account, or later in ⚙️ My account. You will then see their progress here.
          {' '}
          {teachFirst && sees(SEE_SESSIONS) ? (
            <>
              A new class starts with nothing open: teach a session below to open its lessons, or choose them yourself with <b>👁️ Lessons</b>.
            </>
          ) : (
            <>
              A new class starts with Chapter 1: tap <b>👁️ Lessons</b> to open more.
            </>
          )}{' '}
          {showCourse && (
            <>
              <b>🤖 Arduino course</b>: two new missions a week for the class they study in (6 to 10). Choose how many weeks are open. It becomes the main path of the class, and Lessons are extra practice. <b>🚀 Quick start</b>: short weeks before it, for students who did not do the class before.
            </>
          )}
        </p>
        <p className="mb-3 text-sm font-bold text-slate-600">
          <Seats used={students.length} seats={teacher.seats} />
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => (
            <div key={c.code} className={`rounded-xl p-3 ring-1 ${c.active ? 'ring-sky-200' : 'bg-slate-50 ring-slate-200'}`}>
              <div className="flex items-center gap-2">
                <p className="mr-auto font-extrabold text-slate-800">{c.name}</p>
                <span className="text-sm font-bold text-slate-500">{c.students} 👧</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Code code={c.code} />
                <CopyButton text={c.code} />
                <button onClick={() => setLessonsFor(c)} className={btnSoft} title="Choose the missions and lessons this class sees">
                  👁️ Lessons: {openSteps(c.visible)?.size ?? LESSON_PATH.length} / {LESSON_PATH.length}
                </button>
                {showBook && (
                <>
                <button onClick={() => setBooksFor(c)} className={btnSoft} title="Students see the school book of their own class. Open other books here">
                  📚 Books: own class{c.books.length > 0 && ` + ${c.books.join(', ')}`}
                </button>
                <button
                  onClick={async () => {
                    const res = await TeacherApi.setBook(c.code, !c.show_book)
                    if (!res.ok) return setError(res.error)
                    void load()
                  }}
                  aria-pressed={!!c.show_book}
                  className={c.show_book ? `${btnSoft} !bg-lime-100 !text-lime-900` : btnSoft}
                  title={c.show_book ? 'Students see 📖 My school book on their home page. Tap to hide it' : 'Students do not see 📖 My school book. Tap to show it'}
                >
                  📖 School book: {c.show_book ? 'Shown' : 'Hidden'}
                </button>
                <button onClick={() => setGamesFor(c)} className={btnSoft} title="Who played which chapter, the stars, the tests, and what was hard">
                  📊 Book results
                </button>
                </>
                )}
                {showCourse && (
                <>
                <button
                  onClick={async () => {
                    const res = await TeacherApi.setQuick(c.code, !c.quick_start)
                    if (!res.ok) return setError(res.error)
                    void load()
                  }}
                  aria-pressed={!!c.quick_start}
                  className={c.quick_start ? `${btnSoft} !bg-amber-100 !text-amber-900` : btnSoft}
                  title="🚀 Quick start: short weeks before week 1, for students who did not do the class before. They can skip a week by passing its test"
                >
                  🚀 Quick start: {c.quick_start ? 'On' : 'Off'}
                </button>
                {!!c.quick_start && (
                  <button onClick={() => setQuickFor(c)} className={btnSoft} title="Who learned, passed a test or skipped, and which questions were hard">
                    🎯 Results
                  </button>
                )}
                </>
                )}
                {sees(SEE_BUILDS) && (
                  <button onClick={() => setBuildsFor(c)} className={btnSoft} title="See what this class made in Free Build, give stars and write comments">
                    🎨 Free builds
                  </button>
                )}
                {showCourse && <CourseWeeks
                  week={c.course_week}
                  save={async (week) => {
                    const res = await TeacherApi.setCourse(c.code, week)
                    if (!res.ok) return setError(res.error)
                    void load()
                  }}
                />}
                <button
                  onClick={async () => {
                    const res = await TeacherApi.setClassOn(c.code, !c.active)
                    if (!res.ok) return setError(res.error)
                    void load()
                  }}
                  className={btnSoft}
                  title={c.active ? 'New students can no longer join with this code' : 'Let students join again'}
                >
                  {c.active ? '🔒 Close' : '🔓 Open'}
                </button>
              </div>
              {!c.active && <p className="mt-1 text-xs font-semibold text-slate-500">Closed: the code does not work for new students.</p>}
            </div>
          ))}
        </div>
      </Card>

      {sees(SEE_DEMO) && <Card
        title="🧪 Show a mission to the class"
        right={
          <button onClick={() => setPicking(true)} className={btnMain}>
            🔧 Show a mission
          </button>
        }
      >
        <p className="text-sm font-semibold text-slate-500">
          Open any mission on the projector while you teach: build it live with the class, or show it finished. Nothing is saved, and it does not open the mission for the students.
        </p>
      </Card>}
      {picking && (
        <Suspense fallback={null}>
          <MissionPicker onClose={() => setPicking(false)} />
        </Suspense>
      )}

      {[GUIDES, PLANS, FILMS, PRO].some(sees) && (
        <Suspense fallback={<Card title="🎓 Teach a chapter of the science book">Loading…</Card>}>
          <ChapterGames classes={classes} access={teacher.sees} />
        </Suspense>
      )}

      {teachFirst && sees(SEE_SESSIONS) && (
        <Suspense fallback={<Card title="📽️ Teaching sessions">Loading…</Card>}>
          <Sessions
            courseOpen={showCourse}
            classes={classes}
            counts={counts}
            now={now}
            open={async (code, s, taught) => {
              const res = await TeacherApi.session(code, s.id, s.steps, taught, coursePlace(s.id)?.week)
              if (!res.ok) return res.error
              await load()
              return null
            }}
          />
        </Suspense>
      )}

      <StudentsTable
        showBook={showBook}
        students={students}
        classes={classes}
        now={now}
        onOpen={setStudent}
        onGrade={async (s, grade) => {
          const res = await TeacherApi.setGrade(s.id, grade)
          if (!res.ok) return setError(res.error)
          setNote(`Saved: ${s.username} studies in ${grade}.`)
          void load()
        }}
        onPassword={newPassword}
        onRemove={async (s) => {
          if (!confirm(`Take ${s.username} out of your class? Their account and stars stay. Outside a class they see every lesson again.`)) return
          const res = await TeacherApi.removeStudent(s.id)
          if (!res.ok) return setError(res.error)
          void load()
        }}
      />
      {lessonsFor && (
        <ClassLessons
          cls={lessonsFor}
          access={data.teacher.access}
          onClose={() => setLessonsFor(null)}
          save={async (visible) => {
            const res = await TeacherApi.setVisible(lessonsFor.code, visible)
            if (!res.ok) return res.error
            setNote(`Saved: the lessons for ${lessonsFor.name} are changed.`)
            void load()
            return null
          }}
        />
      )}
      {booksFor && (
        <ClassBooks
          cls={booksFor}
          onClose={() => setBooksFor(null)}
          save={async (books, steps) => {
            const res = await TeacherApi.setBooks(booksFor.code, books, steps)
            if (!res.ok) return res.error
            setNote(`Saved: the school books for ${booksFor.name} are changed.`)
            void load()
            return null
          }}
        />
      )}
      {buildsFor && <ClassBuilds cls={buildsFor} api={teacherBuilds} onClose={() => setBuildsFor(null)} />}
      {gamesFor && (
        <Suspense fallback={null}>
          <ClassGames cls={gamesFor} students={students.filter((s) => s.class_code === gamesFor.code)} api={teacherGames} now={now} onOpen={setStudent} onClose={() => setGamesFor(null)} />
        </Suspense>
      )}
      {quickFor && (
        <Suspense fallback={null}>
          <ClassQuick cls={quickFor} onClose={() => setQuickFor(null)} />
        </Suspense>
      )}
      {student && <StudentProgress sees={teacher.sees} student={student} cls={classes.find((c) => c.code === student.class_code)} school={{ school: data.teacher.school }} access={data.teacher.access} now={now} load={TeacherApi.student} loadCode={TeacherApi.studentCode} builds={teacherBuilds} games={teacherGames} onClose={() => setStudent(null)} />}
    </Shell>
  )
}
