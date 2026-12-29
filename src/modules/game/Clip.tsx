import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Stage } from '../kit'
import { useRest } from '../score'
import { playSfx } from './sfx'
import { useTelling } from './telling'

// 🎬 A short "inside view" clip (10 to 20 s) that SHOWS how something works, instead of just saying it.
// draw(t) gets the time in seconds and returns the picture; the lines are captions, each from its own second of the
// picture. The picture follows the voice (telling.ts): it is never ready before or after the words that explain it.
// Before the first word the title is shown, like in the cinema. After the last word the picture still moves until the
// next thing comes, so nothing stands still. When the picture AND the voice have ended, onEnd is called once; 🔁 plays it again.

export type ClipLine = { at: number; text: string }
type Props = {
  title: string
  lines: ClipLine[]
  length?: number
  w?: number
  h?: number
  draw: (t: number) => ReactNode
  onEnd?: () => void
  sfx?: string // the real sounds of the film (sfx.ts): 'crash@1.5' = after 1.5 seconds
}

export default function Clip({ title, lines, length = 10, w = 460, h = 250, draw, onEnd, sfx }: Props) {
  const [run, setRun] = useState(1) // counts the plays
  const ended = useRef(false)
  const telling = useTelling((from, to) => playSfx(sfx, from, to))
  const { begun, heard, play } = telling
  const t = Math.min(length + 1.5, telling.t)
  useRest(t < length || !heard)
  useEffect(() => {
    play(lines, length)
    // speak once per play
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])
  useEffect(() => {
    if (t < length || !heard || ended.current) return
    ended.current = true
    onEnd?.()
  }, [t, length, heard, onEnd])
  const line = lines[telling.line] ?? lines[0]
  return (
    <div data-with className="overflow-hidden rounded-2xl border-4 border-slate-800 bg-slate-900 shadow-lg">
      <div className="flex items-center gap-2 px-3 py-1.5 text-white">
        <span className="rounded bg-rose-600 px-2 text-sm font-extrabold">🎬 INSIDE VIEW</span>
        <span className="flex-1 text-base font-extrabold leading-tight">{title}</span>
        <button onClick={() => setRun((r) => r + 1)} aria-label="Play the clip again" className="min-h-10 rounded-full bg-white/15 px-3 text-lg active:scale-95">🔁</button>
      </div>
      <div className="relative">
        <Stage w={w} h={h} label={`${title}: ${line.text}`}>
          {draw(t)}
        </Stage>
        {!begun && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900 p-4 text-center" aria-hidden="true">
            <span className="animate-pulse text-6xl">🎬</span>
            <span className="text-2xl font-extrabold text-white">{title}</span>
          </div>
        )}
      </div>
      <div className="h-1.5 bg-slate-700"><div className="h-full bg-rose-500" style={{ width: `${Math.min(1, t / length) * 100}%` }} /></div>
      <p aria-live="polite" className="min-h-16 px-4 py-2 text-center text-xl font-extrabold text-amber-200">{begun ? line.text : ''}</p>
    </div>
  )
}
