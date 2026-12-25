import { starText, whyLine } from './score'
import type { Slip } from './score'

// ⭐ "Why 2 stars?": what cost the stars, in the student's own moves, and how to get all three.
// Used after every level and quiz, and on the concept cards.

type Props = { stars: number; of?: number; slips?: Slip[]; line?: string; rule?: string } // slips undefined = played before the reasons were kept

const RULE = '3 stars: no mistake, no hint. 2 stars: 1 or 2 mistakes, or 1 hint. 1 star: more than that.'

export default function WhyStars({ stars, of = 3, slips, line, rule = RULE }: Props) {
  // the same mistake twice = one line with ×2
  const lines = [...new Map((slips ?? []).map((s) => [s.kind + s.text, s])).values()].map((s) => ({ ...s, n: slips!.filter((x) => x.kind === s.kind && x.text === s.text).length }))
  const shown = lines.slice(0, 4)
  return (
    <div role="group" aria-label="Why these stars" className="rounded-2xl border-4 border-amber-300 bg-amber-50 p-3 text-left">
      <p className="text-lg font-extrabold text-slate-800">{starText(stars, of)} Why {stars} star{stars === 1 ? '' : 's'}?</p>
      <p className="font-bold text-slate-700">{slips ? line ?? whyLine(slips) : 'You played this before we kept the reasons. Play again to see them.'}</p>
      {shown.length > 0 && (
        <ul className="mt-1 space-y-1">
          {shown.map((s) => <li key={s.kind + s.text} className="font-bold text-slate-700">{s.kind === 'help' ? '💡' : '❌'} {s.text}{s.n > 1 && <b className="font-extrabold text-rose-700"> ×{s.n}</b>}</li>)}
          {lines.length > shown.length && <li className="font-bold text-slate-600">… and {lines.length - shown.length} more</li>}
        </ul>
      )}
      {stars < of && <p className="mt-2 text-sm font-bold text-slate-600">🎯 {rule}</p>}
    </div>
  )
}
