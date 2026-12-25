import { useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

type Options = { start?: () => void; end?: () => void; step?: number }

// Drag something inside an SVG with a finger, the mouse or the arrow keys.
// Put the result on the <g> that is dragged: <g {...useDrag(at, move)}>
export function useDrag(at: { x: number; y: number }, move: (x: number, y: number) => void, { start, end, step = 10 }: Options = {}) {
  const grab = useRef<{ dx: number; dy: number } | null>(null)
  const point = (e: PointerEvent<SVGGElement>) => {
    const box = e.currentTarget.ownerSVGElement?.getScreenCTM()
    return box ? new DOMPoint(e.clientX, e.clientY).matrixTransform(box.inverse()) : null
  }
  const stop = () => {
    if (!grab.current) return
    grab.current = null
    end?.()
  }
  return {
    tabIndex: 0,
    style: { cursor: 'grab' },
    onPointerDown: (e: PointerEvent<SVGGElement>) => {
      const p = point(e)
      if (!p) return
      e.currentTarget.setPointerCapture(e.pointerId)
      grab.current = { dx: at.x - p.x, dy: at.y - p.y }
      start?.()
    },
    onPointerMove: (e: PointerEvent<SVGGElement>) => {
      const p = grab.current && point(e)
      if (p && grab.current) move(p.x + grab.current.dx, p.y + grab.current.dy)
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onKeyDown: (e: KeyboardEvent<SVGGElement>) => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!way) return
      e.preventDefault()
      start?.()
      move(at.x + way[0] * step, at.y + way[1] * step)
      end?.()
    },
  }
}

export const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))
