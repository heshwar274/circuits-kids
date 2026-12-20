import { useEffect, useState } from 'react'
import type { Answer } from '../cloud'
import Playground from '../Playground'
import { useCircuit } from '../store'

// ======================================================================
// 🎨 A teacher (or the school) opens a student's Free Build, full screen: run it, look at the code, try things.
// Nothing is saved, and the student's own board does not change.
// ======================================================================

type Props = { title: string; load: () => Promise<Answer<{ board: string; code: string }>>; onClose: () => void }

const button = 'flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm font-extrabold transition active:scale-95 sm:text-base'

export default function BuildDemo({ title, load, onClose }: Props) {
  const [first] = useState(() => load) // loaded once, when it opens
  const [build, setBuild] = useState<{ board: string; code: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const ready = useCircuit((s) => s.demo !== null)
  const round = useCircuit((s) => s.demoRound)

  useEffect(() => {
    let alive = true
    void first().then((res) => {
      if (!alive) return
      if (!res.ok) return setError(res.error)
      useCircuit.getState().demoBuild(res.data.board, res.data.code)
      setBuild(res.data)
    })
    return () => {
      alive = false
      useCircuit.getState().endDemo()
    }
  }, [first])

  // the page behind does not scroll
  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])

  return (
    <div role="dialog" aria-modal="true" aria-label={`Show: ${title}`} className="fixed inset-0 z-[60] flex flex-col bg-slate-800">
      <div className="flex shrink-0 items-center gap-2 px-2 py-1 text-white">
        <button onClick={onClose} className={`${button} bg-white text-slate-800 hover:bg-slate-100`}>
          ← Back
        </button>
        <p className="mr-auto min-w-0 truncate text-sm font-bold text-slate-300">
          {title}
          <span className="hidden lg:inline"> · nothing you change is saved</span>
        </p>
        {build && (
          <button onClick={() => useCircuit.getState().demoBuild(build.board, build.code)} title="Put it back as the student made it" className={`${button} bg-slate-700 text-white hover:bg-slate-600`}>
            ↺<span className="ml-1 hidden md:inline">Start again</span>
          </button>
        )}
      </div>
      {error && <p className="m-6 rounded-xl bg-white p-4 text-center font-bold text-rose-700">{error}</p>}
      {!error && !build && <p className="m-6 text-center font-bold text-white">Loading…</p>}
      <div className="min-h-0 flex-1">{build && ready && <Playground key={round} demo={{ title, finished: true, exitLabel: '← Back', onExit: onClose }} />}</div>
    </div>
  )
}
