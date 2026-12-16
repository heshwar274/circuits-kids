import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'

// Zoom and move around the board.
// - phones/tablets: pinch with two fingers to zoom, drag with one finger on the empty board to move
// - computers: the mouse wheel zooms at the pointer
// - buttons: ➕ ➖ and 🔍 Fit (show the whole circuit)
// - ✋ move mode: one finger (or the mouse) drags the whole board from anywhere, even on top of parts
// The parts keep their own positions ("world" units); only the view changes.

export type View = { s: number; x: number; y: number } // screen = world × s + (x, y)
type Box = { x: number; y: number; w: number; h: number }

export const MIN_ZOOM = 0.35
export const MAX_ZOOM = 2.5
const clampZoom = (s: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s))

export function useBoardView(svgRef: RefObject<SVGSVGElement | null>, onGestureStart: () => void, moveMode = false) {
  const [view, setViewState] = useState<View>({ s: 1, x: 0, y: 0 })
  const viewRef = useRef(view)
  const setView = useCallback((v: View) => {
    viewRef.current = v
    setViewState(v)
  }, [])

  const rect = () => svgRef.current!.getBoundingClientRect()

  // a finger or mouse position → a point on the board (world units)
  const toWorld = useCallback(
    (clientX: number, clientY: number) => {
      const r = svgRef.current!.getBoundingClientRect()
      const v = viewRef.current
      return { x: (clientX - r.left - v.x) / v.s, y: (clientY - r.top - v.y) / v.s }
    },
    [svgRef],
  )

  // zoom by a factor, keeping the point (sx, sy) on the screen still
  const zoomAt = useCallback(
    (factor: number, sx: number, sy: number) => {
      const v = viewRef.current
      const s = clampZoom(v.s * factor)
      setView({ s, x: sx - ((sx - v.x) * s) / v.s, y: sy - ((sy - v.y) * s) / v.s })
    },
    [setView],
  )

  const zoomBy = (factor: number) => {
    const r = rect()
    zoomAt(factor, r.width / 2, r.height / 2)
  }

  // show all these boxes (world units), never zooming in past normal size (or past `max`)
  // area: only use the top part of the board (something covers the rest); padY: more room above and below
  const fit = useCallback(
    (boxes: Box[], pad = 24, area?: { width: number; height: number }, { max = 1, padY = pad } = {}) => {
      const svg = svgRef.current
      if (!svg) return
      const r = area ?? svg.getBoundingClientRect()
      if (!boxes.length) return setView({ s: 1, x: 0, y: 0 })
      const l = Math.min(...boxes.map((b) => b.x))
      const t = Math.min(...boxes.map((b) => b.y))
      const w = Math.max(...boxes.map((b) => b.x + b.w)) - l
      const h = Math.max(...boxes.map((b) => b.y + b.h)) - t
      const s = clampZoom(Math.min(max, (r.width - 2 * pad) / w, (r.height - 2 * padY) / h))
      setView({ s, x: (r.width - w * s) / 2 - l * s, y: (r.height - h * s) / 2 - t * s })
    },
    [svgRef, setView],
  )

  // ---------- fingers ----------
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ dist: number; mid: { x: number; y: number }; view: View } | null>(null)
  const pan = useRef<{ id: number; x: number; y: number; view: View } | null>(null)

  const local = (e: ReactPointerEvent) => {
    const r = rect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const twoFingers = () => {
    const [a, b] = [...fingers.current.values()]
    return { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
  }

  // put these on the <svg>: they run before the parts and dots see the finger
  const handlers = {
    onPointerDownCapture: (e: ReactPointerEvent) => {
      if (e.pointerType === 'mouse') {
        // ✋ move mode: the mouse drags the board, the parts never see the click
        if (moveMode && e.button === 0) {
          e.stopPropagation()
          grab(e)
        }
        return
      }
      fingers.current.set(e.pointerId, local(e))
      if (fingers.current.size === 2) {
        // a second finger: stop dragging / laying a wire, start pinching
        e.stopPropagation()
        pan.current = null
        onGestureStart()
        pinch.current = { ...twoFingers(), view: viewRef.current }
      } else if (fingers.current.size > 2) e.stopPropagation()
      else if (moveMode) {
        // ✋ move mode: one finger moves the board, even on top of a part
        e.stopPropagation()
        grab(e)
      }
    },
    onPointerMoveCapture: (e: ReactPointerEvent) => {
      if (e.pointerType === 'mouse' && pan.current?.id === e.pointerId) {
        e.stopPropagation()
        const p = local(e)
        const v0 = pan.current.view
        setView({ s: v0.s, x: v0.x + p.x - pan.current.x, y: v0.y + p.y - pan.current.y })
        return
      }
      if (!fingers.current.has(e.pointerId)) return
      fingers.current.set(e.pointerId, local(e))
      if (pinch.current && fingers.current.size >= 2) {
        e.stopPropagation()
        const now = twoFingers()
        const v0 = pinch.current.view
        const s = clampZoom((v0.s * now.dist) / pinch.current.dist)
        // the board point under the fingers' middle stays under it, and follows it when they move
        const wx = (pinch.current.mid.x - v0.x) / v0.s
        const wy = (pinch.current.mid.y - v0.y) / v0.s
        setView({ s, x: now.mid.x - wx * s, y: now.mid.y - wy * s })
        return
      }
      if (pan.current && pan.current.id === e.pointerId) {
        e.stopPropagation()
        const p = local(e)
        const v0 = pan.current.view
        setView({ s: v0.s, x: v0.x + p.x - pan.current.x, y: v0.y + p.y - pan.current.y })
      }
    },
    onPointerUpCapture: (e: ReactPointerEvent) => end(e),
    onPointerCancelCapture: (e: ReactPointerEvent) => end(e),
  }
  const end = (e: ReactPointerEvent) => {
    if (moveMode) e.stopPropagation()
    fingers.current.delete(e.pointerId)
    if (pinch.current) {
      e.stopPropagation()
      if (fingers.current.size < 2) pinch.current = null
    }
    if (pan.current?.id === e.pointerId) pan.current = null
  }

  // one finger on the empty board: move the view
  const startPan = (e: ReactPointerEvent) => {
    const p = local(e)
    pan.current = { id: e.pointerId, x: p.x, y: p.y, view: viewRef.current }
  }

  // ✋ move mode: hold on to the pointer so the drag keeps going outside a part
  const grab = (e: ReactPointerEvent) => {
    svgRef.current?.setPointerCapture(e.pointerId)
    startPan(e)
  }

  // the mouse wheel zooms (needs a non-passive listener to stop the page scrolling)
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = svg.getBoundingClientRect()
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [svgRef, zoomAt])

  return { view, viewRef, toWorld, zoomBy, fit, handlers, startPan }
}
