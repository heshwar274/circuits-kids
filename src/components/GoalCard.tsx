import { useState } from 'react'
import { GOALS, goalOf, goalState, goalWords, openGoals } from '../goals'
import { PATH } from '../path'
import { useOpenSteps } from '../openSteps'
import { useCircuit } from '../store'

// 🎯 on the home screen: choose what to build, then one big button to go on
export default function GoalCard() {
  const open = useOpenSteps()
  const { goal: chosen, completed, setGoal, startStep } = useCircuit()
  const [choosing, setChoosing] = useState(false)
  const goals = openGoals(open)
  if (!goals.length) return null
  const goal = goals.find((g) => g === goalOf(chosen))

  if (!goal || choosing)
    return (
      <section aria-label="Choose what to build" className="mt-2 w-full rounded-3xl border-4 border-white bg-white/80 p-4 shadow-lg sm:p-6">
        <h2 className="text-center text-2xl font-extrabold text-sky-800 sm:text-3xl">🎯 What do you want to build?</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {GOALS.filter((g) => goals.includes(g)).map((g) => {
            const { missionsLeft, done } = goalState(g, completed)
            return (
              <button
                key={g.id}
                onClick={() => {
                  setGoal(g.id)
                  setChoosing(false)
                }}
                className={`flex items-center gap-3 rounded-2xl p-4 text-left shadow transition hover:-translate-y-0.5 active:scale-95 sm:flex-col sm:text-center ${g.look}`}
              >
                <span className="text-5xl" aria-hidden="true">{g.emoji}</span>
                <span>
                  <span className="block text-xl font-extrabold text-slate-800">{g.name}</span>
                  <span className="block font-bold text-slate-700">{g.text}</span>
                  <span className="mt-1 block text-sm font-extrabold text-slate-600">{done ? '⭐ You built it!' : `${missionsLeft} missions`}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>
    )

  const { next, missions, missionsLeft, done } = goalState(goal, completed)
  const step = PATH.findIndex((p) => p.id === next)
  return (
    <section aria-label="What you are building" className="mt-2 w-full rounded-3xl border-4 border-white bg-white/80 p-4 shadow-lg sm:p-6">
      <div className="flex items-center gap-4">
        <span className="text-6xl" aria-hidden="true">{goal.emoji}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-extrabold text-sky-800">{done ? `You built ${goal.your}! 🎉` : missionsLeft ? goalWords(goal, missionsLeft) : `Almost there: ${goal.your}`}</h2>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {Array.from({ length: missions }, (_, i) => (
              <span key={i} className={`h-3 flex-1 rounded-full ${i < missions - missionsLeft ? 'bg-green-500' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!done && (
          <button onClick={() => startStep(step)} className="min-w-0 flex-1 rounded-2xl bg-green-700 px-5 py-4 text-xl font-extrabold text-white shadow hover:bg-green-600 active:scale-95">
            ▶ {PATH[step].title}
          </button>
        )}
        <button onClick={() => setChoosing(true)} className={`rounded-2xl px-4 py-3 font-extrabold shadow active:scale-95 ${done ? 'flex-1 bg-green-700 text-xl text-white hover:bg-green-600' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
          {done ? '🎯 Choose the next thing to build' : 'Change'}
        </button>
      </div>
    </section>
  )
}
