import { useMemo } from 'react'
import { unpackBoard } from '../savedBoard'
import { PART_NAMES, SHELF_ALL } from '../shelf'
import { partBox, terminalPoint } from '../store'
import { wireColors } from '../wireColors'

// 🎨 a small picture of a saved circuit: every part as a box with its emoji, and the wires
const LOOK = new Map(SHELF_ALL.map((s) => [s.type, s]))

export default function BuildPicture({ board, className = '' }: { board: string; className?: string }) {
  const pic = useMemo(() => {
    const b = unpackBoard(board)
    if (!b?.parts.length) return null
    const colors = wireColors(b.parts, b.wires)
    const at = new Map(b.parts.map((p) => [p.id, p]))
    const boxes = b.parts.map((p) => ({ p, ...partBox(p) })).sort((x, y) => Number(y.p.type === 'breadboard') - Number(x.p.type === 'breadboard'))
    const lines = b.wires.map((w, i) => ({ id: w.id, color: colors[i], pts: [terminalPoint(at.get(w.from.partId)!, w.from.term), ...(w.bends ?? []), terminalPoint(at.get(w.to.partId)!, w.to.term)] }))
    const xs = [...boxes.flatMap((r) => [r.x, r.x + r.w]), ...lines.flatMap((l) => l.pts.map((q) => q.x))]
    const ys = [...boxes.flatMap((r) => [r.y, r.y + r.h]), ...lines.flatMap((l) => l.pts.map((q) => q.y))]
    const [x, y] = [Math.min(...xs) - 15, Math.min(...ys) - 15]
    return { boxes, lines, view: `${x} ${y} ${Math.max(...xs) + 15 - x} ${Math.max(...ys) + 15 - y}` }
  }, [board])

  if (!pic) return <div className={`flex items-center justify-center rounded-xl bg-slate-100 text-2xl ${className}`}>🎨</div>
  return (
    <svg viewBox={pic.view} className={`rounded-xl bg-sky-50 ring-1 ring-sky-100 ${className}`} aria-hidden="true">
      {pic.boxes.map(({ p, x, y, w, h }) => {
        const emoji = p.design?.emoji ?? LOOK.get(p.type)?.emoji
        const size = Math.min(w, h) * 0.62
        return (
          <g key={p.id}>
            <rect x={x} y={y} width={w} height={h} rx="14" fill={p.type === 'breadboard' ? '#f5f5f4' : p.type === 'arduino' ? '#99f6e4' : 'white'} stroke="#94a3b8" strokeWidth="4" />
            <text x={x + w / 2} y={y + h / 2} fontSize={emoji ? size : 26} fontWeight="bold" textAnchor="middle" dominantBaseline="central" fill="#334155">
              {emoji || PART_NAMES[p.type]}
            </text>
          </g>
        )
      })}
      {pic.lines.map((l) => (
        <polyline key={l.id} points={l.pts.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={l.color.main} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      ))}
    </svg>
  )
}
