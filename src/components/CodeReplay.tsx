import { useEffect, useMemo, useRef, useState } from 'react'
import type { Answer } from '../cloud'
import { LEVELS, applyEdit, firstPage, howLevel, sumHow } from '../howText'
import type { Edit, How, HowSum, Page, Who } from '../howText'
import { Message, btnMain, btnSoft } from './staff'

// ======================================================================
// ▶ How a student wrote the code of one mission: watch it grow, each letter in the colour of who wrote it.
// ======================================================================

const WHO: Record<Who, { label: string; text: string; dot: string }> = {
  k: { label: 'Student typed', text: 'text-emerald-300', dot: 'bg-emerald-400' },
  b: { label: "From the student's blocks", text: 'text-sky-300', dot: 'bg-sky-400' },
  v: { label: 'Volt typed', text: 'text-amber-300 bg-amber-400/15', dot: 'bg-amber-400' },
  p: { label: 'Pasted', text: 'text-rose-300 bg-rose-400/15', dot: 'bg-rose-400' },
  s: { label: 'There at the start', text: 'text-slate-400', dot: 'bg-slate-400' },
}

const clock = (secs: number) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
const minutes = (secs: number) => (secs < 60 ? 'less than 1 minute' : `${Math.round(secs / 60)} minute${Math.round(secs / 60) === 1 ? '' : 's'}`)

// the colour chip in the list of missions
export function HowBadge({ sum }: { sum: HowSum }) {
  const l = LEVELS[howLevel(sum)]
  return (
    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-extrabold ${l.look}`}>
      {l.icon} {l.label}
    </span>
  )
}

type Frame = { at: number; page: Page }

// every edit is one picture; typed letters come one after the other
function framesOf(h: How): Frame[] {
  let page = firstPage(h)
  const out: Frame[] = [{ at: 0, page }]
  for (const [at, pos, del, ins, who] of h.edits) {
    const bits = who === 'k' && h.lang === 'code' && h.edits.length < 400 ? ins.match(/[\s\S]{1,2}/g) ?? [''] : [ins]
    bits.forEach((bit, i) => {
      const e: Edit = [at, pos + i * 2, i ? 0 : del, bit, who]
      page = applyEdit(page, e)
      out.push({ at, page })
    })
  }
  return out
}

type Moment = { at: number; icon: string; text: string }
function story(h: How): Moment[] {
  const out: Moment[] = h.events.map(([at, kind, text]) => {
    if (kind === 'hint') return { at, icon: '💡', text: text === '3' ? 'Looked at the whole answer' : 'Opened the hint with the missing blocks' }
    if (kind === 'typed') return { at, icon: '✨', text: `Volt typed: ${text}` }
    if (kind === 'right') return { at, icon: '✅', text: `Knew what this does: ${text}` }
    if (kind === 'wrong') return { at, icon: '🤔', text: `A wrong try, then saw the meaning: ${text}` }
    return { at, icon: '⭐', text: 'Finished the mission' }
  })
  for (const [at, , , ins, who] of h.edits) if (who === 'p' && ins.trim()) out.push({ at, icon: '📋', text: `Pasted ${ins.replace(/\s/g, '').length} letters: ${ins.trim().split('\n')[0].slice(0, 40)}${ins.trim().length > 40 || ins.trim().includes('\n') ? '…' : ''}` })
  return out.sort((a, b) => a.at - b.at)
}

function Code({ page }: { page: Page }) {
  const runs: { who: Who; text: string }[] = []
  for (let i = 0; i < page.text.length; i++) {
    const who = page.who[i] as Who
    const last = runs.at(-1)
    if (last?.who === who) last.text += page.text[i]
    else runs.push({ who, text: page.text[i] })
  }
  return (
    <pre className="h-72 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[13px] leading-6">
      {runs.map((r, i) => (
        <span key={i} className={WHO[r.who].text}>
          {r.text}
        </span>
      ))}
    </pre>
  )
}

export function CodeReplay({ title, load, onBack }: { title: string; load: () => Promise<Answer<{ how: How }>>; onBack: () => void }) {
  const [how, setHow] = useState<How | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const loader = useRef(load)

  useEffect(() => {
    let alive = true
    void loader.current().then((res) => {
      if (!alive) return
      if (!res.ok) return setError(res.error)
      setHow(res.data.how)
      setAt(Infinity)
    })
    return () => {
      alive = false
    }
  }, [])

  const frames = useMemo(() => (how ? framesOf(how) : []), [how])
  const end = Math.max(0, frames.length - 1)
  const i = Math.min(at, end)
  const running = playing && i < end
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setAt(i + 1), how?.lang === 'blocks' || end < 60 ? 450 : 90)
    return () => clearTimeout(t)
  }, [running, i, end, how])

  const back = (
    <button onClick={onBack} className={btnSoft}>
      ← All missions
    </button>
  )
  if (error) return <div className="space-y-3">{back}<Message kind="error">{error}</Message></div>
  if (!how) return <p className="font-semibold text-slate-500">Loading…</p>

  const sum = sumHow(how)
  const total = Object.values(sum.letters).reduce((a, b) => a + b, 0)
  const used = (Object.keys(WHO) as Who[]).filter((w) => sum.letters[w] > 0)
  const moments = story(how)
  const asked = sum.right + sum.wrong
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {back}
        <h3 className="mr-auto text-lg font-extrabold text-slate-800">{title}</h3>
        <HowBadge sum={sum} />
      </div>
      <p className="text-sm font-semibold text-slate-600">
        {how.done ? `Finished in ${minutes(how.secs)} of work` : `Still working (${minutes(how.secs)} so far)`}
        {asked > 0 && ` · Volt's questions: ${sum.right} right, ${sum.wrong} wrong tr${sum.wrong === 1 ? 'y' : 'ies'}`}
        {how.lang === 'blocks' ? ' · Built with blocks (shown here as code)' : how.ghost ? ' · This mission shows faint letters to type over' : ''}
      </p>

      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {used.map((w) => (
          <span key={w} className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
            <span className={`h-3 w-3 rounded-full ${WHO[w].dot}`} />
            {w === 'k' && how.lang === 'blocks' ? "Student's blocks" : WHO[w].label}: {Math.max(1, Math.round((sum.letters[w] / total) * 100))}%
          </span>
        ))}
      </div>

      <Code page={frames[i].page} />

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (!running && i >= end) setAt(0)
            setPlaying(!running)
          }}
          className={btnMain}
          disabled={end === 0}
        >
          {running ? '⏸ Pause' : '▶ Play'}
        </button>
        <input
          type="range"
          min={0}
          max={end}
          value={i}
          onChange={(e) => {
            setPlaying(false)
            setAt(Number(e.target.value))
          }}
          aria-label="Move through the writing"
          className="min-w-0 flex-1 accent-sky-600"
        />
        <span className="w-12 text-right text-sm font-bold tabular-nums text-slate-600">{clock(i === end ? how.secs : frames[i].at)}</span>
      </div>

      {moments.length > 0 && (
        <ul className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-700">
          {moments.map((m, k) => (
            <li key={k} className="flex gap-2">
              <span className="w-10 shrink-0 tabular-nums text-slate-500">{clock(m.at)}</span>
              <span>{m.icon}</span>
              <span className="min-w-0 break-words">{m.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
