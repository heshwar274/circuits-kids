import { useState } from 'react'
import type { Module } from '../modules/types'
import { proOf } from '../teach/pro'
import type { Pro } from '../teach/pro/types'
import ProTech from './ProTech'

// 🚀 Inside a lesson: the one technology of this topic (lesson 1 = topic 1), and how a student becomes such an expert
export default function ProOne({ module: m, no, onOpen }: { module: Module; no: number; onOpen: (open: boolean) => void }) {
  const [pro, setPro] = useState<Pro | null>(null)
  const [state, setState] = useState<'' | 'loading' | 'failed' | 'open'>('')
  const load = proOf(m.id)
  if (!load) return null
  const open = async () => {
    setState('loading')
    try {
      setPro((await load()).default)
      setState('open')
      onOpen(true)
    } catch {
      setState('failed')
    }
  }
  return (
    <div className="text-center">
      <button onClick={() => void open()} disabled={state === 'loading'} className="rounded-2xl bg-violet-700 px-5 py-3 text-xl font-extrabold text-white shadow transition hover:bg-violet-600 active:scale-95 disabled:opacity-60">🚀 The technology behind it, and how to become an expert (6 to 8 minutes)</button>
      {state === 'failed' && <p role="alert" className="mt-2 text-lg font-bold text-rose-700">It did not load. Check the internet and press the button again.</p>}
      {pro && state === 'open' && <ProTech module={m} pro={pro} only={no} onClose={() => { setState(''); onOpen(false) }} />}
    </div>
  )
}
