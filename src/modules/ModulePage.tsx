import { Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { canSpeak, narrate, splitSentences } from '../narrator'
import { useScreenTheme } from '../theme'
import { useGuide } from '../useGuide'
import ThemeButton from '../components/ThemeButton'
import CrashGuard from '../components/CrashGuard'
import { Button } from './kit'
import { useModuleWork } from './saved'
import { bookInfo, SUBJECTS } from './subjects'
import type { ModuleWork } from './work'
import type { Guess, Module, Question, RuleLine, TestQuestion, Topic } from './types'
import { mixOrder, useSeed } from '../mix'

const CARD = 'rounded-3xl bg-white p-4 shadow sm:p-6'
const H2 = 'text-xl font-extrabold text-sky-800 sm:text-2xl'
const H3 = 'text-lg font-extrabold text-slate-800'
const BODY = 'text-lg font-bold text-slate-700'
const PASS = 10 // of 15

const answered = (c: boolean | null | undefined) => c === true || c === false
const topicDone = (t: Topic, w: ModuleWork) => (w.rules[t.id]?.length ?? 0) === t.rule.length && (w.checks[t.id]?.filter(answered).length ?? 0) === t.checks.length
const add = (list: number[] | undefined, i: number) => (list?.includes(i) ? list : [...(list ?? []), i])

type OptionsProps = { of: Guess; picked: number | null; mark?: boolean; locked?: boolean; onPick: (i: number) => void }
function Options({ of, picked, mark, locked, onPick }: OptionsProps) {
  const look = (i: number) => {
    if (i !== picked) return 'border-slate-300 bg-white text-slate-700'
    if (!mark) return 'border-sky-600 bg-sky-600 text-white'
    return i === of.answer ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-rose-600 bg-rose-600 text-white'
  }
  return (
    <div className="mt-3 grid gap-2" role="group" aria-label={of.question}>
      {of.options.map((o, i) => (
        <button key={o} disabled={locked} aria-pressed={i === picked} onClick={() => onPick(i)} className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-left text-lg font-bold transition ${look(i)} ${locked ? '' : 'active:scale-[0.99]'}`}>
          {o}
        </button>
      ))}
    </div>
  )
}

function ReadAloud({ text }: { text: string }) {
  const stop = useRef<(() => void) | null>(null)
  const [on, setOn] = useState(false)
  useEffect(() => () => stop.current?.(), [])
  if (!canSpeak) return null
  const toggle = () => {
    stop.current?.()
    stop.current = on ? null : narrate(splitSentences(text), 0, false, () => {}, () => setOn(false), 'skip')
    setOn(!on)
  }
  return <Button soft onClick={toggle}>{on ? '⏹ Stop' : '🔊 Read to me'}</Button>
}

// the student finishes the rule with their own results
function Rule({ lines, solved, onSolve }: { lines: RuleLine[]; solved: number[]; onSolve: (i: number) => void }) {
  const [wrong, setWrong] = useState<Record<number, number>>({})
  const seed = useSeed()
  return (
    <ol className="mt-3 space-y-4">
      {lines.map((l, i) => {
        const ok = solved.includes(i)
        return (
          <li key={i} className={BODY}>
            <p>
              {l.before}{' '}
              <b className={`inline-block min-w-24 border-b-4 px-1 text-center font-extrabold ${ok ? 'border-emerald-600' : 'border-slate-300'}`}>{ok ? l.options[l.answer] : '?'}</b>
              {l.after === '.' ? '' : ' '}
              {l.after}
            </p>
            {!ok && (
              <div className="mt-2 flex flex-wrap gap-2">
                {mixOrder(l.options, l.answer, seed, { n: i, sizes: lines.map((x) => x.options.length) }).map((k) => (
                  <button
                    key={k}
                    onClick={() => (k === l.answer ? onSolve(i) : setWrong({ ...wrong, [i]: k }))}
                    className={`min-h-11 rounded-full border-2 px-4 py-1 font-extrabold active:scale-95 ${wrong[i] === k ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                  >
                    {l.options[k]}
                  </button>
                ))}
              </div>
            )}
            {!ok && i in wrong && <p className="mt-2 text-base font-bold text-rose-700">Not quite. {l.hint}</p>}
          </li>
        )
      })}
    </ol>
  )
}

