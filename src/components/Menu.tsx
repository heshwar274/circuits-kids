import Mascot from './Mascot'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { Fragment, useState } from 'react'
import { CHAPTERS, PATH } from '../path'
import { BADGES, chapterItems, hasBadge } from '../badges'
import { BadgesSeen } from '../auth'
import { deny } from '../accessGate'
import { classSteps, isOpen, useShownSteps, useTeacherSteps } from '../openSteps'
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
  const open = useTeacherSteps()
  const [seen] = useState(BadgesSeen.get)
  const path = classSteps(open) // a class sees only what its teacher opened
  const shown = classSteps(useShownSteps()) // ... and the names of what the owner keeps locked 🔒
  const doneCount = path.filter((p) => completed.includes(p.id)).length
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
        <h1 className="text-4xl font-extrabold text-sky-700">📚 Lessons</h1>

        <div className="mt-4 flex items-end gap-2">
          <Mascot happy={path.length > 0 && doneCount === path.length} />
          <p className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            Follow the path: 🔧 missions to build, 📘 lessons to learn!
          </p>
        </div>

        <p className="font-extrabold text-amber-700">
          ⭐ {doneCount} / {path.length} done
        </p>

        <div className="mt-4 w-full">
          <BadgeShelf completed={completed} />
        </div>

        <div className="mt-6 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {CHAPTERS.map((chapter, ci) => {
            const items = shown.filter((p) => chapterItems(ci).includes(p))
            if (!items.length) return null // nothing open in this chapter
            const earned = hasBadge(ci, completed, seen)
            return (
              <Fragment key={chapter.from}>
                <div className={`flex items-center gap-3 sm:col-span-2 ${items[0] !== shown[0] ? 'mt-6' : ''}`}>
                  <span className="text-3xl">{chapter.emoji}</span>
                  <h2 className="text-2xl font-extrabold text-sky-800">{chapter.title}</h2>
                  <span
                    title={earned ? `You earned the ${BADGES[ci].name} badge!` : `Finish this chapter to earn the ${BADGES[ci].name} badge`}
                    className="flex items-center gap-1 rounded-full bg-white/70 py-0.5 pl-0.5 pr-2 text-xs font-extrabold text-slate-500 shadow-sm"
                  >
                    <BadgeMedal badge={BADGES[ci]} locked={!earned} size={26} />
                    {earned ? BADGES[ci].name : '🔒'}
                  </span>
                  <span className="ml-auto rounded-full bg-white px-3 py-1 text-sm font-extrabold text-amber-700 shadow">
                    {items.some((p) => isOpen(open, p.id)) ? `⭐ ${items.filter((p) => completed.includes(p.id)).length} / ${items.length}` : '🔒'}
                  </span>
                </div>
                {items.map((item) => {
                  const isLesson = item.kind === 'lesson'
                  // each mission keeps its colour, whatever else is open
                  const missionNo = PATH.filter((p) => p.kind === 'mission').findIndex((p) => p.id === item.id)
                  const locked = !isOpen(open, item.id)
                  const color = locked ? 'bg-slate-200' : isLesson ? LESSON_COLOR : MISSION_COLORS[missionNo % MISSION_COLORS.length]
                  return (
                    <button
                      key={item.id}
                      onClick={() => (locked ? deny() : onPick(PATH.indexOf(item)))}
                      className={`flex items-center gap-4 rounded-3xl border-4 border-white p-5 text-left shadow-lg transition active:scale-95 ${locked ? '' : 'hover:-translate-y-1'} ${color}`}
                    >
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-extrabold text-slate-700">
                        {shown.indexOf(item) + 1}
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-extrabold uppercase text-slate-500">{isLesson ? '📘 Lesson' : '🔧 Mission'}</span>
                        <span className="block text-xl font-extrabold text-slate-800">{item.title}</span>
                      </span>
                      <span className="text-3xl">{locked ? '🔒' : completed.includes(item.id) ? '⭐' : '▶️'}</span>
                    </button>
                  )
                })}
              </Fragment>
            )
          })}
          {!shown.length && (
            <p className="rounded-3xl bg-white p-6 text-center text-lg font-extrabold text-slate-600 shadow sm:col-span-2">
              Your teacher has not opened any lessons yet. Come back soon! 🔋
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
