import Mascot from './Mascot'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { Fragment } from 'react'
import { CHAPTERS, PATH } from '../path'
import { BADGES, hasBadge } from '../badges'
import { BadgeMedal, BadgeShelf } from './Badges'

type MenuProps = {
  completed: string[]
  onPick: (index: number) => void
  onHome: () => void
}

const MISSION_COLORS = [
  'bg-amber-200 hover:bg-amber-100',
  'bg-rose-200 hover:bg-rose-100',
  'bg-lime-200 hover:bg-lime-100',
  'bg-cyan-200 hover:bg-cyan-100',
]
const LESSON_COLOR = 'bg-indigo-200 hover:bg-indigo-100'

export default function Menu({ completed, onPick, onHome }: MenuProps) {
  const doneCount = PATH.filter((p) => completed.includes(p.id)).length
  let missionNo = 0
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
        <h1 className="text-4xl font-extrabold text-sky-700">📚 Classes</h1>

        <div className="mt-4 flex items-end gap-2">
          <Mascot happy={doneCount === PATH.length} />
          <p className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            Follow the path: 🔧 missions to build, 📘 lessons to learn!
          </p>
        </div>

        <p className="font-extrabold text-amber-700">
          ⭐ {doneCount} / {PATH.length} done
        </p>

        <div className="mt-4 w-full">
          <BadgeShelf completed={completed} />
        </div>

        <div className="mt-6 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {PATH.map((item, i) => {
            const isLesson = item.kind === 'lesson'
            const color = isLesson ? LESSON_COLOR : MISSION_COLORS[missionNo++ % MISSION_COLORS.length]
            // a chapter heading before the first item of each chapter
            const ci = CHAPTERS.findIndex((c) => c.from === item.id)
            const chapter = CHAPTERS[ci]
            const chapterItems = chapter
              ? PATH.slice(i, ci + 1 < CHAPTERS.length ? PATH.findIndex((p) => p.id === CHAPTERS[ci + 1].from) : PATH.length)
              : []
            return (
              <Fragment key={item.id}>
              {chapter && (
                <div className={`flex items-center gap-3 sm:col-span-2 ${i > 0 ? 'mt-6' : ''}`}>
                  <span className="text-3xl">{chapter.emoji}</span>
                  <h2 className="text-2xl font-extrabold text-sky-800">{chapter.title}</h2>
                  <span
                    title={hasBadge(ci, completed) ? `You earned the ${BADGES[ci].name} badge!` : `Finish this chapter to earn the ${BADGES[ci].name} badge`}
                    className="flex items-center gap-1 rounded-full bg-white/70 py-0.5 pl-0.5 pr-2 text-xs font-extrabold text-slate-500 shadow-sm"
                  >
                    <BadgeMedal badge={BADGES[ci]} locked={!hasBadge(ci, completed)} size={26} />
                    {hasBadge(ci, completed) ? BADGES[ci].name : '🔒'}
                  </span>
                  <span className="ml-auto rounded-full bg-white px-3 py-1 text-sm font-extrabold text-amber-700 shadow">
                    ⭐ {chapterItems.filter((p) => completed.includes(p.id)).length} / {chapterItems.length}
                  </span>
                </div>
              )}
              <button
                onClick={() => onPick(i)}
                className={`flex items-center gap-4 rounded-3xl border-4 border-white p-5 text-left shadow-lg transition hover:-translate-y-1 active:scale-95 ${color}`}
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-extrabold text-slate-700">
                  {i + 1}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-extrabold uppercase text-slate-500">
                    {isLesson ? '📘 Lesson' : '🔧 Mission'}
                  </span>
                  <span className="block text-xl font-extrabold text-slate-800">{item.title}</span>
                </span>
                <span className="text-3xl">{completed.includes(item.id) ? '⭐' : '▶️'}</span>
              </button>
              </Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}
