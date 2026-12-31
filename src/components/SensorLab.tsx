import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { Cloud } from '../cloud'
import { ding } from '../ding'
import { narrate, splitSentences } from '../narrator'
import { HELPERS, KINDS, MAX_SENSOR_NAME, SENSOR_EMOJIS, SENSOR_KINDS, apart, feels, numberOf, ohmsText, sensorHint, works, MIN_APART } from '../mySensors'
import type { Design, MySensor, SensorKind } from '../mySensors'
import { loadSensors, putInFreeBuild, useMySensors } from '../sensorStore'
import { useMuted } from '../sound'
import SensorScene from './SensorScene'

// ======================================================================
// 🧪 My sensor lab: invent a sensor in small steps, always with the hands on it.
// what to feel → the feeler → the helper resistor → the YES line → a name → Free Build
// ======================================================================

const STEPS = ['stuff', 'helper', 'line', 'name'] as const
type Step = (typeof STEPS)[number]
const TASK: Record<Step, (d: Design) => string> = {
  stuff: (d) => `${KINDS[d.k].ask} Choose, then test it on the picture.`,
  helper: () => 'The Arduino reads a number. Find a helper resistor that makes the two numbers very different.',
  line: () => 'When shall it say YES? Move the line between the two numbers.',
  name: () => 'It works! Give your sensor a name.',
}
const HOW: Record<SensorKind, string> = { touch: '👆 Press on the picture', water: '💧 Move your finger up and down in the picture', light: '🌞 Move your finger up and down in the picture' }
const big = 'rounded-2xl px-5 py-4 text-xl font-extrabold shadow transition active:scale-95'
const go = `${big} w-full bg-green-700 text-white hover:bg-green-600`

// reads the task out loud when it changes
function useSay(text: string, muted: boolean) {
  useEffect(() => {
    if (muted || !text) return
    return narrate(splitSentences(text), 0, false, () => {}, () => {})
  }, [text, muted])
}

