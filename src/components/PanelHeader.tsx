import type { ReactNode } from 'react'

// The one header row of the code panel (typed code and blocks look the same):
// icon tabs (the open one also shows its name), extra buttons, running / stopped, and ✕.
export default function PanelHeader<T extends string>({
  tabs,
  tab,
  onTab,
  running,
  onClose,
  children,
}: {
  tabs: { id: T; icon: string; label: string; dot?: boolean }[]
  tab: T
  onTab: (id: T) => void
  running: boolean
  onClose: () => void
  children?: ReactNode // extra buttons, shown before the running light
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b-2 border-indigo-200 bg-indigo-100 px-2 py-1.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onTab(t.id)}
          title={t.label}
          aria-label={t.label}
          className={`relative flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold transition ${
            tab === t.id ? 'bg-indigo-500 text-white shadow' : 'text-indigo-700 hover:bg-indigo-200'
          }`}
        >
          <span className="text-base leading-none">{t.icon}</span>
          {tab === t.id && <span>{t.label}</span>}
          {t.dot && tab !== t.id && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-indigo-100" />}
        </button>
      ))}
      <div className="ml-auto flex items-center gap-1">
        {children}
        <span
          title={running ? 'The board is running your code' : 'The board is stopped'}
          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${running ? 'bg-green-100 text-green-700' : 'bg-white/70 text-slate-500'}`}
        >
          {running ? '● running' : '○ stopped'}
        </span>
        <button onClick={onClose} title="Hide the code" aria-label="Hide the code" className="rounded-full px-2 font-extrabold text-slate-500 hover:bg-indigo-200">
          ✕
        </button>
      </div>
    </div>
  )
}
