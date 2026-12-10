import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import Mascot from './Mascot'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { AGES, AVATARS, COUNTRIES, EXPERIENCE, GRADES, LANGUAGES, LocalAccounts, ageProblem, consentProblem, emailProblem, passwordProblem, useAuth, usernameProblem } from '../auth'
import type { SignUpDetails } from '../auth'

// ======================================================================
// The front door: log in, make a new account, or play as a guest.
// ======================================================================

type Tab = 'login' | 'register'

const inputClass =
  'w-full rounded-2xl border-4 border-sky-200 bg-white px-4 py-2.5 text-lg font-bold text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-sky-400'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-extrabold text-slate-600">{label}</span>
      {children}
    </label>
  )
}

function PasswordInput({ value, onChange, placeholder, autoComplete }: { value: string; onChange: (v: string) => void; placeholder: string; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputClass} pr-14`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        title={show ? 'Hide the password' : 'Show the password'}
        aria-label={show ? 'Hide the password' : 'Show the password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2 py-1 text-xl hover:bg-sky-100"
      >
        {show ? '🙈' : '👁️'}
      </button>
    </div>
  )
}

// a little ✓ / ○ checklist line
const Rule = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <li className={`text-sm font-bold ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>
    {ok ? '✓' : '○'} {children}
  </li>
)