type CheckProps = { q: Question; no: number; done: boolean; onRight: (firstTry: boolean) => void; onLab: () => void }
function Check({ q, no, done, onRight, onLab }: CheckProps) {
  const [picked, setPicked] = useState<number | null>(done ? q.answer : null)
  const [missed, setMissed] = useState(false)
  const right = picked === q.answer
  const pick = (i: number) => {
    setPicked(i)
    if (i === q.answer) onRight(!missed)
    else setMissed(true)
  }
  return (
    <div className="border-t-2 border-slate-300 pt-4">
      <p className={BODY}>{no}. {q.question}</p>
      <Options of={q} picked={picked} mark locked={right} onPick={pick} />
      {right && <p className="mt-2 text-lg font-bold text-emerald-600">✓ {q.why}</p>}
      {picked !== null && !right && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p className="text-lg font-bold text-rose-700">Not yet. {q.hint}</p>
          <Button soft onClick={onLab}>⬆ Back to the lab</Button>
        </div>
      )}
    </div>
  )
}

type TopicProps = { t: Topic; work: ModuleWork; change: (next: (w: ModuleWork) => ModuleWork) => void; next: ReactNode }
function TopicView({ t, work, change, next }: TopicProps) {
  const lab = useRef<HTMLElement>(null)
  const guess = work.guesses[t.id]
  const goals = work.goals[t.id] ?? []
  const solved = work.rules[t.id] ?? []
  const labDone = goals.length === t.goals
  const ruleDone = solved.length === t.rule.length
  const Lab = t.Lab
  return (
    <>
      <section className={CARD}>
        <h2 className={H2}>🎯 Your mission</h2>
        <p className={`mt-2 ${BODY}`}>{t.mission}</p>
        <p className="mt-4 text-lg font-extrabold text-slate-800">🤔 What do you think? {t.guess.question}</p>
        <Options of={t.guess} picked={guess ?? null} mark={labDone && guess === t.guess.answer} locked={labDone} onPick={(i) => change((w) => ({ ...w, guesses: { ...w.guesses, [t.id]: i } }))} />
        {guess !== undefined && !labDone && <p className="mt-2 font-bold text-slate-500">Let us find out. You can change your guess until the lab is done.</p>}
        {labDone && <p className={`mt-2 ${BODY}`}>{guess === t.guess.answer ? '✓ You guessed it. ' : 'A wrong guess is fine: now you have found out. '}{t.guess.after}</p>}
      </section>

      {guess !== undefined && (
        <section ref={lab} className="dark-lab scroll-mt-4 rounded-3xl bg-sky-200 p-3 shadow sm:p-5">
          <h2 className={`mb-2 ${H2}`}>🔬 Lab</h2>
          <Lab onGoal={(i) => change((w) => ({ ...w, goals: { ...w.goals, [t.id]: add(w.goals[t.id], i) } }))} />
        </section>
      )}

      {labDone && (
        <section className={CARD}>
          <h2 className={H2}>💡 What is the rule?</h2>
          <p className="mt-1 font-bold text-slate-500">Finish the sentences with what you saw in the lab.</p>
          <Rule lines={t.rule} solved={solved} onSolve={(i) => change((w) => ({ ...w, rules: { ...w.rules, [t.id]: add(w.rules[t.id], i) } }))} />
        </section>
      )}

      {labDone && ruleDone && (
        <>
          <section className={CARD}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={H2}>📘 The science</h2>
              <ReadAloud text={t.explain.map((e) => `${e.title}. ${e.text}`).join(' ')} />
            </div>
            {t.explain.map((e) => (
              <div key={e.title} className="mt-4">
                <h3 className={H3}>{e.title}</h3>
                <p className={BODY}>{e.text}</p>
              </div>
            ))}
            <dl className="mt-5 rounded-2xl bg-amber-100 p-4">
              {t.words.map(([word, means]) => (
                <div key={word} className={BODY}>
                  <dt className="inline font-extrabold text-amber-800">{word}:</dt> <dd className="inline">{means}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={`${CARD} space-y-5`}>
            <h2 className={H2}>✏️ Check yourself</h2>
            {t.checks.map((q, i) => (
              <Check
                key={q.question}
                q={q}
                no={i + 1}
                done={answered(work.checks[t.id]?.[i])}
                onLab={() => lab.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                onRight={(first) =>
                  change((w) => ({ ...w, checks: { ...w.checks, [t.id]: t.checks.map((_, k) => (k === i ? first : (w.checks[t.id]?.[k] ?? null))) } }))
                }
              />
            ))}
          </section>
        </>
      )}
      {topicDone(t, work) && next}
    </>
  )
}

const shuffle = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[k]] = [a[k], a[i]]
  }
  return a
}

// the questions in a new order, and the answers of each question too (the right one must not always be the first)
const newTest = (m: Module): TestQuestion[] =>
  shuffle(m.test.length).map((i) => {
    const q = m.test[i]
    const order = shuffle(q.options.length)
    return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) }
  })

