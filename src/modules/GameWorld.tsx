import { useState } from 'react'
import { moduleFor } from '.'
import { useGameSync } from '../gameSync'
import { readWork } from './keep'
import { bookInfo, SUBJECTS } from './subjects'
import type { Subject } from './subjects'
import { sumStars } from './work'
import type { Module } from './types'

// 🗺️ The game world of a class: one island for every chapter. A built game can be played;
// the others say "coming soon".

type Chapter = { no: number; emoji: string; title: string }
type Props = { grade: number; chapters: Chapter[]; player: string; onOpen: (m: Module) => void; isLocked?: (chapter: number) => boolean } // locked: not opened by the owner

export default function GameWorld({ grade, chapters, player, onOpen, isLocked }: Props) {
  const [only, setOnly] = useState<Subject | null>(null)
  useGameSync((s) => s.round) // stars from another device came in: count again
  if (!chapters.some((c) => moduleFor(grade, c.no)?.mission)) return null
  const subjectOf = (no: number) => bookInfo(moduleFor(grade, no)?.id ?? '')?.subject
  const subjects = (Object.keys(SUBJECTS) as Subject[]).filter((s) => chapters.some((c) => subjectOf(c.no) === s))
  return (
    <section aria-label={`Class ${grade} game world`} className="mb-8 w-full rounded-3xl bg-gradient-to-b from-sky-400 to-cyan-600 p-4 shadow-lg sm:p-6">
      <h2 className="text-center text-2xl font-extrabold text-white drop-shadow sm:text-3xl">🗺️ Class {grade} Science: all chapters</h2>
      <p className="mt-1 text-center text-lg font-bold text-sky-50">Every chapter of your school book, taught as a game with a story.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Subject">
        {[null, ...subjects].map((s) => (
          <button key={s ?? 'all'} aria-pressed={only === s} onClick={() => setOnly(s)} className={`min-h-11 rounded-full px-4 py-1 font-extrabold shadow active:scale-95 ${only === s ? 'bg-slate-900 text-white' : 'bg-white text-slate-800'}`}>
            {s ? `${SUBJECTS[s].emoji} ${SUBJECTS[s].name} (${chapters.filter((c) => subjectOf(c.no) === s).length})` : `All (${chapters.length})`}
          </button>
        ))}
      </div>
      <ol className="mt-4 grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 sm:grid-cols-3">
        {chapters.filter((c) => !only || subjectOf(c.no) === only).map((c) => {
          const m = moduleFor(grade, c.no)
          const game = m?.mission
          const info = m && bookInfo(m.id)
          const locked = !!game && !!isLocked?.(c.no)
          const stars = m && game ? sumStars(readWork(m.id, player).stars) : 0
          const max = game ? game.levels * 3 : 0
          return (
            <li key={c.no} className="flex">
              <button
                disabled={!game}
                onClick={() => m && onOpen(m)}
                className={`flex w-full flex-col items-center rounded-[2rem] border-4 p-3 text-center shadow-lg transition active:scale-95 ${locked ? 'border-white bg-slate-200' : game ? 'border-amber-300 bg-lime-200 hover:-translate-y-1 hover:bg-lime-100' : 'border-white/40 bg-white/30'}`}
              >
                <span className={`text-4xl ${game ? '' : 'opacity-60 grayscale'}`}>{locked ? '🔒' : (game?.emoji ?? c.emoji)}</span>
                {info && <span className={`rounded-full px-2 py-0.5 text-sm font-extrabold ${SUBJECTS[info.subject].chip}`}>{SUBJECTS[info.subject].emoji} {SUBJECTS[info.subject].name}</span>}
                <span className={`mt-1 text-xs font-extrabold uppercase ${game ? 'text-lime-800' : 'text-white'}`}>Chapter {c.no}</span>
                <span className={`text-base font-extrabold leading-tight ${game ? 'text-slate-800' : 'text-white'}`}>{c.title}</span>
                {info && (
                  <span className="my-2 block w-full space-y-0.5 rounded-xl bg-white/80 p-2 text-left text-sm font-bold leading-tight text-slate-800">
                    {info.topics.map((x) => <span key={x} className="block pl-3 -indent-3">• {x}</span>)}
                  </span>
                )}
                {game && <span className="mb-2 text-sm font-bold leading-tight text-slate-600">Story: {game.title}</span>}
                <span className={`mt-auto rounded-full px-2 py-0.5 text-sm font-extrabold ${game ? (stars === max ? 'bg-amber-400 text-slate-900' : 'bg-white text-amber-700') : 'text-white/90'}`}>
                  {game ? `⭐ ${stars} / ${max}` : '🛠️ coming soon'}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
