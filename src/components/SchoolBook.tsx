import { lazy, Suspense, useEffect, useState } from 'react'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { useAuth } from '../auth'
import ClassPicker from './ClassPicker'
import { PATH, WIRE_LESSONS } from '../path'
import { BOOKS, bookGradeOf, isExtra, needsBoard } from '../schoolBooks'
import type { BookChapter, BookItem } from '../schoolBooks'
import { bookKey, canUse, gradesIn } from '../access'
import { guard } from '../accessGate'
import { accessSteps, isOpen, useAccess, useOpenSteps } from '../openSteps'
import { moduleFor } from '../modules'
import { bookInfo, SUBJECTS } from '../modules/subjects'
import type { Module } from '../modules/types'
import '../gameSync' // 🎮 chapter games: sent to the server and brought back
import { useInstall } from '../installApp'
import Opinion from './Opinion'

const ModulePage = lazy(() => import('../modules/ModulePage'))
const GameWorld = lazy(() => import('../modules/GameWorld'))

// where the student is in the book, so leaving a mission comes back to the same chapter
export type BookPlace = { grade: number; no?: number }

type SchoolBookProps = {
  completed: string[]
  place: BookPlace | null // null = just opened: start at the student's own class
  onPlace: (place: BookPlace) => void
  onPick: (index: number) => void
  onHome: () => void
}

const chapterId = (no: number) => `book-chapter-${no}`

