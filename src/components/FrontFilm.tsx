import { useEffect, useRef, useState } from 'react'
import { FILMS } from '../films'
import { FilmPaint, Vignette } from './FilmScenes'

// 🎬 The front page film: two short films, one after the other, again and again. No sound: the words are below.
// It stops when it is not on the screen, and people who asked their device for less movement start it themselves.

const FADE = 0.45 // seconds from one scene to the next
const FRAME = 1000 / 31 // about 30 pictures a second: smooth, and kind to small phones
const LENGTH = FILMS.map((f) => f.scenes.reduce((n, s) => n + s.secs, 0))
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function FrontFilm({ onTry }: { onTry: () => void }) {
  const [at, setAt] = useState(() => ({ film: 0, t: calm() ? 9.5 : 0 }))
  const [playing, setPlaying] = useState(() => !calm())
  const [seen, setSeen] = useState(true)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!box.current || !('IntersectionObserver' in window)) return
    const eye = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 })
    eye.observe(box.current)
    return () => eye.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !seen) return
    let last = performance.now()
    let id = requestAnimationFrame(function tick(now) {
      id = requestAnimationFrame(tick)
      if (now - last < FRAME) return
      const dt = Math.min(0.1, (now - last) / 1000) // (after a pause of the device: go on where it was)
      last = now
      setAt(({ film, t }) => (t + dt < LENGTH[film] ? { film, t: t + dt } : { film: (film + 1) % FILMS.length, t: 0 }))
    })
    return () => cancelAnimationFrame(id)
  }, [playing, seen])

  const { scenes } = FILMS[at.film]
  let n = 0
  let t = at.t
  while (n < scenes.length - 1 && t >= scenes[n].secs) t -= scenes[n++].secs
  const { Draw, say } = scenes[n]
  const old = n > 0 && t < FADE ? scenes[n - 1] : null

  return (
    <section ref={box} aria-label="Short films about Circuit Kids" className="w-full overflow-hidden rounded-3xl border-4 border-white bg-slate-900 text-white shadow-xl">
      <div className="relative">
        <svg viewBox="0 0 480 270" className="block w-full" role="img" aria-label={say}>
          <FilmPaint />
          {old && <old.Draw t={old.secs + t} />}
          <g opacity={n > 0 ? Math.min(1, t / FADE) : 1}><Draw t={t} /></g>
          <Vignette />
        </svg>
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause the film' : 'Play the film'} className="absolute inset-0 flex items-center justify-center">
          {playing ? (
            <span aria-hidden="true" className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/50"><svg viewBox="0 0 20 20" className="h-4 w-4"><path d="M5 3H8V17H5ZM12 3H15V17H12Z" fill="#fff" /></svg></span>
          ) : (
            <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60"><svg viewBox="0 0 20 20" className="h-8 w-8"><path d="M6 3L17 10L6 17Z" fill="#fff" /></svg></span>
          )}
        </button>
      </div>
      <p className="flex min-h-16 items-center justify-center px-4 py-2 text-center text-lg font-extrabold leading-snug">{say}</p>
      <div className="grid grid-cols-2 gap-2 px-3">
        {FILMS.map((f, i) => (
          <button key={f.id} aria-pressed={i === at.film} onClick={() => { setAt({ film: i, t: 0 }); setPlaying(true) }} className={`min-h-11 rounded-xl px-2 pb-2 pt-1 text-sm font-extrabold sm:text-base ${i === at.film ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            {f.name}
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-slate-500"><span className="block h-full bg-amber-300" style={{ width: i === at.film ? `${(at.t / LENGTH[i]) * 100}%` : 0 }} /></span>
          </button>
        ))}
      </div>
      <button onClick={onTry} className="m-3 flex w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl bg-orange-700 px-4 py-3 text-left transition hover:bg-orange-600 active:scale-[0.98]">
        <span className="text-3xl" aria-hidden="true">🚀</span>
        <span className="flex-1"><span className="block text-xl font-extrabold leading-tight">Try it free: save the Mars rover!</span><span className="block text-base font-bold">No account needed. A fun science game.</span></span>
      </button>
    </section>
  )
}
