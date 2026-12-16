import { useEffect } from 'react'
import { finishedMission } from '../finished'
import Playground from '../Playground'
import { PATH } from '../path'
import { useCircuit } from '../store'

// ======================================================================
// 🧪 A teacher shows a mission to the class, full screen on the projector:
// 🔨 build it live from the start, or ✨ show it with everything already in place.
// Nothing is saved, and the mission does not open for the students.
// ======================================================================

export type DemoMode = 'build' | 'finished'
type Props = { id: string; mode: DemoMode; exitLabel: string; onClose: () => void }

const button = 'flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm font-extrabold transition active:scale-95 sm:text-base'

const start = (index: number, mode: DemoMode) => {
  const item = PATH[index]
  const finished = mode === 'finished' && item?.kind === 'mission' ? finishedMission(item.mission) : null
  useCircuit.getState().startDemo(index, finished ?? undefined)
}

export default function MissionDemo({ id, mode: firstMode, exitLabel, onClose }: Props) {
  const index = PATH.findIndex((p) => p.id === id)
  const mode = useCircuit((s) => s.demo) // null until the demo is on the board
  const round = useCircuit((s) => s.demoRound)

  useEffect(() => {
    start(index, firstMode)
    return () => useCircuit.getState().endDemo()
  }, [index, firstMode])

  // the page behind does not scroll
  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])

  // work built by hand is not thrown away by a wrong tap
  const restart = (next: DemoMode) => {
    const built = mode === 'build' && useCircuit.getState().history.length > 0
    if (built && !confirm('Clear what you built and start again?')) return
    start(index, next)
  }

  const choice = (m: DemoMode, icon: string, label: string) => (
    <button
      onClick={() => mode !== m && restart(m)}
      aria-pressed={mode === m}
      title={label}
      className={`${button} ${mode === m ? 'bg-amber-400 text-slate-900' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
    >
      {icon}
      <span className="ml-1 hidden md:inline">{label}</span>
    </button>
  )

  return (
    <div role="dialog" aria-modal="true" aria-label={`Show: ${PATH[index]?.title}`} className="fixed inset-0 z-[60] flex flex-col bg-slate-800">
      <div className="flex shrink-0 items-center gap-2 px-2 py-1 text-white">
        <button onClick={onClose} className={`${button} bg-white text-slate-800 hover:bg-slate-100`}>
          {exitLabel}
        </button>
        <p className="mr-auto hidden min-w-0 truncate text-sm font-bold text-slate-300 lg:block">Demo: nothing is saved</p>
        <span className="mr-auto lg:hidden" />
        {choice('build', '🔨', 'Build it live')}
        {choice('finished', '✨', 'Show it finished')}
        <button onClick={() => mode && restart(mode)} title="Start again" className={`${button} bg-slate-700 text-white hover:bg-slate-600`}>
          ↺<span className="ml-1 hidden md:inline">Start again</span>
        </button>
      </div>
      <div className="min-h-0 flex-1">
        {mode && <Playground key={round} demo={{ finished: mode === 'finished', exitLabel, onExit: onClose }} />}
      </div>
    </div>
  )
}
