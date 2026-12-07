import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

// Which part of the 1600 × 900 picture is really on screen? Now the picture always fits whole
// on the board (meet), so this is all of it; kept so the placing code still has one place to ask.
// ref: anything inside a Frame.
export function useVisibleArea(ref: RefObject<SVGElement | null>) {
  const [vis, setVis] = useState({ x0: 0, x1: 1600, y0: 0 })
  useEffect(() => {
    const frame = ref.current?.ownerSVGElement
    // the board itself: a nested <svg> reports the size of its drawing, not of its box
    const board = frame?.ownerSVGElement ?? frame
    if (!board) return
    const measure = () => {
      const r = board.getBoundingClientRect()
      if (!r.width || !r.height) return
      const scale = Math.min(r.width / 1600, r.height / 900) // screen pixels per picture unit
      const across = r.width / scale
      setVis({ x0: Math.max(0, 800 - across / 2), x1: Math.min(1600, 800 + across / 2), y0: Math.max(0, 450 - r.height / scale / 2) })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(board)
    return () => ro.disconnect()
  }, [ref])
  return vis
}
