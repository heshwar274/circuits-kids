import Menu from './components/Menu'
import Playground from './Playground'
import { useCircuit } from './store'

function App() {
  const screen = useCircuit((s) => s.screen)
  const completed = useCircuit((s) => s.completed)
  const startMission = useCircuit((s) => s.startMission)

  if (screen === 'menu') {
    return (
      <Menu
        completed={completed}
        onPick={startMission}
        onFreeBuild={() => startMission(-1)}
      />
    )
  }

  return <Playground />
}

export default App