import { useCallback } from 'react'
import Menu from './components/Menu'
import Home from './components/Home'
import Lesson from './components/Lesson'
import Playground from './Playground'
import { useCircuit } from './store'
import { PATH, nextLabel } from './path'
import Welcome from './components/Welcome'
import { useAuth } from './auth'
import { BadgeCelebration } from './components/Badges'

function App() {
  const screen = useCircuit((s) => s.screen)
  const step = useCircuit((s) => s.step)
  const completed = useCircuit((s) => s.completed)
  const startStep = useCircuit((s) => s.startStep)
  const completeStep = useCircuit((s) => s.completeStep)
  const exitToMenu = useCircuit((s) => s.exitToMenu)
  const goHome = useCircuit((s) => s.goHome)
  const openClasses = useCircuit((s) => s.openClasses)

  const status = useAuth((s) => s.status)
  const player = useAuth((s) => s.player)
  const logout = useAuth((s) => s.logout)

  const item = PATH[step]
  const finishLesson = useCallback(() => {
    if (item) completeStep(item.id)
  }, [item, completeStep])

  if (status === 'out') return <Welcome />
  // 🏅 a party for each chapter finished (one list of celebrated badges per player)
  const party = <BadgeCelebration key={player?.id ?? 'guest'} />
  if (screen === 'play') return <Playground key={step} />
  if (screen === 'home')
    return (
      <>
        <Home completed={completed} player={player} onClasses={openClasses} onFreeBuild={() => startStep(-1)} onLogout={logout} />
        {party}
      </>
    )

  return (
    <>
      <Menu completed={completed} onPick={startStep} onHome={goHome} />

      {/* a reading lesson opens on top of the menu */}
      {screen === 'lesson' && item?.kind === 'lesson' && (
        <Lesson
          key={item.id}
          lesson={item.lesson}
          onNext={step < PATH.length - 1 ? () => startStep(step + 1) : undefined}
          nextLabel={nextLabel(step + 1)}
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