// 📖 My school book: the missions and lessons that belong to each chapter of the school book
export default function SchoolBook({ completed, place, onPlace, onPick, onHome }: SchoolBookProps) {
  const open = useOpenSteps() // their own book, and what their teacher opened
  const bookKept = useInstall((s) => s.bookKept)
  const dark = useScreenTheme((s) => s.dark)
  // a student sees only the book of their own class, and the books their teacher opened. Guests can look at all of them.
  const guest = useAuth((s) => s.status === 'guest')
  const account = useAuth((s) => s.account)
  const player = useAuth((s) => s.player?.id ?? 'guest')
  const [chapterModule, setChapterModule] = useState<Module | null>(null) // 📖 a whole chapter, open now
  const myClass = account?.grade
  const mine = bookGradeOf(myClass)
  // 🔑 what the owner opened: other chapters keep their name, and a tap shows "Access denied"
  const access = useAccess()
  const mayOpen = accessSteps(access)
  const wires = WIRE_LESSONS.filter((id) => isOpen(open, id))
  const chapterOpen = (no: number) => !!book && canUse(access, bookKey(book.grade, no))
  const openModule = (m: Module) => guard(chapterOpen(m.no), () => setChapterModule(m))
  const ticked = gradesIn(access, 'book')
  const books = BOOKS.filter((b) => ticked.includes(b.grade) && (!account?.class || b.grade === mine || account.class.books?.includes(b.grade)))
  const book = books.find((b) => b.grade === place?.grade) ?? books.find((b) => b.grade === mine) ?? books[0]

  // back from a mission: show its chapter again (only when the page opens)
  useEffect(() => {
    if (place?.no) document.getElementById(chapterId(place.no))?.scrollIntoView({ block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const row = (item: BookItem, chapter: BookChapter) => {
    if ('soon' in item)
      return (
        <div key={item.soon} className="rounded-3xl border-4 border-dashed border-slate-300 bg-white/60 p-4">
          <span className="block text-sm font-extrabold uppercase text-slate-500">🛠️ Coming soon</span>
          <span className="block text-lg font-extrabold text-slate-600">{item.soon}</span>
          <span className="block text-base font-bold text-slate-500">{item.why}</span>
        </div>
      )
    const index = PATH.findIndex((p) => p.id === item.id)
    if (index === -1) return null
    const step = PATH[index]
    const isLesson = step.kind === 'lesson'
    const canOpen = isOpen(open, item.id)
    const denied = !isOpen(mayOpen, item.id) // (the tap goes to the gate, which says so)
    return (
      <button
        key={item.id}
        disabled={!canOpen && !denied}
        onClick={() => {
          if (book) onPlace({ grade: book.grade, no: chapter.no })
          onPick(index)
        }}
        className={`flex items-center gap-4 rounded-3xl border-4 border-white p-4 text-left shadow-lg ${
          canOpen ? `transition hover:-translate-y-1 active:scale-95 ${isLesson ? 'bg-indigo-200 hover:bg-indigo-100' : 'bg-lime-200 hover:bg-lime-100'}` : 'bg-slate-200'
        }`}
      >
        <span className="flex-1">
          <span className="block text-sm font-extrabold uppercase text-slate-500">{isLesson ? '📘 Lesson' : `${needsBoard(item.id) ? '🤖 With Arduino' : '🔋 Without Arduino'}${isExtra(chapter, item.id) ? ' · ⭐ Extra' : ''}`}</span>
          <span className="block text-lg font-extrabold text-slate-800">{step.title}</span>
          <span className="block text-base font-bold text-slate-600">{canOpen || denied ? item.why : 'Your teacher has not opened this yet.'}</span>
        </span>
        <span className="text-3xl">{!canOpen ? '🔒' : completed.includes(item.id) ? '⭐' : '▶️'}</span>
      </button>
    )
  }

  if (chapterModule)
    return (
      <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening the chapter…</p>}>
        <ModulePage
          module={chapterModule}
          player={String(player)}
          opinion={guest ? undefined : <Opinion key={chapterModule.id} id={chapterModule.id} />}
          onExit={() => {
            setChapterModule(null)
            setTimeout(() => document.getElementById(chapterId(chapterModule.no))?.scrollIntoView({ block: 'start' }))
          }}
        />
      </Suspense>
    )

  const moduleCard = (m: Module | undefined) =>
    m && (
      <button onClick={() => openModule(m)} className={`mt-3 flex w-full items-center gap-4 rounded-3xl p-5 text-left shadow-lg transition active:scale-[0.99] ${chapterOpen(m.no) ? 'bg-sky-600 text-white hover:bg-sky-700' : 'bg-slate-200 text-slate-700'}`}>
        <span className="text-4xl">{m.mission?.emoji ?? m.emoji}</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold">Learn the whole chapter</span>
          {bookInfo(m.id) && <span className="block text-base font-bold">{SUBJECTS[bookInfo(m.id)!.subject].emoji} {SUBJECTS[bookInfo(m.id)!.subject].name}: {bookInfo(m.id)!.topics.join(' · ')}</span>}
          <span className="block text-base font-bold">{m.mission ? `Story: ${m.mission.title}. ${m.mission.levels} levels, a finale and a chapter test` : `${m.topics.length} labs, questions and a chapter test`}</span>
        </span>
        <span className="text-3xl">{chapterOpen(m.no) ? '▶️' : '🔒'}</span>
      </button>
    )

  return (
    <div className={`h-dvh overflow-y-auto bg-sky-100 px-4 py-6 sm:px-6 sm:py-8 ${dark ? 'screen-dark' : ''}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <div className="flex w-full items-center justify-between">
          <button onClick={onHome} className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
            ⬅ Home
          </button>
          <ThemeButton />
        </div>
        <h1 className="mt-2 text-center text-4xl font-extrabold text-sky-700">📖 My school book</h1>
        {bookKept && <p className="mt-1 text-center text-sm font-bold text-emerald-700">✓ On this device: works without internet</p>}

        {!guest && !myClass && (
          <div className="mt-6 w-full max-w-sm rounded-3xl bg-white p-5 shadow-lg">
            <p className="mb-3 text-center text-xl font-extrabold text-sky-800">🎒 Which class do you study in?</p>
            <ClassPicker />
          </div>
        )}
        {myClass && !mine && !book && (
          <p className="mt-5 text-center text-lg font-bold text-slate-600">We have school books for Class 6 to Class 10 now. The book for your class is not here yet.</p>
        )}

        {books.length > 1 && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {books.map((b) => (
            <button
              key={b.grade}
              aria-pressed={b === book}
              onClick={() => onPlace({ grade: b.grade })}
              className={`rounded-full px-4 py-2 text-lg font-extrabold shadow transition active:scale-95 ${b === book ? 'bg-sky-500 text-white' : 'bg-white text-sky-700 hover:bg-sky-50'}`}
            >
              Class {b.grade}
              {b.grade === mine && ' 🎒'}
            </button>
          ))}
        </div>
        )}

        {book && (
          <p className="mb-2 mt-5 w-full font-extrabold text-slate-500">
            {book.board} · Class {book.grade} Science · {book.book}
          </p>
        )}
        {book && (
          <Suspense fallback={null}>
            <GameWorld grade={book.grade} chapters={book.chapters} player={String(player)} onOpen={openModule} isLocked={(no) => !chapterOpen(no)} />
          </Suspense>
        )}
        {/* 👆 first time with wires? the two wiring lessons come before every chapter */}
        {book && wires.length > 0 && (
          <section className="mb-8 w-full rounded-3xl bg-amber-100 p-4 shadow-lg" aria-label="How to connect wires">
            <h2 className="text-xl font-extrabold text-amber-900">👆 New to wires? Start here</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {wires.map((id) => {
                const index = PATH.findIndex((p) => p.id === id)
                return (
                  <button key={id} onClick={() => onPick(index)} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-left shadow transition hover:-translate-y-0.5 active:scale-95">
                    <span className="flex-1 text-lg font-extrabold text-slate-800">{PATH[index].title}</span>
                    <span className="text-2xl">{completed.includes(id) ? '⭐' : '▶️'}</span>
                  </button>
                )
              })}
            </div>
          </section>
        )}
        {book?.chapters.map((c) => (
          <section key={`${book.grade}-${c.no}`} id={chapterId(c.no)} className="mb-8 w-full scroll-mt-4">
            <h2 className="text-2xl font-extrabold text-sky-800">
              {c.emoji} Chapter {c.no}: {c.title}
            </h2>
            {moduleCard(moduleFor(book.grade, c.no))}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">{c.items.map((item) => row(item, c))}</div>
          </section>
        ))}
      </div>
    </div>
  )
}
