import { useMemo, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import DonePopup from './DonePopup'
import type { Summary } from './DonePopup'
import { Button } from './kit'
import WhyStars from './WhyStars'
import { ScoreContext, starText, starsFor, tellMiss } from './score'
import type { Slip } from './score'
import type { StoryProps } from './game/Story'
import { SUBJECTS } from './subjects'
import type { LevelProps, MissionProps } from './types'

// 🎮 The frame of every chapter game: the level map with stars, the levels one after the other,
// a pop-up with the concept after each level, the collected concept cards, a big finale,
// and "Use it in your life" at the end. A chapter only gives its levels and words.

export type GameLevel = { emoji: string; title: string; idea: string; story: string; Play: ComponentType<LevelProps>; sum: Omit<Summary, 'title'> }
export type Game = {
  emoji: string
  title: string
  intro: string // the job of the student, in two or three short sentences
  Before?: ComponentType<StoryProps> // the back story, told before level 1 (game/Story.tsx)
  levels: GameLevel[]
  finale: { emoji: string; title: string; note: string; Play: ComponentType<{ best?: number; onOver: () => void }>; sum: Omit<Summary, 'title'> }
  life: { places: [emoji: string, text: string][]; spot: string[] } // where the ideas are used, and what to find at home
}

const STORY = 99 // its number in `seen`: the back story was watched

type Props = MissionProps & { game: Game }

export default function GameMission({ game, done, stars, why, seen, top, onLevel, onSeen, onTop, onNextPart, nextPart, book, demo }: Props) {
  const { levels, finale, Before } = game
  const firstOpen = levels.findIndex((_, i) => !done.includes(i))
  const [at, setAt] = useState(demo ? demo.level : firstOpen < 0 ? levels.length : firstOpen) // levels.length = the finale
  const [popup, setPopup] = useState<{ level: number; stars?: number; slips?: Slip[] } | null>(null)
  const [round, setRound] = useState(0) // 🔁 a new number = the level starts again from the beginning
  const [finaleOver, setFinaleOver] = useState(false)
  const [spotted, setSpotted] = useState<string[]>([])
  // the back story comes by itself only once, before the first level; later there is a button for it
  const [telling, setTelling] = useState(!!Before && (demo ? demo.level === 0 : !done.length && !seen.includes(STORY)))
  const open = (i: number) => !!demo || i === 0 || done.includes(i - 1)
  const all = !!demo || levels.every((_, i) => done.includes(i))
  const level = levels[at]
  const FINAL = levels.length

  // mistakes and help in the level that is played now
  const slips = useRef<Slip[]>([])
  const score = useMemo(() => ({ miss: (text: string) => { slips.current.push({ kind: 'miss', text }); tellMiss(text) }, help: (text: string) => void slips.current.push({ kind: 'help', text }) }), [])

  const lastScore = useRef<number | null>(null) // kept only when the level is finished: leaving halfway changes nothing

  const pick = (i: number) => {
    if (i === at && i < FINAL && !done.includes(i) && !demo) return // being played for the first time: a tap on the map must not lose it
    pickAgain(i)
  }
  const pickAgain = (i: number) => {
    slips.current = []
    lastScore.current = null
    setRound((r) => r + 1)
    setFinaleOver(false)
    setAt(i)
    setTimeout(() => document.getElementById('game-level')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const levelDone = () => {
    const s = starsFor(slips.current)
    onLevel(at, s, slips.current)
    if (lastScore.current !== null) onTop(lastScore.current)
    setPopup({ level: at, stars: s, slips: slips.current })
  }
  const closePopup = (again = false) => {
    if (!popup) return
    onSeen(popup.level)
    setPopup(null)
    if (again) pick(popup.level)
    else if (popup.level < FINAL) pick(popup.level + 1)
    else setTimeout(() => document.getElementById('game-life')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const tell = () => {
    setTelling(true)
    setTimeout(() => document.getElementById('game-story')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const told = () => {
    setTelling(false)
    onSeen(STORY)
    pickAgain(at)
  }
  // 📘 the topic of the school book comes first, the name of the story only small below it
  const topic = (i: number) => book?.topics[i] ?? levels[i].title
  const nextName = (i: number) => (i < FINAL ? `Next: level ${i + 1}, ${topic(i)} ➜` : `Next: ${finale.emoji} ${finale.title} ➜`)
  const total = Object.values(stars).reduce((a, b) => a + b, 0)

  if (Before && telling) return <Before canSkip={!!demo || seen.includes(STORY) || done.length > 0} onEnd={told} />
  return (
    <>
      <section className="rounded-3xl bg-white p-4 shadow sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-sky-800">{game.emoji} {book && 'Our story: '}{game.title}</h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 font-extrabold text-amber-800">⭐ {total} / {levels.length * 3}</span>
        </div>
        <p className="mt-2 text-lg font-bold text-slate-700">{game.intro}</p>
        {Before && (at === 0 || at === FINAL || done.includes(at) || demo) && <div className="mt-3"><Button soft onClick={tell}>🎬 Watch the story again</Button></div>}
        <ol className="mt-4 grid grid-cols-1 min-[460px]:grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Levels">
          {levels.map((l, i) => (
            <li key={l.title}>
              <button
                disabled={!open(i)}
                aria-current={i === at ? 'step' : undefined}
                onClick={() => pick(i)}
                className={`flex min-h-16 w-full items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left font-extrabold transition active:scale-[0.98] disabled:opacity-50 ${i === at ? 'border-sky-600 bg-sky-600 text-white' : done.includes(i) ? 'border-emerald-600 bg-white text-slate-700' : 'border-slate-300 bg-white text-slate-700'}`}
              >
                <span className="text-2xl">{open(i) ? l.emoji : '🔒'}</span>
                <span>
                  <span className="block leading-tight">{i + 1}. {topic(i)}</span>
                  <span className={`block text-sm ${i === at ? 'text-sky-100' : 'text-slate-500'}`}>{done.includes(i) ? starText(stars[i] ?? 1) : book ? `${l.emoji} ${l.title}` : l.idea}</span>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button disabled={!all} aria-current={at === FINAL ? 'step' : undefined} onClick={() => pick(FINAL)} className={`flex min-h-16 w-full items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left font-extrabold disabled:opacity-50 ${at === FINAL ? 'border-amber-500 bg-amber-400 text-slate-800' : 'border-amber-400 bg-white text-slate-700'}`}>
              <span className="text-2xl">{all ? finale.emoji : '🔒'}</span>
              <span><span className="block">{finale.title}</span><span className="block text-sm font-bold">{finale.note}</span></span>
            </button>
          </li>
        </ol>
      </section>

      <section id="game-level" className="dark-lab scroll-mt-4 rounded-3xl bg-sky-200 p-3 shadow sm:p-5">
        <ScoreContext.Provider value={score}>
          {level ? (
            <>
              {book && <p className={`mb-1 inline-block rounded-full px-3 py-1 text-sm font-extrabold ${SUBJECTS[book.subject].chip}`}>{SUBJECTS[book.subject].emoji} {SUBJECTS[book.subject].name} · Class {book.grade}, Chapter {book.no}</p>}
              <h2 className="text-xl font-extrabold text-sky-800 sm:text-2xl">{level.emoji} Level {at + 1}: {topic(at)}</h2>
              <p className="mb-3 mt-1 text-lg font-bold text-slate-700">{book && <b className="font-extrabold text-slate-900">{level.title}. </b>}{level.story}</p>
              <level.Play key={`${at}-${round}`} best={top} onScore={(n) => { lastScore.current = n }} onDone={levelDone} />
            </>
          ) : (
            <>
              <h2 className="mb-3 text-xl font-extrabold text-sky-800 sm:text-2xl">{finale.emoji} {finale.title}</h2>
              <finale.Play key={round} best={top} onOver={() => { setFinaleOver(true); setPopup({ level: FINAL }) }} />
            </>
          )}
        </ScoreContext.Provider>
      </section>
      {level && (demo || done.includes(at)) && !popup && (
        <div className="flex flex-wrap justify-center gap-3">
          <Button soft onClick={() => pick(at)}>🔁 Play again</Button>
          <Button onClick={() => pick(at + 1)}>{nextName(at + 1)}</Button>
        </div>
      )}

      {!level && finaleOver && !popup && (
        <div className="text-center">
          <Button soft onClick={() => pick(FINAL)}>🔁 Play again</Button>
        </div>
      )}

      <section className="rounded-3xl bg-white p-4 shadow sm:p-6" aria-label="My concept cards">
        <h2 className="text-xl font-extrabold text-violet-800">🃏 My concept cards ({done.length} / {levels.length})</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {levels.map((l, i) =>
            done.includes(i) ? (
              <div key={l.title} className="rounded-2xl border-4 border-violet-300 bg-violet-50 p-3">
                <p className="text-sm font-extrabold text-violet-600">{l.emoji} Card {i + 1} · {starText(stars[i] ?? 1)}</p>
                <p className="text-xl font-extrabold text-violet-900">{l.sum.concept}</p>
                <p className="font-bold text-slate-700">{l.sum.short}</p>
                <p className="mt-1 text-sm font-bold text-slate-500">🌍 {l.sum.real}</p>
                <details className="mt-2">
                  <summary className="min-h-11 cursor-pointer py-2 font-extrabold text-violet-700">{starText(stars[i] ?? 1)} Why {stars[i] ?? 1} star{(stars[i] ?? 1) === 1 ? '' : 's'}?</summary>
                  <WhyStars stars={stars[i] ?? 1} slips={why[i]} />
                </details>
              </div>
            ) : (
              <div key={l.title} className="flex min-h-24 items-center justify-center rounded-2xl border-4 border-dashed border-slate-300 bg-slate-50 p-3 text-center font-extrabold text-slate-400">
                🔒 Win level {i + 1} to get this card
              </div>
            ),
          )}
        </div>
      </section>

      {all && (
        <section id="game-life" className="scroll-mt-4 rounded-3xl bg-emerald-50 p-4 shadow sm:p-6">
          <h2 className="text-2xl font-extrabold text-emerald-800">🌍 Use it in your life</h2>
          <ul className="mt-3 space-y-2">
            {game.life.places.map(([e, text]) => (
              <li key={text} className="flex gap-3 rounded-2xl bg-white p-3 text-lg font-bold text-slate-700"><span className="text-2xl">{e}</span><span>{text}</span></li>
            ))}
          </ul>
          <h3 className="mt-5 text-xl font-extrabold text-emerald-800">🏠 Spot it at home ({spotted.length} / {game.life.spot.length})</h3>
          <p className="font-bold text-slate-600">Look around your home. Tap each one you find.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {game.life.spot.map((s) => {
              const on = spotted.includes(s)
              return (
                <button key={s} aria-pressed={on} onClick={() => setSpotted(on ? spotted.filter((x) => x !== s) : [...spotted, s])} className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-left text-lg font-bold ${on ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
                  {on ? '✅' : '⬜'} {s}
                </button>
              )
            })}
          </div>
          {onNextPart && nextPart && <div className="mt-5 text-center"><Button onClick={onNextPart}>Next: {nextPart} ➜</Button></div>}
        </section>
      )}

      {popup && (
        <DonePopup
          title={popup.level < FINAL ? `Level ${popup.level + 1} won!` : `${finale.emoji} Mission complete!`}
          stars={popup.stars}
          slips={popup.slips}
          wait={demo ? 0 : seen.includes(popup.level) ? 5 : 30}
          {...(popup.level < FINAL ? levels[popup.level].sum : finale.sum)}
          next={popup.level < FINAL ? nextName(popup.level + 1) : 'Next: 🌍 use it in your life ➜'}
          onNext={() => closePopup()}
          onAgain={() => closePopup(true)}
        />
      )}
    </>
  )
}
