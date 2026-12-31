import { useState } from 'react'
import { ASKED, NEEDED, quizMarks } from '../course/quick'
import type { Unit } from '../course/quick'
import { mixOrder, newSeed } from '../mix'
import { PATH } from '../path'
import Mascot from './Mascot'

const mixed = <T,>(list: T[]): T[] => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

type Props = { unit: Unit; marks: string[]; buildDone: boolean; onMarks: (marks: string[]) => void; onBuild: () => void; onClose: () => void }

// 🎯 Show what you know, part 1: five questions from a set of twelve. Right and wrong are only told at the end.
export default function QuickTest({ unit, marks, buildDone, onMarks, onBuild, onClose }: Props) {
  const [asked] = useState(() => {
    const seed = newSeed()
    const chosen = mixed(unit.quiz.map((_, n) => n)).slice(0, ASKED)
    const sizes = chosen.map((n) => unit.quiz[n].options.length)
    return chosen.map((n, i) => ({ n, options: mixOrder(unit.quiz[n].options, 0, seed, { n: i, sizes }).map((k) => unit.quiz[n].options[k]) }))
  })
  const [at, setAt] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const finished = at >= asked.length
  const passed = asked.length - wrong.length >= NEEDED
  const help = [...new Set(wrong.map((n) => unit.quiz[n].m - 1))].sort().map((i) => PATH.find((p) => p.id === unit.steps[i])!.title)

  const pick = (option: string) => {
    const { n } = asked[at]
    const now = option === unit.quiz[n].options[0] ? wrong : [...wrong, n]
    setWrong(now)
    setAt(at + 1)
    if (at + 1 === asked.length) onMarks(quizMarks(unit, now, marks))
  }
  const question = finished ? null : unit.quiz[asked[at].n]

  return (
    <div role="dialog" aria-modal="true" aria-label="Show what you know" className="fixed inset-0 z-50 flex overflow-y-auto bg-sky-900/50 p-4">
      <div className="m-auto w-full max-w-lg rounded-3xl border-4 border-amber-300 bg-white p-5 shadow-2xl">
        <div className="flex items-center gap-2">
          <h2 className="mr-auto text-xl font-extrabold text-sky-800">🎯 Show what you know: {unit.title}</h2>
          <button onClick={onClose} aria-label="Close" className="h-11 w-11 shrink-0 rounded-full bg-slate-100 font-extrabold text-slate-600 hover:bg-slate-200">
            ✕
          </button>
        </div>
        {question ? (
          <>
            <p className="mt-1 text-sm font-extrabold text-slate-500">
              Question {at + 1} of {asked.length}
            </p>
            <p className="mt-3 text-lg font-extrabold text-slate-800">{question.q}</p>
            {question.code && <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-green-300">{question.code}</pre>}
            <div className="mt-4 space-y-2">
              {asked[at].options.map((o) => (
                <button
                  key={`${at}${o}`}
                  onClick={() => pick(o)}
                  className="block w-full rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-3 text-left font-bold text-sky-900 hover:border-sky-400"
                >
                  {o}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mt-3 flex items-center gap-3">
              <Mascot happy={passed} small />
              <p className="text-lg font-extrabold text-sky-800">
                {passed
                  ? `${asked.length - wrong.length} of ${asked.length} right: you know this! ${buildDone ? 'You built it, too, so this part is done. 🎉' : 'Now show that you can build it.'}`
                  : `Good try! ${asked.length - wrong.length} of ${asked.length} right. ${help.length === 1 ? 'This mission' : 'These missions'} will help you: ${help.join(', ')}.`}
              </p>
            </div>
            {wrong.length > 0 && (
              <ul className="mt-3 space-y-2">
                {wrong.map((n) => (
                  <li key={n} className="rounded-2xl bg-amber-50 px-3 py-2 font-bold text-amber-900">
                    {unit.quiz[n].q}
                    <span className="block text-sm">💡 {unit.quiz[n].why}</span>
                  </li>
                ))}
              </ul>
            )}
            {!passed && <p className="mt-3 text-sm font-bold text-slate-600">Finish one more of them, and you can try again with new questions.</p>}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {passed && !buildDone && (
                <button onClick={onBuild} className="rounded-full bg-green-500 px-5 py-3 font-extrabold text-white shadow hover:bg-green-400">
                  🔧 Part 2: build it
                </button>
              )}
              <button onClick={onClose} className="rounded-full bg-sky-100 px-5 py-3 font-extrabold text-sky-700 shadow hover:bg-sky-200">
                {passed ? 'Back to my course' : 'Let’s learn'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
