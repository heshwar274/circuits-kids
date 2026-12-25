// 🧭 The row of steps above every level: where in the chapter the student is now. at: the step that is played now;
// steps.length: everything is done.

export type StripStep = readonly [emoji: string, name: string]

export default function Strip({ steps, at, label }: { steps: readonly StripStep[]; at: number; label: string }) {
  return (
    <ol aria-label={label} className="mb-3 grid grid-cols-5 gap-1 rounded-2xl bg-white p-1.5 shadow">
      {steps.map(([emoji, name], i) => (
        <li key={name} aria-current={i === at ? 'step' : undefined} className={`relative flex flex-col items-center rounded-xl py-1 text-center text-2xl leading-tight ${i === at ? 'bg-amber-300 ring-2 ring-amber-500' : i < at ? 'bg-emerald-100' : 'opacity-45'}`}>
          <span aria-hidden="true">{emoji}</span>
          <span className={`text-sm font-extrabold ${i === at ? 'text-slate-900' : i < at ? 'text-emerald-800' : 'text-slate-600'}`}>{name}</span>
          {i < at && <span className="absolute right-1 top-0.5 text-sm font-extrabold text-emerald-700">✓</span>}
        </li>
      ))}
    </ol>
  )
}
