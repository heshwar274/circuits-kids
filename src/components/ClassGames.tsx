import { Fragment, useEffect, useState } from 'react'
import type { GamesApi, StaffClass, Student } from '../cloud'
import { moduleById, modulesOf } from '../modules'
import { starText } from '../modules/score'
import type { Slip } from '../modules/score'
import { sumStars } from '../modules/work'
import type { GameRow } from '../modules/work'
import { bookGradeOf } from '../schoolBooks'
import { when } from '../staffText'
import { Message, Popup, btnSoft, input } from './staff'
import { partName, useGame } from './useGame'

// ======================================================================
// 🎮 What the students did in the chapter games, for their teacher and their school:
// a whole book on one page, one chapter with every level and what was hard, and one student with every reason.
// ======================================================================

const LEVELS = [0, 1, 2, 3, 4]
const TEST = 15
const done = (r: GameRow | undefined) => Object.keys(r?.stars ?? {}).length

function useGames(api: GamesApi, of: Parameters<GamesApi>[0]) {
  const key = JSON.stringify(of)
  const [got, setGot] = useState<{ key: string; rows?: GameRow[]; error?: string } | null>(null)
  useEffect(() => {
    let alive = true
    void api(JSON.parse(key) as Parameters<GamesApi>[0]).then((res) => alive && setGot(res.ok ? { key, rows: res.data.games } : { key, error: res.error }))
    return () => {
      alive = false
    }
  }, [api, key])
  return got?.key === key ? got : null
}

function Reasons({ slips }: { slips: Slip[] | undefined }) {
  if (!slips?.length) return <span className="text-emerald-700">no mistakes</span>
  return <ul className="list-disc pl-5">{slips.map((s, i) => <li key={i}>{s.kind === 'help' ? '💡 needed a hint: ' : ''}{s.text}</li>)}</ul>
}

// every level of one student in one chapter, with the reasons for the stars
function Levels({ row }: { row: GameRow }) {
  const m = moduleById(row.id)
  const game = useGame(m)
  if (!m) return null
  const weak = Object.entries(row.weak)
  return (
    <div className="space-y-1 text-sm font-semibold text-slate-700">
      {LEVELS.map((i) => (
        <div key={i}>
          <b>{i + 1}. {game?.levels[i]?.title ?? `Level ${i + 1}`}</b> {row.stars[i] ? <>{starText(row.stars[i])} <Reasons slips={row.why?.[i]} /></> : <span className="text-slate-400">not done yet</span>}
        </div>
      ))}
      <p>
        <b>📝 Test:</b> {row.best === null ? 'not taken yet' : `${row.best} of ${TEST}`}
        {weak.length > 0 && <> · wrong answers in: {weak.map(([k, n]) => `${partName(m, game, Number(k))} (${n})`).join(', ')}</>}
      </p>
    </div>
  )
}

// ---------- one student, all chapters ----------

export function StudentGames({ student, api, now }: { student: Student; api: GamesApi; now: number }) {
  const got = useGames(api, { student: student.id })
  if (got?.error) return <Message kind="error">{got.error}</Message>
  if (!got?.rows) return <p className="font-semibold text-slate-500">Loading…</p>
  if (!got.rows.length) return <p className="font-semibold text-slate-500">No chapter played yet.</p>
  return (
    <div className="space-y-2">
      {[...got.rows].sort((a, b) => b.at - a.at).map((r) => {
        const m = moduleById(r.id)
        return m && (
          <details key={r.id} className="rounded-xl p-3 ring-1 ring-slate-200">
            <summary className="cursor-pointer font-extrabold text-slate-800">
              {m.mission?.emoji} Class {m.grade}, chapter {m.no}: {m.title} <span className="text-sm text-amber-700">⭐ {sumStars(r.stars)} / 15 · 📝 {r.best === null ? '–' : `${r.best} / ${TEST}`}</span>{' '}
              <span className="text-xs font-semibold text-slate-500">{when(r.at, now)}</span>
            </summary>
            <div className="mt-2"><Levels row={r} /></div>
          </details>
        )
      })}
    </div>
  )
}

// ---------- one class: the whole book ----------

