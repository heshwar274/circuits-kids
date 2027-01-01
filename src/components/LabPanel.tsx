import { firstState } from '../lab/types'
import type { Lab, LabControl, LabState, LabView } from '../lab/types'
import { mixOrder, useSeed } from '../mix'

const btn = 'rounded-xl px-3 py-2 text-sm font-extrabold shadow transition active:scale-95'
const idle = 'bg-white text-slate-700 hover:bg-sky-50'

function Control({ c, s, set }: { c: LabControl; s: LabState; set: (patch: LabState) => void }) {
  const v = s[c.key] ?? 0
  switch (c.kind) {
    case 'pick':
      return (
        <div>
          <p className="mb-1 text-sm font-extrabold text-slate-700">{c.label}</p>
          <div className="flex flex-wrap gap-1.5">
            {c.options.map((o, i) => (
              <button key={o} onClick={() => set({ [c.key]: i })} aria-pressed={v === i} className={`${btn} ${v === i ? 'bg-sky-500 text-white' : idle}`}>
                {o}
              </button>
            ))}
          </div>
        </div>
      )
    case 'slide':
      return (
        <label className="block text-sm font-extrabold text-slate-700">
          {c.label}
          <span className="flex items-center gap-2 font-bold">
            {c.ends[0]}
            <input type="range" min={c.min} max={c.max} step={c.step} value={v} onChange={(e) => set({ [c.key]: Number(e.target.value) })} className="h-8 w-full cursor-pointer accent-sky-500" />
            {c.ends[1]}
          </span>
        </label>
      )
    case 'hold': {
      const up = () => v && set({ [c.key]: 0 })
      return (
        <button
          onPointerDown={() => set({ [c.key]: 1 })}
          onPointerUp={up}
          onPointerLeave={up}
          onPointerCancel={up}
          onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && set({ [c.key]: 1 })}
          onKeyUp={up}
          onContextMenu={(e) => e.preventDefault()}
          className={`${btn} w-full touch-none select-none ${v ? 'bg-pink-500 text-white' : idle}`}
        >
          {v ? c.on : c.label}
        </button>
      )
    }
    case 'toggle':
      return (
        <button onClick={() => set({ [c.key]: v ? 0 : 1 })} aria-pressed={!!v} className={`${btn} w-full ${v ? 'bg-emerald-500 text-white' : idle}`}>
          {v ? c.on : c.label}
        </button>
      )
    case 'tap':
      return (
        <button onClick={() => set({ [c.key]: v + 1 })} className={`${btn} w-full bg-amber-200 text-slate-800 hover:bg-amber-300`}>
          {c.label}
        </button>
      )
  }
}

type Props = { lab: Lab; s: LabState; view: LabView; done: boolean; set: (patch: LabState) => void; onRun: (go: boolean) => void; onClose: () => void; code?: LabCode }
// 🕵️ an experiment with code: what the code says, without leaving the experiment
type LabCode = { ready: boolean; serial: string[]; trouble: { line: number; library?: string } | null; open: () => void }

// 🔬 the experiment beside the board: the problem, the guess, the moving scene and what you can do in it
export default function LabPanel({ lab, s, view, done, set, onRun, onClose, code }: Props) {
  const guessed = s.guess >= 0
  const seed = useSeed()
  const { guess } = lab
  const right = s.guess === guess.answer
  return (
    <section className="flex h-full flex-col gap-2 overflow-y-auto rounded-2xl border-4 border-sky-300 bg-sky-50 p-2.5 shadow-xl" aria-label="Experiment">
      <header className="flex items-center gap-2">
        <h2 className="text-lg font-extrabold text-sky-800">🔬 Experiment</h2>
        {guessed && (
          <button onClick={() => set({ ...firstState(lab), guess: s.guess })} className={`${btn} ml-auto ${idle}`}>
            ↺ Start over
          </button>
        )}
        <button onClick={onClose} title="Close" className={`${btn} ${guessed ? '' : 'ml-auto'} ${idle}`}>
          ✕
        </button>
      </header>

      {!guessed && <p className="rounded-xl bg-amber-100 px-3 py-2 font-bold text-slate-700">{lab.problem}</p>}

      <svg viewBox="0 0 400 240" className="sticky top-0 z-10 w-full shrink-0 rounded-xl border-2 border-slate-300 bg-white" role="img" aria-label={lab.say(s, view)}>
        {lab.draw(s, view)}
      </svg>

      {guessed ? (
        <>
          <p className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-700" aria-live="polite">
            {lab.say(s, view)}
          </p>
          {code && (code.trouble || code.serial.length > 0) && (
            <div className="rounded-xl bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-emerald-300" aria-live="polite">
              {code.trouble ? (
                <button onClick={code.open} className="text-left text-amber-300 underline">{code.trouble.library ? '📚 Your code needs a library. Open 🧩 Code and install it.' : `🐞 Your code has a mistake on line ${code.trouble.line}. Open 🧩 Code.`}</button>
              ) : (
                <>
                  <p className="text-xs text-slate-300">🧩 Your code says:</p>
                  {code.serial.slice(-3).map((l, i) => <p key={i} className="truncate">{l}</p>)}
                </>
              )}
            </div>
          )}
          {!view.running && code && !code.ready && (
            <button onClick={code.open} className={`${btn} bg-indigo-500 text-white hover:bg-indigo-400`}>
              🧩 First write your code
            </button>
          )}
          {!view.running && (!code || code.ready) && (
            <button onClick={() => onRun(true)} className={`${btn} bg-green-500 text-white hover:bg-green-400`}>
              ▶ Start: bring it to life
            </button>
          )}
          <div className="flex flex-col gap-2">
            {lab.controls.filter((c) => !c.when || c.when(s)).map((c) => (
              <Control key={c.key} c={c} s={s} set={set} />
            ))}
          </div>
          {done ? (
            <div className={`rounded-xl px-3 py-2 text-sm font-bold ${right ? 'bg-green-100 text-green-900' : 'bg-orange-100 text-orange-900'}`}>
              <p className="font-extrabold">{right ? '🎯 Your guess was right!' : `😮 Surprise! You guessed “${guess.options[s.guess]}”. It is “${guess.options[guess.answer]}”.`}</p>
              <p>{guess.why}</p>
            </div>
          ) : (
            <p className="text-sm font-bold text-slate-500">🤔 Your guess: {guess.options[s.guess]}</p>
          )}
          {lab.model && <p className="text-xs font-bold text-slate-500">🧸 This is a model. {lab.model}</p>}
        </>
      ) : (
        <div className="rounded-xl border-2 border-violet-300 bg-violet-50 p-2.5">
          <p className="mb-2 font-extrabold text-slate-800">🤔 Guess first: {guess.question[0].toUpperCase() + guess.question.slice(1)}</p>
          <div className="flex flex-col gap-1.5">
            {mixOrder(guess.options, guess.answer, seed).map((i) => (
              <button key={i} onClick={() => set({ guess: i })} className={`${btn} text-left ${idle}`}>
                {guess.options[i]}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
