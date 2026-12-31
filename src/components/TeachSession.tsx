import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { allSlides } from '../missions'
import { canSpeak, narrate, splitSentences } from '../narrator'
import { CHAPTERS } from '../path'
import { demoCode, pagesOf } from '../teach'
import type { Page, Session } from '../teach'
import { PART_CARDS } from '../teach/partCards'
import Lesson from './Lesson'
import LiveCode from './LiveCode'
import Mascot from './Mascot'
import MissionDemo from './MissionDemo'
import type { DemoMode } from './MissionDemo'
import PartPicture from './PartPicture'

// ======================================================================
// ▶ Teaching one session, full screen for the projector.
// Every page is said and shown in small steps ("beats"): the teacher goes on with → (or a presenter's
// remote), or presses ▶ Play and Volt reads it aloud like a video.
// ======================================================================

// a new step may be below the visible part of the page
const intoView = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })

const round = 'flex h-12 min-w-12 items-center justify-center rounded-full px-4 text-lg font-extrabold transition active:scale-95 disabled:opacity-30'
const box = 'rounded-3xl bg-white p-6 text-2xl font-bold leading-relaxed text-slate-800 shadow-lg'

// 🎪 lively lessons: one short line on each page that tells the teacher what to do
const TIP: Partial<Record<Page['kind'], string>> = {
  start: 'Ask, then wait. Take three answers before you press Next, and do not say yet who is right.',
  mystery: 'Hold the real part hidden in your hand, if you have one. Read one clue, let the class guess, then press Next.',
  meet: 'Pass the real part around the class. If there is a yellow button, press it to show what the part does.',
  act: 'Everybody stands up. Read one step, let the class do it, then press Next.',
  mission: 'Build it live: ask the class for the next wire or block, and let students come to the front.',
  vote: 'Read A, B and C. Everybody must vote with a raised hand. Press Next only after the vote.',
  ideas: 'Short! Say it in your own words, with an example from your town.',
  experiment: 'Put the things on the tables before the lesson. Short of time? One team does it at the front.',
  challenge: 'Teams of 3 or 4. Everybody begins with level 1. Say how many minutes are left.',
  high: 'One minute. Ask: who has seen this before?',
  asks: 'Ask somebody who has been quiet today.',
  finish: 'Praise one good mistake of today. Then open the missions for the class.',
  code: 'Only if there is time, or for students who want to see real code. Class 6 works with blocks.',
}
const levelName = ['🟢 Easy', '🟡 Medium', '🔴 Hard']

type Props = { session: Session; className: string; taught: boolean; onTaught: () => Promise<string | null>; onClose: () => void }

