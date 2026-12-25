import { useRest } from '../score'
import { Says } from './People'
import type { Person } from './People'
import { click } from './sounds'

// the student's own answer, the expert's reply, and "Got it"
type Props = { you: Person; expert: Person; answer: string; reply: string; good?: boolean; onOk: () => void }

export default function Reply({ you, expert, answer, reply, good = true, onOk }: Props) {
  useRest()
  return (
    <div className="space-y-3">
      <Says p={you} mood={good ? 'happy' : 'puzzled'}>{answer}</Says>
      <Says p={expert}>{reply}</Says>
      <button onClick={() => { click(); onOk() }} className="min-h-12 w-full rounded-full bg-fuchsia-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">👍 Got it</button>
    </div>
  )
}