export default function Welcome() {
  const players = LocalAccounts.players()
  const [tab, setTab] = useState<Tab>(players.length ? 'login' : 'register')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [email, setEmail] = useState('')
  const [age, setAge] = useState(0)
  const [consent, setConsent] = useState(false)
  const [grade, setGrade] = useState('')
  const [experience, setExperience] = useState<SignUpDetails['experience']>('')
  const [language, setLanguage] = useState(LANGUAGES[0])
  const [country, setCountry] = useState('')
  const [school, setSchool] = useState('')
  const [trainer, setTrainer] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const { login, register, playAsGuest } = useAuth()
  const dark = useScreenTheme((s) => s.dark)

  const switchTab = (t: Tab) => {
    setTab(t)
    setError(null)
    setPassword('')
    setRepeat('')
  }

  const submitLogin = async (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim()) return setError('Type your name first (or tap your picture).')
    setBusy(true)
    const err = await login(username, password)
    setBusy(false)
    setError(err)
  }

  const nameIssue = usernameProblem(username.trim())
  const pwIssue = passwordProblem(password)
  const emailIssue = emailProblem(email.trim())
  const ageIssue = ageProblem(age)
  const consentIssue = consentProblem(consent)
  const same = password.length > 0 && password === repeat
  const submitRegister = async (e: FormEvent) => {
    e.preventDefault()
    if (nameIssue) return setError(nameIssue)
    if (ageIssue) return setError(ageIssue)
    if (emailIssue) return setError(emailIssue)
    if (pwIssue) return setError(pwIssue)
    if (!same) return setError('The two passwords are not the same. Type them again carefully.')
    if (consentIssue) return setError(consentIssue)
    setBusy(true)
    const err = await register(username, avatar, password, { email, age, consent, grade, experience, language, country, school, trainer })
    setBusy(false)
    setError(err)
  }

  const picked = players.find((p) => p.username.toLowerCase() === username.trim().toLowerCase())

  return (
    <div className={`h-dvh overflow-y-auto bg-gradient-to-b from-sky-200 to-sky-100 px-4 pb-8 pt-16 sm:pt-8 ${dark ? 'screen-dark' : ''}`}>
      <ThemeButton className="fixed right-4 top-4 z-10" />
      <div className="mx-auto flex max-w-xl flex-col items-center">
        <h1 className="text-center text-4xl font-extrabold text-sky-700 sm:text-5xl">Circuit Kids ⚡</h1>

        <div className="mt-4 flex items-end gap-2">
          <Mascot happy={tab === 'register' ? same && !nameIssue : !!picked} />
          <p className="mb-10 max-w-xs rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            {tab === 'login'
              ? picked
                ? `Welcome back, ${picked.username}! Type your password.`
                : "Hi! I'm Volt. Who's playing today?"
              : "Yay, a new inventor! Let's make your account."}
          </p>
        </div>

        <div className="mt-2 w-full rounded-3xl border-4 border-white bg-white/80 p-5 shadow-xl">
          {/* tabs */}
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-full bg-sky-100 p-1">
            {(
              [
                ['login', '🔑 Log in'],
                ['register', '✨ New player'],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className={`rounded-full py-2 text-lg font-extrabold transition ${tab === t ? 'bg-sky-500 text-white shadow' : 'text-sky-700 hover:bg-sky-200'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'login' ? (
            <form onSubmit={submitLogin} className="space-y-4">
              {players.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-extrabold text-slate-600">Tap your picture:</p>
                  <div className="flex flex-wrap gap-2">
                    {players.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => {
                          setUsername(p.username)
                          setError(null)
                        }}
                        className={`flex flex-col items-center rounded-2xl border-4 px-3 py-2 transition hover:-translate-y-0.5 ${
                          picked?.id === p.id ? 'border-sky-400 bg-sky-100' : 'border-transparent bg-slate-50'
                        }`}
                      >
                        <span className="text-4xl">{p.avatar}</span>
                        <span className="text-sm font-extrabold text-slate-700">{p.username}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <Field label="Your name">
                <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. SparkyMaya" autoComplete="username" className={inputClass} />
              </Field>
              <Field label="Password">
                <PasswordInput value={password} onChange={setPassword} placeholder="your secret password" autoComplete="current-password" />
              </Field>
              {error && <p className="rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700">🙈 {error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-green-500 py-3 text-xl font-extrabold text-white shadow-lg transition hover:bg-green-400 active:scale-95 disabled:opacity-60"
              >
                {busy ? 'Checking…' : "Let's go! ⚡"}
              </button>
              <p className="text-center text-sm font-bold text-slate-500">
                New here?{' '}
                <button type="button" onClick={() => switchTab('register')} className="font-extrabold text-sky-600 underline">
                  Make an account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={submitRegister} className="space-y-4">
              <Field label="Pick a name (no real full names, please!)">
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. SparkyMaya"
                  autoComplete="username"
                  maxLength={16}
                  className={inputClass}
                />
              </Field>

              <div>
                <p className="mb-2 text-sm font-extrabold text-slate-600">Pick your picture</p>
                <div className="grid grid-cols-8 gap-1.5">
                  {AVATARS.map((a) => (
                    <button
                      type="button"
                      key={a}
                      onClick={() => setAvatar(a)}
                      aria-label={`Picture ${a}`}
                      className={`flex aspect-square items-center justify-center rounded-2xl border-4 text-2xl transition hover:scale-110 ${
                        avatar === a ? 'border-sky-400 bg-sky-100 scale-110' : 'border-transparent bg-slate-50'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="How old are you?">
                <select value={age} onChange={(e) => setAge(Number(e.target.value))} className={inputClass}>
                  <option value={0} disabled>
                    Pick your age
                  </option>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a === AGES[AGES.length - 1] ? `${a} or older` : `${a} years`}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Email for your weekly report (ask a grown-up)">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. parent@example.com"
                  autoComplete="email"
                  maxLength={80}
                  className={inputClass}
                />
              </Field>

              <Field label="Make a password">
                <PasswordInput value={password} onChange={setPassword} placeholder="at least 6 characters" autoComplete="new-password" />
              </Field>
              <Field label="Type it again">
                <PasswordInput value={repeat} onChange={setRepeat} placeholder="the same password" autoComplete="new-password" />
              </Field>

              <div className="space-y-3 rounded-2xl border-4 border-dashed border-sky-200 p-3">
                <p className="text-sm font-extrabold text-slate-600">
                  More about you <span className="font-bold text-slate-400">(you can skip these)</span>
                </p>
                <div>
                  <p className="mb-1 text-sm font-extrabold text-slate-600">Have you made circuits before?</p>
                  <div className="grid grid-cols-3 gap-2">
                    {EXPERIENCE.map((x) => (
                      <button
                        type="button"
                        key={x.id}
                        onClick={() => setExperience(experience === x.id ? '' : x.id)}
                        className={`rounded-2xl border-4 py-2 font-extrabold transition ${
                          experience === x.id ? 'border-sky-400 bg-sky-100 text-sky-800' : 'border-sky-100 bg-white text-slate-600 hover:border-sky-200'
                        }`}
                      >
                        {x.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Your class">
                    <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass}>
                      <option value="">Skip</option>
                      {GRADES.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Country">
                    <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                      <option value="">Skip</option>
                      {COUNTRIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Language for the weekly email">
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className={inputClass}>
                    {LANGUAGES.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </Field>
                <Field label="School name">
                  <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="optional" maxLength={60} className={inputClass} />
                </Field>
                <Field label="Trainer or teacher's name">
                  <input value={trainer} onChange={(e) => setTrainer(e.target.value)} placeholder="optional" maxLength={60} className={inputClass} />
                </Field>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-4 border-amber-200 bg-amber-50 p-3">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-green-500" />
                <span className="text-sm font-bold text-amber-900">
                  <span className="font-extrabold">For a grown-up:</span> I am this child’s parent or guardian. I agree they can make an account, and I am happy to get a
                  weekly progress email at the address above. (You can stop the emails at any time.)
                </span>
              </label>

              <ul className="space-y-0.5 rounded-2xl bg-slate-50 px-4 py-2">
                <Rule ok={!nameIssue}>Name: 3 to 16 letters or numbers, no spaces</Rule>
                <Rule ok={!ageIssue}>Age picked</Rule>
                <Rule ok={!emailIssue}>Email looks like name@example.com</Rule>
                <Rule ok={!pwIssue}>Password: 6 characters or more</Rule>
                <Rule ok={same}>Both passwords match</Rule>
                <Rule ok={!consentIssue}>A grown-up ticked the box</Rule>
              </ul>

              {error && <p className="rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700">🙈 {error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-green-500 py-3 text-xl font-extrabold text-white shadow-lg transition hover:bg-green-400 active:scale-95 disabled:opacity-60"
              >
                {busy ? 'Making your account…' : `Create my account ${avatar}`}
              </button>
              <p className="text-center text-xs font-bold text-slate-500">Tip: ask a grown-up to help you remember your password.</p>
            </form>
          )}
        </div>

        <button
          onClick={playAsGuest}
          className="mt-5 rounded-full border-4 border-white bg-white/70 px-6 py-2 font-extrabold text-slate-600 shadow transition hover:bg-white"
        >
          🎒 Just play as a guest
        </button>
        <p className="mt-2 max-w-sm text-center text-xs font-bold text-slate-500">
          Guests can play everything, but stars and code are not saved. Accounts are saved on this computer only.
        </p>
      </div>
    </div>
  )
}
