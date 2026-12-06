import { useState } from 'react'
import type { BoardType } from '../board'
import { describeProgram, missingBlocks } from '../codeHelp'
import { programToCode, scanProgram } from '../program'
import type { Program } from '../program'
import { useCircuit } from '../store'
import { libraryFor } from '../libraries'
import type { Library } from '../libraries'

// 💡 Code help: a ladder of hints, from "what must it do?" to the whole answer.
type Props = {
  goal: string // what the code must do, in words
  solution: Program
  program: Program // the kid's blocks right now
  board: BoardType
  lang: 'blocks' | 'code'
  phoneLink: 'wifi' | 'bluetooth'
  onUse: () => void // put the answer in the code panel
  onClose: () => void
}

export default function CodeHelp({ goal, solution, program, board, lang, phoneLink, onUse, onClose }: Props) {
  const [level, setLevel] = useState(1) // 1 goal · 2 what is missing · 3 the blocks / code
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
          <div className="rounded-2xl bg-white p-3 shadow">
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
                <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs leading-5 text-green-300">{code}</pre>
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
            <p className="mt-2 text-xs font-bold text-slate-500">Try building it yourself first: copying is OK, but you learn more by doing!</p>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-t-2 border-amber-200 bg-amber-100 px-4 py-2">
        {level < 3 ? (
          <button onClick={() => setLevel(level + 1)} className="flex-1 rounded-full bg-amber-400 py-2 font-extrabold text-amber-950 shadow hover:bg-amber-300">
            {level === 1 ? 'Which blocks do I need? ➜' : 'Show me the answer ➜'}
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
