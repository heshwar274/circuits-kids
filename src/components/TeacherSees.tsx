import { useState } from 'react'
import { TEACHER_PARTS, teacherSees } from '../access'
import type { Access } from '../access'
import type { StaffTeacher } from '../cloud'
import { Message, Popup, btnMain, btnSoft } from './staff'

// ======================================================================
// 👁️ The owner ticks which parts of the teacher page one teacher sees (or all teachers of the school).
// ======================================================================

type Props = {
  teacher: StaffTeacher
  access: Access // what the owner opened for the school
  save: (sees: string[], all: boolean) => Promise<string | null>
  onClose: () => void
}

export default function TeacherSees({ teacher, access, save, onClose }: Props) {
  const [on, setOn] = useState(() => new Set(teacherSees(teacher.sees, access)))
  const [all, setAll] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const tick = (key: string, open: boolean) => {
    const next = new Set(on)
    if (open) next.add(key)
    else next.delete(key)
    setOn(next)
  }
  return (
    <Popup title={`👁️ What ${teacher.name} sees`} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">Tick the parts for the teacher page. Classes and students are always there. The students do not notice a change here.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOn(new Set(TEACHER_PARTS.map((x) => x.key)))} className={btnSoft}>Tick all</button>
        <button type="button" onClick={() => setOn(new Set())} className={btnSoft}>Untick all</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {TEACHER_PARTS.map((x) => (
          <label key={x.key} className="flex cursor-pointer items-start gap-2 rounded-xl p-3 ring-1 ring-slate-200">
            <input type="checkbox" checked={on.has(x.key)} onChange={(e) => tick(x.key, e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-sky-600" />
            <span>
              <span className="block font-extrabold text-slate-800">{x.emoji} {x.name}</span>
              <span className="block text-sm font-semibold text-slate-500">{x.about}</span>
            </span>
          </label>
        ))}
      </div>
      <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl bg-amber-50 p-3 font-extrabold text-slate-800 ring-1 ring-amber-200">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="h-5 w-5 shrink-0 accent-sky-600" />
        Save the same for all teachers of {teacher.school}
      </label>
      {error && (
        <div className="mt-3">
          <Message kind="error">{error}</Message>
        </div>
      )}
      <div className="sticky bottom-0 mt-3 flex gap-2 bg-white py-2">
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            const err = await save([...on], all)
            setBusy(false)
            if (err) setError(err)
            else onClose()
          }}
          className={btnMain}
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button onClick={onClose} className={btnSoft}>Cancel</button>
      </div>
    </Popup>
  )
}
