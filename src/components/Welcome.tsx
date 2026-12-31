import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import Mascot from './Mascot'
import ThemeButton from './ThemeButton'
import FrontFilm from './FrontFilm'
import { useScreenTheme } from '../theme'
import { AGE_GROUPS, AVATARS, COUNTRIES, EXPERIENCE, GRADES, KnownPlayers, LANGUAGES, ageProblem, consentProblem, emailProblem, gradeProblem, passwordProblem, useAuth, usernameProblem } from '../auth'
import type { SignUpDetails } from '../auth'
import { Cloud } from '../cloud'
import type { ClassInfo } from '../cloud'
import { askAtSignUp } from '../remind'

// ======================================================================
// The front door: log in, make a new account, or play as a guest.
// ======================================================================

type Tab = 'login' | 'register' | 'forgot'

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

// "ABC-123", "abc 123" or "ab12cd" (a plain name like "Sharma" is not a code)
const looksLikeCode = (v: string) => /^[a-z0-9]{3}[- ][a-z0-9]{3}$/i.test(v.trim()) || (/^[a-z0-9]{6}$/i.test(v.trim()) && /\d/.test(v))

export default function Welcome({ onTry }: { onTry: () => void }) {
  const [players] = useState(() => KnownPlayers.list())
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
  const [classCode, setClassCode] = useState('')
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null)
  const [accessName, setAccessName] = useState<string | null>(null) // 🔑 the code is an access code from the owner
  const [classIssue, setClassIssue] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')
  const [forgotStage, setForgotStage] = useState<'ask' | 'code' | 'no-mail'>('ask')
  const { login, register, playAsGuest, resetWithCode } = useAuth()
  const dark = useScreenTheme((s) => s.dark)
  const outWhy = useAuth((s) => s.outWhy)

  // class code from a teacher: checked as soon as all 6 letters are typed
  const typeClassCode = async (v: string) => {
    const typed = v.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 7)
    setClassCode(typed)
    setClassInfo(null)
    setAccessName(null)
    setClassIssue(null)
    if (typed.replace(/-/g, '').length !== 6) return
    const res = await Cloud.findClass(typed)
    if (res.ok) {
      if (res.data.class) setClassInfo(res.data.class)
      else setAccessName(res.data.access.name)
    } else setClassIssue(res.error)
  }

  // a class code typed in the teacher's or the school's box: move it to the right box (or the teacher would never see this student)
  const moveCode = async () => {
    if (classCode) return
    if (looksLikeCode(trainer)) {
      setTrainer('')
      await typeClassCode(trainer)
    } else if (looksLikeCode(school)) {
      setSchool('')
      await typeClassCode(school)
    }
  }

  const switchTab = (t: Tab) => {
    setTab(t)
    setError(null)
    setPassword('')
    setRepeat('')
    setCode('')
    setForgotStage('ask')
  }

  // forgot password: 1) send a code to the grown-up's email  2) type the code + a new password
  const askForCode = async (e: FormEvent) => {
    e.preventDefault()
    if (usernameProblem(username.trim())) return setError('Type your player name first.')
    setBusy(true)
    const res = await Cloud.forgot(username.trim())
    setBusy(false)
    if (!res.ok) return setError(res.error)
    setError(null)
    setForgotStage(res.data.mail ? 'code' : 'no-mail')
  }
  const submitNewPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(code.trim())) return setError('The code has 6 numbers. Look in the email.')
    const issue = passwordProblem(password)
    if (issue) return setError(issue)
    if (password !== repeat) return setError('The two passwords are not the same. Type them again carefully.')
    setBusy(true)
    const err = await resetWithCode(username, code, password)
    setBusy(false)
    setError(err)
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
  const gradeIssue = gradeProblem(grade)
  const consentIssue = consentProblem(consent)
  const same = password.length > 0 && password === repeat
  const submitRegister = async (e: FormEvent) => {
    e.preventDefault()
    if (nameIssue) return setError(nameIssue)
    if (ageIssue) return setError(ageIssue)
    if (gradeIssue) return setError(gradeIssue)
    if (emailIssue) return setError(emailIssue)
    if (pwIssue) return setError(pwIssue)
    if (!same) return setError('The two passwords are not the same. Type them again carefully.')
    if (consentIssue) return setError(consentIssue)
    const misplaced = classCode ? '' : [trainer, school].find(looksLikeCode)
    if (misplaced) {
      await moveCode()
      return setError('That was a class code, so we moved it to the class code box. Check it, then press the button again.')
    }
    setBusy(true)
    const remind = askAtSignUp()
    const err = await register(username, avatar, password, { email, age, consent, grade, experience, language, country, school, trainer, classCode: classInfo ? classInfo.code : classCode })
    const made = useAuth.getState().player
    if (!err && made) remind(made.id)
    setBusy(false)
    setError(err)
  }

  const picked = players.find((p) => p.username.toLowerCase() === username.trim().toLowerCase())

  return (
    <div className={`h-dvh overflow-y-auto bg-gradient-to-b from-sky-200 to-sky-100 px-4 pb-8 pt-16 sm:pt-8 ${dark ? 'screen-dark' : ''}`}>
      <ThemeButton className="fixed right-4 top-4 z-10" />
      <h1 className="text-center text-4xl font-extrabold text-sky-700 sm:text-5xl">Circuit Kids ⚡</h1>
      {/* a phone: the film above the log-in. A wide screen: side by side, so nobody has to scroll to log in */}
      <div className="mx-auto mt-4 grid max-w-xl items-start gap-x-10 lg:max-w-6xl lg:grid-cols-2">
      <div className="lg:sticky lg:top-6"><FrontFilm onTry={onTry} /></div>
      <div className="flex flex-col items-center">

        <div className="mt-4 flex items-end gap-2">
          <Mascot happy={tab === 'register' ? same && !nameIssue : !!picked} />
          <p className="mb-10 max-w-xs rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            {tab === 'forgot'
              ? "No worries! Let's get you a new password."
              : tab === 'login'
              ? picked
                ? `Welcome back, ${picked.username}! Type your password.`
                : "Hi! I'm Volt. Who's playing today?"
              : "Yay, a new inventor! Let's make your account."}
          </p>
        </div>

        {outWhy === 'other-device' && (
          <p role="alert" className="mt-2 w-full rounded-3xl border-4 border-amber-300 bg-amber-50 px-4 py-3 font-bold text-amber-900">
            🔒 Your account was opened on another device, so you were logged out here. One account works on one device at a time. Your work is
            saved. Was that not you? Log in, then change your password in ⚙️ My account, or ask your teacher for a new one.
          </p>
        )}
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
                className={`rounded-full py-2 text-lg font-extrabold transition ${tab === t || (tab === 'forgot' && t === 'login') ? 'bg-sky-500 text-white shadow' : 'text-sky-700 hover:bg-sky-200'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'forgot' ? (
            forgotStage === 'no-mail' ? (
              <div className="space-y-4">
                <p className="rounded-2xl bg-amber-50 px-4 py-3 font-bold text-amber-900">
                  📮 Email codes are not switched on yet. Ask your grown-up to message the Circuit Kids team: they can give you a new password straight away.
                </p>
                <button type="button" onClick={() => switchTab('login')} className="w-full rounded-full bg-sky-500 py-3 text-xl font-extrabold text-white shadow-lg hover:bg-sky-400">
                  ← Back to log in
                </button>
              </div>
            ) : forgotStage === 'ask' ? (
              <form onSubmit={askForCode} className="space-y-4">
                <p className="font-bold text-slate-600">We'll send a 6-number code to the email a grown-up gave when your account was made.</p>
                <Field label="Your player name">
                  <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. SparkyMaya" autoComplete="username" className={inputClass} />
                </Field>
                {error && <p className="rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700">🙈 {error}</p>}
                <button type="submit" disabled={busy} className="w-full rounded-full bg-green-500 py-3 text-xl font-extrabold text-white shadow-lg transition hover:bg-green-400 active:scale-95 disabled:opacity-60">
                  {busy ? 'Sending…' : '📧 Send me a code'}
                </button>
                <button type="button" onClick={() => switchTab('login')} className="w-full text-center text-sm font-extrabold text-sky-600 underline">
                  ← Back to log in
                </button>
              </form>
            ) : (
              <form onSubmit={submitNewPassword} className="space-y-4">
                <p className="font-bold text-slate-600">
                  If <b>{username.trim()}</b> has an email, a code is on its way. Ask your grown-up to look (also in the spam folder).
                </p>
                <Field label="The 6-number code">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="123456"
                    className={`${inputClass} tracking-[0.4em]`}
                  />
                </Field>
                <Field label="New password">
                  <PasswordInput value={password} onChange={setPassword} placeholder="at least 6 characters" autoComplete="new-password" />
                </Field>
                <Field label="Type it again">
                  <PasswordInput value={repeat} onChange={setRepeat} placeholder="the same password" autoComplete="new-password" />
                </Field>
                {error && <p className="rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700">🙈 {error}</p>}
                <button type="submit" disabled={busy} className="w-full rounded-full bg-green-500 py-3 text-xl font-extrabold text-white shadow-lg transition hover:bg-green-400 active:scale-95 disabled:opacity-60">
                  {busy ? 'Saving…' : 'Save my new password ⚡'}
                </button>
                <button type="button" onClick={() => setForgotStage('ask')} className="w-full text-center text-sm font-extrabold text-sky-600 underline">
                  No email? Send the code again
                </button>
              </form>
            )
          ) : tab === 'login' ? (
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
              <button type="button" onClick={() => switchTab('forgot')} className="-mt-2 text-sm font-extrabold text-sky-600 underline">
                Forgot your password?
              </button>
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

              <Field label="How old are you?">
                <select value={age} onChange={(e) => setAge(Number(e.target.value))} className={inputClass}>
                  <option value={0} disabled>
                    Pick how old you are
                  </option>
                  {AGE_GROUPS.map((g) => (
                    <option key={g.from} value={g.from}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Which class do you study in?">
                <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass}>
                  <option value="" disabled>
                    Pick your class
                  </option>
                  {GRADES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>

              <Field label="A grown-up's email (ask a grown-up)">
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

              <div className="space-y-2 rounded-2xl border-4 border-emerald-300 bg-emerald-50 p-3">
                <Field label="🔑 Your code (from your teacher or the admin)">
                  <input
                    value={classCode}
                    onChange={(e) => void typeClassCode(e.target.value)}
                    placeholder="e.g. ABC-123"
                    autoCapitalize="characters"
                    autoComplete="off"
                    className={`${inputClass} font-mono tracking-wider`}
                  />
                </Field>
                {classInfo ? (
                  <p className="text-sm font-bold text-emerald-900">
                    ✓ You will join {classInfo.name} · {classInfo.teacher} · {classInfo.school}. Your teacher will see your stars and progress (not the email), and chooses your lessons.
                  </p>
                ) : accessName ? (
                  <p className="text-sm font-bold text-emerald-900">✓ This code works: {accessName}</p>
                ) : classIssue ? (
                  <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">{classIssue}</p>
                ) : (
                  <p className="text-sm font-bold text-slate-700">{classCode ? 'A code has 6 letters or numbers.' : 'No code? Leave it empty: some lessons stay locked, and no teacher sees you.'}</p>
                )}
              </div>

              <div className="space-y-3 rounded-2xl border-4 border-dashed border-sky-200 p-3">
                <p className="text-sm font-extrabold text-slate-600">
                  More about you <span className="font-bold text-slate-400">(you can skip these)</span>
                </p>
                <div>
                  <p className="mb-2 text-sm font-extrabold text-slate-600">Pick your picture <span className="font-bold text-slate-400">(or keep 🦊)</span></p>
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
                <Field label="Country">
                  <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                    <option value="">Skip</option>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Your language">
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className={inputClass}>
                    {LANGUAGES.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </Field>
                {!classInfo && (
                <>
                <Field label="School name">
                  <input value={school} onChange={(e) => setSchool(e.target.value)} onBlur={() => void moveCode()} placeholder="optional" maxLength={60} className={inputClass} />
                </Field>
                <Field label="Trainer or teacher's name">
                  <input value={trainer} onChange={(e) => setTrainer(e.target.value)} onBlur={() => void moveCode()} placeholder="optional" maxLength={60} className={inputClass} />
                </Field>
                </>
                )}
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-4 border-amber-200 bg-amber-50 p-3">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-green-500" />
                <span className="text-sm font-bold text-amber-900">
                  <span className="font-extrabold">For a grown-up:</span> I am this child’s parent or guardian. I agree they can make an account
                  with the email above, and that Volt sends one small idea to this device every evening at 6 🔔 (your browser asks you
                  too, and you can switch it off any time in ⚙️ My account).{' '}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="font-extrabold text-sky-700 underline">
                    How we keep these details safe
                  </a>
                </span>
              </label>

              <ul className="space-y-0.5 rounded-2xl bg-slate-50 px-4 py-2">
                <Rule ok={!nameIssue}>Name: 3 to 16 letters or numbers, no spaces</Rule>
                <Rule ok={!ageIssue}>Age picked</Rule>
                <Rule ok={!gradeIssue}>Class picked</Rule>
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
          Guests can play what is open for everyone, but stars and code are not saved. With an account you can log in on any phone or computer.
        </p>
        {/* the installed app has no address bar: without these, teachers and schools cannot reach their pages */}
        <nav aria-label="For teachers and schools" className="mt-5 flex flex-wrap justify-center gap-2">
          {[
            ['/teacher', '👩‍🏫 Teacher? Log in here'],
            ['/school', '🏫 School? Log in here'],
          ].map(([to, label]) => (
            <a key={to} href={to} className="rounded-full border-2 border-sky-300 bg-white px-4 py-2 text-sm font-extrabold text-sky-700 shadow-sm transition hover:bg-sky-50">
              {label}
            </a>
          ))}
        </nav>
        <a href="/privacy" target="_blank" rel="noreferrer" className="mt-4 text-xs font-extrabold text-slate-500 underline">
          🛡️ Privacy
        </a>
      </div>
      </div>
    </div>
  )
}
