import Mascot from './Mascot'
import { PATH } from '../path'

type HomeProps = {
  completed: string[]
  onClasses: () => void
  onFreeBuild: () => void
}

// the first screen: just two big choices
export default function Home({ completed, onClasses, onFreeBuild }: HomeProps) {
  const doneCount = PATH.filter((p) => completed.includes(p.id)).length

  return (
    <div className="h-screen overflow-y-auto bg-sky-100 px-6 py-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <h1 className="text-5xl font-extrabold text-sky-700">Circuit Kids ⚡</h1>

        <div className="mt-6 flex items-end gap-2">
          <Mascot happy={doneCount === PATH.length} />
          <p className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            Hi! Want to learn in Classes, or invent your own circuit in Free Build?
          </p>
        </div>

        <div className="mt-8 grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
          <button
            onClick={onClasses}
            className="flex flex-col items-center gap-3 rounded-3xl border-4 border-white bg-amber-200 p-8 shadow-lg transition hover:-translate-y-1 hover:bg-amber-100 active:scale-95"
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">📚</span>
            <span className="text-3xl font-extrabold text-slate-800">Classes</span>
            <span className="text-base font-bold text-slate-600">Missions and lessons, step by step</span>
            <span className="rounded-full bg-white px-4 py-1 font-extrabold text-amber-700">
              ⭐ {doneCount} / {PATH.length} done
            </span>
          </button>

          <button
            onClick={onFreeBuild}
            className="flex flex-col items-center gap-3 rounded-3xl border-4 border-white bg-violet-300 p-8 shadow-lg transition hover:-translate-y-1 hover:bg-violet-200 active:scale-95"
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">🎨</span>
            <span className="text-3xl font-extrabold text-slate-800">Free Build</span>
            <span className="text-base font-bold text-slate-600">Every part unlocked. Make any circuit you like!</span>
          </button>
        </div>
      </div>
    </div>
  )
}