export default function TeachSession({ session, className, taught, onTaught, onClose }: Props) {
  const [pages] = useState(() => pagesOf(session))
  const [at, setAt] = useState(0)
  const [beat, setBeat] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(() => !canSpeak || localStorage.getItem('lesson-muted') === '1')
  const [lesson, setLesson] = useState(false) // the animated lesson is open on top
  const [demo, setDemo] = useState<{ id: string; mode: DemoMode } | null>(null) // a mission is open on top
  const [spoken, setSpoken] = useState(-1) // the sentence being read aloud
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const page = pages[at]
  const lastBeat = Math.max(0, page.beats.length - 1)

  const goTo = useCallback((p: number, b = 0) => {
    setAt(p)
    setBeat(b)
    setSpoken(-1)
  }, [])
  const next = useCallback(() => {
    if (beat < lastBeat) {
      setBeat(beat + 1)
      setSpoken(-1)
    } else if (at < pages.length - 1) goTo(at + 1)
  }, [at, beat, lastBeat, pages.length, goTo])
  const back = useCallback(() => {
    if (beat > 0) {
      setBeat(beat - 1)
      setSpoken(-1)
    } else if (at > 0) goTo(at - 1, Math.max(0, pages[at - 1].beats.length - 1))
  }, [at, beat, pages, goTo])

  // ▶ Play: read this beat, then go on. It stops where the class has something to do.
  const text = page.beats[beat]
  useEffect(() => {
    if (!playing || lesson || !text) return
    return narrate(splitSentences(text), 0, muted, setSpoken, () => {
      setSpoken(-1)
      const classAnswers = (page.kind === 'asks' && beat % 2 === 0) || (page.kind === 'bug' && beat === 0) || (page.kind === 'start' && beat === 0) || (page.kind === 'vote' && beat === 0) || (page.kind === 'mystery' && beat < lastBeat)
      const timeToTry = page.kind === 'experiment' || page.kind === 'act' || page.kind === 'challenge' || (beat === lastBeat && (page.kind === 'code' || page.kind === 'bug'))
      const nothingToRead = beat === lastBeat && !pages[at + 1]?.beats.length
      if (classAnswers || timeToTry || nothingToRead) setPlaying(false)
      if (!classAnswers && !timeToTry) next()
    })
  }, [playing, lesson, text, muted, page.kind, beat, lastBeat, pages, at, next])

  // the page behind does not scroll
  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = before
    }
  }, [])

  // keyboard and presenter remotes (they send Page Up / Page Down)
  useEffect(() => {
    if (lesson || demo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('textarea, input')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') next()
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') back()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lesson, demo, next, back])

  // the text, with the sentence being read in yellow
  const say = (t: string, current: boolean, offset = 0) =>
    splitSentences(t).map((s, i) => (
      <span key={i} className={current && spoken === i + offset ? 'rounded bg-yellow-200 box-decoration-clone text-slate-900' : ''}>
        {s}{' '}
      </span>
    ))

  const showIt = (id: string, label: string) => (
    <p className="text-center">
      <button onClick={() => setDemo({ id, mode: 'finished' })} className="rounded-full bg-green-700 px-8 py-4 text-2xl font-extrabold text-white shadow-lg hover:bg-green-600">
        {label}
      </button>
    </p>
  )

  const body = () => {
    switch (page.kind) {
      case 'start':
        return (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-end gap-3">
              <Mascot happy talking={spoken >= 0} />
              <p className={`${box} rounded-bl-none`}>{say(page.beats[0], beat === 0)}</p>
            </div>
            {beat >= 1 && (
              <div className={box}>
                <p className="mb-2 text-xl font-extrabold text-sky-700">🎯 Today we learn</p>
                <ul className="space-y-1">
                  {session.goals.map((g) => (
                    <li key={g}>✅ {g}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      case 'lesson':
        return (
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <ul className={`${box} text-left`}>
              {allSlides(page.item.lesson).map((s) => (
                <li key={s.title}>▸ {s.title}</li>
              ))}
            </ul>
            <button onClick={() => setLesson(true)} className="rounded-full bg-green-600 px-10 py-4 text-2xl font-extrabold text-white shadow-lg hover:bg-green-500">
              🎬 Play the animated lesson
            </button>
            <p className="text-lg font-bold text-slate-600">Pause it whenever you want to explain more.</p>
          </div>
        )
      case 'mission': {
        const way = 'flex flex-col items-center gap-1 rounded-3xl px-8 py-6 text-2xl font-extrabold shadow-lg transition active:scale-95'
        return (
          <div className="mx-auto max-w-4xl space-y-5 text-center">
            <ol className={`${box} list-decimal pl-12 text-left`}>
              {page.item.mission.steps.map((s) => (
                <li key={s.label}>{s.label}</li>
              ))}
            </ol>
            <div className="grid gap-4 sm:grid-cols-2">
              <button onClick={() => setDemo({ id: page.item.id, mode: 'build' })} className={`${way} bg-white text-sky-800 ring-4 ring-sky-400 hover:bg-sky-50`}>
                🔨 Build it live
                <span className="text-lg font-bold">Start like the students and do every step together</span>
              </button>
              <button onClick={() => setDemo({ id: page.item.id, mode: 'finished' })} className={`${way} bg-green-700 text-white hover:bg-green-600`}>
                ✨ Show it finished
                <span className="text-lg font-bold">Everything is in place: press Start and explain</span>
              </button>
            </div>
            <p className="text-lg font-bold text-slate-600">Only a demo: the students do the mission themselves afterwards. Short of time? Press Next.</p>
          </div>
        )
      }
      case 'ideas':
        return (
          <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
            {session.ideas.map((idea, i) =>
              i <= beat ? (
                <div key={idea.title} className={`${box} text-xl ${i === beat ? 'ring-4 ring-sky-400' : ''}`}>
                  <p className="mb-1 text-2xl font-extrabold text-sky-700">💡 {idea.title}</p>
                  {say(idea.text, i === beat, splitSentences(page.beats[i]).length - splitSentences(idea.text).length)}
                </div>
              ) : null,
            )}
          </div>
        )
      case 'experiment': {
        const { need, steps, see, safe, noKit, show } = page.experiment
        return (
          <div className="mx-auto max-w-4xl space-y-4">
            <div className={box}>
              <p className="mb-1 font-extrabold text-sky-700">🎒 You need</p>
              <p>{need.join(' · ')}</p>
              {noKit && (
                <p className="mt-3 text-xl text-slate-600">
                  <b>No kit?</b> {noKit}
                </p>
              )}
            </div>
            <p className="rounded-2xl bg-rose-50 px-5 py-3 text-2xl font-bold text-rose-950 ring-2 ring-rose-200">⚠️ {safe}</p>
            {steps.map((s, i) =>
              beat > i ? (
                <p key={s} ref={beat === i + 1 ? intoView : undefined} className={`${box} ${beat === i + 1 ? 'ring-4 ring-sky-400' : ''}`}>
                  <span className="mr-2 text-sky-700">{i + 1}.</span>
                  {say(s, beat === i + 1)}
                </p>
              ) : null,
            )}
            {beat === lastBeat && <p ref={intoView} className="rounded-2xl bg-emerald-50 px-5 py-3 text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200">👀 {say(see, true)}</p>}
            {show && showIt(show, '✨ Show it on the screen')}
          </div>
        )
      }
      case 'code': {
        const source = demoCode(page.demo, beat + 1)
        const total = source.split('\n').length
        const fresh = page.demo.lines[beat][0].split('\n').length
        return (
          <div className="mx-auto max-w-7xl space-y-4">
            <p className="rounded-2xl bg-white px-5 py-3 text-2xl font-bold text-slate-800 shadow">🗣️ {say(page.beats[beat], true)}</p>
            <LiveCode key={beat} source={source} full={demoCode(page.demo)} board={page.demo.board ?? session.board} highlight={[total - fresh + 1, total]} />
            {beat === lastBeat && page.demo.change.length > 0 && (
              <div className="rounded-2xl bg-amber-50 px-5 py-3 text-xl font-bold text-amber-950 ring-2 ring-amber-200">
                <p className="font-extrabold">🧪 Try with the class</p>
                {page.demo.change.map((c) => (
                  <p key={c}>▸ {c}</p>
                ))}
              </div>
            )}
          </div>
        )
      }
      case 'bug': {
        const bug = session.bug!
        const source = beat === 0 ? bug.code : bug.fixed
        return (
          <div className="mx-auto max-w-7xl space-y-4">
            <p className="rounded-2xl bg-rose-50 px-5 py-3 text-2xl font-bold text-rose-950 ring-2 ring-rose-200">🐞 {say(bug.ask, beat === 0)}</p>
            {beat >= 1 && <p className="rounded-2xl bg-emerald-50 px-5 py-3 text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200">✅ {say(bug.why, true)}</p>}
            <LiveCode key={beat} source={source} full={bug.fixed} board={session.board} floating={bug.floating} />
          </div>
        )
      }
      case 'mystery': {
        const shown = beat === lastBeat
        return (
          <div className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-2">
            <div className="space-y-4">
              {page.beats.slice(0, lastBeat).map((clue, i) =>
                i <= beat ? (
                  <p key={clue} className={`${box} ${i === beat ? 'ring-4 ring-amber-400' : ''}`}>
                    <span className="mr-2 text-amber-700">Clue {i + 1}.</span>
                    {say(clue, i === beat)}
                  </p>
                ) : null,
              )}
            </div>
            {shown ? (
              <div className="space-y-3 text-center">
                <PartPicture key={page.part} id={page.part} />
                <p className="text-3xl font-extrabold text-sky-800">{say(page.beats[lastBeat], true)}</p>
              </div>
            ) : (
              <p className="text-center text-[10rem] leading-none" aria-label="What is it?">
                🎁
              </p>
            )}
          </div>
        )
      }
      case 'meet': {
        const card = PART_CARDS[page.part]
        const line = (i: number, head: string, text: ReactNode) =>
          beat >= i && (
            <div ref={beat === i ? intoView : undefined} className={`rounded-2xl bg-white px-5 py-3 text-xl font-bold text-slate-800 shadow ${beat === i ? 'ring-4 ring-sky-400' : ''}`}>
              <p className="font-extrabold text-sky-700">{head}</p>
              {text}
            </div>
          )
        return (
          <div className="mx-auto grid max-w-6xl items-start gap-5 md:grid-cols-2">
            <div className="space-y-3 text-center">
              <PartPicture key={page.part} id={page.part} />
              <p className="text-3xl font-extrabold text-sky-800">{card.name.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase())}</p>
            </div>
            <div className="space-y-3">
              {line(0, 'What it does', say(page.beats[0], beat === 0))}
              {line(
                1,
                'Its legs',
                <ul>
                  {card.legs.map(([leg, what]) => (
                    <li key={leg}>
                      ▸ <b>{leg}</b>: {what}
                    </li>
                  ))}
                </ul>,
              )}
              {line(2, 'Where you find it', card.where.join(' · '))}
              {line(3, '⚠️ Be kind to it', say(card.care, beat === 3))}
            </div>
          </div>
        )
      }
      case 'act':
        return (
          <div className="mx-auto max-w-4xl space-y-4">
            {page.beats.map((s, i) =>
              i <= beat ? (
                <p key={s} ref={i === beat ? intoView : undefined} className={`${box} ${i === beat ? 'ring-4 ring-violet-400' : 'opacity-70'}`}>
                  <span className="mr-2 text-violet-700">{i + 1}.</span>
                  {say(s, i === beat)}
                </p>
              ) : null,
            )}
          </div>
        )
      case 'vote': {
        const { q, options, answer, why, test } = session.lively!.vote
        return (
          <div className="mx-auto max-w-4xl space-y-4">
            <p className={box}>{q}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {options.map((o, i) => (
                <p
                  key={o}
                  className={`rounded-3xl p-5 text-2xl font-bold shadow-lg transition ${beat === 0 ? 'bg-white text-slate-800' : i === answer ? 'bg-emerald-100 text-emerald-950 ring-4 ring-emerald-500' : 'bg-white text-slate-500'}`}
                >
                  <span className="block text-4xl font-extrabold text-violet-700">{'ABC'[i]}</span>
                  {o}
                </p>
              ))}
            </div>
            {beat === 1 && <p className="rounded-2xl bg-emerald-50 px-5 py-3 text-2xl font-bold text-emerald-950 ring-2 ring-emerald-200">✅ {why}</p>}
            {showIt(session.steps[test === 'a' ? 0 : 1], '▶ Test it on the screen')}
          </div>
        )
      }
      case 'challenge': {
        const { task, levels, win } = session.lively!.challenge
        return (
          <div className="mx-auto max-w-4xl space-y-4">
            <p className={`${box} text-center !text-3xl`}>{say(task, beat === 0)}</p>
            {levels.map((l, i) =>
              beat > i ? (
                <p key={l} ref={beat === i + 1 ? intoView : undefined} className={`${box} ${beat === i + 1 ? 'ring-4 ring-amber-400' : ''}`}>
                  <span className="mr-2 whitespace-nowrap font-extrabold">{levelName[i]}:</span>
                  {say(l, beat === i + 1)}
                </p>
              ) : null,
            )}
            {beat === lastBeat && (
              <p ref={intoView} className="rounded-2xl bg-amber-50 px-5 py-3 text-2xl font-bold text-amber-950 ring-2 ring-amber-200">
                🏆 {say(win, true)}
              </p>
            )}
            {showIt(session.steps[1], '🔧 Open the mission to change it')}
          </div>
        )
      }
      case 'high':
        return (
          <div className="mx-auto max-w-4xl rounded-3xl bg-slate-900 p-8 text-slate-100 shadow-2xl ring-4 ring-violet-400">
            <p className="text-center text-8xl">{session.high.emoji}</p>
            <p className="mt-4 text-2xl font-semibold leading-relaxed">{say(session.high.text, true)}</p>
          </div>
        )
      case 'asks':
        return (
          <div className="mx-auto max-w-4xl space-y-4">
            {session.asks.map((a, i) =>
              beat >= i * 2 ? (
                <div key={a.q} className={box}>
                  <p>❓ {say(a.q, beat === i * 2)}</p>
                  {beat > i * 2 && <p className="mt-2 text-emerald-700">✅ {say(a.a, beat === i * 2 + 1)}</p>}
                </div>
              ) : null,
            )}
            <p className="text-center text-lg font-bold text-slate-600">Let the class answer first, then press Next.</p>
          </div>
        )
      case 'finish':
        return (
          <div className="mx-auto max-w-4xl space-y-5">
            <div className={box}>
              <p className="mb-2 font-extrabold text-sky-700">🎒 Now the students do</p>
              {session.items.map((p) => (
                <p key={p.id}>
                  {p.kind === 'lesson' ? '📘' : '🔧'} {p.title}
                </p>
              ))}
              {session.homework && <p className="mt-4 text-xl text-slate-600">🏠 Homework: {session.homework}</p>}
            </div>
            {error && <p className="rounded-2xl bg-rose-50 px-5 py-3 text-xl font-bold text-rose-800">{error}</p>}
            <div className="flex flex-wrap justify-center gap-3">
              {taught ? (
                <p className="rounded-full bg-emerald-100 px-8 py-4 text-2xl font-extrabold text-emerald-800">✅ Open for {className}</p>
              ) : (
                <button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true)
                    setError(await onTaught())
                    setBusy(false)
                  }}
                  className="rounded-full bg-green-600 px-8 py-4 text-2xl font-extrabold text-white shadow-lg hover:bg-green-500 disabled:opacity-60"
                >
                  {busy ? 'Opening…' : `✅ Taught: open for ${className}`}
                </button>
              )}
              <button onClick={onClose} className="rounded-full bg-white px-8 py-4 text-2xl font-extrabold text-slate-700 shadow ring-2 ring-slate-200">
                Back to my page
              </button>
            </div>
          </div>
        )
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={session.title} className="fixed inset-0 z-40 flex flex-col bg-sky-100">
      <header className="flex items-center gap-3 bg-white px-4 py-2 shadow">
        <button onClick={onClose} className={`${round} bg-slate-200 text-slate-700`}>
          ✕ <span className="ml-1 hidden sm:inline">Close</span>
        </button>
        <p className="min-w-0 flex-1 truncate text-lg font-extrabold text-slate-800">
          {CHAPTERS[session.chapter].emoji} {CHAPTERS[session.chapter].course || CHAPTERS[session.chapter].quick ? '' : `Session ${session.no}: `}{session.title}
        </p>
        <button
          onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}
          title="Full screen"
          aria-label="Full screen"
          className={`${round} bg-slate-200 text-slate-700`}
        >
          ⛶
        </button>
      </header>

      <main key={at} className="flex-1 overflow-y-auto px-4 py-6">
        <h1 className="mb-5 text-center text-3xl font-extrabold text-sky-800 sm:text-4xl">
          {page.title} <span className="whitespace-nowrap text-lg text-slate-500">{page.extra ? 'extra, if there is time' : `about ${page.minutes} min`}</span>
        </h1>
        {session.lively && TIP[page.kind] && <p className="mx-auto mb-5 max-w-4xl rounded-2xl bg-sky-200/70 px-4 py-2 text-center text-base font-bold text-sky-950">👩‍🏫 {TIP[page.kind]}</p>}
        {body()}
      </main>

      <footer className="flex items-center gap-2 bg-slate-800 px-3 py-2 text-white">
        <button onClick={back} disabled={at === 0 && beat === 0} aria-label="Back" className={`${round} hover:bg-slate-700`}>
          ← <span className="ml-1 hidden sm:inline">Back</span>
        </button>
        <button onClick={() => setPlaying(!playing)} disabled={!text} className={`${round} whitespace-nowrap bg-amber-400 text-slate-900 hover:bg-amber-300`}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={() => {
            localStorage.setItem('lesson-muted', muted ? '0' : '1')
            setMuted(!muted)
          }}
          disabled={!canSpeak}
          title={muted ? 'Voice on' : 'Voice off'}
          aria-label={muted ? 'Voice on' : 'Voice off'}
          className={`${round} hover:bg-slate-700`}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <div className="mx-2 flex min-w-0 flex-1 gap-1">
          {pages.map((p, i) => (
            <button key={i} onClick={() => goTo(i)} title={p.title} aria-label={p.title} className="flex h-8 min-w-0 flex-1 items-center">
              <span className={`h-3 w-full rounded-full ${i < at ? 'bg-sky-400' : i === at ? 'bg-amber-400' : 'bg-slate-600'}`} />
            </button>
          ))}
        </div>
        <button onClick={next} disabled={at === pages.length - 1 && beat >= lastBeat} className={`${round} whitespace-nowrap bg-green-600 hover:bg-green-500`}>
          Next →
        </button>
      </footer>

      {demo && <MissionDemo id={demo.id} mode={demo.mode} exitLabel="← Back to the session" onClose={() => setDemo(null)} />}

      {lesson && page.kind === 'lesson' && (
        <Lesson
          lesson={page.item.lesson}
          nextLabel="Back to the session ➜"
          onNext={() => {
            setLesson(false)
            goTo(at + 1)
          }}
          onExit={() => setLesson(false)}
        />
      )}
    </div>
  )
}
