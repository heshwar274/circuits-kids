import { useState } from 'react'
import { canRemind, remindOff, remindOn, useRemind } from '../remind'

// 🔔 one message a day: the card on Home, and the switch in ⚙️ My account

const LATER = 'ck-remind-later' // "Not now": ask again after a week
const WEEK = 7 * 86_400_000
const askedLately = () => {
  try {
    return Date.now() - Number(localStorage.getItem(LATER) ?? 0) < WEEK
  } catch {
    return false
  }
}
const button = 'rounded-full px-5 py-2 font-extrabold shadow transition active:scale-95 disabled:opacity-60'

function useSwitch(playerId: string) {
  const on = useRemind((s) => s.who) === playerId
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const turn = async (to: boolean) => {
    setBusy(true)
    setError(null)
    setError(await (to ? remindOn(playerId) : remindOff()))
    setBusy(false)
  }
  return { on, busy, error, turn }
}

export function RemindCard({ playerId }: { playerId: string }) {
  const { on, busy, error, turn } = useSwitch(playerId)
  const [hidden, setHidden] = useState(askedLately)
  const [justOn, setJustOn] = useState(false)
  if (!canRemind) return null
  if (on) return justOn ? <p className="mt-4 rounded-2xl bg-emerald-100 px-5 py-3 text-center font-extrabold text-emerald-800">🔔 Done! Look at your messages.</p> : null
  if (hidden) return null
  const later = () => {
    try {
      localStorage.setItem(LATER, String(Date.now()))
    } catch {
      // private window
    }
    setHidden(true)
  }
  return (
    <div className="mt-4 w-full max-w-md rounded-3xl border-4 border-white bg-white/90 p-4 text-center shadow-lg">
      <p className="text-xl font-extrabold text-slate-800">🔔 One message a day?</p>
      <p className="mt-1 font-bold text-slate-600">Volt sends you a small idea every evening at 6. Ask a grown-up first.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button disabled={busy} onClick={() => void turn(true).then(() => setJustOn(true))} className={`${button} bg-green-500 text-white hover:bg-green-400`}>
          {busy ? 'One moment…' : 'My grown-up says yes'}
        </button>
        <button disabled={busy} onClick={later} className={`${button} bg-slate-100 text-slate-600 hover:bg-slate-200`}>
          Not now
        </button>
      </div>
      {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-700">{error}</p>}
    </div>
  )
}

export function RemindSwitch({ playerId }: { playerId: string }) {
  const { on, busy, error, turn } = useSwitch(playerId)
  if (!canRemind) return <p className="text-sm font-bold text-slate-500">This browser can't show messages. On an iPhone or iPad: install the app first (📲 on Home), then open it from its picture.</p>
  return (
    <>
      <label className="flex cursor-pointer items-center gap-3 font-bold text-slate-700">
        <input type="checkbox" checked={on} disabled={busy} onChange={(e) => void turn(e.target.checked)} className="h-5 w-5 accent-green-500" />
        A small idea on this device, every evening at 6
      </label>
      <p className="mt-1 text-sm font-bold text-slate-500">Ask a grown-up before you switch it on.</p>
      {error && <p className="mt-2 rounded-xl bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-700">{error}</p>}
    </>
  )
}
