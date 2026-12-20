import { useCallback, useEffect, useState } from 'react'
import Menu from './components/Menu'
import Home from './components/Home'
import SchoolBook from './components/SchoolBook'
import type { BookPlace } from './components/SchoolBook'
import CoursePage from './components/CoursePage'
import type { CoursePlace } from './components/CoursePage'
import ClassQuestion from './components/ClassQuestion'
import Lesson from './components/Lesson'
import Playground from './Playground'
import { useCircuit } from './store'
import { PATH, nextLabel } from './path'
import Welcome from './components/Welcome'
import { refreshAccount, useAuth } from './auth'
import { bookShown, courseShown } from './cloud'
import { nextOpenStep, useOpenSteps } from './openSteps'
import { BadgeCelebration } from './components/Badges'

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
  const showBook = useAuth((s) => bookShown(s.account))
  const showCourse = useAuth((s) => courseShown(s.account))

  // which page the student came from: leaving a mission or lesson goes back there
  const [from, setFrom] = useState<'classes' | 'book' | 'course'>('classes')
  const [bookPlace, setBookPlace] = useState<BookPlace | null>(null)
  const [coursePlace, setCoursePlace] = useState<CoursePlace | null>(null)
  const openFrom = (page: typeof from) => () => {
    setFrom(page)
    setBookPlace(null)
    setCoursePlace(null)
    openClasses()
  }

  const item = PATH[step]
  const open = useOpenSteps() // the missions and lessons this student's teacher opened
  const next = nextOpenStep(open, step)
  useEffect(() => {
    if (screen === 'home' || screen === 'menu') void refreshAccount()
  }, [screen])
  const finishLesson = useCallback(() => {
    if (item) completeStep(item.id)
  }, [item, completeStep])

  if (status === 'out') return <Welcome />
  // 🏅 a party for each chapter finished (one list of celebrated badges per player)
  const party = <BadgeCelebration key={player?.id ?? 'guest'} />
  if (screen === 'play') return <Playground key={`${step}-${round}`} />
  if (screen === 'home')
    return (
      <>
        <Home completed={completed} player={player} onClasses={openFrom('classes')} onSchoolBook={openFrom('book')} onCourse={openFrom('course')} onFreeBuild={() => startStep(-1)} onLogout={logout} />
        <ClassQuestion key={`class-${player?.id ?? 'guest'}`} />
        {party}
      </>
    )

  return (
    <>
      {from === 'course' && showCourse ? (
        <CoursePage completed={completed} place={coursePlace} onPlace={setCoursePlace} onPick={startStep} onHome={goHome} />
      ) : from === 'book' && showBook ? (
        <SchoolBook completed={completed} place={bookPlace} onPlace={setBookPlace} onPick={startStep} onHome={goHome} />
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
