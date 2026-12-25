import type { ReactNode } from 'react'

// 🖥️ The computer in the control room. Every level of the rover game is played on this screen, so the levels feel
// like one story: the same room, the same rover.

type Props = { title: string; state: 'silent' | 'awake' | 'weak'; children: ReactNode }
const PILL = { silent: ['bg-rose-600', '🔴 No signal'], weak: ['bg-amber-500 text-slate-900', '🟡 Weak battery'], awake: ['bg-emerald-600', '🟢 Beep! Awake'] }

export default function Console({ title, state, children }: Props) {
  const [color, text] = PILL[state]
  return (
    <div>
      <div className="rounded-3xl border-4 border-slate-700 bg-slate-900 p-2 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 pb-2 text-base font-extrabold text-white">
          <span>🛰️ {title}</span>
          <span className={`rounded-full px-3 py-0.5 ${color}`}>{text}</span>
        </div>
        {children}
      </div>
      <div aria-hidden="true" className="mx-auto h-3 w-24 bg-slate-600" />
      <div aria-hidden="true" className="mx-auto h-2 w-44 rounded-full bg-slate-500" />
    </div>
  )
}