type TestProps = { m: Module; best?: number; onScore: (n: number, weak: Record<string, number>) => void; onTopic: (i: number) => void }
function Test({ m, best, onScore, onTopic }: TestProps) {
  const [questions, setQuestions] = useState(() => newTest(m))
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [at, setAt] = useState(0)
  const [over, setOver] = useState(false)
  const score = questions.filter((q, i) => answers[i] === q.answer).length
  // topic → how many wrong answers
  const wrongIn = () => {
    const n: Record<string, number> = {}
    questions.forEach((q, i) => { if (answers[i] !== q.answer) n[q.topic] = (n[q.topic] ?? 0) + 1 })
    return n
  }
  const again = () => {
    setQuestions(newTest(m))
    setAnswers({})
    setAt(0)
    setOver(false)
  }
  if (over) {
    // (a chapter without labs has one topic for each level of its game)
    const weak = Object.entries(wrongIn()).map(([k, wrong]) => ({ k: Number(k), wrong, title: m.topics[Number(k)]?.title ?? `Level ${Number(k) + 1} of the game` }))
    return (
      <>
        <section className={CARD}>
          <h2 className={H2}>{score} of {m.test.length} right {score >= PASS ? '🎉' : ''}</h2>
          <p className={`mt-2 ${BODY}`}>{score >= PASS ? 'You know this chapter.' : `You need ${PASS}. Look again at the topics below, then try once more.`}</p>
          {weak.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-slate-600">Look again at:</span>
              {weak.map(({ title, k, wrong }) => <Button key={k} soft onClick={() => onTopic(k)}>{title} ({wrong} wrong)</Button>)}
            </div>
          )}
          <div className="mt-4"><Button onClick={again}>🔁 Take the test again</Button></div>
        </section>
        <section className={`${CARD} space-y-4`}>
          <h2 className={H2}>Your answers</h2>
          {questions.map((q, i) => (
            <div key={q.question} className={`border-t-2 border-slate-300 pt-3 ${BODY}`}>
              <p>{i + 1}. {q.question}</p>
              {answers[i] !== q.answer && <p className="text-rose-700">✗ You said: {q.options[answers[i]]}</p>}
              <p className="text-emerald-600">✓ {q.options[q.answer]}. {q.why}</p>
            </div>
          ))}
        </section>
      </>
    )
  }
  const q = questions[at]
  const last = at === questions.length - 1
  const forward = () => {
    if (!last) return setAt(at + 1)
    setOver(true)
    onScore(score, wrongIn())
  }
  return (
    <section data-guide data-with className={`${CARD} scroll-mt-4`}>
      <div className="flex justify-between font-extrabold text-slate-500">
        <span>Question {at + 1} of {questions.length}</span>
        {best !== undefined && <span>Last time: {best} of {m.test.length}</span>}
      </div>
      <p className="mt-4 text-xl font-extrabold text-slate-800">{q.question}</p>
      <Options of={q} picked={answers[at] ?? null} onPick={(i) => setAnswers({ ...answers, [at]: i })} />
      <div className="mt-4 flex justify-between gap-3">
        <Button soft disabled={at === 0} onClick={() => setAt(at - 1)}>⬅ Back</Button>
        <Button disabled={!(at in answers)} onClick={forward}>{last ? 'Finish the test' : 'Next ➜'}</Button>
      </div>
    </section>
  )
}

