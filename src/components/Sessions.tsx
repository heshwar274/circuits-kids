import { useMemo, useState } from 'react'
import { allSlides } from '../missions'
import type { StaffClass, StepCount } from '../cloud'
import { isOpen, openSteps } from '../openSteps'
import { coursePlace } from '../course'
import { quickPlace } from '../course/quick'
import { CHAPTERS, CHAPTER_ORDER } from '../path'
import { demoCode, lessonMinutes, pagesOf, SESSIONS as ALL } from '../teach'
import type { Session } from '../teach'
import { PART_CARDS } from '../teach/partCards'
import { when } from '../staffText'
import { CodeBlock } from './CodeEditor'
import { Card, Message, Popup, btnMain, btnSoft, input } from './staff'
import PrepareMonth from './PrepareMonth'
import TeachSession from './TeachSession'

// ======================================================================
// 📽️ The teacher's list of sessions for one class: prepare, teach, then open it for the students.
// (Only for schools with "Teach by teacher".)
// ======================================================================

type Props = {
  courseOpen: boolean // 🤖 did the owner open an Arduino course for this school? If not, its sessions stay hidden
  classes: StaffClass[]
  counts: StepCount[]
  now: number
  open: (code: string, session: Session, taught: boolean) => Promise<string | null>
}

