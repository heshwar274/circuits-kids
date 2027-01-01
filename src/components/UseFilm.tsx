import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { prepare } from '../narrator'
import { Stage } from '../modules/kit'
import { useTelling } from '../modules/game/telling'
import type { UseFilm as Film } from '../uses'

// 🎬 "Where is this used?": one full video after a sensor mission. RULE of the owner: it runs by itself, it has no button,
// and until it has ended nothing else on the page can be used. So it must ALWAYS end: a film that cannot be loaded ends at
// once, and a scene whose voice hangs goes on after a while.
const TOO_LONG = 45 // seconds: no scene needs this long

export default function UseFilm({ load, onEnd }: { load: () => Promise<{ default: Film }>; onEnd: (seen: boolean) => void }) {
  const [film, setFilm] = useState<Film | null>(null)
  const end = useRef(onEnd)
  const loader = useRef(load)
  useEffect(() => {
    end.current = onEnd
  })
  useEffect(() => {
    let gone = false
    loader.current().then(
      (m) => !gone && setFilm(m.default),
      () => !gone && end.current(false) // no internet: it comes again another time
    )
    return () => {
      gone = true
    }
  }, [])
  // the page behind the film sleeps: no tap and no key reaches it
  useEffect(() => {
    const page = document.getElementById('root')
    if (page) page.inert = true
    const keys = ['keydown', 'keyup', 'keypress'] as const
    const swallow = (e: Event) => e.stopImmediatePropagation()
    keys.forEach((k) => window.addEventListener(k, swallow, true))
    return () => {
      keys.forEach((k) => window.removeEventListener(k, swallow, true))
      if (page) page.inert = false
    }
  }, [])
  return createPortal(
    <section role="dialog" aria-modal="true" aria-label={film?.title ?? 'Film'} className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-slate-950 p-3 sm:p-5">
      {film && <Player film={film} onEnd={() => end.current(true)} />}
    </section>,
    document.body
  )
}

function Player({ film, onEnd }: { film: Film; onEnd: () => void }) {
  const { scenes } = film
  const [at, setAt] = useState(0)
  const [away, setAway] = useState(document.hidden) // another tab: the film waits, then tells this scene again
  const { t, heard, play } = useTelling()
  const scene = scenes[at]
  const ended = !away && heard && t >= scene.secs
  const last = at === scenes.length - 1

  useEffect(() => prepare(scenes.map((s) => s.say)), [scenes])
  useEffect(() => {
    const look = () => setAway(document.hidden)
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [])
  useEffect(() => {
    if (away) return play([], 0) // (quiet)
    const begin = setTimeout(() => play([{ at: 0, text: scenes[at].say }], scenes[at].secs), 0)
    return () => clearTimeout(begin)
  }, [at, away, scenes, play])
  const next = useRef(() => {})
  useEffect(() => {
    next.current = () => (last ? onEnd() : setAt(at + 1))
  })
  useEffect(() => {
    if (!ended) return
    const timer = setTimeout(() => next.current(), last ? 1500 : 300)
    return () => clearTimeout(timer)
  }, [ended, last])
  useEffect(() => {
    if (away) return
    const timer = setTimeout(() => next.current(), TOO_LONG * 1000)
    return () => clearTimeout(timer)
  }, [at, away])

  return (
    // (as big as the screen allows, also on a phone held sideways)
    <div className="flex w-full max-w-[min(64rem,calc((100dvh-11rem)*1.84))] flex-col gap-2 [@media(max-height:500px)]:max-w-[calc((100dvh-5rem)*1.84)] [@media(max-height:500px)]:gap-1">
      <h2 className="text-center text-lg font-extrabold text-white sm:text-2xl [@media(max-height:500px)]:hidden">🎬 {film.title}</h2>
      <div className="overflow-hidden rounded-2xl border-4 border-slate-700 bg-slate-900">
        <Stage w={460} h={250} label={scene.name}>{scene.draw(t)}</Stage>
      </div>
      <p className="text-center text-xl font-extrabold text-amber-200 sm:text-2xl [@media(max-height:500px)]:text-base">{scene.name}</p>
      <div className="flex gap-1.5" role="progressbar" aria-label="How far the film is" aria-valuemin={0} aria-valuemax={scenes.length} aria-valuenow={at}>
        {scenes.map((s, i) => (
          <span key={s.name} className="h-2 flex-1 overflow-hidden rounded-full bg-slate-700">
            <span className="block h-full bg-amber-300" style={{ width: `${i < at ? 100 : i > at ? 0 : Math.min(100, (t / s.secs) * 100)}%` }} />
          </span>
        ))}
      </div>
    </div>
  )
}
