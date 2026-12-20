import { lazy, Suspense, useEffect, useState } from 'react'
import { BUILD_STARS, MAX_COMMENT } from '../buildRules'
import { partsText } from '../buildText'
import type { BuildsApi, ClassBuildList, Feedback, StudentBuild } from '../cloud'
import { when } from '../staffText'
import BuildPicture from './BuildPicture'
import { Message, Popup, btnMain, btnSoft, input } from './staff'

// ======================================================================
// 🎨 What students made in Free Build: one student's builds, or a whole class.
// Teachers open a build, give it stars and write a comment; the school only looks.
// ======================================================================

const BuildDemo = lazy(() => import('./BuildDemo')) // (brings the whole board along)

// ⭐ stars and a comment for one saved build
function FeedbackBox({ build, give }: { build: StudentBuild; give: NonNullable<BuildsApi['feedback']> }) {
  const [saved, setSaved] = useState<Feedback>(build)
  const [stars, setStars] = useState(build.stars)
  const [comment, setComment] = useState(build.comment)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const changed = stars !== saved.stars || comment.trim() !== saved.comment

  const send = async () => {
    setBusy(true)
    const res = await give(build.id, stars, comment)
    setBusy(false)
    setError(res.ok ? null : res.error)
    if (!res.ok) return
    setSaved(res.data)
    setComment(res.data.comment)
  }
  return (
    <div className="space-y-2 rounded-xl bg-amber-50 p-2">
      <div className="flex items-center gap-1">
        {Array.from({ length: BUILD_STARS }, (_, i) => i + 1).map((n) => (
          <button key={n} onClick={() => setStars(stars === n ? 0 : n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={stars >= n} className={`text-2xl transition active:scale-90 ${stars >= n ? '' : 'opacity-30 grayscale'}`}>
            ⭐
          </button>
        ))}
        <button onClick={() => void send()} disabled={busy || !changed} className={`${btnMain} ml-auto !px-3 !py-1.5`}>
          {busy ? 'Saving…' : changed ? 'Send' : saved.feedback_at ? '✓ Sent' : 'Send'}
        </button>
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={MAX_COMMENT} rows={2} placeholder="Write a comment for the student" aria-label="Comment" className={`${input} text-sm`} />
      {error && <p className="text-sm font-bold text-rose-600">{error}</p>}
    </div>
  )
}

export function BuildCards({ of, api, names }: { of: { student: string } | { code: string }; api: BuildsApi; names?: boolean }) {
  const [data, setData] = useState<(ClassBuildList & { now: number }) | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [show, setShow] = useState<{ title: string; which: { id: string } | { draft: string } } | null>(null)
  const student = 'student' in of ? of.student : ''
  const code = 'code' in of ? of.code : ''

  useEffect(() => {
    let alive = true
    void api.list(student ? { student } : { code }).then((res) => {
      if (!alive) return
      if (res.ok) setData({ ...res.data, now: Date.now() })
      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [api, student, code])

  if (error) return <Message kind="error">{error}</Message>
  if (!data) return <p className="font-semibold text-slate-500">Loading…</p>
  if (!data.builds.length && !data.drafts.length) return <p className="py-2 text-sm font-semibold text-slate-500">Nothing in Free Build yet.</p>

  const who = (b: { avatar: string; username: string }) => `${b.avatar} ${b.username}`
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {data.drafts.map((d) => (
          <div key={`draft-${d.player_id}`} className="flex flex-col gap-2 rounded-xl border-2 border-dashed border-sky-300 p-3">
            <BuildPicture board={d.board} className="h-32 w-full" />
            <p className="break-words font-extrabold text-slate-800">
              {names && <span className="text-sky-700">{who(d)} · </span>}✏️ On the board now
            </p>
            <p className="line-clamp-2 text-xs font-semibold text-slate-500">
              {d.name ? `Changing “${d.name}”, not saved yet` : 'Not saved yet'} · {partsText(d.board)}
              {d.has_code ? ' · 🧩 code' : ''}
            </p>
            <button onClick={() => setShow({ title: `${who(d)}: on the board now`, which: { draft: d.player_id } })} className={`${btnSoft} mt-auto self-start`}>
              ▶ Open
            </button>
          </div>
        ))}
        {data.builds.map((b) => (
          <div key={b.id} className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-slate-200">
            <BuildPicture board={b.board} className="h-32 w-full" />
            <p className="break-words font-extrabold text-slate-800">
              {names && <span className="text-sky-700">{who(b)} · </span>}
              {b.name}
            </p>
            <p className="line-clamp-2 text-xs font-semibold text-slate-500">
              {when(b.updated_at, data.now)} · {partsText(b.board)}
              {b.has_code ? ' · 🧩 code' : ''}
            </p>
            <button onClick={() => setShow({ title: `${who(b)}: ${b.name}`, which: { id: b.id } })} className={`${btnSoft} self-start`}>
              ▶ Open
            </button>
            {api.feedback ? (
              <FeedbackBox build={b} give={api.feedback} />
            ) : (
              b.feedback_at !== null && (
                <p className="break-words rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">
                  {'⭐'.repeat(b.stars)} {b.comment && `💬 ${b.comment}`} <span className="text-xs text-amber-700">{b.comment_by}</span>
                </p>
              )
            )}
          </div>
        ))}
      </div>
      {code && data.builds.length === 100 && <p className="mt-2 text-sm font-semibold text-slate-500">These are the newest 100. Open a student to see all of theirs.</p>}
      {show && (
        <Suspense fallback={null}>
          <BuildDemo title={show.title} load={() => api.open(show.which)} onClose={() => setShow(null)} />
        </Suspense>
      )}
    </>
  )
}

export default function ClassBuilds({ cls, api, onClose }: { cls: { code: string; name: string }; api: BuildsApi; onClose: () => void }) {
  return (
    <Popup title={`🎨 Free builds of ${cls.name}`} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        What your students made in Free Build, newest first. <b>▶ Open</b> shows a build on the board, also for the projector: run it and look at the code. Your stars and comments go to the student only.
      </p>
      <BuildCards of={{ code: cls.code }} api={api} names />
    </Popup>
  )
}
