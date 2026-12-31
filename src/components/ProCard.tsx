import { useState } from 'react'
import type { Module } from '../modules/types'
import { proOf } from '../teach/pro'
import type { Pro } from '../teach/pro/types'
import ProPlan from './ProPlan'
import ProTech from './ProTech'
import { btnSoft } from './staff'

// 🚀 The card of the teacher: five technologies that belong to this chapter and are not in the book
export default function ProCard({ module: m }: { module: Module }) {
  const [pro, setPro] = useState<Pro | null>(null)
  const [view, setView] = useState<'plan' | 'show' | null>(null)
  const [state, setState] = useState<'' | 'loading' | 'failed'>('')
  const load = proOf(m.id)
  if (!load) return null
  const open = async (what: 'plan' | 'show') => {
    if (!pro) {
      setState('loading')
      try {
        setPro((await load()).default)
      } catch {
        return setState('failed')
      }
      setState('')
    }
    setView(what)
  }
  return (
    <div className="mt-4 rounded-2xl bg-violet-50 p-4 ring-2 ring-violet-300">
      <p className="text-lg font-extrabold text-violet-950">🚀 Beyond the book: 5 technologies, like a pro</p>
      <p className="mb-3 text-sm font-semibold text-violet-900">One for each topic of this chapter: how it works, where it is used, what engineers still fight with, and how a student can become such an expert. 6 to 8 minutes each.</p>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => void open('show')} disabled={state === 'loading'} className="rounded-full bg-violet-700 px-6 py-3 text-lg font-extrabold text-white shadow transition hover:bg-violet-600 active:scale-95 disabled:opacity-60">▶ Show the technologies</button>
        <button onClick={() => void open('plan')} disabled={state === 'loading'} className={btnSoft} aria-label="Prepare the technologies">📝 Prepare</button>
      </div>
      {state === 'loading' && <p role="status" className="mt-2 text-sm font-bold text-violet-900">Loading…</p>}
      {state === 'failed' && <p role="alert" className="mt-2 text-sm font-bold text-rose-700">It did not load. Check the internet and press the button again.</p>}
      {pro && view === 'plan' && <ProPlan module={m} pro={pro} onShow={() => setView('show')} onClose={() => setView(null)} />}
      {pro && view === 'show' && <ProTech module={m} pro={pro} onClose={() => setView(null)} />}
    </div>
  )
}
