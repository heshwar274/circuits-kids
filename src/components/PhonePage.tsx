import { useCallback, useEffect, useRef, useState } from 'react'
import { keepAlive, phoneSocket } from '../phoneLink'
import { CLOSED, CODE } from '../phoneRules'
import type { InputKind, PhoneScreen, RoomNews } from '../phoneRules'
import { ring, wakeSound } from '../sound'
import { PhoneControls } from './Gadgets'

// ======================================================================
// 📱 /phone: opened on a real phone. It controls the ESP32 on the laptop's screen. No login, no names.
// ======================================================================

type Stage = 'type' | 'joining' | 'in' | 'again'
const WHY: Record<number, string> = {
  [CLOSED.ended]: 'The laptop ended the connection.',
  [CLOSED.replaced]: 'Your phone is connected in another tab.',
  [CLOSED.noRoom]: 'No laptop has this code. Look at the laptop and type it again.',
  [CLOSED.busy]: 'Another phone is already using this code.',
  [CLOSED.tooMany]: 'Too many wrong codes. Wait 10 minutes.',
}

// this phone's own number for this visit (it may come back after a short break)
function myKey() {
  const old = sessionStorage.getItem('phone-key')
  if (old) return old
  const key = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  sessionStorage.setItem('phone-key', key)
  return key
}
const fromLink = () => {
  const c = location.hash.slice(1)
  return CODE.test(c) ? c : ''
}

