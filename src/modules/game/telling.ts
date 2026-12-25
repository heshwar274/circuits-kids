import { useCallback, useRef, useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { splitSentences } from '../../narrator'
import { useVoice } from '../voice'

// ⏱️ One clock for the voice and the picture. The voice leads: while a sentence is spoken, its part of the picture plays,
// a little slower or faster, so that both end together. Before, each had its own time, and one of them stopped first.

export type TellLine = { at: number; text: string } // at: the second of the PICTURE where these words belong
const PAUSE = 0.25 // between two sentences (see narrator.ts)
const LAST = 0.9 // the picture still moves a moment after the last word

// onTick(from, to): the picture went from one second to another (for sounds)
export function useTelling(onTick?: (from: number, to: number) => void) {
  const [t, setT] = useState(0) // the second of the picture; it runs on after the end
  const [line, setLine] = useState(0) // the line spoken now
  const [begun, setBegun] = useState(false) // the voice speaks (before, the coach may still be saying the task)
  const [heard, setHeard] = useState(false) // the voice has finished
  // from second `from` of the picture to `end` in `ms`, by the real clock: a slow computer shows fewer pictures, but never late ones
  const clock = useRef({ t: 0, from: 0, end: 0, start: 0, ms: 0 })
  const { tell } = useVoice()
  useFrames(() => {
    const c = clock.current
    if (!c.ms) return
    const to = c.from + (c.end - c.from) * Math.min(1, (performance.now() - c.start) / c.ms)
    if (to <= c.t) return
    onTick?.(c.t, to)
    c.t = to
    setT(to)
  })
  const play = useCallback((lines: TellLine[], length: number) => {
    // the sentences of one line share its part of the picture, by how long they are
    const parts = lines.flatMap((l, i) => {
      const to = lines[i + 1]?.at ?? length
      const said = splitSentences(l.text)
      const all = said.reduce((n, s) => n + s.length, 0)
      return said.map((s, k) => ({ s, i, end: l.at + ((to - l.at) * said.slice(0, k + 1).reduce((n, x) => n + x.length, 0)) / all }))
    })
    clock.current = { t: 0, from: 0, end: 0, start: 0, ms: 0 }
    setBegun(false)
    setT(0)
    setLine(0)
    setHeard(false)
    tell(
      parts.map((p) => p.s),
      (n, seconds) => {
        const c = clock.current
        c.from = c.t
        c.end = Math.max(c.t, parts[n].end)
        c.start = performance.now()
        c.ms = (seconds + (n === parts.length - 1 ? LAST : PAUSE)) * 1000
        setBegun(true)
        setLine(parts[n].i)
      },
      () => {
        const c = clock.current // the picture goes on at its own speed
        c.from = c.t
        c.end = c.t + 3600
        c.start = performance.now()
        c.ms = 3600_000
        setHeard(true)
      }
    )
  }, [tell])
  return { t, line, begun, heard, play }
}
