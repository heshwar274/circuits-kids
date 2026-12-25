import { useCallback, useEffect, useState } from 'react'
import type { Access } from '../access'
import { OwnerAccess } from '../cloud'
import type { AccessCode, AdminPlayer, Answer } from '../cloud'
import { accessText } from '../accessText'
import { AccessFields, AccessPopup } from './AccessPicker'
import { Card, Code, CopyButton, Message, Popup, btnDanger, btnMain, btnSoft, input } from './staff'

// ======================================================================
// 🔑 Owner only (inside /admin): codes that open only what the owner ticks, and the list for people without a code.
// ======================================================================

type Form = { code?: string; name: string; max: string; endsOn: string; access: Access }

function CodeForm({ start, save, onClose }: { start: Form; save: (f: Form) => Promise<string | null>; onClose: () => void }) {
  const [form, setForm] = useState(start)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <Popup title={start.code ? `✏️ ${start.name} (${start.code})` : '➕ New access code'} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          const err = await save(form)
          setBusy(false)
          if (err) setError(err)
          else onClose()
        }}
      >
        <div className="mb-3 grid gap-2 sm:grid-cols-3">
          <label className="text-sm font-bold text-slate-600">
            Name
            <input autoFocus value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Summer camp" className={input} />
          </label>
          <label className="text-sm font-bold text-slate-600">
            Most students (empty = no limit)
            <input type="number" min={1} value={form.max} onChange={(e) => setForm({ ...form, max: e.target.value })} className={input} />
          </label>
          <label className="text-sm font-bold text-slate-600">
            Last day (empty = no end)
            <input type="date" value={form.endsOn} onChange={(e) => setForm({ ...form, endsOn: e.target.value })} className={input} />
          </label>
        </div>
        <AccessFields value={form.access} onChange={(access) => setForm({ ...form, access })} name="access-code" />
        {error && (
          <div className="mt-3">
            <Message kind="error">{error}</Message>
          </div>
        )}
        <div className="sticky bottom-0 mt-3 flex gap-2 bg-white py-2">
          <button disabled={busy} className={btnMain}>
            {busy ? 'Saving…' : start.code ? 'Save' : 'Make the code'}
          </button>
          <button type="button" onClick={onClose} className={btnSoft}>
            Cancel
          </button>
        </div>
      </form>
    </Popup>
  )
}