const shade = (n: number, stars: number) => (!n ? 'bg-slate-50 text-slate-400' : n < 5 ? 'bg-amber-50 text-amber-900' : stars >= 12 ? 'bg-emerald-200 text-emerald-900' : 'bg-emerald-50 text-emerald-900')

function BookTable({ rows, students, grade, onChapter }: { rows: GameRow[]; students: Student[]; grade: number; onChapter: (id: string) => void }) {
  const chapters = modulesOf(grade)
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-slate-500">Stars of 15 for each chapter. Tap a chapter to see its levels, and what was hard. Yellow: started. Green: all 5 levels done.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead>
            <tr>
              <th className="px-2 py-1 text-left text-xs uppercase text-slate-500">Student</th>
              {chapters.map((m) => (
                <th key={m.id} className="px-0.5 py-1">
                  <button onClick={() => onChapter(m.id)} title={`${m.title}: see the levels`} className="min-h-11 min-w-11 rounded-lg bg-sky-50 px-1 font-extrabold text-sky-800 ring-1 ring-sky-200 hover:bg-sky-100">{m.no}<span className="block text-base leading-none">{m.mission?.emoji}</span></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="whitespace-nowrap px-2 py-1 text-left font-extrabold text-slate-800">{s.avatar} {s.username}</td>
                {chapters.map((m) => {
                  const r = rows.find((x) => x.player_id === s.id && x.id === m.id)
                  const stars = sumStars(r?.stars)
                  return <td key={m.id} className="p-0.5"><span className={`block rounded-lg py-1.5 font-extrabold ${shade(done(r), stars)}`}>{done(r) ? stars : '–'}</span></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ---------- one class: one chapter, its levels, and what was hard ----------

function ChapterView({ rows, students, id, now, onOpen }: { rows: GameRow[]; students: Student[]; id: string; now: number; onOpen?: (s: Student) => void }) {
  const [shown, setShown] = useState<string | null>(null)
  const m = moduleById(id)
  const game = useGame(m)
  if (!m) return null
  const names = new Set(students.map((s) => s.id))
  const mine = rows.filter((r) => names.has(r.player_id))
  const started = mine.filter((r) => done(r) > 0)
  const tests = mine.filter((r) => r.best !== null)
  const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / (list.length || 1)
  const levels = LEVELS.map((i) => {
    const got = mine.filter((r) => r.stars[i])
    // the same mistake of many students first
    const why = new Map<string, number>()
    for (const r of got) for (const text of new Set((r.why?.[i] ?? []).map((s) => s.text))) why.set(text, (why.get(text) ?? 0) + 1)
    return { i, n: got.length, avg: average(got.map((r) => r.stars[i])), why: [...why].sort((a, b) => b[1] - a[1]).slice(0, 3) }
  })
  const weak = new Map<string, number>()
  for (const r of tests) for (const [k, n] of Object.entries(r.weak)) weak.set(k, (weak.get(k) ?? 0) + n)
  const missing = students.filter((s) => !started.some((r) => r.player_id === s.id))
  return (
    <div className="space-y-3">
      <p className="font-bold text-slate-700">
        {started.length} of {students.length} started · {started.filter((r) => done(r) >= 5).length} finished all 5 levels · 📝 {tests.length ? `test average ${average(tests.map((r) => r.best ?? 0)).toFixed(1)} of ${TEST} (${tests.length} took it)` : 'nobody took the test yet'}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {levels.map(({ i, n, avg, why }) => (
          <div key={i} className={`rounded-xl p-3 ring-1 ${n && avg < 2 ? 'bg-rose-50 ring-rose-200' : 'ring-slate-200'}`}>
            <p className="font-extrabold text-slate-800">{game?.levels[i]?.emoji} {i + 1}. {game?.levels[i]?.title ?? 'Level'} <span className="text-sm font-bold text-slate-500">{game?.levels[i]?.idea}</span></p>
            <p className="text-sm font-bold text-slate-600">{n ? `${n} done · average ⭐ ${avg.toFixed(1)} of 3` : 'nobody yet'}{n > 0 && avg < 2 && <span className="ml-2 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-extrabold text-white">Teach this again</span>}</p>
            {why.length > 0 && <ul className="mt-1 list-disc pl-5 text-sm font-semibold text-slate-600">{why.map(([text, k]) => <li key={text}>{k > 1 && <b>{k} students: </b>}{text}</li>)}</ul>}
          </div>
        ))}
        {weak.size > 0 && (
          <div className="rounded-xl p-3 ring-1 ring-slate-200">
            <p className="font-extrabold text-slate-800">📝 Wrong answers in the test</p>
            <ul className="mt-1 list-disc pl-5 text-sm font-semibold text-slate-600">{[...weak].sort((a, b) => b[1] - a[1]).map(([k, n]) => <li key={k}>{partName(m, game, Number(k))}: {n}</li>)}</ul>
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>{['Student', ...LEVELS.map((i) => `${i + 1}`), 'Test', 'Last played', ''].map((h, i) => <th key={i} className="whitespace-nowrap px-2 py-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const r = mine.find((x) => x.player_id === s.id)
              return r && (
                <Fragment key={s.id}>
                  <tr className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-2 py-2 font-extrabold text-slate-800">{onOpen ? <button onClick={() => onOpen(s)} className="text-sky-700 underline">{s.avatar} {s.username}</button> : `${s.avatar} ${s.username}`}</td>
                    {LEVELS.map((i) => <td key={i} className="whitespace-nowrap px-1 py-2 text-xs">{r.stars[i] ? starText(r.stars[i]) : '–'}</td>)}
                    <td className="whitespace-nowrap px-2 py-2 font-bold">{r.best ?? '–'}</td>
                    <td className="whitespace-nowrap px-2 py-2">{when(r.at, now)}</td>
                    <td className="px-2 py-2"><button aria-expanded={shown === s.id} onClick={() => setShown(shown === s.id ? null : s.id)} className={btnSoft}>{shown === s.id ? 'Hide' : 'Why?'}</button></td>
                  </tr>
                  {shown === s.id && <tr><td colSpan={9} className="bg-slate-50 p-3"><Levels row={r} /></td></tr>}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      {missing.length > 0 && <p className="text-sm font-bold text-slate-600">⏳ Not started yet: {missing.map((s) => s.username).join(', ')}</p>}
    </div>
  )
}

export default function ClassGames({ cls, students, api, now, onOpen, onClose }: { cls: StaffClass; students: Student[]; api: GamesApi; now: number; onOpen?: (s: Student) => void; onClose: () => void }) {
  // the class most students study in
  const [grade, setGrade] = useState(() => {
    const all = students.map((s) => bookGradeOf(s.grade)).filter((g): g is number => g !== null)
    return [...new Set(all)].sort((a, b) => all.filter((g) => g === b).length - all.filter((g) => g === a).length)[0] ?? 6
  })
  const [id, setId] = useState('')
  const got = useGames(api, id ? { code: cls.code, id } : { code: cls.code, grade })
  return (
    <Popup title={`📖 Book results: ${cls.name}`} onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select value={grade} onChange={(e) => { setGrade(Number(e.target.value)); setId('') }} aria-label="Class of the book" className={`${input} !w-auto`}>
          {[6, 7, 8, 9, 10].map((g) => <option key={g} value={g}>Class {g} book</option>)}
        </select>
        <select value={id} onChange={(e) => setId(e.target.value)} aria-label="Chapter" className={`${input} min-w-0 !w-auto max-w-full flex-1`}>
          <option value="">All chapters</option>
          {modulesOf(grade).map((m) => <option key={m.id} value={m.id}>{m.no}. {m.title}</option>)}
        </select>
      </div>
      {!cls.show_book && <div className="mb-3"><Message>The students of this class do not see My school book now. Their teacher can switch <b>📖 School book</b> to “Shown”.</Message></div>}
      {got?.error && <Message kind="error">{got.error}</Message>}
      {!got && <p className="font-semibold text-slate-500">Loading…</p>}
      {!students.length && <p className="font-semibold text-slate-500">No students in this class yet.</p>}
      {got?.rows && students.length > 0 && (id
        ? <ChapterView key={id} rows={got.rows} students={students} id={id} now={now} onOpen={onOpen} />
        : <BookTable rows={got.rows} students={students} grade={grade} onChapter={setId} />)}
    </Popup>
  )
}
