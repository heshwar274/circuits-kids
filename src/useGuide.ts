import { useEffect } from 'react'
import type { RefObject } from 'react'

// 👇 Takes the student to the next thing to tap: when a step is finished and its button (or the next task) is outside
// the screen, the page scrolls there by itself. It never moves the page when that button can already be seen,
// while a finger is down (dragging), or before the student has touched anything.
//
// Only inside these places:
const AREA = '#game-level, #game-story, [data-guide], [role=dialog]'
// data-task="words"  the task: when the words change, it comes to the top of the screen
// data-with          a button inside it is shown together with this whole box
const BUTTONS = 'button, [role=button]'
const EDGE = 14

function scrollerOf(el: Element): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement)
    if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p
  return document.documentElement
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// page: a new value (another tab) starts again without scrolling
export function useGuide(box: RefObject<HTMLElement | null>, page = '') {
  useEffect(() => {
    const root = box.current
    if (!root) return
    let known = new WeakSet<Element>()
    let task: string | null = null
    let touched = false
    let held = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let turn = 0

    // what is new since the last look
    const look = () => {
      const dialog = root.querySelector('[role=dialog]')
      const fresh: Element[] = []
      const now = new WeakSet<Element>()
      for (const b of root.querySelectorAll(BUTTONS)) {
        if ((b as HTMLButtonElement).disabled) continue
        now.add(b)
        if (!known.has(b) && (dialog ? dialog.contains(b) : b.closest(AREA))) fresh.push(b)
      }
      known = now
      const el = root.querySelector('[data-task]')
      const words = el?.getAttribute('data-task') ?? null
      const newTask = !dialog && words !== null && words !== task ? el : null
      task = words
      return { fresh, newTask }
    }

    const go = async () => {
      timer = undefined
      const { fresh, newTask } = look()
      if (!touched || (!newTask && !fresh.length)) return
      const me = ++turn
      const target = newTask ?? fresh[0]
      const page = scrollerOf(target)
      // another scroll may be on its way, or a finger is down: wait until all is still
      for (let i = 0, last = -1; i < 40 && (held || page.scrollTop !== last); i++) {
        last = page.scrollTop
        await wait(70)
      }
      if (me !== turn || held || !target.isConnected) return
      const H = page.clientHeight
      const zero = page === document.documentElement ? 0 : page.getBoundingClientRect().top
      const place = (el: Element) => {
        const r = el.getBoundingClientRect()
        return { top: r.top - zero, bottom: r.bottom - zero }
      }
      let by = 0
      if (newTask) {
        const { top } = place(newTask)
        // (also when what belongs to it lies below the screen)
        if (top < 0 || top > H * 0.45 || fresh.some((b) => b.isConnected && place(b).bottom > H)) by = top - EDGE
      } else {
        const left = fresh.filter((b) => b.isConnected)
        const seen = (b: Element) => { const r = place(b); return (r.top + r.bottom) / 2 > 0 && r.bottom < H + 4 }
        if (!left.length || left.some(seen)) return
        const all = left.flatMap((b) => [place(b), place(b.closest('[data-with]') ?? b)])
        const top = Math.min(...all.map((r) => r.top)) - EDGE
        const bottom = Math.max(...all.map((r) => r.bottom)) + EDGE - H
        // one button: it must be seen. Several to choose from: begin at the first
        by = bottom > 0 ? (left.length === 1 ? bottom : Math.min(bottom, top)) : Math.min(0, top)
      }
      if (Math.abs(by) < 4) return
      page.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }

    look()
    const watch = new MutationObserver(() => { timer ??= setTimeout(() => void go(), 150) })
    watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'data-task'] })
    const down = () => { touched = true; held = true }
    const up = () => { held = false }
    const key = () => { touched = true }
    root.addEventListener('pointerdown', down, true)
    root.addEventListener('click', key, true)
    root.addEventListener('keydown', key, true)
    window.addEventListener('pointerup', up, true)
    window.addEventListener('pointercancel', up, true)
    return () => {
      turn = -1
      clearTimeout(timer)
      watch.disconnect()
      root.removeEventListener('pointerdown', down, true)
      root.removeEventListener('click', key, true)
      root.removeEventListener('keydown', key, true)
      window.removeEventListener('pointerup', up, true)
      window.removeEventListener('pointercancel', up, true)
    }
  }, [box, page])
}
