import { useCallback, useEffect, useState } from 'react'
import { hasCourse } from '../access'
import type { Access } from '../access'
import { accessText } from '../accessText'
import { AccessFields, AccessPopup } from './AccessPicker'
import TeacherSees from './TeacherSees'
import { OwnerSchools, adminManage } from '../cloud'
import type { SchoolRow, StaffClass, StaffTeacher, TeachMode } from '../cloud'
import { Card, LogoPicker, Message, PassOn, Seats, TeacherManager, btnDanger, btnMain, btnSoft, input } from './staff'
import type { PassOnNote } from '../staffText'
import { shrinkLogo } from '../logo'
import { askBuilds, askSeats, when } from '../staffText'

// ======================================================================
// Owner only (inside /admin): make one account per school, and look after every teacher.
// ======================================================================

const schoolWelcome = (a: { name: string; email: string; password: string; joinCode: string }) =>
  `Your Circuit Kids school account for ${a.name} is ready.\nLog in at ${window.location.origin}/school\nEmail: ${a.email}\nPassword: ${a.password}\nSchool code for your teachers: ${a.joinCode}\n(Teachers ask for an account at ${window.location.origin}/teacher with this code; you approve them on your school page.)`

// how the students of a school learn
const MODES: { id: TeachMode; label: string; about: string }[] = [
  { id: 'teacher', label: '👩‍🏫 Teach by teacher', about: 'The teacher teaches a session in class, then opens its lessons and missions.' },
  { id: 'own', label: '🧒 Own teach', about: 'Students learn by themselves. The teacher chooses which lessons they see.' },
]

