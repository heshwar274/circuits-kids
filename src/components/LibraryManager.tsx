import { useEffect, useRef, useState } from 'react'
import { useCircuit } from '../store'
import { useAuth } from '../auth'
import { LIBRARIES } from '../libraries'
import type { Library } from '../libraries'
import type { BoardType } from '../board'
import { CodeBlock } from './CodeEditor'

// 📚 The Library Manager: find a library, install it into your own space, then #include it.
// Built-in libraries come with the board; everything else must be installed first.

type Job = { id: string; stage: 'download' | 'install'; pct: number }

export default function LibraryManager({ board, highlight }: { board: BoardType | null; highlight?: string | null }) {
  const installed = useCircuit((s) => s.libraries)
  const install = useCircuit((s) => s.installLibrary)
  const remove = useCircuit((s) => s.removeLibrary)
  const player = useAuth((s) => s.player)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(highlight ?? null)
  const [job, setJob] = useState<Job | null>(null)
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearInterval(timer.current), [])

  // pretend to download and install, like the real Library Manager (about 2 seconds)
  const startInstall = (lib: Library) => {
    if (job) return
    setJob({ id: lib.id, stage: 'download', pct: 0 })
    window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      setJob((j) => (j && j.pct < 100 ? { ...j, pct: j.pct + 10, stage: j.pct + 10 < 60 ? 'download' : 'install' } : j))
    }, 180)
  }
  // when the bar is full, the library goes into the player's space
  useEffect(() => {
    if (!job || job.pct < 100) return
    window.clearInterval(timer.current)
    install(job.id)
    const t = window.setTimeout(() => setJob(null), 0)
    return () => window.clearTimeout(t)
  }, [job, install])

  const q = query.trim().toLowerCase()
  const matches = (l: Library) => !q || [l.name, l.by, l.about, l.forParts ?? '', ...l.headers].some((t) => t.toLowerCase().includes(q))
  const fits = (l: Library) => !l.esp32 || board !== 'arduino'
  const shown = LIBRARIES.filter(matches)
  const mine = shown.filter((l) => !l.builtIn && installed.includes(l.id))
  const toInstall = shown.filter((l) => !l.builtIn && !installed.includes(l.id))
  const builtIn = shown.filter((l) => l.builtIn)

  const card = (l: Library) => {
    const isMine = installed.includes(l.id)
    const busy = job?.id === l.id
    return (
      <div key={l.id} className={`rounded-2xl bg-white p-2.5 shadow-sm ${highlight === l.id && !isMine ? 'ring-4 ring-amber-400' : ''}`}>
        <div className="flex items-start gap-2">
          <span className="text-2xl">{l.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-slate-800">
              {l.name} <span className="font-bold text-slate-400">· {l.version}</span>
            </p>
            <p className="text-[11px] font-bold text-slate-500">
              by {l.by}
              {l.helper && <span className="ml-1 rounded bg-violet-100 px-1 text-violet-700">Circuit Kids helper</span>}
              {l.esp32 && <span className="ml-1 rounded bg-sky-100 px-1 text-sky-700">ESP32</span>}
            </p>
          </div>
          {l.builtIn ? (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-extrabold text-slate-500">Built in</span>
          ) : isMine ? (
            confirmRemove === l.id ? (
              <span className="flex shrink-0 gap-1">
                <button onClick={() => (remove(l.id), setConfirmRemove(null))} className="rounded-full bg-rose-500 px-2 py-1 text-xs font-extrabold text-white">
                  Remove
                </button>
                <button onClick={() => setConfirmRemove(null)} className="rounded-full bg-slate-100 px-2 py-1 text-xs font-extrabold text-slate-600">
                  Keep
                </button>
              </span>
            ) : (
              <button onClick={() => setConfirmRemove(l.id)} title="Remove it from your space" className="shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-xs font-extrabold text-emerald-700 hover:bg-rose-100 hover:text-rose-700">
                ✓ Installed
              </button>
            )
          ) : (
            <button
              onClick={() => startInstall(l)}
              disabled={!!job || !fits(l)}
              title={fits(l) ? 'Install it into your space' : 'This one is only for the ESP32'}
              className="shrink-0 rounded-full bg-indigo-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-indigo-600 disabled:opacity-40"
            >
              ⬇ Install
            </button>
          )}
        </div>
        {busy && job && (
          <div className="mt-2">
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-indigo-500 transition-all duration-150" style={{ width: `${job.pct}%` }} />
            </div>
            <p className="mt-0.5 text-[11px] font-bold text-indigo-600">
              {job.stage === 'download' ? `Downloading ${l.name}…` : `Installing into ${player ? `${player.username}'s` : 'your'} space…`}
            </p>
          </div>
        )}
        <p className="mt-1 text-xs font-bold text-slate-600">{l.about}</p>
        {l.forParts && <p className="text-[11px] font-bold text-slate-400">For: {l.forParts}</p>}
        <button onClick={() => setOpen(open === l.id ? null : l.id)} className="mt-1 text-[11px] font-extrabold text-indigo-600 hover:underline">
          {open === l.id ? '▲ Hide example' : `▼ How to use it (${l.headers.map((h) => `#include <${h}>`).join(', ')})`}
        </button>
        {open === l.id && (
          <div className="mt-1">
            <CodeBlock code={l.example} />
            {!l.builtIn && !isMine && <p className="mt-1 text-[11px] font-bold text-amber-700">Install it first, or your code can't use it.</p>}
          </div>
        )}
      </div>
    )
  }

  const section = (title: string, list: Library[], empty: string) => (
    <div>
      <p className="mb-1 mt-2 text-xs font-extrabold uppercase tracking-wide text-indigo-700">
        {title} ({list.length})
      </p>
      <div className="space-y-2">{list.length ? list.map(card) : <p className="text-xs font-bold text-slate-400">{empty}</p>}</div>
    </div>
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b-2 border-indigo-200 px-2 py-1.5">
        <p className="text-xs font-bold text-slate-600">
          📚 <b>Library Manager</b>: libraries are ready-made code. Install one into{' '}
          <b>{player ? `${player.avatar} ${player.username}'s space` : 'your space'}</b>, then <span className="font-mono">#include</span> it in your code.
        </p>
        {!player && <p className="text-[11px] font-bold text-amber-700">Playing as a guest: your libraries are forgotten when you close the page. Log in to keep them.</p>}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Search: screen, DHT, servo, remote…"
          className="mt-1.5 w-full rounded-xl border-2 border-indigo-200 bg-white px-2 py-1 text-sm font-bold outline-none focus:border-indigo-400"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2 pt-0">
        {section('✅ Installed in your space', mine, 'Nothing installed yet.')}
        {section('⬇ Ready to install', toInstall, q ? 'No library matches that search.' : 'You have installed them all!')}
        {section('📦 Built in (no install needed)', builtIn, '')}
      </div>
    </div>
  )
}
