import { mayInvent } from '../mySensors'
import Mascot from './Mascot'
import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'
import { FREE, LAB, canUse } from '../access'
import { classSteps, useAccess, useTeacherSteps } from '../openSteps'
import type { Player } from '../auth'
import { BadgeShelf } from './Badges'
import { chapterItems } from '../badges'
import { coursePlace } from '../course'
import { EASY_START } from '../extras'
import GoalCard from './GoalCard'
import MyAccount from './MyAccount'
import InstallButton from './InstallButton'
import { RemindCard } from './RemindMe'
import { LogoutButton, UnsentNote } from './Unsent'
import { useState } from 'react'
import { useAuth } from '../auth'
import { bookShown, courseShown } from '../cloud'

type HomeProps = {
  completed: string[]
  player: Player | null // null = playing as a guest
  onClasses: () => void
  onFreeBuild: () => void
  onSchoolBook: () => void
  onCourse: () => void
  onSensorLab: () => void
  onLogout: () => void
}

// the first screen: the big choices
export default function Home({ completed, player, onClasses, onFreeBuild, onSchoolBook, onCourse, onSensorLab, onLogout }: HomeProps) {
  const open = useTeacherSteps()
  const access = useAccess()
  const labOpen = canUse(access, LAB) // 🔑 only where the owner ticked it
  const freeOpen = canUse(access, FREE) // 🔑 locked: the tap shows "Access denied"
  const path = classSteps(open) // a class sees only what its teacher opened
  const doneCount = path.filter((p) => completed.includes(p.id)).length
  const dark = useScreenTheme((s) => s.dark)
  const [account, setAccount] = useState(false)
  const showBook = useAuth((s) => bookShown(s.account, s.guestAccess))
  const showCourse = useAuth((s) => courseShown(s.account, s.guestAccess))
  const news = useAuth((s) => (player && s.account?.buildNews) || 0) // stars or comments on Free Builds
  const inClass = useAuth((s) => !!s.account?.class)
  // The main path. In a class the course is, and Lessons are extra practice. At home Lessons are, and the course waits
  // until Chapter 1 is done (who has begun the course goes on; a guest may look around)
  const courseFirst = showCourse && inClass
  const courseWaits = showCourse && !inClass && !!player && !chapterItems(0).every((p) => completed.includes(p.id)) && !completed.some((id) => coursePlace(id))
  const wide = showBook !== showCourse ? 'sm:col-span-2' : '' // only one of the two: it fills the row
  const school = useAuth((s) => (player ? s.account?.class : null)) // joined with a class code: show the school's logo

  return (
    <div className={`h-dvh overflow-y-auto bg-sky-100 px-4 py-6 sm:px-6 sm:py-8 ${dark ? 'screen-dark' : ''}`}>
      {/* who is playing */}
      <div className="mx-auto mb-2 flex max-w-4xl items-center justify-end gap-2">
        <ThemeButton className="mr-auto" />
        {player ? (
          <>
            <span className="flex items-center gap-2 rounded-full border-4 border-white bg-white/80 py-1 pl-1 pr-4 shadow">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-2xl">{player.avatar}</span>
              <span className="font-extrabold text-slate-700">{player.username}</span>
            </span>
            <button onClick={() => setAccount(true)} title="My account" aria-label="My account" className="rounded-full bg-white px-3 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
              ⚙️
            </button>
            <LogoutButton onLogout={onLogout} />
          </>
        ) : (
          <>
            <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-extrabold text-amber-800">🎒 Guest: your stars won't be saved</span>
            <button onClick={onLogout} className="rounded-full bg-green-500 px-4 py-2 font-extrabold text-white shadow hover:bg-green-400">
              💾 Log in to save
            </button>
          </>
        )}
      </div>
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        {school?.logo && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl border-4 border-white bg-white/80 py-2 pl-2 pr-5 shadow">
            <img src={school.logo} alt={`${school.school} logo`} className="h-14 w-14 rounded-xl bg-white object-contain sm:h-16 sm:w-16" />
            <span className="text-lg font-extrabold text-slate-700 sm:text-xl">{school.school}</span>
          </div>
        )}
        <h1 className="text-center text-4xl font-extrabold text-sky-700 sm:text-5xl">Circuit Kids ⚡</h1>

        <div className="mt-6 flex items-end gap-2">
          <Mascot happy={path.length > 0 && doneCount === path.length} />
          <p className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            {player ? `Hi ${player.username}! ` : 'Hi! '}{courseFirst ? 'Your Arduino course is ready. Start there!' : EASY_START ? 'What shall we build today?' : 'Want to open your Lessons, or invent your own circuit in Free Build?'}
          </p>
        </div>

        {player && <UnsentNote />}
        {player && <RemindCard key={player.id} playerId={player.id} />}
        {player && EASY_START && !courseFirst && <GoalCard />}

        <div className="mt-8 grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
          <button
            onClick={onClasses}
            className="flex flex-col items-center gap-3 rounded-3xl border-4 border-white bg-amber-200 p-8 shadow-lg transition hover:-translate-y-1 hover:bg-amber-100 active:scale-95"
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">📚</span>
            <span className="text-3xl font-extrabold text-slate-800">Lessons</span>
            <span className="text-base font-bold text-slate-600">{courseFirst ? 'Extra practice, when you want more' : 'Missions and lessons, step by step'}</span>
            <span className="rounded-full bg-white px-4 py-1 font-extrabold text-amber-700">
              {path.length ? `⭐ ${doneCount} / ${path.length} done` : '🔒 Your teacher opens these'}
            </span>
          </button>

          <button
            onClick={onFreeBuild}
            className={`flex flex-col items-center gap-3 rounded-3xl border-4 border-white p-8 shadow-lg transition active:scale-95 ${freeOpen ? 'bg-violet-300 hover:-translate-y-1 hover:bg-violet-200' : 'bg-slate-200'}`}
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">{freeOpen ? '🎨' : '🔒'}</span>
            <span className="text-3xl font-extrabold text-slate-800">Free Build</span>
            <span className="text-base font-bold text-slate-600">Every part unlocked. Make any circuit you like!</span>
            {news > 0 && <span className="rounded-full bg-white px-4 py-1 font-extrabold text-violet-700">💬 News from your teacher</span>}
          </button>

          {player && freeOpen && labOpen && mayInvent(completed) && (
            <button
              onClick={onSensorLab}
              className="flex flex-col items-center gap-3 rounded-3xl border-4 border-white bg-cyan-200 p-8 shadow-lg transition hover:-translate-y-1 hover:bg-cyan-100 active:scale-95 sm:col-span-2"
            >
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">🧪</span>
              <span className="text-3xl font-extrabold text-slate-800">My sensor lab</span>
              <span className="text-base font-bold text-slate-600">Invent your own sensor and use it with an Arduino</span>
            </button>
          )}

          {showCourse && (
          <button
            onClick={courseWaits ? onClasses : onCourse}
            className={`flex flex-col items-center gap-3 rounded-3xl border-4 border-white p-8 shadow-lg transition active:scale-95 ${courseWaits ? 'bg-slate-200' : 'bg-orange-200 hover:-translate-y-1 hover:bg-orange-100'} ${courseFirst ? 'order-first sm:col-span-2' : wide}`}
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">{courseWaits ? '🔒' : '🤖'}</span>
            <span className="text-center text-3xl font-extrabold text-slate-800">My Arduino course</span>
            <span className="text-center text-base font-bold text-slate-600">{courseWaits ? 'Finish Chapter 1 of Lessons first. Then this opens!' : 'Two new missions every week, made for your class'}</span>
            {courseFirst && <span className="rounded-full bg-white px-4 py-1 font-extrabold text-orange-700">👉 Start here</span>}
          </button>
          )}

          {showBook && (
          <button
            onClick={onSchoolBook}
            className={`flex flex-col items-center gap-3 rounded-3xl border-4 border-white bg-lime-200 p-8 shadow-lg transition hover:-translate-y-1 hover:bg-lime-100 active:scale-95 ${wide}`}
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-6xl">📖</span>
            <span className="text-3xl font-extrabold text-slate-800">My school book</span>
            <span className="text-base font-bold text-slate-600">Missions for the chapters you learn at school</span>
          </button>
          )}
        </div>

        <InstallButton />

        <div className="mt-8 w-full">
          <BadgeShelf completed={completed} />
        </div>
        <a href="/privacy" target="_blank" rel="noreferrer" className="mt-6 text-xs font-extrabold text-slate-500 underline">
          🛡️ Privacy
        </a>
      </div>
      {account && <MyAccount onClose={() => setAccount(false)} />}
    </div>
  )
}
