import { Component, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../auth'
import { updateApp, useInstall } from '../installApp'
import { useCircuit } from '../store'

// ✨ a new version is downloaded: the student chooses when. Not shown while building or in a lesson,
// and not to a guest with stars (they are lost when the page opens again); it then starts next time.
export function NewVersion({ app }: { app: boolean }) {
  const ready = useInstall((s) => s.newVersion)
  const busy = useCircuit((s) => s.screen === 'play' || s.screen === 'lesson')
  const guestStars = useCircuit((s) => s.completed.length > 0)
  const status = useAuth((s) => s.status)
  const [going, setGoing] = useState(false)
  if (!ready || (app && ((status !== 'out' && busy) || (status === 'guest' && guestStars)))) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <button
        disabled={going}
        onClick={() => {
          setGoing(true)
          void updateApp()
        }}
        className="pointer-events-auto rounded-full border-4 border-white bg-violet-600 px-5 py-3 font-extrabold text-white shadow-2xl hover:bg-violet-500"
      >
        {going ? '✨ Updating…' : '✨ New version ready · Update'}
      </button>
    </div>
  )
}

// a part of the website could not be loaded (no internet, or an old page after an update): a kind message, not an empty page
export class LoadProblem extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-sky-100 p-6 text-center">
        <span className="text-6xl">🔌</span>
        <p className="max-w-sm text-xl font-extrabold text-slate-700">
          {navigator.onLine ? "Oops, this page didn't open. Let's try again!" : 'No internet right now. Check it and try again.'}
        </p>
        <button onClick={() => void updateApp()} className="rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow-lg hover:bg-green-400">
          🔄 Open again
        </button>
      </div>
    )
  }
}
