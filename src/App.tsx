import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import Menu from './components/Menu'
import Home from './components/Home'
import type { BookPlace } from './components/SchoolBook'
import type { CoursePlace } from './components/CoursePage'
import ClassQuestion from './components/ClassQuestion'
import Lesson from './components/Lesson'
import Playground from './Playground'
import { useCircuit } from './store'
import { PATH, nextLabel } from './path'
import Welcome from './components/Welcome'
import { loadGuestAccess } from './accessGate' // 🔑 (also puts the gate in front of every mission)
import { refreshAccount, useAuth } from './auth'
import { bookShown, courseShown } from './cloud'
import { keepBook } from './installApp'
import { nextOpenStep, useNextSteps } from './openSteps'
import { mayInvent } from './mySensors'
import { nextToGoal } from './goals'
import { LAB, canUse } from './access'
import { fitExtras } from './extras'
import { BadgeCelebration } from './components/Badges'

// 📖 only people who may open the school book ever load it
const SchoolBook = lazy(() => import('./components/SchoolBook'))
const CoursePage = lazy(() => import('./components/CoursePage'))
const SensorLab = lazy(() => import('./components/SensorLab'))
const TryRover = lazy(() => import('./components/TryRover'))

function App() {
  const screen = useCircuit((s) => s.screen)
  const step = useCircuit((s) => s.step)
  const round = useCircuit((s) => s.round)
  const completed = useCircuit((s) => s.completed)
  const startStep = useCircuit((s) => s.startStep)
  const completeStep = useCircuit((s) => s.completeStep)
  const exitToMenu = useCircuit((s) => s.exitToMenu)
  const goHome = useCircuit((s) => s.goHome)
  const openClasses = useCircuit((s) => s.openClasses)

  const status = useAuth((s) => s.status)
  const player = useAuth((s) => s.player)
  const logout = useAuth((s) => s.logout)
  const showBook = useAuth((s) => bookShown(s.account, s.guestAccess))
  const showCourse = useAuth((s) => courseShown(s.account, s.guestAccess))

  // 📖 keep the book on this device for days without internet, and send results that are still waiting here
  useEffect(() => {
    if (!showBook) return
    const go = () => {
      void keepBook().catch(() => {})
      void import('./gameSync').catch(() => {})
    }
    go()
    window.addEventListener('online', go)
    return () => window.removeEventListener('online', go)
  }, [showBook])

  // which page the student came from: leaving a mission or lesson goes back there
  const [from, setFrom] = useState<'classes' | 'book' | 'course'>('classes')
  const [lab, setLab] = useState(false) // 🧪 my sensor lab
  const [trial, setTrial] = useState(false) // 🚀 the Mars rover game, tried from the front page without an account
  const [bookPlace, setBookPlace] = useState<BookPlace | null>(null)
  const [coursePlace, setCoursePlace] = useState<CoursePlace | null>(null)
  const openFrom = (page: typeof from) => () => {
    setFrom(page)
    setBookPlace(null)
    setCoursePlace(null)
    openClasses()
  }

  const item = PATH[step]
  const open = useNextSteps() // the missions and lessons this student's teacher opened
  const goal = useCircuit((s) => s.goal)
  // 🆕 this person has other new things than the app was started with: start it again (only from the first pages, nothing is lost)
  const opened = useAuth((s) => (s.status === 'in' ? s.account?.access : s.status === 'guest' ? s.guestAccess : undefined))
  useEffect(() => {
    if (screen === 'home' || screen === 'menu') fitExtras(opened)
  }, [opened, screen])
  const next = nextToGoal(goal, open, step, completed) ?? nextOpenStep(open, step) // 🎯 on the way to the goal: its next step
  useEffect(() => {
    if (screen !== 'home' && screen !== 'menu') return
    if (status === 'guest') void loadGuestAccess()
    else void refreshAccount()
  }, [screen, status])
  const finishLesson = useCallback(() => {
    if (item) completeStep(item.id)
  }, [item, completeStep])

  if (status === 'out')
    return trial ? (
      <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening the game…</p>}>
        <TryRover onExit={() => setTrial(false)} />
      </Suspense>
    ) : (
      <Welcome onTry={() => setTrial(true)} />
    )
  // 🏅 a party for each chapter finished (one list of celebrated badges per player)
  const party = <BadgeCelebration key={player?.id ?? 'guest'} />
  if (screen === 'play') return <Playground key={`${step}-${round}`} />
  if (screen === 'home' && lab && player && canUse(opened ?? [], LAB) && mayInvent(completed))
    return (
      <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening the lab…</p>}>
        <SensorLab key={player.id} onExit={() => setLab(false)} />
      </Suspense>
    )
  if (screen === 'home')
    return (
      <>
        <Home completed={completed} player={player} onClasses={openFrom('classes')} onSchoolBook={openFrom('book')} onCourse={openFrom('course')} onSensorLab={() => setLab(true)} onFreeBuild={() => startStep(-1)} onLogout={logout} />
        <ClassQuestion key={`class-${player?.id ?? 'guest'}`} />
        {party}
      </>
    )

  return (
    <>
      {from === 'course' && showCourse ? (
        <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening your course…</p>}>
          <CoursePage completed={completed} place={coursePlace} onPlace={setCoursePlace} onPick={startStep} onHome={goHome} />
        </Suspense>
      ) : from === 'book' && showBook ? (
        <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening the book…</p>}>
          <SchoolBook completed={completed} place={bookPlace} onPlace={setBookPlace} onPick={startStep} onHome={goHome} />
        </Suspense>
      ) : (
        <Menu completed={completed} onPick={startStep} onHome={goHome} />
      )}

      {/* a reading lesson opens on top of the menu (or the school book, or the course) */}
      {screen === 'lesson' && item?.kind === 'lesson' && (
        <Lesson
          key={item.id}
          lesson={item.lesson}
          onNext={next !== -1 ? () => startStep(next) : undefined}
          nextLabel={nextLabel(next)}
          onFreeBuild={() => startStep(-1)}
          onExit={exitToMenu}
          onFinish={finishLesson}
        />
      )}
      {party}
    </>
  )
}

export default App
