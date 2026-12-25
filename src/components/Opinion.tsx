import { useEffect, useState } from 'react'
import { Cloud } from '../cloud'

// 💬 While My school book is being tested: what does the student think of this chapter? The owner reads it in /admin.
const FACES = [[3, '👍', 'I like it'], [2, '😐', 'It is okay'], [1, '👎', 'I do not like it']] as const
const LEVELS = [[1, 'Too easy'], [2, 'Good'], [3, 'Too hard']] as const

export default function Opinion({ id }: { id: string }) {
  const [face, setFace] = useState(0)
  const [level, setLevel] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [state, setState] = useState<'' | 'sending' | 'sent'>('')
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    void Cloud.opinions().then((res) => {
      const mine = res.ok && res.data.opinions.find((o) => o.id === id)
      if (!alive || !mine) return
      setFace((f) => f || mine.face)
      setLevel((l) => l ?? mine.level)
      setText((t) => t || mine.text)
    })
    return () => void (alive = false)
  }, [id])
  const pill = (on: boolean) => `min-h-12 rounded-2xl border-2 px-4 py-2 text-lg font-extrabold active:scale-95 ${on ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`
  const change = (go: () => void) => () => {
    go()
    setState('')
  }
  const send = async () => {
    setState('sending')
    setError('')
    const res = await Cloud.sendOpinion({ id, face, level, text })
    setState(res.ok ? 'sent' : '')
    if (!res.ok) setError(res.error)
  }
  return (
    <section className="rounded-3xl bg-white p-4 shadow sm:p-6">
      <h2 className="text-xl font-extrabold text-sky-800 sm:text-2xl">💬 What do you think of this chapter?</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Do you like it?">
        {FACES.map(([n, emoji, name]) => (
          <button key={n} aria-pressed={face === n} onClick={change(() => setFace(n))} className={pill(face === n)}>{emoji} {name}</button>
        ))}
      </div>
      <p className="mt-4 text-lg font-extrabold text-slate-800">How hard was it?</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3" role="group" aria-label="How hard was it?">
        {LEVELS.map(([n, name]) => (
          <button key={n} aria-pressed={level === n} onClick={change(() => setLevel(n))} className={pill(level === n)}>{name}</button>
        ))}
      </div>
      <label className="mt-4 block text-lg font-extrabold text-slate-800">
        What should we change? <span className="text-base font-bold text-slate-500">(you can leave it empty)</span>
        <textarea value={text} maxLength={500} rows={3} onChange={(e) => change(() => setText(e.target.value))()} className="mt-2 w-full rounded-2xl border-2 border-slate-300 bg-white p-3 text-lg font-bold text-slate-700" />
      </label>
      {error && <p className="mt-2 font-bold text-rose-700">{error}</p>}
      {state === 'sent' ? (
        <p className="mt-3 text-lg font-extrabold text-emerald-600">✓ Thank you! Your opinion was sent.</p>
      ) : (
        <button disabled={!face || state === 'sending'} onClick={() => void send()} className="mt-3 min-h-12 rounded-full bg-sky-600 px-6 py-2 text-lg font-extrabold text-white shadow active:scale-95 disabled:bg-slate-300">
          {state === 'sending' ? 'Sending…' : 'Send my opinion'}
        </button>
      )}
    </section>
  )
}
