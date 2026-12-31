import { useState } from 'react'
import { FILMS, GUIDES, PLANS, PRO, canUse } from '../access'
import type { Access } from '../access'
import type { StaffClass } from '../cloud'
import { modulesOf } from '../modules'
import { periodsOf } from '../teach/periods'
import ChapterGuide from './ChapterGuide'
import ChapterRecap from './ChapterRecap'
import GameDemo from './GameDemo'
import PeriodList from './PeriodList'
import ProCard from './ProCard'
import { Card, btnSoft, input } from './staff'

// 🎮 The teacher teaches a chapter of the school book with its game: a guide to prepare, and the game on the projector.
const BOOK_CLASSES = [6, 7, 8, 9, 10]
const gradeOf = (name: string) => BOOK_CLASSES.find((g) => new RegExp(`(^|\\D)${g}(\\D|$)`).test(name))

// what the owner ticked for this school (access.ts). Nothing ticked = no card
export default function ChapterGames({ classes, access }: { classes: StaffClass[]; access: Access }) {
  const [grade, setGrade] = useState(() => classes.map((c) => gradeOf(c.name)).find(Boolean) ?? 6)
  const [no, setNo] = useState(1)
  const [guide, setGuide] = useState(false)
  const [level, setLevel] = useState<number | null>(null)
  const chapters = modulesOf(grade)
  const m = chapters.find((x) => x.no === no) ?? chapters[0]
  const periods = canUse(access, PLANS) ? periodsOf(m.id) : undefined
  const guides = canUse(access, GUIDES)
  return (
    <Card title="🎓 Teach a chapter of the science book">
      <div className="mb-3 space-y-1 text-sm font-semibold text-slate-500">
        {canUse(access, FILMS) && <p><b>🎬 The whole chapter in 1 period</b>: a film that you explain. Ready for <b>Chapters 1, 2 and 3</b> of every class.</p>}
        {canUse(access, PRO) && <p><b>🚀 Beyond the book</b>: five technologies that belong to the chapter, and how a student can become such an expert.</p>}
        {guides && <p><b>📝 Prepare the game</b>: how to start, an activity, each level with questions and answers, and homework. <b>▶ Show</b>: the game on the projector, with every level open.</p>}
        {canUse(access, PLANS) && <p><b>🗓️ Lessons of 40 minutes</b>: for Classes 7 and 8. <b>Class 8</b> also has worksheets, a chapter test and help for a class that did not get it.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select value={grade} onChange={(e) => { setGrade(Number(e.target.value)); setNo(1) }} aria-label="Class of the book" className={`${input} !w-auto`}>
          {BOOK_CLASSES.map((g) => <option key={g} value={g}>Class {g}</option>)}
        </select>
        <select value={m.no} onChange={(e) => setNo(Number(e.target.value))} aria-label="Chapter" className={`${input} min-w-0 !w-auto max-w-full flex-1`}>
          {chapters.map((x) => <option key={x.id} value={x.no}>{x.no}. {x.title}</option>)}
        </select>
        {guides && (
          <>
            <button onClick={() => setGuide(true)} className={btnSoft}>📝 Prepare the game</button>
            <button onClick={() => setLevel(0)} className={btnSoft}>▶ Show chapter {m.no}: {m.title}</button>
          </>
        )}
      </div>
      {canUse(access, FILMS) && <ChapterRecap key={`recap-${m.id}`} module={m} />}
      {canUse(access, PRO) && <ProCard key={`pro-${m.id}`} module={m} />}
      {periods && <PeriodList key={m.id} module={m} periods={periods} />}
      {guide && level === null && <ChapterGuide module={m} onShow={setLevel} onClose={() => setGuide(false)} />}
      {level !== null && <GameDemo module={m} level={level} onClose={() => setLevel(null)} />}
    </Card>
  )
}
