import { useEffect, useState } from 'react'
import type { BoardType } from '../board'
import { explainLine } from '../arduino/explain'
import { describeProgram, missingBlocks } from '../codeHelp'
import { programToCode, scanProgram } from '../program'
import type { Program } from '../program'
import { useCircuit } from '../store'
import { libraryFor } from '../libraries'
import type { Library } from '../libraries'

// 💡 Code help: a ladder of hints, from "what must it do?" to the whole answer.
// Try first: the next hint opens after the student changed their code, or after a minute.
// The answer is there to read and type, not to copy. (A teacher showing a mission has it all at once.)
export const HINT_WAIT = 60_000 // ms
export type HelpStep = { level: number; at: number; work: string } // the hint open now, since when, and the student's code at that moment
type Props = {
  goal: string // what the code must do, in words
  solution: Program
  program: Program // the kid's blocks right now
  board: BoardType
  lang: 'blocks' | 'code'
  phoneLink: 'wifi' | 'bluetooth'
  step: HelpStep
  work: string // the student's code now (to see that they tried something)
  onNext: () => void // open the next hint
  teacher?: boolean // a teacher's demo: no waiting, and the answer can be put in
  seen?: boolean // the student is in a class: say that the teacher can see how they did it
  onUse: () => void // put the answer in the code panel
  onClose: () => void
}

