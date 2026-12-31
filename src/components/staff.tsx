import { useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Answer, Approved, ManageApi, StaffClass, StaffTeacher, Student } from '../cloud'
import { GRADES, ageLabel } from '../rules'
import { DAY, askSeats, gmailLink, mailtoLink, teacherWelcome, when } from '../staffText'
import type { PassOnNote } from '../staffText'
import { shrinkLogo } from '../logo'

// ======================================================================
// Pieces shared by the grown-up pages: /teacher, /school and /admin.
// ======================================================================

export const input = 'w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 outline-none focus:border-sky-400'
export const btn = 'rounded-full px-4 py-2 text-sm font-bold shadow-sm transition active:scale-95 disabled:opacity-50'
export const btnMain = `${btn} bg-sky-600 text-white hover:bg-sky-500`
export const btnSoft = `${btn} bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50`
export const btnDanger = `${btn} bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100`

export function Card({ title, right, children }: { title?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      {(title || right) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-lg font-extrabold text-slate-800">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export function Shell({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-100 p-3 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto">
            <h1 className="text-2xl font-extrabold text-slate-800">{title}</h1>
            {subtitle && <p className="text-sm font-semibold text-slate-500">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </div>
    </div>
  )
}

export function Message({ kind = 'info', children, onClose }: { kind?: 'info' | 'error' | 'good'; children: ReactNode; onClose?: () => void }) {
  const look = kind === 'error' ? 'bg-rose-50 text-rose-800 ring-rose-200' : kind === 'good' ? 'bg-emerald-50 text-emerald-900 ring-emerald-200' : 'bg-amber-50 text-amber-900 ring-amber-200'
  return (
    <div className={`flex items-start gap-2 rounded-2xl px-4 py-3 font-semibold ring-1 ${look}`}>
      <div className="mr-auto">{children}</div>
      {onClose && (
        <button onClick={onClose} aria-label="Close" className="font-extrabold opacity-60 hover:opacity-100">
          ✕
        </button>
      )}
    </div>
  )
}

// a window on top of the page
export function Popup({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="w-full max-w-3xl rounded-2xl bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center gap-2">
          <h2 className="mr-auto text-xl font-extrabold text-slate-800">{title}</h2>
          <button onClick={onClose} aria-label="Close" className={btnSoft}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// "32 of 40 student logins used", red when full
export function Seats({ used, seats }: { used: number; seats: number | null }) {
  if (seats === null) return <span>👧 {used} students (no limit)</span>
  return (
    <span className={used >= seats ? 'font-extrabold text-rose-600' : ''}>
      👧 {used} of {seats} student logins used
    </span>
  )
}

// 🤖 how many weeks of My Arduino course a class sees (0 = hidden)
export function CourseWeeks({ week, save, small }: { week: number; save: (week: number) => Promise<unknown> | void; small?: boolean }) {
  return (
    <select
      value={week}
      onChange={(e) => void save(Number(e.target.value))}
      aria-label="Arduino course: weeks open"
      title="🤖 My Arduino course: how many weeks the students can open. Hidden = they do not see the course"
      className={small ? `rounded-full px-2 py-0.5 text-xs ring-1 ${week ? 'bg-orange-100 text-orange-900 ring-orange-300' : 'bg-white ring-slate-200'}` : `${btnSoft} ${week ? '!bg-orange-100 !text-orange-900' : ''}`}
    >
      <option value={0}>🤖 {small ? 'hidden' : 'Arduino course: Hidden'}</option>
      {Array.from({ length: 32 }, (_, i) => i + 1).map((n) => (
        <option key={n} value={n}>
          🤖 {small ? `week ${n}` : `Arduino course: ${n === 1 ? 'week 1' : n === 32 ? 'all 32 weeks' : `weeks 1 to ${n}`}`}
        </option>
      ))}
    </select>
  )
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        })
      }}
      className={btnSoft}
    >
      {done ? '✓ Copied' : `📋 ${label}`}
    </button>
  )
}

export const Code = ({ code }: { code: string }) => <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-base font-extrabold tracking-wider text-slate-800">{code}</span>

