import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { hasBook, hasCourse } from '../access'
import { fitExtras } from '../extras'
import { SchoolApi, schoolBuilds, schoolGames, schoolManage } from '../cloud'
import type { SchoolHome, StaffClass, Student } from '../cloud'
import { openSteps } from '../openSteps'
import { LESSON_PATH } from '../path'
import { StudentProgress } from './StudentProgress'
import { Card, ChangePassword, Code, CopyButton, LogoPicker, LoginBox, Message, Seats, Shell, StudentsTable, TeacherManager, btnSoft } from './staff'

// ======================================================================
// 🏫 /school: the school's own account (made by the owner).
// Approves its teachers, gives them passwords, adds classes, and sees the whole school's progress.
// ======================================================================

const ClassGames = lazy(() => import('./ClassGames'))

export default function SchoolPage() {
  const [data, setData] = useState<SchoolHome | null>(null)
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading')
  const [teacherId, setTeacherId] = useState<string | null>(null) // looking at one teacher
  const [student, setStudent] = useState<Student | null>(null)
  const [gamesFor, setGamesFor] = useState<StaffClass | null>(null) // 📖 book results of a class
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  // 🆕 this school has other new lessons than the page was started with: start it again, once, when the page opens
  const access = data?.school.access
  const fitted = useRef(false)
  useEffect(() => {
    if (access === undefined || fitted.current) return
    fitted.current = true
    fitExtras(access)
  }, [access])

  const load = async () => {
    const res = await SchoolApi.me()
    if (res.ok) {
      setData(res.data)
      setState('in')
    } else setState('out')
  }
  useEffect(() => {
    let alive = true
    void SchoolApi.me().then((res) => {
      if (!alive) return
      if (res.ok) setData(res.data)
      setState(res.ok ? 'in' : 'out')
    })
    return () => {
      alive = false
    }
  }, [])

  if (state === 'loading') return <Shell title="🏫 Circuit Kids for schools">{null}</Shell>

  if (state === 'out' || !data)
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
          <p className="mb-4 text-center text-2xl font-extrabold text-sky-700">Circuit Kids ⚡ schools</p>
          <LoginBox
            title="School log in"
            hint="School accounts are made by the Circuit Kids team. Teachers: please use the teacher page."
            onLogin={async (email, password) => {
              const res = await SchoolApi.login(email, password)
              if (!res.ok) return res.error
              await load()
              return null
            }}
            below={
              <a href="/teacher" className="block text-center text-sm font-bold text-sky-700 underline">
                I'm a teacher →
              </a>
            }
          />
          <a href="/" className="mt-4 block text-center text-sm font-semibold text-slate-500 underline">
            ⬅ Student login
          </a>
        </div>
      </div>
    )

  const { school, teachers, classes, students, now } = data
  const given = teachers.reduce((n, t) => n + (t.seats ?? 0), 0)
  // 🔑 a shared or forgotten password
  const newPassword = async (s: Student) => {
    if (!confirm(`Give ${s.username} a new password? The old one stops working, and ${s.username} is logged out on every device. Their stars and code stay.`)) return
    const res = await SchoolApi.studentPassword(s.id)
    if (!res.ok) return setError(res.error)
    setNote(`New password for ${s.username}: ${res.data.password}  (give it only to ${s.username}; they can change it in ⚙️ My account)`)
    void load()
  }
  const removeStudent = async (s: Student) => {
    if (!confirm(`Take ${s.username} out of their class? Their account and stars stay. Outside a class they see every lesson again.`)) return
    const res = await SchoolApi.removeStudent(s.id)
    if (!res.ok) return setError(res.error)
    void load()
  }
  const popups = (
    <>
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
      {gamesFor && (
        <Suspense fallback={null}>
          <ClassGames cls={gamesFor} students={students.filter((s) => s.class_code === gamesFor.code)} api={schoolGames} now={now} onOpen={setStudent} onClose={() => setGamesFor(null)} />
        </Suspense>
      )}
      {student && <StudentProgress student={student} cls={classes.find((c) => c.code === student.class_code)} school={{ school: data.school.name, logo: data.school.logo }} access={data.school.access} now={now} load={SchoolApi.student} loadCode={SchoolApi.studentCode} builds={schoolBuilds} games={schoolGames} onClose={() => setStudent(null)} />}
    </>
  )

  // 📊 one teacher: their classes and students
  const teacher = teachers.find((t) => t.id === teacherId)
  if (teacher) {
    const theirs = classes.filter((c) => c.teacher_id === teacher.id)
    const codes = theirs.map((c) => c.code)
    const theirStudents = students.filter((s) => codes.includes(s.class_code))
    return (
      <Shell
        title={`👩‍🏫 ${teacher.name}`}
        subtitle={`${school.name} · ${teacher.email}`}
        actions={
          <button onClick={() => setTeacherId(null)} className={btnSoft}>
            ← All teachers
          </button>
        }
      >
        {popups}
        <Card title={`🏫 Classes (${theirs.length})`} right={<span className="text-sm font-semibold text-slate-600"><Seats used={theirStudents.length} seats={teacher.seats} /></span>}>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {theirs.map((c) => {
              const kids = theirStudents.filter((s) => s.class_code === c.code)
              return (
                <div key={c.code} className="rounded-xl p-3 ring-1 ring-slate-200">
                  <p className="font-extrabold text-slate-800">
                    {c.name} {!c.active && <span className="text-sm text-slate-500">(closed)</span>}
                  </p>
                  <p className="text-sm font-semibold text-slate-500">
                    👧 {kids.length} · ⭐ {kids.reduce((n, s) => n + s.done_this_week, 0)} this week · 👁️ {openSteps(c.visible)?.size ?? LESSON_PATH.length} of {LESSON_PATH.length} lessons open · 🤖 {c.course_week ? `course week ${c.course_week}` : 'course hidden'}
                  </p>
                  {hasBook(school.access) && (
                    <button onClick={() => setGamesFor(c)} className={`mt-2 ${btnSoft}`} title="Who played which chapter, the stars, the tests, and what was hard">
                      📊 Book results
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
        <StudentsTable showBook={hasBook(school.access)} key={teacher.id} students={theirStudents} classes={theirs} now={now} onOpen={setStudent} onPassword={(s) => void newPassword(s)} onRemove={(s) => void removeStudent(s)} />
      </Shell>
    )
  }

  const invite = `Join Circuit Kids as a teacher at ${school.name}:\n1. Open ${window.location.origin}/teacher\n2. Tap "New teacher? Ask for an account"\n3. School code: ${school.joinCode}`

  return (
    <Shell
      title={`🏫 ${school.name}`}
      subtitle={`${school.contactName} · ${school.email}`}
      actions={
        <>
          <button onClick={() => void load()} className={btnSoft}>
            🔄 Refresh
          </button>
          <ChangePassword save={SchoolApi.changePassword} />
          <button
            onClick={async () => {
              await SchoolApi.logout()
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
      {popups}
      <Card title="🎟️ Student logins">
        <p className="font-bold text-slate-700">
          <Seats used={students.length} seats={school.seats} />
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          One login = one student in a class.{' '}
          {school.seats !== null && `You gave ${given} to your teachers; ${Math.max(0, school.seats - given)} are left to give. `}
          Use 🎟️ Logins next to a teacher to set their number. Teachers without a number share what is left.
        </p>
      </Card>

      {school.teachMode === 'teacher' && (
        <Message>
          👩‍🏫 <b>Teach by teacher:</b> your teachers teach each topic in class first, then open its lessons and missions for the students.
        </Message>
      )}

      <Card title="🔑 Your school code (for teachers only)">
        <div className="flex flex-wrap items-center gap-2">
          <Code code={school.joinCode} />
          <CopyButton text={school.joinCode} />
          <CopyButton text={invite} label="Copy invite for teachers" />
        </div>
        <p className="mt-2 text-sm font-semibold text-slate-500">
          Teachers type this code when they ask for an account. Their request then waits below for you to approve. Do not give it to students: students use their class code.
        </p>
      </Card>

      <Card title="🖼️ School logo">
        <LogoPicker
          logo={school.logo}
          onSave={async (logo) => {
            const res = await SchoolApi.setLogo(logo)
            if (!res.ok) return res.error
            void load()
            return null
          }}
        />
        <p className="mt-2 text-sm font-semibold text-slate-500">Your students see this logo on their Home screen (after they join a class with its code).</p>
      </Card>

      <TeacherManager api={schoolManage} teachers={teachers} classes={classes} now={now} reload={() => void load()} courseOpen={() => hasCourse(school.access)} onOpen={(t) => setTeacherId(t.id)} />

      <StudentsTable showBook={hasBook(school.access)} students={students} classes={classes} now={now} showTeacher onOpen={setStudent} onPassword={(s) => void newPassword(s)} onRemove={(s) => void removeStudent(s)} />
    </Shell>
  )
}
