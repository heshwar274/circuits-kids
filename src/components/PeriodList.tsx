import { useState } from 'react'
import type { Module } from '../modules/types'
import type { Period } from '../teach/periods/types'
import { EXAMS } from '../teach/exams'
import ChapterPapers from './ChapterPapers'
import type { Paper } from './ChapterPapers'
import PeriodLesson from './PeriodLesson'
import PeriodPlan from './PeriodPlan'
import { btnMain, btnSoft } from './staff'
import { useGame } from './useGame'
import { useTaught } from './useTaught'

// 🗓️ The lessons of one chapter: prepare, teach, taught
export default function PeriodList({ module: m, periods }: { module: Module; periods: Period[] }) {
  const game = useGame(m)
  const [taught, mark] = useTaught()
  const [plan, setPlan] = useState<number | null>(null)
  const [teach, setTeach] = useState<number | null>(null)
  const [paper, setPaper] = useState<Paper | null>(null) // 🖨️ a worksheet or the exam
  const exam = EXAMS[m.id]
  return (
    <div className="mt-4 space-y-2">
      <h3 className="font-extrabold text-slate-800">🗓️ One topic at a time: {periods.length} lessons of 40 minutes</h3>
      {periods.map((p, i) => {
        const id = `${m.id}-${i + 1}`
        const done = taught.includes(id)
        const level = game?.levels[i]
        return (
          <div key={id} className="flex flex-wrap items-center gap-2 rounded-xl p-3 ring-1 ring-slate-200">
            <div className="min-w-0 flex-1 basis-60">
              <p className="font-extrabold text-slate-800">
                {i + 1}. {level ? `${level.emoji} ${level.sum.concept}` : `Period ${i + 1}`}
              </p>
              <p className="text-sm font-semibold text-slate-500">
                {p.see[0]} {p.see[1]}
              </p>
            </div>
            <button onClick={() => setPlan(i)} className={btnSoft} aria-label={`Prepare period ${i + 1}`}>📝 Prepare</button>
            {p.sheet && <button onClick={() => setPaper({ kind: 'sheet', no: i })} className={btnSoft} aria-label={`Worksheet ${i + 1}`}>📄 Worksheet</button>}
            <button onClick={() => setTeach(i)} className={btnMain} aria-label={`Teach period ${i + 1}`}>▶ Teach</button>
            <button onClick={() => mark(id, !done)} aria-pressed={done} title="A note for you, on this computer only" className={`${btnSoft} ${done ? '!bg-emerald-100 !text-emerald-900' : ''}`}>
              {done ? '✅ Taught' : 'Not taught yet'}
            </button>
          </div>
        )
      })}
      {exam && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
          <div className="min-w-0 flex-1 basis-60">
            <p className="font-extrabold text-slate-800">🎓 Chapter test, 25 marks</p>
            <p className="text-sm font-semibold text-slate-600">Multiple choice, assertion and reason, short and long answers, a case. With a marking scheme.</p>
          </div>
          <button onClick={() => setPaper({ kind: 'exam' })} className={btnMain}>🎓 Open the test</button>
        </div>
      )}
      {paper && <ChapterPapers module={m} game={game} periods={periods} exam={exam} paper={paper} onClose={() => setPaper(null)} />}
      {plan !== null && teach === null && <PeriodPlan module={m} game={game} period={periods[plan]} no={plan} onTeach={() => setTeach(plan)} onClose={() => setPlan(null)} />}
      {teach !== null && (
        <PeriodLesson
          module={m}
          game={game}
          period={periods[teach]}
          no={teach}
          onTaught={() => {
            mark(`${m.id}-${teach + 1}`, true)
            setTeach(null)
            setPlan(null)
          }}
          onClose={() => setTeach(null)}
        />
      )}
    </div>
  )
}
