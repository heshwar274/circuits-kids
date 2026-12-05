import { useCallback } from 'react'
import Menu from './components/Menu'
import Lesson from './components/Lesson'
import Playground from './Playground'
import { useCircuit } from './store'
import { PATH, nextLabel } from './path'

function App() {
  const screen = useCircuit((s) => s.screen)
  const step = useCircuit((s) => s.step)
  const completed = useCircuit((s) => s.completed)
  const startStep = useCircuit((s) => s.startStep)
  const completeStep = useCircuit((s) => s.completeStep)
  const exitToMenu = useCircuit((s) => s.exitToMenu)

  const item = PATH[step]
  const finishLesson = useCallback(() => {
    if (item) completeStep(item.id)
  }, [item, completeStep])

  if (screen === 'play') return <Playground key={step} />

  return (
    <>
      <Menu completed={completed} onPick={startStep} onFreeBuild={() => startStep(-1)} />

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
    </>
  )
}

export default App
