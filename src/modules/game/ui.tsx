import type { ReactNode } from 'react'
import { Txt } from '../kit'
import { mixOrder, useSeed } from '../../mix'
import type { Row } from '../../mix'
import { wide } from './ease'
import { click } from './sounds'

// 🔘 The big green button of a level, and the white line that says what just happened.

export const Go = ({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) => (
  <button disabled={disabled} onClick={() => { click(); onClick() }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:bg-slate-400">{children}</button>
)
export const Note = ({ children }: { children: ReactNode }) => (children ? <p role="status" className="rounded-2xl bg-white px-4 py-3 text-lg font-bold text-slate-700">{children}</p> : null)

// a row of white cards, each with a picture and a name; done: a green tick.
// ask: the cards are the answers of a question → they are mixed (src/mix.ts). right: the id of the right one; row: one of several questions
export type AskMix = { right?: string; row?: Row }
export function Cards({ items: written, ask, onPick, disabled, cols = 3 }: { items: { id: string; name: string; art: ReactNode; sub?: string; on?: boolean }[]; onPick: (id: string) => void; disabled?: boolean; cols?: 2 | 3 | 4; ask?: AskMix }) {
  const seed = useSeed()
  const items = ask ? mixOrder(written.map((x) => x.name), written.findIndex((x) => x.id === ask.right), seed, ask.row).map((i) => written[i]) : written
  return (
    <div className={`grid gap-2 ${cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {items.map((x) => (
        <button key={x.id} disabled={disabled} aria-pressed={x.on} onClick={() => onPick(x.id)} className={`relative flex min-h-24 flex-col items-center justify-center rounded-2xl border-4 px-1 py-1 text-center text-base font-extrabold leading-tight text-slate-800 shadow transition active:scale-95 disabled:opacity-60 ${x.on ? 'border-emerald-500 bg-emerald-50' : 'border-white bg-white'}`}>
          <svg viewBox="-36 -36 72 68" className="h-16 w-full" aria-hidden="true">{x.art}</svg>
          {x.name}{x.sub && <span className="text-sm text-slate-500">{x.sub}</span>}
          {x.on && <span aria-hidden="true" className="absolute right-1.5 top-0.5 text-lg text-emerald-700">✓</span>}
        </button>
      ))}
    </div>
  )
}

// a short word in a round frame, in a picture; (x, y) = its middle
export function Pill({ x, y, w: least, children, fill = '#fff', ink = '#1e3a5f' }: { x: number; y: number; w: number; children: ReactNode; fill?: string; ink?: string }) {
  const w = Math.max(least, wide(children, 18))
  const c = x < 0 || x > 460 ? x : Math.max(w / 2 + 3, Math.min(457 - w / 2, x))
  return <g><rect x={c - w / 2} y={y - 17} width={w} height={34} rx={17} fill={fill} /><Txt x={c} y={y + 6} size={18} fill={ink}>{children}</Txt></g>
}
