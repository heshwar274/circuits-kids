import { useEffect, useState } from 'react'

// one clock for each page. It runs on after the last thing has come, so that the picture never stands still
export function useClock(page: number, on: boolean) {
  const [state, setState] = useState({ page, t: 0 })
  useEffect(() => {
    if (!on) return
    let frame = 0
    let before = performance.now()
    const tick = (now: number) => {
      const step = Math.min(0.1, (now - before) / 1000)
      before = now
      setState((s) => ({ page, t: s.page === page ? s.t + step : step }))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [page, on])
  return { t: state.page === page ? state.t : 0, again: () => setState({ page, t: 0 }) }
}
