import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { emailProblem, passwordProblem, useAuth } from '../auth'
import { Cloud } from '../cloud'
import ClassPicker from './ClassPicker'
import { RemindSwitch } from './RemindMe'

// ======================================================================
// ⚙️ My account: weekly email, change password, delete the account.
// (Opens from the Home screen for a logged-in player.)
// ======================================================================

const inputClass =
  'w-full rounded-2xl border-4 border-sky-200 bg-white px-4 py-2 text-base font-bold text-slate-800 outline-none placeholder:text-slate-300 focus:border-sky-400'
const button = 'rounded-full px-5 py-2 font-extrabold shadow transition active:scale-95 disabled:opacity-60'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border-4 border-sky-100 bg-white p-4">
      <h3 className="mb-3 text-lg font-extrabold text-slate-700">{title}</h3>
      {children}
    </section>
  )
}

const Note = ({ ok, text }: { ok: boolean; text: string }) => (
  <p className={`mt-2 rounded-xl px-3 py-1.5 text-sm font-bold ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{text}</p>
)

function EmailSection() {
  const account = useAuth((s) => s.account)
  const setAccount = useAuth((s) => s.setAccount)
  const [email, setEmail] = useState(account?.email ?? '')
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!account) return <p className="text-sm font-bold text-slate-500">Loading… (needs the internet)</p>

  const save = async (change: { email?: string; weeklyEmail?: boolean }) => {
    if (change.email !== undefined && change.email) {
      const issue = emailProblem(change.email)
      if (issue) return setNote({ ok: false, text: issue })
    }
    setBusy(true)
    const res = await Cloud.setEmail(change)
    setBusy(false)
    if (!res.ok) return setNote({ ok: false, text: res.error })
    setAccount(res.data.account)
    setEmail(res.data.account.email)
    setNote({ ok: true, text: 'Saved ✓' })
  }

  return (
    <>
      <label className="flex cursor-pointer items-center gap-3 font-bold text-slate-700">
        <input
          type="checkbox"
          checked={account.weeklyEmail}
          disabled={busy || !account.email}
          onChange={(e) => void save({ weeklyEmail: e.target.checked })}
          className="h-5 w-5 accent-green-500"
        />
        Send a weekly progress email {account.email ? '' : '(add an email first)'}
      </label>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void save({ email: email.trim().toLowerCase() })
        }}
        className="mt-3 flex gap-2"
      >
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="parent@example.com" maxLength={80} className={inputClass} />
        <button disabled={busy} className={`${button} shrink-0 bg-sky-500 text-white hover:bg-sky-400`}>
          Save
        </button>
      </form>
      {note && <Note {...note} />}
    </>
  )
}

// join a class with the code a teacher gave (only the teacher or the school can take a student out)
function ClassSection() {
  const account = useAuth((s) => s.account)
  const setAccount = useAuth((s) => s.setAccount)
  const [code, setCode] = useState('')
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!account) return <p className="text-sm font-bold text-slate-500">Loading… (needs the internet)</p>

  const save = async (c: string) => {
    setBusy(true)
    const res = await Cloud.setClass(c)
    setBusy(false)
    if (!res.ok) return setNote({ ok: false, text: res.error })
    setAccount(res.data.account)
    setCode('')
    setNote({ ok: true, text: res.data.account.class ? `You joined ${res.data.account.class.name} ✓` : 'Your code works ✓ Look at the Home page.' })
  }

  const cls = account.class
  return (
    <>
      {!cls && account.code && (
        <p className="mb-3 font-bold text-slate-700">
          🔑 {account.code.name} · <span className="font-mono">{account.code.code}</span>
          <span className="block text-sm text-slate-500">{account.code.works ? 'Did you get a new code? Type it here.' : 'This code does not work any more. Please contact the admin.'}</span>
        </p>
      )}
      {cls ? (
        <p className="font-bold text-slate-700">
          🏫 {cls.name} · {cls.teacher} · {cls.school}
          <span className="block text-sm text-slate-500">Your teacher can see your stars and progress, and chooses your lessons. To leave the class, ask your teacher.</span>
        </p>
      ) : (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            void save(code)
          }}
          className="flex gap-2"
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 7))}
            aria-label="Your code"
            placeholder="e.g. ABC-123"
            autoCapitalize="characters"
            className={`${inputClass} font-mono tracking-wider`}
          />
          <button disabled={busy || code.replace(/-/g, '').length !== 6} className={`${button} shrink-0 bg-sky-500 text-white hover:bg-sky-400`}>
            {account.code ? 'Change' : 'Use code'}
          </button>
        </form>
      )}
      {note && <Note {...note} />}
    </>
  )
}

function PasswordSection() {
  const [old, setOld] = useState('')
  const [pw, setPw] = useState('')
  const [repeat, setRepeat] = useState('')
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const issue = passwordProblem(pw)
    if (issue) return setNote({ ok: false, text: issue })
    if (pw !== repeat) return setNote({ ok: false, text: 'The two new passwords are not the same.' })
    setBusy(true)
    const res = await Cloud.changePassword(old, pw)
    setBusy(false)
    if (!res.ok) return setNote({ ok: false, text: res.error })
    setOld('')
    setPw('')
    setRepeat('')
    setNote({ ok: true, text: 'Your password is changed ✓ (other phones and computers will ask you to log in again)' })
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <input type="password" value={old} onChange={(e) => setOld(e.target.value)} placeholder="old password" autoComplete="current-password" className={inputClass} />
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="new password (6 or more)" autoComplete="new-password" className={inputClass} />
      <input type="password" value={repeat} onChange={(e) => setRepeat(e.target.value)} placeholder="new password again" autoComplete="new-password" className={inputClass} />
      <button disabled={busy} className={`${button} bg-sky-500 text-white hover:bg-sky-400`}>
        {busy ? 'Saving…' : 'Change password'}
      </button>
      {note && <Note {...note} />}
    </form>
  )
}

function DeleteSection() {
  const player = useAuth((s) => s.player)
  const accountDeleted = useAuth((s) => s.accountDeleted)
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className={`${button} bg-rose-100 text-rose-700 hover:bg-rose-200`}>
        🗑️ Delete my account
      </button>
    )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const res = await Cloud.deleteAccount(pw)
    setBusy(false)
    if (!res.ok) return setError(res.error)
    accountDeleted()
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl bg-rose-50 p-3">
      <p className="font-bold text-rose-800">
        This deletes <b>{player?.username}</b>, all stars, saved code and the email address, for ever. It cannot be undone. Type the password to be sure:
      </p>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="password" autoComplete="current-password" className={inputClass} />
      {error && <Note ok={false} text={error} />}
      <div className="flex gap-2">
        <button disabled={busy || !pw} className={`${button} bg-rose-600 text-white hover:bg-rose-500`}>
          {busy ? 'Deleting…' : 'Yes, delete for ever'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={`${button} bg-white text-slate-600 hover:bg-slate-100`}>
          Keep my account
        </button>
      </div>
    </form>
  )
}

export default function MyAccount({ onClose }: { onClose: () => void }) {
  const player = useAuth((s) => s.player)
  const syncing = useAuth((s) => s.syncing)
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6" onClick={onClose}>
      <div className="w-full max-w-lg space-y-3 rounded-3xl border-4 border-white bg-sky-50 p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-3xl">{player?.avatar}</span>
          <div className="mr-auto">
            <h2 className="text-2xl font-extrabold text-sky-800">{player?.username}</h2>
            <p className="text-sm font-bold text-slate-500">
              {syncing === 'saved' ? '☁️ Everything is saved' : syncing === 'saving' ? '☁️ Saving…' : '📴 No internet: saved on this device, sent later'}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full bg-white px-3 py-1 text-xl font-extrabold text-slate-500 shadow hover:bg-slate-100">
            ✕
          </button>
        </div>
        <Section title="📧 Weekly email for a grown-up">
          <EmailSection />
        </Section>
        {player && (
          <Section title="🔔 One message a day">
            <RemindSwitch playerId={player.id} />
          </Section>
        )}
        <Section title="🎒 The class I study in">
          <ClassPicker />
        </Section>
        <Section title="🔑 My code">
          <ClassSection />
        </Section>
        <Section title="🔒 Change password">
          <PasswordSection />
        </Section>
        <Section title="🛡️ Privacy">
          <p className="mb-3 text-sm font-bold text-slate-600">
            Read what we save and why:{' '}
            <a href="/privacy" target="_blank" rel="noreferrer" className="text-sky-700 underline">
              privacy page
            </a>
          </p>
          <DeleteSection />
        </Section>
      </div>
    </div>
  )
}
