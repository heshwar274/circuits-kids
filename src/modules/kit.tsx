import type { ReactNode } from 'react'

// Small pieces that every lab uses.

export const Stage = ({ w, h, top = 0, label, children }: { w: number; h: number; top?: number; label: string; children: ReactNode }) => (
  <svg viewBox={`0 ${top} ${w} ${h - top}`} role="group" aria-label={label} style={{ touchAction: 'none' }} className="w-full select-none rounded-2xl border-2 border-slate-300 bg-[#f8fafc]">
    {children}
  </svg>
)

export const Txt = ({ x, y, size = 14, fill = '#334155', anchor = 'middle', children }: { x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fontWeight={800} textAnchor={anchor} fill={fill}>
    {children}
  </text>
)

type PillsProps<T> = { label: string; options: { value: T; name: string; done?: boolean }[]; value: T | null; onPick: (value: T) => void }
export function Pills<T extends string | number>({ label, options, value, onPick }: PillsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="font-extrabold text-slate-600">{label}</span>
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={o.value === value}
          onClick={() => onPick(o.value)}
          className={`min-h-11 rounded-full border-2 px-4 py-1 font-extrabold transition active:scale-95 ${o.value === value ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
        >
          {o.name}
          {o.done && ' ✓'}
        </button>
      ))}
    </div>
  )
}

export const Button = ({ onClick, disabled, children, soft }: { onClick: () => void; disabled?: boolean; children: ReactNode; soft?: boolean }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`min-h-11 rounded-full px-5 py-2 font-extrabold transition active:scale-95 disabled:opacity-40 ${soft ? 'border-2 border-slate-300 bg-white text-slate-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
  >
    {children}
  </button>
)

// what is happening right now, in words
export const Say = ({ children }: { children: ReactNode }) => (
  <p role="status" className="min-h-14 rounded-2xl bg-white px-4 py-3 text-lg font-bold text-slate-700">
    {children}
  </p>
)

export function Results({ title, head, rows }: { title: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white p-3">
      <p className="mb-2 font-extrabold text-slate-600">📋 {title}</p>
      <table className="w-full border-collapse text-left font-bold text-slate-700">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className="border-b-2 border-slate-300 px-2 py-1 font-extrabold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className="border-b border-slate-300 px-2 py-1.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// a moving hand that shows what to do. path: where it goes, in the units of the picture
export const ShowMe = ({ path, tap }: { path: string; tap?: boolean }) => (
  <g style={{ pointerEvents: 'none' }} aria-hidden="true">
    <g>
      <circle r={tap ? 20 : 15} fill="#f59e0b" opacity="0.35">{tap && <animate attributeName="r" values="8;24;8" dur="1.2s" repeatCount="indefinite" />}</circle>
      <text x={-4} y={30} fontSize={34}>👆</text>
      {!tap && <animateMotion path={path} dur="2.4s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.15;0.8;1" calcMode="linear" />}
    </g>
  </g>
)

export type Found = { saw: string; means: string }
type GuideProps = {
  step: number // from 0
  names: string[] // the steps of this lab
  todo: ReactNode // one thing to do, in plain words
  found: Found | null // the step is done: what happened, and what it means
  onNext: () => void
  children: ReactNode
  doneText?: string // said when the last step is done
}
// Every lab runs in this frame: one step at a time. What to do → the lab → what you saw → what it means.
export function Guide({ step, names, todo, found, onNext, children, doneText = '✓ Lab done! Go on below.' }: GuideProps) {
  const last = step === names.length - 1
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-extrabold text-sky-800">Step {step + 1} of {names.length}: {names[step]}</span>
        <span className="flex gap-1.5" aria-hidden="true">
          {names.map((n, i) => <span key={n} className={`h-3 w-3 rounded-full ${i < step || (i === step && found) ? 'bg-emerald-600' : i === step ? 'bg-sky-600' : 'bg-white'}`} />)}
        </span>
      </div>
      <div className="rounded-2xl bg-amber-200 px-4 py-3 text-xl font-extrabold text-slate-800">👉 {todo}</div>
      {children}
      {found && (
        <div role="status" className="space-y-2 rounded-2xl bg-white p-4 text-lg font-bold text-slate-700">
          <p>👀 <b className="font-extrabold">You saw:</b> {found.saw}</p>
          <p>💡 <b className="font-extrabold">It means:</b> {found.means}</p>
          {last ? <p className="font-extrabold text-emerald-600">{doneText}</p> : <Button onClick={onNext}>Next step ➜</Button>}
        </div>
      )}
    </div>
  )
}