export default function AdminSchools({ adminKey }: { adminKey: string }) {
  const [schools, setSchools] = useState<SchoolRow[]>([])
  const [teachers, setTeachers] = useState<StaffTeacher[]>([])
  const [classes, setClasses] = useState<StaffClass[]>([])
  const [error, setError] = useState<string | null>(null)
  const [maxBuilds, setMaxBuilds] = useState<number | null>(null) // 🎨 saved Free Builds per student, for everybody
  const [passOn, setPassOn] = useState<PassOnNote | null>(null)
  const [form, setForm] = useState({ name: '', contactName: '', email: '', seats: '' })
  const [mode, setMode] = useState<TeachMode>('own')
  const [access, setAccess] = useState<Access>(null) // 🔑 what the new school may open
  const [seesFor, setSeesFor] = useState<StaffTeacher | null>(null) // 👁️ what this teacher sees
  const [accessFor, setAccessFor] = useState<SchoolRow | null>(null)
  const [newLogo, setNewLogo] = useState<string | null>(null)
  const [modeNote, setModeNote] = useState<{ id: string; ok: boolean; text: string } | null>(null) // shown in the school's own row
  const [savingMode, setSavingMode] = useState(false)
  const [now] = useState(() => Date.now())

  const load = useCallback(async () => {
    const [s, t] = await Promise.all([OwnerSchools.list(adminKey), OwnerSchools.teachers(adminKey)])
    if (!s.ok) return setError(s.error)
    if (!t.ok) return setError(t.error)
    setSchools(s.data.schools)
    setTeachers(t.data.teachers)
    setClasses(t.data.classes)
    const b = await OwnerSchools.builds(adminKey)
    if (b.ok) setMaxBuilds(b.data.max)
  }, [adminKey])

  useEffect(() => {
    let alive = true
    void OwnerSchools.builds(adminKey).then((b) => alive && b.ok && setMaxBuilds(b.data.max))
    void Promise.all([OwnerSchools.list(adminKey), OwnerSchools.teachers(adminKey)]).then(([s, t]) => {
      if (!alive) return
      if (s.ok) setSchools(s.data.schools)
      if (t.ok) {
        setTeachers(t.data.teachers)
        setClasses(t.data.classes)
      }
      if (!s.ok || !t.ok) setError(!s.ok ? s.error : !t.ok ? t.error : null)
    })
    return () => {
      alive = false
    }
  }, [adminKey])

  const act = async <T,>(p: ReturnType<typeof OwnerSchools.newPassword> | Promise<{ ok: true; data: T } | { ok: false; error: string }>, done?: (d: T) => void) => {
    setError(null)
    const res = (await p) as { ok: true; data: T } | { ok: false; error: string }
    if (!res.ok) return setError(res.error)
    done?.(res.data)
    void load()
  }

  const changeMode = async (s: SchoolRow, to: (typeof MODES)[number]) => {
    if (!confirm(`Change ${s.name} to "${to.label}"? ${to.about} Classes keep the lessons that are open now.`)) return
    setModeNote(null)
    setSavingMode(true)
    const res = await OwnerSchools.setTeachMode(adminKey, s.id, to.id)
    if (res.ok) await load()
    setSavingMode(false)
    setModeNote({ id: s.id, ok: res.ok, text: res.ok ? `Saved: ${s.name} is now ${to.label} ✓` : `Not saved: ${res.error}` })
  }

  return (
    <div className="space-y-4">
      {passOn && <PassOn note={passOn} who="the school" onClose={() => setPassOn(null)} />}
      {error && (
        <Message kind="error" onClose={() => setError(null)}>
          {error}
        </Message>
      )}

      <Card title={`🏫 Schools (${schools.length})`}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void act(OwnerSchools.add(adminKey, { ...form, teachMode: mode, access, logo: newLogo ?? undefined }), (a: { email: string; password: string; joinCode: string }) => {
              setPassOn({ text: schoolWelcome({ ...a, name: form.name }), to: a.email, subject: `Your Circuit Kids school account: ${form.name}` })
              setForm({ name: '', contactName: '', email: '', seats: '' })
              setMode('own')
              setAccess(null)
              setNewLogo(null)
            })
          }}
          className="mb-4 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-5"
        >
          <h3 className="font-extrabold text-slate-800 sm:col-span-5">➕ Make a new school</h3>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="school name" className={input} />
          <input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="contact person" className={input} />
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="school login email" className={input} />
          <input type="number" min={0} value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} placeholder="student logins" title="How many students may join. Empty = no limit" className={input} />
          <button className={btnMain}>➕ Make school account</button>
          <fieldset className="grid gap-2 sm:col-span-5 sm:grid-cols-2">
            <legend className="mb-1 text-sm font-bold text-slate-600">How do the students learn?</legend>
            {MODES.map((m) => (
              <label key={m.id} className={`flex cursor-pointer items-start gap-2 rounded-xl bg-white p-3 ring-2 ${mode === m.id ? 'ring-sky-500' : 'ring-slate-200'}`}>
                <input type="radio" name="teach-mode" checked={mode === m.id} onChange={() => setMode(m.id)} className="mt-1 accent-sky-600" />
                <span>
                  <span className="block font-extrabold text-slate-800">{m.label}</span>
                  <span className="block text-sm font-semibold text-slate-500">{m.about}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className="sm:col-span-5">
            <legend className="mb-1 text-sm font-bold text-slate-600">🔑 What can this school open?</legend>
            <AccessFields value={access} onChange={setAccess} name="school-access" />
          </fieldset>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-600 sm:col-span-5">
            {newLogo ? <img src={newLogo} alt="" className="h-10 w-10 rounded-lg bg-white object-contain ring-1 ring-slate-200" /> : '🖼️'}
            {newLogo ? 'Logo ready (tap to change)' : 'School logo (optional, can be added later)'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                try {
                  setNewLogo(await shrinkLogo(f))
                } catch (err) {
                  setError((err as Error).message)
                }
              }}
            />
          </label>
        </form>

        <p className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
          <span>🎨 Each student can save <b>{maxBuilds ?? '…'}</b> Free Builds.</span>
          <button
            onClick={() => {
              const n = askBuilds(null, maxBuilds, null)
              if (n !== null) void act(OwnerSchools.setBuilds(adminKey, n))
            }}
            className={btnSoft}
          >
            ✏️ Change
          </button>
          <span className="text-slate-500">A school can have its own number (🎨 Builds). Builds saved before stay, also when the number gets smaller.</span>
        </p>

        <div className="space-y-2">
          {schools.map((s) => (
            <div key={s.id} className={`flex flex-wrap items-center gap-2 rounded-xl p-3 ring-1 ${s.status === 'off' ? 'bg-slate-50 opacity-70 ring-slate-200' : 'ring-slate-200'}`}>
              <LogoPicker
                small
                logo={s.logo}
                onSave={async (logo) => {
                  const res = await OwnerSchools.setLogo(adminKey, s.id, logo)
                  if (!res.ok) return res.error
                  void load()
                  return null
                }}
              />
              <div className="mr-auto">
                <p className="font-extrabold text-slate-800">
                  {s.name} {s.status === 'off' && <span className="text-sm text-rose-600">(switched off)</span>}
                </p>
                <p className="text-sm font-semibold text-slate-500">
                  {s.contact_name} · {s.email} · code <span className="font-mono font-bold text-slate-700">{s.join_code}</span> · 👩‍🏫 {s.teachers}
                  {s.waiting ? ` (+${s.waiting} waiting)` : ''} · last in {when(s.last_seen_at, now)}
                </p>
                <p className="text-sm font-semibold text-slate-500">
                  <Seats used={s.students} seats={s.seats} />
                </p>
                <p className="text-sm font-semibold text-slate-600">{accessText(s.access)}</p>
              </div>
              <button onClick={() => setAccessFor(s)} className={btnSoft} title="What the students of this school can open">
                🔑 Access
              </button>
              <button
                onClick={() => {
                  const n = askSeats(s.name, s.seats)
                  if (n !== null) void act(OwnerSchools.setSeats(adminKey, s.id, n))
                }}
                className={btnSoft}
              >
                🎟️ Logins
              </button>
              <button
                onClick={() => {
                  const n = askBuilds(s.name, s.builds_max, maxBuilds)
                  if (n !== null) void act(OwnerSchools.setBuilds(adminKey, n, s.id))
                }}
                className={btnSoft}
                title="How many Free Builds each student of this school can save"
              >
                🎨 Builds: {s.builds_max ?? maxBuilds ?? '…'}
              </button>
              <button
                onClick={() =>
                  confirm(`New password for ${s.name}? The old one stops working.`) &&
                  void act(OwnerSchools.newPassword(adminKey, s.id), (d: { password: string }) =>
                    setPassOn({
                      text: `New password for the ${s.name} school account.\nLog in at ${window.location.origin}/school\nEmail: ${s.email}\nPassword: ${d.password}\n(You can change it after logging in.)`,
                      to: s.email,
                      subject: 'Your new Circuit Kids school password',
                    }),
                  )
                }
                className={btnSoft}
              >
                🔑 New password
              </button>
              <button
                onClick={() =>
                  confirm(`Give ${s.name} a new school code? The old code stops working for new teacher requests (teachers already in keep working).`) &&
                  void act(OwnerSchools.newCode(adminKey, s.id), (d: { joinCode: string }) =>
                    setPassOn({ text: `New Circuit Kids school code for ${s.name}: ${d.joinCode}\nGive it to your teachers: they type it at ${window.location.origin}/teacher when they ask for an account. The old code no longer works.`, to: s.email, subject: 'Your new Circuit Kids school code' }),
                  )
                }
                className={btnSoft}
              >
                🔁 New code
              </button>
              <button onClick={() => void act(OwnerSchools.setOn(adminKey, s.id, s.status === 'off'))} className={btnSoft}>
                {s.status === 'off' ? '▶️ Switch on' : '⏸️ Switch off'}
              </button>
              <button
                onClick={() =>
                  prompt(`Delete ${s.name}, its teachers and classes? Students keep their accounts and stars. Type the school name to confirm:`) === s.name &&
                  void act(OwnerSchools.remove(adminKey, s.id))
                }
                className={btnDanger}
              >
                🗑️
              </button>
              <div className="flex w-full flex-wrap items-center gap-2 border-t border-slate-200 pt-2">
                <span className="text-sm font-bold text-slate-600">How do the students learn?</span>
                {MODES.map((m) => {
                  const on = m.id === s.teach_mode
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={on}
                      disabled={savingMode}
                      title={m.about}
                      onClick={() => !on && void changeMode(s, m)}
                      className={`rounded-xl px-3 py-2 text-sm font-extrabold ring-2 disabled:opacity-60 ${on ? 'bg-sky-600 text-white ring-sky-600' : 'bg-white text-slate-600 ring-slate-200 hover:ring-sky-400'}`}
                    >
                      {m.label}
                      {on && ' ✓'}
                    </button>
                  )
                })}
              </div>
              {modeNote?.id === s.id && (
                <div className="w-full" role="status">
                  <Message kind={modeNote.ok ? 'good' : 'error'} onClose={() => setModeNote(null)}>
                    {modeNote.text}
                  </Message>
                </div>
              )}
            </div>
          ))}
          {!schools.length && <p className="text-sm font-semibold text-slate-500">No schools yet. Make the first one above.</p>}
        </div>
      </Card>

      {accessFor && (
        <AccessPopup
          title={`🔑 Access for ${accessFor.name}`}
          about="Students of this school can open only this. Their teacher chooses lessons inside it. It changes the next time they come to the Home page."
          access={accessFor.access}
          save={async (a) => {
            const res = await OwnerSchools.setAccess(adminKey, accessFor.id, a)
            if (!res.ok) return res.error
            void load()
            return null
          }}
          onClose={() => setAccessFor(null)}
        />
      )}

      {seesFor && (
        <TeacherSees
          teacher={seesFor}
          access={schools.find((s) => s.id === seesFor.school_id)?.access ?? null}
          save={async (sees, all) => {
            const res = await OwnerSchools.setSees(adminKey, seesFor.id, sees, all)
            if (!res.ok) return res.error
            void load()
            return null
          }}
          onClose={() => setSeesFor(null)}
        />
      )}

      <TeacherManager onSees={setSeesFor} api={adminManage(adminKey)} teachers={teachers} classes={classes} now={now} reload={() => void load()} schools={schools.map((s) => ({ id: s.id, name: s.name }))} courseOpen={(t) => hasCourse(schools.find((s) => s.id === t.school_id)?.access)} />
    </div>
  )
}
