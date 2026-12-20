import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useAuth } from '../auth'
import { MAX_BUILD_NAME } from '../buildRules'
import { newsSeen, openSaved, saveBoard, unsaved } from '../builds'
import { partsText } from '../buildText'
import { Cloud } from '../cloud'
import type { Build } from '../cloud'
import { when } from '../staffText'
import { useCircuit } from '../store'
import BuildPicture from './BuildPicture'

// ======================================================================
// 🎨 Free Build: 💾 Save and 📂 My builds (open, rename, copy, delete), in the top bar.
// ======================================================================

const button = 'rounded-full px-4 py-2 text-sm font-extrabold shadow transition active:scale-95 disabled:opacity-50'
const green = `${button} bg-green-500 text-white hover:bg-green-400`
const white = `${button} bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50`

function Box({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${wide ? 'max-w-3xl' : 'max-w-md'} rounded-3xl border-4 border-violet-300 bg-white p-4 shadow-2xl`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="mr-auto text-xl font-extrabold text-slate-800">{title}</h2>
          <button onClick={onClose} aria-label="Close" className={white}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function NameForm({ label, start, onSave }: { label: string; start: string; onSave: (name: string) => Promise<string | null> }) {
  const [name, setName] = useState(start)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const problem = await onSave(name.trim())
    setBusy(false)
    setError(problem)
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={MAX_BUILD_NAME}
        placeholder="My night lamp"
        aria-label="Name of the build"
        className="w-full rounded-xl border-2 border-violet-200 px-3 py-2 text-lg font-bold text-slate-800 outline-none focus:border-violet-400"
      />
      {error && <p className="font-bold text-rose-600">{error}</p>}
      <button disabled={busy || !name.trim()} className={`${green} w-full`}>
        {busy ? 'Saving…' : label}
      </button>
    </form>
  )
}

type Show =
  | { kind: 'list' }
  | { kind: 'guest' }
  | { kind: 'name'; title: string; start: string; then?: () => void } // a name for what is on the board
  | { kind: 'rename'; build: Build }
  | { kind: 'ask'; then: () => void } // the board has changes that are not saved

export default function FreeBuildBar({ small }: { small: boolean }) {
  const player = useAuth((s) => s.player)
  const inClass = useAuth((s) => !!s.account?.class)
  const news = useAuth((s) => s.account?.buildNews ?? 0)
  const build = useCircuit((s) => s.build)
  const [parts, wires, history, program, lang, code] = [useCircuit((s) => s.parts), useCircuit((s) => s.wires), useCircuit((s) => s.history), useCircuit((s) => s.program), useCircuit((s) => s.lang), useCircuit((s) => s.code)]
  const open = useMemo(() => unsaved({ parts, wires, history, program, lang, code, build }), [parts, wires, history, program, lang, code, build])
  const [show, setShow] = useState<Show | null>(null)
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState<{ good: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!note) return
    const t = setTimeout(() => setNote(null), note.good ? 2500 : 7000)
    return () => clearTimeout(t)
  }, [note])

  // 💾 over the same build, or ask for a name first
  const save = async (then?: () => void) => {
    if (!player) return setShow({ kind: 'guest' })
    if (!parts.length) {
      setShow(null)
      return setNote({ good: false, text: 'Put a part on the board first.' })
    }
    if (!build) return setShow({ kind: 'name', title: '💾 Name your build', start: '', then })
    setSaving(true)
    const problem = await saveBoard()
    setSaving(false)
    // deleted meanwhile: save it as a new one
    if (problem?.code === 'gone') return setShow({ kind: 'name', title: '💾 Name your build', start: build.name, then })
    if (problem) {
      setShow(null)
      return setNote({ good: false, text: problem.error })
    }
    setNote({ good: true, text: `✓ Saved: ${build.name}` })
    then?.()
  }
  // before something else comes on the board
  const leave = (then: () => void) => (open ? setShow({ kind: 'ask', then }) : then())

  const look = `relative shrink-0 rounded-full font-extrabold shadow active:scale-95 disabled:opacity-60 ${small ? 'h-9 w-9 text-base' : 'px-3 py-1.5 text-sm'}`
  return (
    <>
      <button onClick={() => void save()} disabled={saving} title={build ? `Save ${build.name}` : 'Save this build'} aria-label="Save" className={`${look} ${open ? 'bg-violet-500 text-white hover:bg-violet-400' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
        💾{!small && (build && !open ? ' Saved' : ' Save')}
      </button>
      <button onClick={() => setShow(player ? { kind: 'list' } : { kind: 'guest' })} title="My builds" aria-label="My builds" className={`${look} bg-white text-slate-700 hover:bg-slate-50`}>
        📂{!small && ' My builds'}
        {news > 0 && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-rose-500" aria-label="News from your teacher" />}
      </button>
      {note && (
        <p role="status" className={`absolute left-1/2 top-full z-40 mt-2 w-max max-w-[90vw] -translate-x-1/2 rounded-2xl px-4 py-2 text-sm font-extrabold shadow-lg ${note.good ? 'bg-green-500 text-white' : 'bg-amber-200 text-amber-950'}`}>
          {note.text}
        </p>
      )}

      {show?.kind === 'guest' && (
        <Box title="🎒 You are a guest" onClose={() => setShow(null)}>
          <p className="font-bold text-slate-600">Make an account or log in (🏠 Exit, then 💾 Log in to save) to keep your builds. A guest's board is gone when the page closes.</p>
        </Box>
      )}
      {show?.kind === 'name' && (
        <Box title={show.title} onClose={() => setShow(null)}>
          <NameForm
            label="💾 Save"
            start={show.start}
            onSave={async (name) => {
              const problem = await saveBoard(name)
              if (problem) return problem.error
              setShow(null)
              setNote({ good: true, text: `✓ Saved: ${name}` })
              show.then?.()
              return null
            }}
          />
        </Box>
      )}
      {show?.kind === 'rename' && (
        <Box title="✏️ A new name" onClose={() => setShow({ kind: 'list' })}>
          <NameForm
            label="✏️ Change the name"
            start={show.build.name}
            onSave={async (name) => {
              const res = await Cloud.renameBuild(show.build.id, name)
              if (!res.ok) return res.error
              if (build?.id === show.build.id) useCircuit.setState({ build: { ...build, name: res.data.name } })
              setShow({ kind: 'list' })
              return null
            }}
          />
        </Box>
      )}
      {show?.kind === 'ask' && (
        <Box title="Save your board first?" onClose={() => setShow(null)}>
          <p className="mb-3 font-bold text-slate-600">The board has changes that are not saved. They are gone if you go on without saving.</p>
          <div className="flex flex-col gap-2">
            <button onClick={() => void save(show.then)} disabled={saving} className={green}>
              💾 Save, then go on
            </button>
            <button onClick={show.then} className={white}>
              Go on without saving
            </button>
            <button onClick={() => setShow(null)} className={white}>
              ← Stay here
            </button>
          </div>
        </Box>
      )}
      {show?.kind === 'list' && (
        <BuildList
          inClass={inClass}
          openId={build?.id}
          canCopy={parts.length > 0}
          onClose={() => setShow(null)}
          onRename={(b) => setShow({ kind: 'rename', build: b })}
          onSaveCopy={() => setShow({ kind: 'name', title: '💾 Save as a copy', start: build ? `${build.name.slice(0, MAX_BUILD_NAME - 2)} 2` : '' })}
          onNew={() => leave(() => useCircuit.getState().startStep(-1, true))}
          onOpen={(b) =>
            leave(
              () =>
                void openSaved(b.id).then((problem) => {
                  if (!problem) return
                  setShow(null)
                  setNote({ good: false, text: problem })
                }),
            )
          }
        />
      )}
    </>
  )
}

type ListProps = {
  inClass: boolean
  openId?: string
  canCopy: boolean
  onClose: () => void
  onRename: (b: Build) => void
  onSaveCopy: () => void
  onNew: () => void
  onOpen: (b: Build) => void
}

function BuildList({ inClass, openId, canCopy, onClose, onRename, onSaveCopy, onNew, onOpen }: ListProps) {
  const [data, setData] = useState<{ builds: Build[]; max: number; now: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sure, setSure] = useState<string | null>(null) // 🗑️ asks once more
  const [round, setRound] = useState(0)

  useEffect(() => {
    let alive = true
    void Cloud.builds().then((res) => {
      if (!alive) return
      if (!res.ok) return setError(res.error)
      setData({ ...res.data, now: Date.now() })
      if (res.data.builds.some((b) => b.seen === 0)) newsSeen()
    })
    return () => {
      alive = false
    }
  }, [round])

  const act = async (p: Promise<{ ok: true } | { ok: false; error: string }>) => {
    const res = await p
    setSure(null)
    setError(res.ok ? null : res.error)
    if (res.ok) setRound((n) => n + 1)
    return res.ok
  }

  return (
    <Box wide title="📂 My builds" onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button onClick={onNew} className={green}>
          ➕ New build
        </button>
        {canCopy && (
          <button onClick={onSaveCopy} className={white}>
            💾 Save the board as {openId ? 'a copy' : 'a new build'}
          </button>
        )}
        {data && (
          <span className="ml-auto text-sm font-bold text-slate-500">
            {data.builds.length} of {data.max}
          </span>
        )}
      </div>
      {inClass && <p className="mb-3 text-sm font-bold text-slate-500">👩‍🏫 Your teacher can see these, and the board you are working on.</p>}
      {error && <p className="mb-3 rounded-xl bg-amber-100 px-3 py-2 font-bold text-amber-900">{error}</p>}
      {!data && !error && <p className="py-6 text-center font-bold text-slate-500">Loading…</p>}
      {data?.builds.length === 0 && <p className="py-6 text-center font-bold text-slate-500">Nothing saved yet. Build something and press 💾 Save!</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.builds.map((b) => (
          <div key={b.id} className={`flex flex-col gap-2 rounded-2xl p-3 ring-2 ${b.id === openId ? 'ring-violet-400' : 'ring-slate-200'}`}>
            <button onClick={() => onOpen(b)} aria-label={`Open ${b.name}`}>
              <BuildPicture board={b.board} className="h-32 w-full" />
            </button>
            <p className="break-words font-extrabold text-slate-800">
              {b.name} {b.id === openId && <span className="text-xs text-violet-600">(on the board)</span>}
            </p>
            <p className="line-clamp-2 text-xs font-semibold text-slate-500">
              {when(b.updated_at, data.now)} · {partsText(b.board)}
              {b.has_code ? ' · 🧩 code' : ''}
            </p>
            {b.feedback_at !== null && (
              <div className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">
                {b.seen === 0 && <span className="mr-1 rounded-full bg-rose-500 px-2 text-xs text-white">New</span>}
                {'⭐'.repeat(b.stars)} <span className="text-xs text-amber-700">{b.comment_by}</span>
                {b.comment && <p className="break-words">💬 {b.comment}</p>}
              </div>
            )}
            <div className="mt-auto flex flex-wrap gap-1.5">
              <button onClick={() => onOpen(b)} className={`${green} !px-3 !py-1.5`}>
                ▶ Open
              </button>
              <button onClick={() => onRename(b)} title="Rename" aria-label={`Rename ${b.name}`} className={`${white} !px-3 !py-1.5`}>
                ✏️
              </button>
              <button onClick={() => void act(Cloud.copyBuild(b.id))} title="Copy" aria-label={`Copy ${b.name}`} className={`${white} !px-3 !py-1.5`}>
                📄
              </button>
              {sure === b.id ? (
                <button
                  onClick={async () => {
                    if ((await act(Cloud.deleteBuild(b.id))) && b.id === openId) useCircuit.setState({ build: null })
                  }}
                  className={`${button} !px-3 !py-1.5 bg-rose-600 text-white`}
                >
                  Delete for ever?
                </button>
              ) : (
                <button onClick={() => setSure(b.id)} title="Delete" aria-label={`Delete ${b.name}`} className={`${white} !px-3 !py-1.5`}>
                  🗑️
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Box>
  )
}
