import { useState } from 'react'
import type { ReactNode } from 'react'
import { useFrames } from '../../../components/MagnetParts'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import { E } from '../../game/art'
import { cheer, click, thud } from '../../game/sounds'
import { range } from '../../game/tools'
import { useSteps } from '../../game/useSteps'
import { Stage, Txt } from '../../kit'
import { useScore } from '../../score'

// 🕵️ Pieces of the detective game: a level with steps under the case board, and calls for help.

const CLUES: [emoji: string, text: string][] = [['🥤', 'It was alive'], ['🦠', 'A bacterium'], ['🤢', 'Hides in the gut'], ['💧', 'Found in the well'], ['🥣', 'Bina is innocent']]

type Step = { todo: string; hint: string; result: Result; patience?: number; view: (win: () => void) => ReactNode }
export function CaseLevel({ no, steps, onDone }: { no: number; steps: Step[]; onDone: () => void }) {
  const { step, done, finish, next } = useSteps(steps.length, onDone)
  const s = steps[step]
  return (
    <>
      <ol aria-label="Case board" className="mb-3 grid grid-cols-5 gap-1 rounded-2xl bg-amber-800 p-2">
        {CLUES.map(([emoji, text], i) => (
          <li key={text} className={`flex flex-col items-center rounded-lg px-0.5 py-1 text-center text-xs font-extrabold leading-tight ${i < no ? 'bg-white text-slate-800' : 'bg-amber-700 text-amber-200'}`}>
            <span className="text-xl">{i < no ? emoji : '❔'}</span>{i < no ? text : `Clue ${i + 1}`}
          </li>
        ))}
      </ol>
      <Coach step={step} steps={steps.length} todo={s.todo} hint={s.hint} patience={s.patience ?? 45} result={done ? s.result : null} onNext={next} last="⭐ Pin the clue to the board">
        <div key={step} className="space-y-3">{s.view(() => finish(step))}</div>
      </Coach>
    </>
  )
}

// ---------- calls for help: every call needs one of the helpers. A wrong one goes wrong in its own way ----------

export type Helper = { id: string; name: string; draw: (t: number) => ReactNode; oops: string } // drawn around 0 0, about 90 wide
export type Call = { emoji: string; text: string; right: string; ok: string; bad: string; good: string } // bad, good: the emoji after a wrong and after the right helper
export function Calls({ calls, helpers, onWin }: { calls: Call[]; helpers: Helper[]; onWin: () => void }) {
  const [at, setAt] = useState(0)
  const [sent, setSent] = useState<{ id: string; ok: boolean } | null>(null)
  const [t, setT] = useState(0)
  const { miss } = useScore()
  useFrames((dt) => setT((v) => v + dt))
  const c = calls[at]
  const send = (h: Helper) => {
    if (sent?.ok) return
    const ok = h.id === c.right
    setSent({ id: h.id, ok })
    if (ok) {
      if (at === calls.length - 1) { cheer(); setTimeout(onWin, 1500) } else click()
    } else {
      thud()
      miss(`${c.text} You sent: ${h.name}. ${h.oops}`)
    }
  }
  const who = helpers.find((h) => h.id === sent?.id)
  return (
    <div className="space-y-3">
      <Stage w={460} h={190} label={c.text}>
        <rect width={460} height={190} fill={sent ? (sent.ok ? '#dcfce7' : '#ffe4e6') : '#fef3c7'} />
        <E x={340 + (sent && !sent.ok ? Math.sin(t * 30) * 4 : 0)} y={98} s={92}>{sent ? (sent.ok ? c.good : c.bad) : c.emoji}</E>
        {who && <g transform={`translate(130 ${95 + Math.sin(t * 6) * 5}) scale(1.6)`}>{who.draw(t)}</g>}
        {!who && <Txt x={130} y={112} size={48}>{Math.floor(t * 2) % 2 ? '📞' : '☎️'}</Txt>}
        {range(calls.length).map((i) => <circle key={i} cx={20 + i * 22} cy={18} r={7} fill={i < at || (i === at && sent?.ok) ? '#16a34a' : '#fff'} stroke="#334155" strokeWidth="2" />)}
      </Stage>
      <p className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{c.text}</p>
      {sent && <p role="status" className={`rounded-2xl bg-white px-4 py-2 text-lg font-bold ${sent.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{sent.ok ? `✅ ${c.ok}` : `❌ ${who?.oops}`}</p>}
      {sent?.ok ? at < calls.length - 1 && <button onClick={() => { setSent(null); setAt(at + 1) }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">Next call ➜</button> : (
        <div role="group" aria-label="Who can help?" className="grid grid-cols-2 gap-2">
          {helpers.map((h) => (
            <button key={h.id} data-id={h.id} onClick={() => send(h)} className="flex min-h-24 flex-col items-center justify-center rounded-2xl border-4 border-slate-200 bg-white p-1 active:scale-95">
              <svg viewBox="-52 -30 104 60" className="h-16 w-full" aria-hidden="true">{h.draw(0)}</svg>
              <span className="text-base font-extrabold leading-tight text-slate-800">{h.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