// One chapter of the school book. demo: a teacher shows it to the class from this level (nothing is saved, every level is open)
type PageProps = { module: Module; player: string; demo?: { level: number }; exitLabel?: string; opinion?: ReactNode; onExit: () => void }
export default function ModulePage({ module: m, player, demo, exitLabel = '⬅ My school book', opinion, onExit }: PageProps) {
  const dark = useScreenTheme((s) => s.dark)
  const [work, change] = useModuleWork(m.id, demo ? null : player)
  const [tab, setTab] = useState(m.mission ? 'mission' : 'start')
  const top = useRef<HTMLDivElement>(null)
  useGuide(top, tab) // 👇 the page goes to the next button by itself
  const go = (to: string) => {
    setTab(to)
    top.current?.scrollTo({ top: 0 })
  }
  const passed = (work.best ?? 0) >= PASS
  const doneCount = m.topics.filter((t) => topicDone(t, work)).length
  const levels = work.mission?.length ?? 0
  const missionDone = !!m.mission && levels >= m.mission.levels
  const starsWon = Object.values(work.stars ?? {}).reduce((a, b) => a + b, 0)
  // a chapter with a game: the game is the chapter. The short labs and home experiments are left out, because a school can do them.
  const tabs = m.mission
    ? [
        { id: 'mission', name: '🎮 Learn the chapter', done: missionDone },
        { id: 'test', name: '📝 Chapter test', done: passed },
        { id: 'sheet', name: '📄 Revision', done: false },
        ...(opinion ? [{ id: 'opinion', name: '💬 Your opinion', done: false }] : []),
      ]
    : [
        { id: 'start', name: '⛵ Start', done: work.guess !== undefined },
        ...m.topics.map((t, i) => ({ id: t.id, name: `${i + 1}. ${t.title}`, done: topicDone(t, work) })),
        { id: 'real', name: '🏠 Do it for real', done: false },
        { id: 'test', name: '📝 Chapter test', done: passed },
        { id: 'sheet', name: '📄 Revision', done: false },
      ]
  const nextTab = tabs[tabs.findIndex((x) => x.id === tab) + 1]
  const next = nextTab && <div className="text-center"><Button onClick={() => go(nextTab.id)}>Next: {nextTab.name} ➜</Button></div>
  const topic = m.topics.find((t) => t.id === tab)
  const { Picture, guess, real } = m
  const info = bookInfo(m.id)
  return (
    <div ref={top} className={`chapter-page h-dvh overflow-y-auto bg-sky-100 px-3 py-4 sm:px-6 print:h-auto print:overflow-visible print:bg-white ${dark ? 'screen-dark' : ''}`}>
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between print:hidden">
          <button onClick={onExit} className="min-h-11 rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow">{exitLabel}</button>
          <ThemeButton />
        </div>
        <header>
          <p className="mb-2 font-extrabold text-slate-500">{info && <span className={`mr-2 rounded-full px-3 py-1 ${SUBJECTS[info.subject].chip}`}>{SUBJECTS[info.subject].emoji} {SUBJECTS[info.subject].name}</span>}Class {m.grade} Science · Chapter {m.no}</p>
          <h1 className="text-3xl font-extrabold text-sky-800">{m.emoji} {m.title}</h1>
          {info && <p className="my-1 text-base font-bold text-slate-700" aria-label="Topics of this chapter">{info.topics.join(' · ')}</p>}
          <p className="font-bold text-slate-600 print:hidden">
            {demo ? '📽️ For the class: every level is open, and nothing is saved.' : m.mission ? `${m.mission.emoji} ${Math.min(levels, m.mission.levels)} of ${m.mission.levels} levels · ⭐ ${starsWon} of ${m.mission.levels * 3}` : `${doneCount} of ${m.topics.length} topics done`}
            {passed ? ' · test passed 🏅' : ''}
          </p>
        </header>
        <nav aria-label="Parts of this chapter" className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap print:hidden">
          {tabs.map((x) => (
            <button key={x.id} aria-current={x.id === tab ? 'page' : undefined} onClick={() => go(x.id)} className={`min-h-11 shrink-0 rounded-full px-4 py-1 font-extrabold ${x.id === tab ? 'bg-sky-600 text-white' : 'bg-white text-slate-700'}`}>
              {x.name}{x.done && ' ✓'}
            </button>
          ))}
        </nav>

        {tab === 'start' && Picture && guess && (
          <>
            <section className={CARD}>
              <Picture />
              <h2 className="mt-4 text-2xl font-extrabold text-sky-800">{m.question}</h2>
              <p className={`mt-2 ${BODY}`}>{m.story}</p>
              <p className={`mt-4 ${BODY}`}>{guess.question}</p>
              <Options of={guess} picked={work.guess ?? null} onPick={(i) => change((w) => ({ ...w, guess: i }))} />
              {work.guess !== undefined && <p className="mt-2 font-bold text-slate-500">Keep your guess in mind. You will find the answer in topic {(m.answerIn ?? 0) + 1}.</p>}
            </section>
            {m.mission && (
              <section className="rounded-3xl bg-sky-600 p-4 text-white shadow sm:p-6">
                <p className="text-2xl font-extrabold">{m.mission.emoji} Your big mission: {m.mission.title}</p>
                <p className="mt-1 text-lg font-bold">{m.mission.levels} levels. Each one needs an idea from this chapter. After it come {m.topics.length} short labs to practise.</p>
              </section>
            )}
            {work.guess !== undefined && next}
          </>
        )}

        {tab === 'mission' && m.mission && (
          <CrashGuard small onHome={onExit} homeLabel={exitLabel}>
            <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Loading the game…</p>}>
              <m.mission.Play
                done={work.mission ?? []}
                stars={work.stars ?? {}}
                why={work.why ?? {}}
                seen={work.seen ?? []}
                top={work.top}
                demo={demo}
                book={info && { ...info, grade: m.grade, no: m.no, title: m.title }}
                onLevel={(i, s, why) => change((w) => ({ ...w, mission: add(w.mission, i), stars: { ...w.stars, [i]: s }, why: { ...w.why, [i]: why } }))}
                onSeen={(i) => change((w) => ({ ...w, seen: add(w.seen, i) }))}
                onTop={(kmh) => change((w) => ({ ...w, top: kmh }))}
                nextPart={nextTab?.name}
                onNextPart={nextTab && (() => go(nextTab.id))}
              />
              {missionDone && next}
            </Suspense>
          </CrashGuard>
        )}

        {topic && <div data-guide className="space-y-4"><TopicView key={topic.id} t={topic} work={work} change={change} next={next} /></div>}

        {tab === 'real' && real && (
          <>
            <section className={CARD}>
              <h2 className={H2}>🏠 {real.title}</h2>
              <p className="mt-3 rounded-2xl bg-rose-100 p-3 text-lg font-bold text-rose-700">⚠️ {real.safe}</p>
              <h3 className={`mt-4 ${H3}`}>You need</h3>
              <ul className={`list-disc pl-6 ${BODY}`}>{real.need.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3 className={`mt-4 ${H3}`}>What to do</h3>
              <ol className={`list-decimal space-y-1 pl-6 ${BODY}`}>{real.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <p className={`mt-4 ${BODY}`}>🤔 {real.think}</p>
            </section>
            <section className={`${CARD} space-y-3`}>
              {(m.more ?? []).map((x) => (
                <div key={x.title}>
                  <h3 className={H3}>{x.title}</h3>
                  <p className={BODY}>{x.text}</p>
                </div>
              ))}
            </section>
            {next}
          </>
        )}

        {tab === 'test' && <Test m={m} best={work.best} onTopic={(k) => go(m.mission ? 'mission' : m.topics[k].id)} onScore={(n, weak) => change((w) => ({ ...w, best: n, weak }))} />}

        {tab === 'opinion' && opinion}

        {tab === 'sheet' && (
          <section className={CARD}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={H2}>📄 The chapter on one page</h2>
              <span className="print:hidden"><Button soft onClick={() => window.print()}>🖨️ Print</Button></span>
            </div>
            <ol className={`mt-3 list-decimal space-y-2 pl-6 ${BODY}`}>{m.sheet.map((x) => <li key={x}>{x}</li>)}</ol>
            <h3 className={`mt-5 ${H3}`}>Key words</h3>
            <ul className={BODY}>{m.topics.flatMap((t) => t.words).map(([w, means]) => <li key={w}><b className="font-extrabold">{w}:</b> {means}</li>)}</ul>
          </section>
        )}
      </div>
    </div>
  )
}
