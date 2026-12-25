import { useEffect, useState } from 'react'
import { ownerOpinions } from '../cloud'
import type { OpinionRow } from '../cloud'
import { BOOKS } from '../schoolBooks'
import { Card, Message } from './staff'

// 💬 Owner only (inside /admin): what the people who test My school book think of each chapter
const FACE = ['', '👎', '😐', '👍']
const LEVEL = ['', 'too easy', 'good level', 'too hard']

export default function AdminOpinions({ adminKey }: { adminKey: string }) {
  const [rows, setRows] = useState<OpinionRow[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    void ownerOpinions(adminKey).then((res) => alive && (res.ok ? setRows(res.data.opinions) : setError(res.error)))
    return () => void (alive = false)
  }, [adminKey])
  if (!rows) return error ? <Message kind="error">{error}</Message> : <p className="font-bold text-slate-500">Loading…</p>
  const chapters = BOOKS.flatMap((b) => b.chapters.map((c) => ({ id: `c${b.grade}-ch${c.no}`, name: `Class ${b.grade}, chapter ${c.no}: ${c.title}` }))).filter((c) => rows.some((r) => r.id === c.id))
  return (
    <div className="space-y-4">
      {!rows.length && <Card title="💬 Opinions">No opinions yet. People with 📖 My school book find “💬 Your opinion” at the end of each chapter.</Card>}
      {chapters.map((c) => {
        const mine = rows.filter((r) => r.id === c.id)
        return (
          <Card key={c.id} title={c.name}>
            <p className="mb-2 font-extrabold text-slate-700">
              {[3, 2, 1].map((f) => `${FACE[f]} ${mine.filter((r) => r.face === f).length}`).join('  ')} · {[1, 2, 3].map((l) => `${LEVEL[l]}: ${mine.filter((r) => r.level === l).length}`).join(' · ')}
            </p>
            <ul className="space-y-2">
              {mine.map((r) => (
                <li key={r.username} className="rounded-xl p-3 ring-1 ring-slate-200">
                  <p className="font-extrabold text-slate-800">
                    {FACE[r.face]} {r.avatar} {r.username} <span className="text-sm font-bold text-slate-500">{[r.grade, r.code && `code ${r.code}`, r.level && LEVEL[r.level], `${r.levels} levels done`, new Date(r.at).toLocaleDateString()].filter(Boolean).join(' · ')}</span>
                  </p>
                  {r.text && <p className="whitespace-pre-wrap break-words font-semibold text-slate-700">“{r.text}”</p>}
                </li>
              ))}
            </ul>
          </Card>
        )
      })}
    </div>
  )
}