export default function Sessions({ courseOpen, classes, counts, now, open }: Props) {
  const SESSIONS = useMemo(() => ALL.filter((s) => courseOpen || !(CHAPTERS[s.chapter].course || CHAPTERS[s.chapter].quick)), [courseOpen])
  const [code, setCode] = useState('')
  const [teaching, setTeaching] = useState<Session | null>(null)
  const [notes, setNotes] = useState<Session | null>(null)
  const [month, setMonth] = useState<{ title: string; sessions: Session[] } | null>(null) // 🖨️ what to bring
  const [error, setError] = useState<string | null>(null)
  const cls = classes.find((c) => c.code === code) ?? classes[0]
  if (!cls) return null

  const visible = openSteps(cls.visible)
  const openFor = (s: Session) => {
    const place = coursePlace(s.id) // 🤖 the Arduino course opens week by week
    if (quickPlace(s.id)) return !!cls.quick_start
    return place ? cls.course_week >= place.week : s.steps.every((id) => isOpen(visible, id))
  }
  const nextUp = SESSIONS.find((s) => !cls.taught[s.id])
  // the next week of a course this class has started
  const started = CHAPTERS.flatMap((ch, ci) => ((ch.course || ch.quick) && SESSIONS.some((s) => s.chapter === ci && cls.taught[s.id]) ? [SESSIONS.find((s) => s.chapter === ci && !cls.taught[s.id])] : []))
  const taughtCount = SESSIONS.filter((s) => cls.taught[s.id]).length

  const row = (s: Session) => {
    const at = cls.taught[s.id]
    const isOpenNow = openFor(s)
    const minutes = lessonMinutes(s)
    return (
      <div key={s.id} className={`flex flex-wrap items-center gap-2 rounded-xl p-3 ${s === nextUp || started.includes(s) ? 'bg-sky-50 ring-2 ring-sky-400' : 'ring-1 ring-slate-200'}`}>
        <div className="mr-auto min-w-0">
          <p className="font-extrabold text-slate-800">
            {CHAPTERS[s.chapter].course || CHAPTERS[s.chapter].quick ? '' : `${s.no}. `}
            {s.title}
          </p>
          <p className="text-sm font-semibold text-slate-500">
            {at ? `✅ taught ${when(at, now)}` : isOpenNow ? '🔓 open, not taught' : '🔒 not open yet'} · about {minutes} min · {s.high.emoji} {s.high.title}
          </p>
          {isOpenNow && cls.students > 0 && (
            <p className="text-sm font-semibold text-slate-500">
              ⭐ Finished: {s.items.map((p) => `${p.title} ${counts.find((c) => c.code === cls.code && c.id === p.id)?.n ?? 0}/${cls.students}`).join(' · ')}
            </p>
          )}
        </div>
        <button onClick={() => setNotes(s)} className={btnSoft}>
          📝 Prepare
        </button>
        {!isOpenNow && (
          <button
            onClick={async () => {
              if (!confirm(`Open "${s.title}" for ${cls.name} without teaching it?`)) return
              setError(await open(cls.code, s, false))
            }}
            className={btnSoft}
          >
            🔓 Just open
          </button>
        )}
        <button onClick={() => setTeaching(s)} className={btnMain}>
          ▶ Teach
        </button>
      </div>
    )
  }

  return (
    <Card
      title="📽️ Teaching sessions"
      right={
        <select value={cls.code} onChange={(e) => setCode(e.target.value)} aria-label="Class" className={`${input} max-w-60`}>
          {classes.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      }
    >
      <p className="mb-3 text-sm font-semibold text-slate-500">
        Teach a session, then press <b>✅ Taught</b> on its last page: its lessons and missions open for {cls.name}. {courseOpen && 'A week of the 🤖 Arduino course opens the course up to that week, and a 🚀 Quick start session shows the Quick start. '}{taughtCount} of {SESSIONS.length} taught.
      </p>
      {error && (
        <Message kind="error" onClose={() => setError(null)}>
          {error}
        </Message>
      )}
      <div className="space-y-2">
        {CHAPTER_ORDER.map((ci) => {
          const ch = CHAPTERS[ci]
          const list = SESSIONS.filter((s) => s.chapter === ci)
          if (!list.length) return null
          return (
            <details key={`${cls.code}${ch.from}`} open={nextUp?.chapter === ci || started.some((s) => s?.chapter === ci)} className="rounded-xl p-3 ring-1 ring-slate-200">
              <summary className="cursor-pointer font-extrabold text-slate-800">
                {ch.emoji} {ch.title}{' '}
                <span className="text-sm text-slate-500">
                  {list.filter((s) => cls.taught[s.id]).length} / {list.length} taught
                </span>
              </summary>
              {list.some((s) => s.lively) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
                  🎒 What to bring, to print:
                  {Array.from({ length: Math.ceil(list.length / 4) }, (_, m) => (
                    <button key={m} onClick={() => setMonth({ title: `${ch.title}: month ${m + 1}`, sessions: list.slice(m * 4, m * 4 + 4) })} className={btnSoft}>
                      Month {m + 1}
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-3 space-y-2">{list.map(row)}</div>
            </details>
          )
        })}
      </div>
      {month && <PrepareMonth {...month} onClose={() => setMonth(null)} />}
      {notes && <Notes session={notes} onClose={() => setNotes(null)} />}
      {teaching && (
        <TeachSession session={teaching} className={cls.name} taught={!!cls.taught[teaching.id]} onTaught={() => open(cls.code, teaching, true)} onClose={() => setTeaching(null)} />
      )}
    </Card>
  )
}

// 📝 what the teacher reads before the class (never shown on the projector)
function Notes({ session: s, onClose }: { session: Session; onClose: () => void }) {
  const head = 'mt-4 mb-1 text-lg font-extrabold text-sky-800'
  const experiment = s.experiment ?? s.lively?.table
  return (
    <Popup title={`📝 ${s.title}`} onClose={onClose}>
      <div className="font-semibold text-slate-700">
        <p className="text-sm text-slate-500">Only for you. Read it before the class.</p>

        <h3 className={head}>⏱️ Plan</h3>
        <ol className="list-decimal pl-6">
          {pagesOf(s).map((p, i) => (
            <li key={i}>
              {p.title} <span className="text-sm text-slate-500">({p.extra ? 'extra, if there is time' : `${p.minutes} min`})</span>
            </li>
          ))}
        </ol>

        <h3 className={head}>🗣️ Start with</h3>
        <p>{s.hook}</p>

        {s.items.map((p) =>
          p.kind === 'lesson' ? (
            <div key={p.id}>
              <h3 className={head}>🎬 Lesson: {p.title}</h3>
              {allSlides(p.lesson).map((sl) => (
                <p key={sl.title} className="mb-2">
                  <b>{/[.!?]$/.test(sl.title) ? sl.title : `${sl.title}.`}</b> {sl.text}
                  {sl.deeper && <span className="block text-sm text-violet-700">🔬 {sl.deeper}</span>}
                </p>
              ))}
            </div>
          ) : null,
        )}

        <h3 className={head}>💡 Know more</h3>
        {s.ideas.map((i) => (
          <p key={i.title} className="mb-2">
            <b>{i.title}.</b> {i.text}
          </p>
        ))}

        {s.lively && (
          <>
            {s.lively.meet?.map((id) => {
              const c = PART_CARDS[id]
              return (
                <div key={id}>
                  <h3 className={head}>🎁 New part: {c.name}</h3>
                  <p>
                    {c.does} {c.like}
                  </p>
                  <p className="text-rose-700">⚠️ {c.care}</p>
                </div>
              )
            })}
            <h3 className={head}>🙋 Be the Arduino: {s.lively.act.title}</h3>
            <ol className="list-decimal pl-6">
              {s.lively.act.steps.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <h3 className={head}>🤔 What will happen?</h3>
            <p>{s.lively.vote.q}</p>
            <p>
              ✅ {s.lively.vote.options[s.lively.vote.answer]}. {s.lively.vote.why}
            </p>
            <h3 className={head}>🏆 Team challenge</h3>
            <p>{s.lively.challenge.task}</p>
            <ol className="list-decimal pl-6">
              {s.lively.challenge.levels.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <p>{s.lively.challenge.win}</p>
          </>
        )}

        {experiment && (
          <>
            <h3 className={head}>{experiment.title}</h3>
            <p>
              <b>You need:</b> {experiment.need.join(', ')}.
            </p>
            <p className="my-1 text-rose-700">⚠️ {experiment.safe}</p>
            <ol className="list-decimal pl-6">
              {experiment.steps.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <p className="mt-1">👀 {experiment.see}</p>
            {experiment.noKit && (
              <p className="mt-1">
                <b>No kit?</b> {experiment.noKit}
              </p>
            )}
          </>
        )}

        {s.demos.map((d) => (
          <div key={d.title}>
            <h3 className={head}>🧑‍💻 {d.title}</h3>
            <CodeBlock code={demoCode(d)} />
            {d.change.map((c) => (
              <p key={c} className="mt-1">
                🧪 {c}
              </p>
            ))}
          </div>
        ))}

        {s.bug && (
          <>
            <h3 className={head}>🐞 Find the mistake</h3>
            <CodeBlock code={s.bug.code} />
            <p className="mt-1">✅ {s.bug.why}</p>
          </>
        )}

        <h3 className={head}>
          {s.high.emoji} {s.high.title}
        </h3>
        <p>{s.high.text}</p>

        <h3 className={head}>❓ Questions and answers</h3>
        {s.asks.map((a) => (
          <p key={a.q} className="mb-2">
            <b>{a.q}</b>
            <br />✅ {a.a}
          </p>
        ))}

        {s.mistakes && (
          <>
            <h3 className={head}>⚠️ What students often get wrong</h3>
            <ul className="list-disc pl-6">
              {s.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        )}

        {s.items.map((p) =>
          p.kind === 'mission' ? (
            <div key={p.id}>
              <h3 className={head}>🔧 Mission: {p.title}</h3>
              <ol className="list-decimal pl-6">
                {p.mission.steps.map((st) => (
                  <li key={st.label}>
                    {st.label} <span className="block text-sm text-slate-500">{st.hint}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null,
        )}
        {s.homework && (
          <>
            <h3 className={head}>🏠 Homework</h3>
            <p>{s.homework}</p>
          </>
        )}
      </div>
    </Popup>
  )
}
