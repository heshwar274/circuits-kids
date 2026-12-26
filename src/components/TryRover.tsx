import ModulePage from '../modules/ModulePage'
import { SCIENCE_6 } from '../modules/science'

// 🚀 The Mars rover game (Class 6, Chapter 1), free for everyone from the front page, without an account.
// Only this chapter: the rest of 📖 My school book still opens with a code.
export default function TryRover({ onExit }: { onExit: () => void }) {
  return <ModulePage module={SCIENCE_6} player="guest" exitLabel="⬅ Front page" onExit={onExit} />
}
