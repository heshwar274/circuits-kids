import { useEffect, useState } from 'react'
import { SchoolApi, schoolManage } from '../cloud'
import type { SchoolHome } from '../cloud'
import { Card, ChangePassword, Code, CopyButton, LogoPicker, LoginBox, Shell, StudentsTable, TeacherManager, btnSoft } from './staff'

// ======================================================================
// 🏫 /school: the school's own account (made by the owner).
// Approves its teachers, gives them passwords, adds classes, and sees the whole school's progress.
// ======================================================================

export default function SchoolPage() {
  const [data, setData] = useState<SchoolHome | null>(null)
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading')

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
        </div>
      </div>
    )

  const { school, teachers, classes, students, now } = data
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

      <TeacherManager api={schoolManage} teachers={teachers} classes={classes} now={now} reload={() => void load()} />

      <StudentsTable students={students} classes={classes} now={now} showTeacher />
    </Shell>
  )
}
