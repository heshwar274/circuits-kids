import { useState } from 'react'
import { GRADES, useAuth } from '../auth'
import { Cloud } from '../cloud'

// the class a player studies in: picking one saves it in their account
export default function ClassPicker() {
  const account = useAuth((s) => s.account)
  const setAccount = useAuth((s) => s.setAccount)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!account) return <p className="text-sm font-bold text-slate-500">Loading… (needs the internet)</p>

  // in a teacher's class, only the teacher changes it
  if (account.class && account.grade)
    return (
      <p className="font-bold text-slate-700">
        {account.grade}
        <span className="block text-sm text-slate-500">If this is wrong, ask your teacher to change it.</span>
      </p>
    )

  const save = async (grade: string) => {
    setBusy(true)
    const res = await Cloud.setGrade(grade)
    setBusy(false)
    if (!res.ok) return setNote({ ok: false, text: res.error })
    setAccount(res.data.account)
    setNote({ ok: true, text: 'Saved ✓' })
  }

  return (
    <>
      <select
        aria-label="Which class do you study in?"
        value={account.grade ?? ''}
        disabled={busy}
        onChange={(e) => void save(e.target.value)}
        className="w-full rounded-2xl border-4 border-sky-200 bg-white px-4 py-2 text-lg font-bold text-slate-800 outline-none focus:border-sky-400"
      >
        <option value="" disabled>
          Pick your class
        </option>
        {GRADES.map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
      {note && <p className={`mt-2 rounded-xl px-3 py-1.5 text-sm font-bold ${note.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{note.text}</p>}
    </>
  )
}