export default function PhonePage() {
  const [code, setCode] = useState(fromLink)
  const [join, setJoin] = useState(fromLink) // the code we are connecting with ('' = not yet)
  const [stage, setStage] = useState<Stage>(() => (fromLink() ? 'joining' : 'type'))
  const [why, setWhy] = useState('')
  const [laptop, setLaptop] = useState(true)
  const [screen, setScreen] = useState<PhoneScreen | null>(null)
  const ws = useRef<WebSocket | null>(null)
  const moved = useRef(new Map<string, number>()) // controls just touched here: the laptop's older news must not push them back
  const holding = useRef(new Set<string>())
  const alerts = useRef('[]')

  const send = useCallback((kind: InputKind, name: string, value: boolean | number) => {
    if (ws.current?.readyState === WebSocket.OPEN) ws.current.send(JSON.stringify({ t: 'in', kind, name, value }))
  }, [])

  // another code in the link (scanned again while this page is open)
  useEffect(() => {
    const go = () => {
      const c = fromLink()
      if (!c) return
      setCode(c)
      setWhy('')
      setStage('joining')
      setJoin(c)
    }
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  useEffect(() => {
    if (!join) return
    let over = false
    let tries = 0
    let timer: number | undefined
    let stopPing = () => {}
    const connect = () => {
      const mine = phoneSocket(`join?code=${join}&key=${myKey()}`)
      ws.current = mine
      const again = () => {
        if (over || ws.current !== mine) return
        ws.current = null
        stopPing()
        mine.close()
        setStage('again')
        timer = window.setTimeout(connect, Math.min(8000, 1000 * 2 ** tries++))
      }
      stopPing = keepAlive(mine, again)
      mine.onmessage = (e) => {
        if (over || e.data === 'pong') return
        const m = JSON.parse(String(e.data)) as RoomNews | PhoneScreen
        if (m.t === 'laptop') {
          tries = 0
          setStage('in')
          setLaptop(m.on)
        } else if (m.t === 'ended') finish(CLOSED.ended)
        else if (m.t === 'screen') {
          const now = Date.now()
          setScreen((old) => {
            const inputs = structuredClone(m.inputs)
            for (const [id, at] of moved.current) {
              const [kind, name] = JSON.parse(id) as [InputKind, string]
              if (old && now - at < 700 && name in old.inputs[kind]) Object.assign(inputs[kind], { [name]: old.inputs[kind][name] })
            }
            return { ...m, inputs }
          })
          const notes = JSON.stringify(m.notes)
          if (m.notes.length && notes !== alerts.current) {
            ring()
            navigator.vibrate?.(200)
          }
          alerts.current = notes
        }
      }
      const finish = (code: number) => {
        if (over || ws.current !== mine) return
        if (!(code in WHY)) return again()
        ws.current = null
        stopPing()
        mine.close()
        setWhy(WHY[code])
        setScreen(null)
        setStage('type')
        setJoin('')
      }
      mine.onclose = (e) => finish(e.code)
    }
    connect()
    // leaving the page hangs up (a browser may keep the page, and its link, for the "back" button)
    const hangUp = () => {
      window.clearTimeout(timer)
      stopPing()
      const old = ws.current
      ws.current = null
      old?.close()
    }
    const back = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      setStage('again')
      connect()
    }
    window.addEventListener('pagehide', hangUp)
    window.addEventListener('pageshow', back)
    return () => {
      over = true
      window.removeEventListener('pagehide', hangUp)
      window.removeEventListener('pageshow', back)
      hangUp()
    }
  }, [join])

  const touch = useCallback(
    (kind: InputKind, name: string, value: boolean | number) => {
      moved.current.set(JSON.stringify([kind, name]), Date.now())
      if (kind === 'holds') holding.current[value ? 'add' : 'delete'](name)
      setScreen((s) => s && { ...s, inputs: { ...s.inputs, [kind]: { ...s.inputs[kind], [name]: value } } })
      send(kind, name, value)
    },
    [send],
  )

  // a held button is repeated, so the laptop lets go by itself when this phone goes away
  useEffect(() => {
    const timer = window.setInterval(() => holding.current.forEach((name) => send('holds', name, true)), 500)
    const letGo = () => document.visibilityState === 'hidden' && [...holding.current].forEach((name) => touch('holds', name, false))
    document.addEventListener('visibilitychange', letGo)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', letGo)
    }
  }, [send, touch])

  // the phone stays awake while it is the remote control
  useEffect(() => {
    if (stage !== 'in') return
    let lock: WakeLockSentinel | undefined
    const ask = () => {
      if (document.visibilityState === 'visible') void navigator.wakeLock?.request('screen').then((l) => (lock = l), () => {})
    }
    ask()
    document.addEventListener('visibilitychange', ask)
    return () => {
      document.removeEventListener('visibilitychange', ask)
      void lock?.release()
    }
  }, [stage])

  const go = () => {
    if (!CODE.test(code)) return setWhy('The code has 6 numbers.')
    setWhy('')
    setStage('joining')
    setJoin(code)
  }

  return (
    <div onPointerDown={wakeSound} className="flex min-h-dvh flex-col bg-slate-800 p-3">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col rounded-3xl bg-white p-4">
        <div className="flex items-center justify-between text-sm font-extrabold">
          <span className="text-slate-600">📱 Kids Phone</span>
          {stage === 'in' && <span className={laptop ? 'text-green-600' : 'text-amber-600'}>{laptop ? '🌐 Connected' : '⏳ Waiting for the laptop'}</span>}
          {stage === 'again' && <span className="text-amber-600">🌐 Trying again…</span>}
        </div>

        {stage === 'type' && (
          <form
            className="my-auto text-center"
            onSubmit={(e) => {
              e.preventDefault()
              go()
            }}
          >
            <label htmlFor="code" className="text-2xl font-extrabold text-indigo-700">
              Type the 6 numbers from the laptop
            </label>
            <p className="mt-2 text-base font-bold text-slate-600">💻 + 📱 You need 2 devices: the lesson is open on the other one. There, tap “Use my real phone” to see the code.</p>
            <input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoFocus
              autoComplete="off"
              placeholder="000000"
              className="mt-4 w-full rounded-2xl border-4 border-indigo-200 px-2 py-3 text-center text-4xl font-extrabold tracking-widest text-slate-900 outline-none placeholder:text-slate-200 focus:border-indigo-400"
            />
            {why && (
              <p role="alert" className="mt-3 text-base font-extrabold text-rose-600">
                {why}
              </p>
            )}
            <button className="mt-4 w-full rounded-full bg-green-500 px-6 py-3 text-xl font-extrabold text-white shadow">Connect</button>
          </form>
        )}
        {stage === 'joining' && <p className="my-auto text-center text-xl font-extrabold text-slate-600">Connecting…</p>}
        {(stage === 'in' || stage === 'again') && (
          <>
            {screen && !screen.running && <p className="mt-3 rounded-2xl bg-amber-100 px-3 py-2 text-center text-base font-extrabold text-amber-800">Press ▶ Start on the laptop.</p>}
            {screen && (
              <PhoneControls
                big
                switches={screen.switches}
                holds={screen.holds}
                sliders={screen.sliders}
                shows={new Map(screen.shows)}
                notes={screen.notes}
                inputs={screen.inputs}
                onInput={touch}
                empty="The controls appear here when your program uses the phone."
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
