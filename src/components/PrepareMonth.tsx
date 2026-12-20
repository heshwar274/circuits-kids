import { createPortal } from 'react-dom'
import { prepareMonth } from '../teach'
import type { Session } from '../teach'
import { btnMain, btnSoft } from './staff'

// 🖨️ one page for a month: which parts to bring, and what else to have ready. Only this page is printed (index.css).
export default function PrepareMonth({ sessions, title, onClose }: { sessions: Session[]; title: string; onClose: () => void }) {
  const { parts, weeks } = prepareMonth(sessions)
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="print-sheet fixed inset-0 z-50 overflow-y-auto bg-white p-6 text-slate-800">
      <div className="mx-auto max-w-3xl">
        <div className="no-print mb-4 flex gap-2">
          <button onClick={() => window.print()} className={btnMain}>
            🖨️ Print
          </button>
          <button onClick={onClose} className={btnSoft}>
            ✕ Close
          </button>
        </div>
        <h1 className="text-2xl font-extrabold">🎒 {title}</h1>
        <h2 className="mt-3 text-lg font-extrabold">Arduino parts of this month (for each team, if you have kits)</h2>
        <ul className="columns-2 font-semibold">
          {parts.map((p) => (
            <li key={p}>☐ {p}</li>
          ))}
        </ul>
        {weeks.map((w) => (
          <section key={w.title} className="mt-4 break-inside-avoid border-t-2 border-slate-300 pt-2">
            <h2 className="text-lg font-extrabold">{w.title}</h2>
            <p className="font-bold">Hands on: {w.table}</p>
            <ul className="columns-2 text-sm font-semibold">
              {w.need.map((n) => (
                <li key={n}>☐ {n}</li>
              ))}
            </ul>
            {w.noKit && (
              <p className="mt-1 text-sm">
                <b>No kit?</b> {w.noKit}
              </p>
            )}
            <p className="mt-1 text-sm">
              <b>Careful:</b> {w.safe}
            </p>
          </section>
        ))}
      </div>
    </div>,
    document.body,
  )
}
