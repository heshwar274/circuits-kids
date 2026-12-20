import { useAuth } from './auth'
import { markOf } from './buildRules'
import { Cloud } from './cloud'
import { EMPTY_SKETCH } from './arduino/empty'
import { packBoard } from './savedBoard'
import { useCircuit } from './store'

// ======================================================================
// 🎨 Saved Free Builds, for the student: what is on the board now, and saving it.
// (The unfinished board is kept by itself with the progress: see auth.ts.)
// ======================================================================

type S = ReturnType<typeof useCircuit.getState>

// something on the board that is not in My builds (yet)?
export function unsaved(s: Pick<S, 'parts' | 'wires' | 'history' | 'program' | 'lang' | 'code' | 'build'>): boolean {
  const board = packBoard(s)
  if (s.build) return markOf(board, s.code) !== s.build.mark
  return board !== '' || s.code.trim() !== EMPTY_SKETCH.trim()
}

// When the game itself moves a part (out from under Volt), a saved build stays "saved":
// call this before the move, and what it gives back (if anything) after it.
export function unchangedBuild(): (() => void) | null {
  const s = useCircuit.getState()
  if (s.demo || s.step !== -1 || !s.build || unsaved(s)) return null
  const id = s.build.id
  return () => {
    const now = useCircuit.getState()
    if (now.build?.id === id) useCircuit.setState({ build: { ...now.build, mark: markOf(packBoard(now), now.code) } })
  }
}

// save what is on the board: over the build it came from, or (with a name) as a new one. null = saved
export async function saveBoard(name?: string): Promise<{ error: string; code: string } | null> {
  const s = useCircuit.getState()
  const [board, code] = [packBoard(s), s.code]
  if (!board) return { error: 'Put a part on the board first.', code: 'empty' }
  const res = await Cloud.saveBuild({ ...(name === undefined ? { id: s.build?.id } : { name }), board, code })
  if (!res.ok) return { error: res.code === 'offline' ? 'No internet right now. Your board is kept on this device: press 💾 Save again later.' : res.error, code: res.code }
  useCircuit.setState({ build: { id: res.data.id, name: res.data.name, mark: markOf(board, code) } })
  return null
}

export async function openSaved(id: string): Promise<string | null> {
  const res = await Cloud.openBuild(id)
  if (!res.ok) return res.error
  const s = useCircuit.getState()
  s.openBuild(res.data.board, res.data.code, { id, name: res.data.name, mark: '' })
  // (the fingerprint of the board as it stands now: the same build can be written down a little differently)
  const now = useCircuit.getState()
  useCircuit.setState({ build: { id, name: res.data.name, mark: markOf(packBoard(now), now.code) } })
  return null
}

// the student looked at the stars and comments
export function newsSeen() {
  const { account, setAccount } = useAuth.getState()
  if (account?.buildNews) setAccount({ ...account, buildNews: 0 })
  void Cloud.seenBuilds()
}