export default function SensorLab({ onExit }: { onExit: () => void }) {
  const { list, error: loadError } = useMySensors()
  const [design, setDesign] = useState<Design | null>(null)
  const [step, setStep] = useState<Step>('stuff')
  const [picking, setPicking] = useState(false)
  const [level, setLevel] = useState(0)
  const [tried, setTried] = useState({ low: false, high: false }) // both ends tested since the last change?
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [made, setMade] = useState<MySensor | null>(null)
  const [muted, toggleMute] = useMuted()
  const nextRef = useRef<HTMLDivElement>(null)

  useEffect(() => void loadSensors(), [])

  const tested = tried.low && tried.high
  const ok = !!design && (step === 'stuff' ? tested && feels(design) : step === 'helper' ? tested && apart(design) >= MIN_APART : step === 'line' ? tested && works(design) : name.trim() !== '')
  useEffect(() => {
    if (ok && step !== 'name') nextRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [ok, step])
  const start = picking || (!design && !list.length)
  useSay(made ? `${made.name} is ready!` : design ? TASK[step](design) : start ? 'What shall your sensor feel?' : '', muted)

  const change = (patch: Partial<Design>) => {
    if (!design) return
    setDesign({ ...design, ...patch })
    setTried({ low: false, high: false })
    setLevel(0)
  }
  const feel = (l: number) => {
    setLevel(l)
    setTried((t) => (l <= 0.05 && !t.low ? { ...t, low: true } : l >= 0.95 && !t.high ? { ...t, high: true } : t))
  }
  const onScene = (e: PointerEvent<HTMLDivElement>) => {
    if (!design) return
    if (design.k === 'touch') return feel(1)
    const box = e.currentTarget.getBoundingClientRect()
    feel(Math.max(0, Math.min(1, (0.88 - (e.clientY - box.top) / box.height) / 0.7)))
  }
  const begin = (k: SensorKind) => {
    setDesign({ k, m: '', p: k === 'touch' ? 2 : k === 'water' ? 0 : 2, r: 0, t: 0 })
    setStep('stuff')
    setPicking(false)
    setMade(null)
    setName('')
    setEmoji(KINDS[k].emoji)
    setError('')
    setLevel(0)
    setTried({ low: false, high: false })
  }
  const goTo = (s: Step) => {
    setStep(s)
    setLevel(0)
    setTried({ low: false, high: false })
    window.scrollTo?.(0, 0)
  }
  const back = () => {
    if (made) {
      setMade(null)
      return setDesign(null)
    }
    if (design) return step === 'stuff' ? setDesign(null) : goTo(STEPS[STEPS.indexOf(step) - 1])
    if (picking) return setPicking(false)
    onExit()
  }
  const save = async () => {
    if (!design || busy) return
    setBusy(true)
    setError('')
    const res = await Cloud.saveSensor({ name: name.trim(), emoji, design })
    setBusy(false)
    if (!res.ok) return setError(res.error)
    useMySensors.setState((s) => ({ list: [res.data.sensor, ...s.list] }))
    if (!muted) ding()
    setMade(res.data.sensor)
  }
  const remove = async (s: MySensor) => {
    if (!confirm(`Delete “${s.name}”? It stays in the circuits you already saved.`)) return
    const res = await Cloud.deleteSensor(s.id)
    if (res.ok) useMySensors.setState((x) => ({ list: x.list.filter((y) => y.id !== s.id) }))
    else setError(res.error)
  }

  const head = (
    <header className="mx-auto flex max-w-3xl items-center gap-3 pb-4">
      <button onClick={back} className="rounded-full bg-white px-4 py-3 font-extrabold text-slate-700 shadow active:scale-95" aria-label="Back">⬅<span className="max-sm:hidden"> Back</span></button>
      <h1 className="min-w-0 flex-1 truncate text-xl font-extrabold sm:text-2xl text-sky-800">🧪 My sensor lab</h1>
      <button onClick={() => { if (!muted) window.speechSynthesis?.cancel(); toggleMute() }} aria-label={muted ? 'Sound on' : 'Sound off'} className="h-12 w-12 rounded-full bg-white text-xl shadow active:scale-95">{muted ? '🔇' : '🔊'}</button>
    </header>
  )
  const page = (inside: ReactNode) => (
    <div className="h-dvh overflow-y-auto bg-sky-100 px-3 py-4 sm:px-6">
      {head}
      <main className="mx-auto max-w-3xl pb-8">{inside}</main>
    </div>
  )

  // 🎉 done
  if (made)
    return page(
      <div className="rounded-3xl bg-white p-5 text-center shadow-lg sm:p-8">
        <p className="text-7xl" aria-hidden="true">{made.emoji}</p>
        <h2 className="mt-2 break-words text-3xl font-extrabold text-slate-800">{made.name} is ready! 🎉</h2>
        <p className="mt-2 text-lg font-bold text-slate-600">You invented a real sensor. Now join it to an Arduino.</p>
        <button onClick={() => putInFreeBuild(made)} className={`${go} mt-5`}>🎨 Use it in Free Build</button>
        <button onClick={() => { setMade(null); setDesign(null) }} className={`${big} mt-3 w-full bg-slate-100 text-slate-700`}>🧪 My sensors</button>
        <p className="mt-4 text-sm font-bold text-slate-600">Want to make it for real? Use an Arduino or batteries. Never the plug in the wall!</p>
      </div>,
    )

  // 🧪 the sensors I have
  if (!design && !start)
    return page(
      <>
        <button onClick={() => setPicking(true)} className={go}>➕ Invent a new sensor</button>
        {error && <p role="alert" className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 font-bold text-rose-700">{error}</p>}
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {list.map((s) => (
            <li key={s.id} className="overflow-hidden rounded-3xl bg-white shadow">
              <SensorScene design={s.design} level={1} className="block w-full" />
              <div className="p-4">
                <h2 className="break-words text-xl font-extrabold text-slate-800">{s.emoji} {s.name}</h2>
                <p className="font-bold text-slate-600">YES above {s.design.t}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => putInFreeBuild(s)} className="flex-1 rounded-2xl bg-violet-700 px-4 py-3 font-extrabold text-white active:scale-95">🎨 Use it</button>
                  <button onClick={() => void remove(s)} aria-label={`Delete ${s.name}`} className="h-12 w-12 rounded-2xl bg-slate-100 text-xl active:scale-95">🗑️</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </>,
    )

  // 1. what shall it feel?
  if (!design)
    return page(
      <>
        {loadError && <p role="alert" className="mb-3 rounded-2xl bg-rose-50 px-4 py-3 font-bold text-rose-700">{loadError}</p>}
        <h2 className="mb-4 text-center text-3xl font-extrabold text-slate-800">What shall your sensor feel?</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {SENSOR_KINDS.map((k) => (
            <button key={k} onClick={() => begin(k)} className="flex items-center gap-4 rounded-3xl bg-white p-5 text-left shadow-lg transition hover:-translate-y-1 active:scale-95 sm:flex-col sm:text-center">
              <span className="text-6xl" aria-hidden="true">{KINDS[k].emoji}</span>
              <span>
                <span className="block text-2xl font-extrabold text-slate-800">{KINDS[k].name}</span>
                <span className="block font-bold text-slate-600">{KINDS[k].ideas}</span>
              </span>
            </button>
          ))}
        </div>
      </>,
    )

  // 2. to 5.: build it
  const kind = KINDS[design.k]
  const n = design.r ? numberOf(design, level) : 0
  const yes = step === 'line' || step === 'name' ? n > design.t : undefined
  const flows = !!design.m && feels(design) && level > (design.k === 'water' ? [0.15, 0.5, 0.85][design.p] : 0.5)
  const canTest = !!design.m && (step === 'stuff' || !!design.r)
  const chip = (on: boolean) => `rounded-2xl border-4 px-3 py-3 font-extrabold text-slate-800 shadow-sm transition active:scale-95 ${on ? 'border-sky-600 bg-sky-100' : 'border-white bg-slate-100 hover:bg-slate-200'}`
  return page(
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
      <ol className="flex gap-1 p-3" aria-label={`Step ${STEPS.indexOf(step) + 1} of ${STEPS.length}`}>
        {STEPS.map((s, i) => <li key={s} className={`h-2 flex-1 rounded-full ${i <= STEPS.indexOf(step) ? 'bg-green-500' : 'bg-slate-200'}`} />)}
      </ol>
      <h2 className="px-4 pb-3 text-center text-xl font-extrabold text-slate-800 sm:text-2xl">{TASK[step](design)}</h2>
      <div
        data-scene
        className={`relative touch-none select-none ${canTest ? 'cursor-pointer' : ''}`}
        onPointerDown={(e) => { if (!canTest) return; e.currentTarget.setPointerCapture(e.pointerId); onScene(e) }}
        onPointerMove={(e) => canTest && e.currentTarget.hasPointerCapture(e.pointerId) && design.k !== 'touch' && onScene(e)}
        onPointerUp={() => canTest && design.k === 'touch' && feel(0)}
        onPointerCancel={() => canTest && design.k === 'touch' && feel(0)}
      >
        <SensorScene design={design} level={level} yes={yes} className="block w-full" />
        {canTest && !tested && <p className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto w-fit rounded-full bg-black/70 px-4 py-2 text-sm font-extrabold text-white">{HOW[design.k]}</p>}
      </div>

      <div className="p-4">
        {canTest && (
          <div className="mb-4 flex gap-2">
            {([0, 1] as const).map((l) => (
              <button key={l} onClick={() => feel(l)} className={`flex-1 rounded-2xl px-3 py-3 font-extrabold shadow-sm active:scale-95 ${level === l ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-800'}`}>
                {(l ? tried.high : tried.low) ? '✓ ' : ''}{l ? kind.active : kind.rest}
              </button>
            ))}
          </div>
        )}

        {step === 'stuff' && (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {kind.stuff.map((s) => (
                <button key={s.id} onClick={() => change({ m: s.id })} aria-pressed={design.m === s.id} className={chip(design.m === s.id)}>
                  <span className="block text-3xl" aria-hidden="true">{s.emoji}</span>{s.name}
                </button>
              ))}
            </div>
            {design.m && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {kind.places.map((p, i) => <button key={p} onClick={() => change({ p: i })} aria-pressed={design.p === i} className={chip(design.p === i)}>{p}</button>)}
              </div>
            )}
            {canTest && (
              <p aria-live="polite" className={`mt-3 rounded-2xl px-4 py-3 text-center text-lg font-extrabold ${flows ? 'bg-green-100 text-green-900' : 'bg-slate-100 text-slate-700'}`}>
                {flows ? '⚡ Electricity gets through!' : design.k === 'light' ? '🐢 Almost no electricity gets through' : '🚫 No electricity gets through'}
              </p>
            )}
          </>
        )}

        {step === 'helper' && (
          <>
            <div className="flex flex-wrap justify-center gap-2">
              {HELPERS.map((r) => <button key={r} onClick={() => change({ r })} aria-pressed={design.r === r} className={chip(design.r === r)}>{ohmsText(r)}</button>)}
            </div>
            {!!design.r && (
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                {([0, 1] as const).map((l) => (
                  <div key={l} className="rounded-2xl bg-slate-900 p-3 text-white">
                    <p className="font-bold text-slate-300">{l ? kind.active : kind.rest}</p>
                    <p className="font-mono text-4xl font-extrabold">{(l ? tried.high : tried.low) ? numberOf(design, l) : '?'}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {step === 'line' && (
          <div>
            <p className="text-center font-extrabold text-slate-700">Number now: <span className="font-mono text-2xl">{n}</span> · Line: <span className="font-mono text-2xl">{design.t}</span></p>
            <div className="relative mx-3 mt-10 h-6 rounded-full" style={{ background: `linear-gradient(to right,#cbd5e1 ${design.t / 10.23}%,#fbbf24 ${design.t / 10.23}%)` }}>
              {([0, 1] as const).map((l) => (
                <span key={l} className="absolute bottom-7 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-extrabold text-white" style={{ left: `${Math.min(92, Math.max(8, numberOf(design, l) / 10.23))}%` }}>{l ? kind.active : kind.rest}</span>
              ))}
              <span className="absolute inset-y-0 w-1.5 -translate-x-1/2 bg-sky-600" style={{ left: `${n / 10.23}%` }} />
              <input type="range" min={0} max={1023} step={1} value={design.t} onChange={(e) => { setDesign({ ...design, t: Number(e.target.value) }); setTried({ low: false, high: false }) }} aria-label="The YES line" className="sensor-line absolute inset-0 w-full" />
            </div>
            <div className="mt-6 flex justify-between font-extrabold text-slate-700"><span>no</span><span>YES!</span></div>
          </div>
        )}

        {step === 'name' && (
          <form onSubmit={(e) => { e.preventDefault(); if (ok) void save() }}>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_SENSOR_NAME} aria-label="Name of your sensor" placeholder="Cookie guard" autoComplete="off" className="w-full rounded-2xl border-4 border-sky-300 px-4 py-3 text-xl font-extrabold text-slate-800" />
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {SENSOR_EMOJIS.map((e) => <button type="button" key={e} onClick={() => setEmoji(e)} aria-label={`Picture ${e}`} aria-pressed={emoji === e} className={`h-12 w-12 rounded-xl border-4 text-2xl ${emoji === e ? 'border-sky-600 bg-sky-100' : 'border-white bg-slate-100'}`}>{e}</button>)}
            </div>
            <p className="mt-3 text-center text-sm font-bold text-slate-600">The Circuit Kids team can see your sensor too. Don't put your real name in it.</p>
            {error && <p role="alert" className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 font-bold text-rose-700">{error}</p>}
            <button disabled={!ok || busy} className={`${go} mt-4 disabled:opacity-40`}>{busy ? 'Saving…' : '💾 Save my sensor'}</button>
          </form>
        )}

        {step !== 'name' && tested && <p aria-live="polite" className={`mt-3 rounded-2xl px-4 py-3 text-center text-lg font-bold ${ok ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>{ok ? '✅' : '💡'} {sensorHint(design, step)}</p>}
        <div ref={nextRef}>
          {step !== 'name' && ok && <button onClick={() => goTo(STEPS[STEPS.indexOf(step) + 1])} className={`${go} mt-3`}>Next ➜</button>}
        </div>
      </div>
    </div>,
  )
}
