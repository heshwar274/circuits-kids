import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { PATH } from '../path'
import { BOOK_CHAPTERS } from '../schoolBooks'
import { isOpen, useOpenSteps } from '../openSteps'

type SchoolBookProps = {
  completed: string[]
  onPick: (index: number) => void
  onHome: () => void
}

// 📖 My school book: the missions and lessons that belong to a chapter of the school book
export default function SchoolBook({ completed, onPick, onHome }: SchoolBookProps) {
  const open = useOpenSteps() // a class opens only what its teacher opened
  const dark = useScreenTheme((s) => s.dark)
  return (
    <div className={`h-dvh overflow-y-auto bg-sky-100 px-4 py-6 sm:px-6 sm:py-8 ${dark ? 'screen-dark' : ''}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <div className="flex w-full items-center justify-between">
          <button onClick={onHome} className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
            ⬅ Home
          </button>
          <ThemeButton />
        </div>
        <h1 className="text-center text-4xl font-extrabold text-sky-700">📖 My school book</h1>

        {BOOK_CHAPTERS.map((c) => (
          <section key={`${c.board}-${c.grade}-${c.no}`} className="mt-8 w-full">
            <p className="font-extrabold text-slate-500">
              {c.board} · Class {c.grade} · {c.book}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-sky-800">
              {c.emoji} Chapter {c.no}: {c.title}
            </h2>
            <p className="mt-2 text-base font-bold text-slate-600">{c.about}</p>
            <div className="mt-4 grid grid-cols-1 gap-4">
              {c.items.map(({ id, why }) => {
                const index = PATH.findIndex((p) => p.id === id)
                if (index === -1) return null
                const item = PATH[index]
                const isLesson = item.kind === 'lesson'
                const canOpen = isOpen(open, id)
                return (
                  <button
                    key={id}
                    disabled={!canOpen}
                    onClick={() => onPick(index)}
                    className={`flex items-center gap-4 rounded-3xl border-4 border-white p-5 text-left shadow-lg ${
                      canOpen ? `transition hover:-translate-y-1 active:scale-95 ${isLesson ? 'bg-indigo-200 hover:bg-indigo-100' : 'bg-lime-200 hover:bg-lime-100'}` : 'bg-slate-200'
                    }`}
                  >
                    <span className="flex-1">
                      <span className="block text-sm font-extrabold uppercase text-slate-500">{isLesson ? '📘 Lesson' : '🔧 Mission'}</span>
                      <span className="block text-xl font-extrabold text-slate-800">{item.title}</span>
                      <span className="block text-base font-bold text-slate-600">{canOpen ? why : 'Your teacher has not opened this yet.'}</span>
                    </span>
                    <span className="text-3xl">{!canOpen ? '🔒' : completed.includes(id) ? '⭐' : '▶️'}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