export default function CodeHelp({ goal, solution, program, board, lang, phoneLink, step, work, onNext, teacher, seen, onUse, onClose }: Props) {
  const level = step.level // 1 goal · 2 what is missing · 3 the blocks / code
  const [time, setTime] = useState(() => Date.now())
  const left = Math.max(0, Math.ceil((step.at + HINT_WAIT - time) / 1000))
  const ready = teacher || left === 0 || step.work.replace(/\s/g, '') !== work.replace(/\s/g, '')
  useEffect(() => {
    if (ready || level >= 3) return
    const t = setInterval(() => setTime(Date.now()), 500)
    return () => clearInterval(t)
  }, [ready, level])
  const [view, setView] = useState<'blocks' | 'code'>(lang)
  const [sure, setSure] = useState(false)
  const lines = describeProgram(solution)
  const missing = missingBlocks(scanProgram(program).types, scanProgram(solution).types)
  const code = programToCode(solution, board, phoneLink)
  const installed = useCircuit((st) => st.libraries)
  // the libraries the typed answer #includes that must be installed first
  const needs = [...code.matchAll(/#include\s*[<"]([\w./]+)[>"]/g)].map((m) => libraryFor(m[1])).filter((l): l is Library => !!l && !l.builtIn)

  return (
    <div className="absolute right-3 top-3 z-30 flex max-h-[calc(100%-1.5rem)] w-[26rem] max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-3xl border-4 border-amber-300 bg-amber-50 shadow-2xl">
      <div className="flex items-center gap-2 bg-amber-300 px-4 py-2">
        <span className="text-xl">💡</span>
        <p className="flex-1 font-extrabold text-amber-900">Code help</p>
        <span className="text-xs font-extrabold text-amber-800">Hint {level} of 3</span>
        <button onClick={onClose} className="ml-2 rounded-full bg-white/70 px-2 font-extrabold text-amber-900 hover:bg-white" title="Close">
          ✕
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {/* hint 1: the goal */}
        <div className="rounded-2xl bg-white p-3 shadow">
          <p className="text-xs font-extrabold uppercase text-amber-700">🎯 What must your code do?</p>
          <p className="mt-1 font-bold text-slate-700">{goal}</p>
        </div>

        {/* hint 2: which blocks are still missing */}
        {level >= 2 && (
          <div className="rounded-2xl bg-white p-3 shadow">
            <p className="text-xs font-extrabold uppercase text-amber-700">🧩 Blocks you need</p>
            {missing.length === 0 ? (
              <p className="mt-1 font-bold text-green-700">✅ You have all the kinds of blocks! Check the pins, the numbers and the order.</p>
            ) : (
              <>
                <p className="mt-1 text-sm font-bold text-slate-600">Your code still needs:</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {missing.map((m) => (
                    <span key={m} className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-extrabold text-indigo-700">
                      {m}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* hint 3: the whole answer */}
        {level >= 3 && (
          // (nothing here can be selected or copied)
          <div
            onCopy={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="select-none rounded-2xl bg-white p-3 shadow [-webkit-touch-callout:none]"
          >
            <div className="flex items-center gap-2">
              <p className="flex-1 text-xs font-extrabold uppercase text-amber-700">📋 One answer that works</p>
              <div className="flex rounded-full bg-slate-100 p-0.5 text-xs font-extrabold">
                {(['blocks', 'code'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`rounded-full px-2.5 py-1 ${view === v ? 'bg-indigo-500 text-white' : 'text-slate-500'}`}
                  >
                    {v === 'blocks' ? '🧩 Blocks' : '⌨️ Code'}
                  </button>
                ))}
              </div>
            </div>
            {view === 'blocks' ? (
              <div className="mt-2 space-y-1">
                {lines.map((l, i) => (
                  <p
                    key={i}
                    style={{ marginLeft: `${l.depth * 1.1}rem` }}
                    className={
                      l.kind === 'heading'
                        ? 'pt-1 text-xs font-extrabold text-indigo-700'
                        : l.kind === 'branch'
                          ? 'w-fit rounded-lg bg-amber-200 px-2 py-0.5 text-sm font-extrabold text-amber-900'
                          : 'w-fit rounded-lg bg-sky-100 px-2 py-0.5 text-sm font-bold text-sky-900'
                    }
                  >
                    {l.text}
                  </p>
                ))}
              </div>
            ) : (
              <>
                <div className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs leading-5">
                  {code.split('\n').map((l, i) => {
                    const words = explainLine(l)
                    return (
                      <div key={i} className="min-h-5">
                        <code className="whitespace-pre text-green-300">{l}</code>
                        {words && <p className="whitespace-pre-wrap pb-1 font-sans font-bold text-sky-200" style={{ paddingLeft: `${l.match(/^\s*/)![0].length + 1}ch` }}>{words}</p>}
                      </div>
                    )
                  })}
                </div>
                {needs.length > 0 && (
                  <p className="mt-1 text-xs font-bold text-slate-600">
                    📚 This code needs:{' '}
                    {needs.map((l) => (
                      <span key={l.id} className={`mr-1 rounded px-1 ${installed.includes(l.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                        {l.name} {installed.includes(l.id) ? '✓ installed' : '(install it in 📚 Libraries)'}
                      </span>
                    ))}
                  </p>
                )}
              </>
            )}
            <p className="mt-2 text-xs font-bold text-slate-500">{teacher ? 'Students can read this answer, but not copy it.' : lang === 'code' ? '⌨️ Read a line, see what it means, then type it in your code.' : '🧩 Read a block, find it, then put it in your code.'}</p>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-t-2 border-amber-200 bg-amber-100 px-4 py-2">
        {level < 3 ? (
          <div className="flex-1">
            <button
              onClick={onNext}
              disabled={!ready}
              className="w-full rounded-full bg-amber-400 py-2 font-extrabold text-amber-950 shadow hover:bg-amber-300 disabled:bg-amber-200 disabled:text-amber-800 disabled:shadow-none"
            >
              {ready ? (level === 1 ? 'Which blocks do I need? ➜' : 'Show me the answer ➜') : `🔒 Try it first! (${left} s)`}
            </button>
            {!ready && <p className="mt-1 text-center text-xs font-bold text-amber-900">Change something in your code and the next hint opens at once.</p>}
            {seen && level === 2 && <p className="mt-1 text-center text-xs font-bold text-amber-900">Your teacher can see which hints you used. That's OK!</p>}
          </div>
        ) : !teacher ? (
          <button onClick={onClose} className="flex-1 rounded-full bg-indigo-500 py-2 font-extrabold text-white shadow hover:bg-indigo-400">
            I understand it ➜
          </button>
        ) : sure ? (
          <>
            <button onClick={() => setSure(false)} className="flex-1 rounded-full bg-white py-2 font-extrabold text-slate-600 shadow">
              No, keep mine
            </button>
            <button
              onClick={() => {
                onUse()
                onClose()
              }}
              className="flex-1 rounded-full bg-green-500 py-2 font-extrabold text-white shadow hover:bg-green-400"
            >
              Yes, replace it
            </button>
          </>
        ) : (
          <button onClick={() => setSure(true)} className="flex-1 rounded-full bg-indigo-500 py-2 font-extrabold text-white shadow hover:bg-indigo-400">
            ✨ Put this {lang === 'code' ? 'code' : 'blocks'} in for me
          </button>
        )}
      </div>
    </div>
  )
}