export default function AdminAccess({ adminKey, players, onPlayers }: { adminKey: string; players: AdminPlayer[]; onPlayers: () => void }) {
  const [data, setData] = useState<{ noCode: Access; codes: AccessCode[] } | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [noCode, setNoCode] = useState(false)
  const [people, setPeople] = useState<string | null>(null) // the code whose students are shown
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)

  const show = useCallback((res: Answer<{ noCode: Access; codes: AccessCode[] }>) => (res.ok ? setData(res.data) : setNote({ ok: false, text: res.error })), [])
  const load = useCallback(async () => show(await OwnerAccess.list(adminKey)), [adminKey, show])
  useEffect(() => {
    let alive = true
    void OwnerAccess.list(adminKey).then((res) => alive && show(res))
    return () => {
      alive = false
    }
  }, [adminKey, show])

  const act = async (p: Promise<Answer<unknown>>, done: string): Promise<string | null> => {
    const res = await p
    if (!res.ok) {
      setNote({ ok: false, text: res.error })
      return res.error
    }
    setNote({ ok: true, text: done })
    await load()
    return null
  }

  if (!data) return note ? <Message kind="error">{note.text}</Message> : <p className="font-bold text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      {note && (
        <Message kind={note.ok ? 'good' : 'error'} onClose={() => setNote(null)}>
          {note.text}
        </Message>
      )}

      <Card
        title="👤 No code"
        right={
          <button onClick={() => setNoCode(true)} className={btnMain}>
            ✏️ Change
          </button>
        }
      >
        <p className="font-extrabold text-slate-700">{accessText(data.noCode)}</p>
        <p className="text-sm font-semibold text-slate-500">What guests and students without a code can open. Everything else shows its name with a 🔒.</p>
      </Card>

      <Card
        title={`🔑 Access codes (${data.codes.length})`}
        right={
          <button onClick={() => setForm({ name: '', max: '', endsOn: '', access: [] })} className={btnMain}>
            ➕ New code
          </button>
        }
      >
        <p className="mb-3 text-sm font-semibold text-slate-500">A student types the code when making an account, or later in ⚙️ My account. For a school, use 🏫 Schools & teachers → 🔑 Access.</p>
        <div className="space-y-2">
          {data.codes.map((c) => {
            const kids = players.filter((p) => p.access_code === c.code)
            return (
              <div key={c.code} className={`flex flex-wrap items-center gap-2 rounded-xl p-3 ring-1 ring-slate-200 ${c.works ? '' : 'bg-slate-50'}`}>
                <div className="mr-auto">
                  <p className="font-extrabold text-slate-800">
                    {c.name} <Code code={c.code} /> {!c.active ? <span className="text-sm text-rose-700">(switched off)</span> : !c.works && <span className="text-sm text-rose-700">(end date is over)</span>}
                  </p>
                  <p className="text-sm font-semibold text-slate-600">{accessText(c.access)}</p>
                  <p className="text-sm font-semibold text-slate-500">
                    👧 {c.students}
                    {c.max_students !== null && ` of ${c.max_students}`} students{c.ends_on && ` · last day ${c.ends_on}`}
                  </p>
                </div>
                <CopyButton text={c.code} />
                <button onClick={() => setForm({ code: c.code, name: c.name, max: c.max_students === null ? '' : String(c.max_students), endsOn: c.ends_on ?? '', access: c.access })} className={btnSoft}>
                  ✏️ Edit
                </button>
                <button
                  onClick={() => {
                    if (people !== c.code) onPlayers()
                    setPeople(people === c.code ? null : c.code)
                  }}
                  aria-expanded={people === c.code}
                  className={btnSoft}
                >
                  👧 Students
                </button>
                <button onClick={() => void act(OwnerAccess.setOn(adminKey, c.code, !c.active), c.active ? `${c.name} is off: its students now see the "No code" list.` : `${c.name} is on.`)} className={btnSoft}>
                  {c.active ? '⏸️ Switch off' : '▶️ Switch on'}
                </button>
                <button
                  onClick={() => confirm(`Delete the code "${c.name}"? Its ${c.students} students keep their accounts and stars, and see only the "No code" list.`) && void act(OwnerAccess.remove(adminKey, c.code), `${c.name} was deleted.`)}
                  aria-label={`Delete ${c.name}`}
                  className={btnDanger}
                >
                  🗑️
                </button>
                {people === c.code && (
                  <ul className="w-full space-y-1 border-t border-slate-200 pt-2">
                    {kids.map((p) => (
                      <li key={p.id} className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <span className="mr-auto">
                          {p.avatar} {p.username} {p.grade && `· ${p.grade}`} · ⭐ {p.done}
                        </span>
                        <button
                          onClick={async () => {
                            if (!confirm(`Take ${p.username} out of "${c.name}"?`)) return
                            await act(OwnerAccess.takeOut(adminKey, p.id), `${p.username} is out of ${c.name}.`)
                            onPlayers()
                          }}
                          className={btnSoft}
                        >
                          Take out
                        </button>
                      </li>
                    ))}
                    {!kids.length && <li className="text-sm font-semibold text-slate-500">Nobody uses this code yet.</li>}
                  </ul>
                )}
              </div>
            )
          })}
          {!data.codes.length && <p className="text-sm font-semibold text-slate-500">No codes yet.</p>}
        </div>
      </Card>

      {noCode && (
        <AccessPopup
          title="👤 No code"
          about="What guests and students without a code can open. It changes the next time they come to the Home page."
          access={data.noCode}
          save={(a) => act(OwnerAccess.setNoCode(adminKey, a), 'Saved: the "No code" list is changed.')}
          onClose={() => setNoCode(false)}
        />
      )}
      {form && (
        <CodeForm
          start={form}
          onClose={() => setForm(null)}
          save={async (f) => {
            const res = await OwnerAccess.save(adminKey, f)
            if (!res.ok) return res.error
            setNote({ ok: true, text: f.code ? `Saved: ${f.name} is changed.` : `New code for ${f.name}: ${res.data.code}` })
            await load()
            return null
          }}
        />
      )}
    </div>
  )
}