// login box for teachers and schools
export function LoginBox({ title, hint, onLogin, below }: { title: string; hint: string; onLogin: (email: string, password: string) => Promise<string | null>; below?: ReactNode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(await onLogin(email, password))
    setBusy(false)
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-xl font-extrabold text-slate-800">{title}</h2>
      <p className="text-sm font-semibold text-slate-500">{hint}</p>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" autoComplete="username" className={input} />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" autoComplete="current-password" className={input} />
      {error && <Message kind="error">{error}</Message>}
      <button disabled={busy || !email || !password} className={`${btnMain} w-full py-2.5`}>
        {busy ? 'Opening…' : 'Log in'}
      </button>
      {below}
    </form>
  )
}

export function ChangePassword({ save }: { save: (old: string, pw: string) => Promise<Answer<{ ok: true }>> }) {
  const [open, setOpen] = useState(false)
  const [old, setOld] = useState('')
  const [pw, setPw] = useState('')
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className={btnSoft}>
        🔑 Change password
      </button>
    )
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        const res = await save(old, pw)
        setNote(res.ok ? { ok: true, text: 'Password changed ✓' } : { ok: false, text: res.error })
        if (res.ok) {
          setOld('')
          setPw('')
        }
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input type="password" value={old} onChange={(e) => setOld(e.target.value)} placeholder="old password" autoComplete="current-password" className={`${input} w-40`} />
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="new (8 or more)" autoComplete="new-password" className={`${input} w-40`} />
      <button className={btnMain}>Save</button>
      <button type="button" onClick={() => setOpen(false)} className={btnSoft}>
        Cancel
      </button>
      {note && <span className={`text-sm font-bold ${note.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{note.text}</span>}
    </form>
  )
}

// ---------- students and their progress ----------

// this many logins on another device in one day: maybe friends share one password
const SHARED = 4

export function StudentsTable({
  students,
  classes,
  now,
  showTeacher,
  showBook,
  onOpen,
  onGrade,
  onRemove,
  onPassword,
}: {
  students: Student[]
  classes: StaffClass[]
  now: number
  showTeacher?: boolean
  showBook?: boolean // the owner opened 📖 My school book for this school
  onOpen?: (s: Student) => void // show what this student finished
  onGrade?: (s: Student, grade: string) => void // change the class this student studies in
  onRemove?: (s: Student) => void
  onPassword?: (s: Student) => void // give this student a new password
}) {
  const [cls, setCls] = useState('')
  const [search, setSearch] = useState('')
  const className = (code: string) => classes.find((c) => c.code === code)?.name ?? code
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return students.filter((s) => (!cls || s.class_code === cls) && (!q || s.username.toLowerCase().includes(q)))
  }, [students, cls, search])
  const active = shown.filter((s) => now - s.last_seen_at < 7 * DAY).length

  return (
    <Card
      title={`👧🧒 Students (${shown.length})`}
      right={
        <>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 name" className={`${input} w-36`} />
          <select value={cls} onChange={(e) => setCls(e.target.value)} className={`${input} w-auto`}>
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
        </>
      }
    >
      <p className="mb-2 text-sm font-semibold text-slate-500">{active} played in the last 7 days.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>
              {['Student', 'Class', ...(showTeacher ? ['Teacher'] : []), 'Studies in', 'Age', 'Progress', ...(showBook ? ['Book'] : []), 'This week', 'Last played', ''].map((h) => (
                <th key={h} className="whitespace-nowrap px-2 py-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => {
              const pct = s.total ? Math.round((s.done / s.total) * 100) : 0
              return (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="whitespace-nowrap px-2 py-2 font-extrabold text-slate-800">
                    {onOpen ? (
                      <button onClick={() => onOpen(s)} title="See what they finished" className="text-sky-700 underline">
                        {s.avatar} {s.username}
                      </button>
                    ) : (
                      <>
                        {s.avatar} {s.username}
                      </>
                    )}
                    {s.switches_today >= SHARED && (
                      <span title="This login moved to another device many times today. Is the password shared? Tap 🔑 for a new one." className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">
                        ⚠️ {s.switches_today} devices today
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">{className(s.class_code)}</td>
                  {showTeacher && <td className="whitespace-nowrap px-2 py-2">{s.teacher}</td>}
                  <td className="whitespace-nowrap px-2 py-2">
                    {onGrade ? (
                      <select
                        aria-label={`The class ${s.username} studies in`}
                        value={s.grade ?? ''}
                        onChange={(e) => onGrade(s, e.target.value)}
                        className="rounded-lg bg-white px-2 py-1 font-semibold ring-1 ring-slate-200"
                      >
                        <option value="" disabled>
                          not picked
                        </option>
                        {GRADES.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                    ) : (
                      (s.grade ?? '—')
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">{ageLabel(s.age)}</td>
                  <td className="min-w-36 px-2 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 rounded-full bg-slate-100">
                        <div className="h-2.5 rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="whitespace-nowrap text-xs font-bold text-slate-600">
                        {s.done}
                        {s.total ? `/${s.total}` : ''}
                      </span>
                    </div>
                  </td>
                  {showBook && <td className="whitespace-nowrap px-2 py-2 font-bold" title="Stars in My school book">{s.game_stars ? `📖 ${s.game_stars}` : '—'}</td>}
                  <td className="px-2 py-2 font-bold">{s.done_this_week ? `⭐ ${s.done_this_week}` : '—'}</td>
                  <td className="whitespace-nowrap px-2 py-2">{when(s.last_seen_at, now)}</td>
                  <td className="whitespace-nowrap px-2 py-2">
                    {onPassword && (
                      <button onClick={() => onPassword(s)} title="Give a new password (logs out every device)" className="rounded-full px-2 py-1 hover:bg-sky-50">
                        🔑
                      </button>
                    )}
                    {onRemove && (
                      <button onClick={() => onRemove(s)} title="Take out of the class" className="rounded-full px-2 py-1 hover:bg-rose-50">
                        ✖️
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {!shown.length && (
              <tr>
                <td colSpan={9} className="px-2 py-6 text-center font-semibold text-slate-400">
                  No students yet. Give the class code to your students: they type it when they make their account (or later in ⚙️ My account).
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

// ---------- approving and looking after teachers (school page and owner page) ----------

// "Done" box: the message to pass on, with Copy and "send from my email" buttons (the person presses Send themselves)
export function PassOn({ note, who, onClose }: { note: PassOnNote; who: string; onClose: () => void }) {
  return (
    <Message kind="good" onClose={onClose}>
      <p className="mb-2">
        ✅ Done. Send this to {who}
        {note.to ? (
          <>
            {' '}
            at <b>{note.to}</b>
          </>
        ) : null}
        . The password is shown only now:
      </p>
      <pre className="mb-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-sm text-slate-800 ring-1 ring-emerald-200">{note.text}</pre>
      <div className="flex flex-wrap gap-2">
        {note.to && (
          <>
            <a href={gmailLink(note)} target="_blank" rel="noreferrer" className={btnMain}>
              📧 Send with Gmail
            </a>
            <a href={mailtoLink(note)} className={btnSoft}>
              ✉️ Email app
            </a>
          </>
        )}
        <CopyButton text={note.text} label="Copy message" />
      </div>
      {note.to && <p className="mt-2 text-xs font-semibold text-emerald-800">It opens a ready email from your own email account. Check it, then press Send.</p>}
    </Message>
  )
}

const teacherNote = (a: { email: string; password: string; code?: string }): PassOnNote => ({ text: teacherWelcome(a), to: a.email, subject: 'Your Circuit Kids teacher account' })

export function TeacherManager({
  api,
  teachers,
  classes,
  now,
  reload,
  schools,
  courseOpen,
  onOpen,
  onSees,
}: {
  api: ManageApi
  teachers: StaffTeacher[]
  classes: StaffClass[]
  now: number
  reload: () => void
  schools?: { id: string; name: string }[] // owner page: pick the school when adding a teacher
  courseOpen: (t: StaffTeacher) => boolean // 🤖 did the owner open an Arduino course for this teacher's school?
  onOpen?: (t: StaffTeacher) => void // school page: see this teacher's classes and students
  onSees?: (t: StaffTeacher) => void // owner page: tick what this teacher sees
}) {
  const [passOn, setPassOn] = useState<PassOnNote | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', className: '', schoolId: '' })

  const pending = teachers.filter((t) => t.status === 'pending')
  const others = teachers.filter((t) => t.status !== 'pending')

  const run = async <T,>(p: Promise<Answer<T>>, done?: (data: T) => void) => {
    setError(null)
    const res = await p
    if (!res.ok) return setError(res.error)
    done?.(res.data)
    reload()
  }
  const approve = (t: StaffTeacher) => {
    const className = prompt(`Approve ${t.name}. Name of their first class (e.g. "Class 4B"):`, 'My class')
    if (className === null) return
    void run(api.approve(t.id, className), (a: Approved) => setPassOn(teacherNote(a)))
  }

  return (
    <div className="space-y-4">
      {passOn && <PassOn note={passOn} who="the teacher" onClose={() => setPassOn(null)} />}
      {error && (
        <Message kind="error" onClose={() => setError(null)}>
          {error}
        </Message>
      )}

      <Card title={`🙋 Teacher requests waiting (${pending.length})`}>
        {pending.length ? (
          <div className="space-y-2">
            {pending.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
                <div className="mr-auto">
                  <p className="font-extrabold text-slate-800">
                    {t.name} <span className="font-semibold text-slate-500">· {t.email}</span>
                  </p>
                  <p className="text-sm font-semibold text-slate-600">
                    {schools ? `${t.school} · ` : ''}asked {when(t.created_at, now)}
                    {t.phone ? ` · 📞 ${t.phone}` : ''}
                  </p>
                  {t.message && <p className="mt-1 text-sm italic text-slate-600">“{t.message}”</p>}
                </div>
                <button onClick={() => approve(t)} className={`${btn} bg-green-600 text-white hover:bg-green-500`}>
                  ✅ Approve
                </button>
                <button
                  onClick={() => confirm(`Say no to ${t.name}'s request?`) && void run(api.teacherDelete(t.id))}
                  className={btnDanger}
                >
                  ✖️ No
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm font-semibold text-slate-500">No requests right now. Teachers ask on the teacher page with your school code.</p>
        )}
      </Card>

      <Card
        title={`👩‍🏫 Teachers (${others.length})`}
        right={
          <button onClick={() => setAdding(!adding)} className={btnSoft}>
            ➕ Add a teacher
          </button>
        }
      >
        {adding && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void run(api.addTeacher({ ...form, schoolId: form.schoolId || undefined }), (a) => {
                setPassOn(teacherNote(a))
                setAdding(false)
                setForm({ name: '', email: '', className: '', schoolId: '' })
              })
            }}
            className="mb-4 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-4"
          >
            {schools && (
              <select value={form.schoolId} onChange={(e) => setForm({ ...form, schoolId: e.target.value })} className={input}>
                <option value="">Pick the school…</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="teacher's name" className={input} />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="teacher's email" className={input} />
            <input value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="first class, e.g. Class 4B" className={input} />
            <button className={btnMain}>Make account</button>
          </form>
        )}
        <div className="space-y-3">
          {others.map((t) => {
            const theirs = classes.filter((c) => c.teacher_id === t.id)
            const used = theirs.reduce((n, c) => n + c.students, 0)
            return (
              <div key={t.id} className={`rounded-xl p-3 ring-1 ${t.status === 'off' ? 'bg-slate-50 opacity-70 ring-slate-200' : 'ring-slate-200'}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="mr-auto">
                    <p className="font-extrabold text-slate-800">
                      {t.name} {t.status === 'off' && <span className="text-sm text-rose-600">(switched off)</span>}
                    </p>
                    <p className="text-sm font-semibold text-slate-500">
                      {schools ? `${t.school} · ` : ''}
                      {t.email} · last in {when(t.last_seen_at, now)}
                    </p>
                    <p className="text-sm font-semibold text-slate-500">
                      <Seats used={used} seats={t.seats} />
                    </p>
                  </div>
                  {onOpen && (
                    <button onClick={() => onOpen(t)} className={btnMain}>
                      📊 Classes & students
                    </button>
                  )}
                  {onSees && (
                    <button onClick={() => onSees(t)} className={btnMain}>
                      👁️ What this teacher sees
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const n = askSeats(t.name, t.seats)
                      if (n !== null) void run(api.teacherSeats(t.id, n))
                    }}
                    className={btnSoft}
                  >
                    🎟️ Logins
                  </button>
                  <button
                    onClick={() => confirm(`Make a new password for ${t.name}? The old one stops working.`) && void run(api.teacherPassword(t.id), (a) => setPassOn(teacherNote(a)))}
                    className={btnSoft}
                  >
                    🔑 New password
                  </button>
                  <button
                    onClick={() => {
                      const name = prompt(`New class for ${t.name} (e.g. "Class 5A"):`)
                      if (name) void run(api.teacherClass(t.id, name), (r) => setPassOn({ text: `New Circuit Kids class "${name}" for ${t.name}.\nClass code for students: ${r.code}\n(Students type it when they make their account, or later in ⚙️ My account.)`, to: t.email, subject: `New Circuit Kids class code: ${name}` }))
                    }}
                    className={btnSoft}
                  >
                    ➕ Class
                  </button>
                  <button onClick={() => void run(api.teacherOn(t.id, t.status === 'off'))} className={btnSoft}>
                    {t.status === 'off' ? '▶️ Switch on' : '⏸️ Switch off'}
                  </button>
                  <button
                    onClick={() => confirm(`Delete ${t.name}? Their classes are removed; students keep their accounts and stars.`) && void run(api.teacherDelete(t.id))}
                    className={btnDanger}
                  >
                    🗑️
                  </button>
                </div>
                {theirs.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {theirs.map((c) => (
                      <span key={c.code} className={`flex items-center gap-2 rounded-full py-1 pl-3 pr-1 text-sm font-bold ring-1 ${c.active ? 'bg-sky-50 ring-sky-200' : 'bg-slate-100 text-slate-400 ring-slate-200'}`}>
                        {c.name} · <span className="font-mono">{c.code}</span> · {c.students} 👧
                        <button onClick={() => void run(api.classOn(c.code, !c.active))} title={c.active ? 'Stop new students joining' : 'Open again'} className="rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-slate-200">
                          {c.active ? 'close' : 'open'}
                        </button>
                        {courseOpen(t) && <CourseWeeks small week={c.course_week} save={(week) => run(api.classCourse(c.code, week))} />}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          {!others.length && <p className="text-sm font-semibold text-slate-500">No teachers yet.</p>}
        </div>
      </Card>
    </div>
  )
}

// ---------- school logo: show, upload (shrunk on this device), remove ----------

export function LogoPicker({ logo, onSave, small }: { logo: string | null; onSave: (data: string | null) => Promise<string | null>; small?: boolean }) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const box = small ? 'h-12 w-12' : 'h-20 w-20'
  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      setError(await onSave(await shrinkLogo(file)))
    } catch (e) {
      setError((e as Error).message)
    }
    setBusy(false)
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`flex ${box} shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200`}>
        {logo ? <img src={logo} alt="School logo" className="h-full w-full object-contain" /> : <span className="text-2xl opacity-40">🏫</span>}
      </span>
      <label className={`${btnSoft} cursor-pointer`}>
        {busy ? 'Uploading…' : logo ? '🖼️ Change logo' : '🖼️ Add logo'}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
      </label>
      {logo && !small && (
        <button onClick={async () => confirm('Remove the logo?') && setError(await onSave(null))} className={btnSoft}>
          Remove
        </button>
      )}
      {error && <span className="text-sm font-bold text-rose-700">{error}</span>}
    </div>
  )
}
