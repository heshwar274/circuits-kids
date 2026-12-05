import Mascot from './Mascot'
import { MISSIONS } from '../missions'

type MenuProps = {
  completed: number[]
  onPick: (index: number) => void
  onFreeBuild: () => void
}

const CARD_COLORS = [
  'bg-amber-200 hover:bg-amber-100',
  'bg-rose-200 hover:bg-rose-100',
  'bg-lime-200 hover:bg-lime-100',
  'bg-cyan-200 hover:bg-cyan-100',
]

export default function Menu({ completed, onPick, onFreeBuild }: MenuProps) {
  return (
    <div className="h-screen overflow-y-auto bg-sky-100 px-6 py-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <h1 className="text-4xl font-extrabold text-sky-700">Circuit Kids ⚡</h1>

        <div className="mt-4 flex items-end gap-2">
          <Mascot happy={completed.length === MISSIONS.length} />
          <p className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            Hi! Pick a mission to learn something new, or go to Free Build and invent!
          </p>
        </div>

        <p className="font-extrabold text-amber-700">
          ⭐ {completed.length} / {MISSIONS.length} missions done
        </p>

        <div className="mt-6 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {MISSIONS.map((m, i) => (
            <button
              key={m.title}
              onClick={() => onPick(i)}
              className={`flex items-center gap-4 rounded-3xl border-4 border-white p-5 text-left shadow-lg transition hover:-translate-y-1 active:scale-95 ${
                CARD_COLORS[i % CARD_COLORS.length]
              }`}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-extrabold text-slate-700">
                {i + 1}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-extrabold uppercase text-slate-500">
                  Mission {i + 1}
                </span>
                <span className="block text-xl font-extrabold text-slate-800">{m.title}</span>
              </span>
              <span className="text-3xl">{completed.includes(i) ? '⭐' : '▶️'}</span>
            </button>
          ))}

          <button
            onClick={onFreeBuild}
            className="flex items-center gap-4 rounded-3xl border-4 border-white bg-violet-300 p-5 text-left shadow-lg transition hover:-translate-y-1 hover:bg-violet-200 active:scale-95 sm:col-span-2"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-3xl">
              🎨
            </span>
            <span className="flex-1">
              <span className="block text-xl font-extrabold text-slate-800">Free Build</span>
              <span className="block text-sm font-bold text-slate-600">
                Every part unlocked. Make any circuit you like!
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}