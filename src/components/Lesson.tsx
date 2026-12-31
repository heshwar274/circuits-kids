import LabScene from './LabScene'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Mascot from './Mascot'
import Scene from './Scenes'
import type { LessonData, QuizQuestion } from '../missions'
import { canSpeak, narrate, splitSentences } from '../narrator'
import { mixOrder, newSeed } from '../mix'
import { LESSON_LINES } from '../voiceLines'

type LessonProps = {
  lesson: LessonData
  onNext?: () => void // missing at the end of the path
  nextLabel?: string
  onFreeBuild?: () => void // missing on the teacher's page
  onExit: () => void
  onFinish?: () => void // called once, when the kid reaches the end
}

type Phase = 'slides' | 'quiz' | 'again' | 'done' // again = no stars: learn it once more, then the quiz again
type Mode = 'video' | 'read'
// what Volt is currently saying, and why
type Line = { kind: 'text' | 'prompt' | 'hint' | 'try' | 'done' | 'quiz'; text: string }

const NO_QUIZ: QuizQuestion[] = []
const storedMode = (): Mode => (localStorage.getItem('lesson-mode') === 'read' ? 'read' : 'video')
const storedMuted = () => !canSpeak || localStorage.getItem('lesson-muted') === '1'

function BarButton({ onClick, disabled, title, children }: { onClick: () => void; disabled?: boolean; title: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg text-white hover:bg-slate-700 disabled:opacity-30"
    >
      {children}
    </button>
  )
}

// the lesson, and its 🔬 extra slides when the kid asks for them at the end
export default function Lesson(props: LessonProps) {
  const [extra, setExtra] = useState(false)
  const { more } = props.lesson
  if (extra && more) return <LessonPlayer key="more" {...props} lesson={{ title: `${props.lesson.title}: more`, slides: more }} />
  return <LessonPlayer key="main" {...props} onMore={more && (() => setExtra(true))} />
}

function LessonPlayer({ lesson, onNext, nextLabel = 'Next ➜', onFreeBuild, onExit, onFinish, onMore }: LessonProps & { onMore?: () => void }) {
  const quiz = lesson.quiz ?? NO_QUIZ
  const [seed, setSeed] = useState(newSeed) // the answers are mixed: src/mix.ts

  // video or reading mode (remembered between lessons)
  const [mode, setMode] = useState<Mode>(storedMode)
  const [muted, setMuted] = useState(storedMuted)
  const [playing, setPlaying] = useState(true)
  const video = mode === 'video'

  const [phase, setPhase] = useState<Phase>('slides')
  const [index, setIndex] = useState(0)
  const [deeper, setDeeper] = useState(false)

  // interactive slides: 'text' = Volt is explaining, 'wait' = waiting for the kid to act
  const [stage, setStage] = useState<'text' | 'wait'>('text')
  const [actionDone, setActionDone] = useState(false)
  const [hintGiven, setHintGiven] = useState(false)
  const [tryMsg, setTryMsg] = useState<string | null>(null)

  // narration
  const [line, setLine] = useState<Line | null>(() =>
    storedMode() === 'video' ? { kind: 'text', text: lesson.slides[0].text } : null
  )
  const [sentence, setSentence] = useState(0)
  const sentenceRef = useRef(0) // where to resume after a pause
  const [lineEnded, setLineEnded] = useState(false)

  // quiz state
  const [q, setQ] = useState(0)
  const [wrong, setWrong] = useState<number[]>([]) // wrong options tried on this question
  const [solved, setSolved] = useState(false)
  const [firstTry, setFirstTry] = useState(0) // questions right on the first go

  const slide = lesson.slides[index]
  const action = slide.action
  const isLast = index === lesson.slides.length - 1
  const finished = phase === 'done' || (phase === 'slides' && isLast && quiz.length === 0)

  useEffect(() => {
    if (finished) onFinish?.()
  }, [finished, onFinish])

  // ---------- narration ----------

  const say = useCallback((kind: Line['kind'], text: string) => {
    sentenceRef.current = 0
    setSentence(0)
    setLineEnded(false)
    setLine({ kind, text })
  }, [])

  // speak the current line (restarts from the current sentence after a pause)
  useEffect(() => {
    if (!video || !playing || !line || lineEnded) return
    return narrate(
      splitSentences(line.text),
      sentenceRef.current,
      muted,
      (i) => {
        sentenceRef.current = i
        setSentence(i)
      },
      () => setLineEnded(true)
    )
  }, [video, playing, line, lineEnded, muted])

  // ---------- moving through the lesson ----------

  const goTo = useCallback(
    (i: number) => {
      setIndex(i)
      setDeeper(false)
      setStage('text')
      setActionDone(false)
      setHintGiven(false)
      setTryMsg(null)
      say('text', lesson.slides[i].text)
    },
    [lesson, say]
  )

  const startQuiz = useCallback(() => {
    setSeed(newSeed)
    setPhase('quiz')
    setQ(0)
    setWrong([])
    setSolved(false)
    setFirstTry(0)
    say('quiz', quiz[0].question)
  }, [quiz, say])

  const advance = useCallback(() => {
    if (index < lesson.slides.length - 1) goTo(index + 1)
    else if (quiz.length > 0) startQuiz()
  }, [index, lesson, quiz, goTo, startQuiz])

  // the "video": what happens when Volt finishes a line
  useEffect(() => {
    if (!video || !playing || !lineEnded || !line || phase !== 'slides') return
    let timer: ReturnType<typeof setTimeout> | undefined
    if (line.kind === 'text') {
      if (!action) timer = setTimeout(advance, 100) // (the voice has already waited a second)
      else if (actionDone) timer = setTimeout(() => say('done', action.done), 400)
      else
        timer = setTimeout(() => {
          setStage('wait')
          say('prompt', action.prompt)
        }, 400)
    } else if (line.kind === 'done') {
      timer = setTimeout(advance, 600)
    } else if (action && !actionDone && !hintGiven && (line.kind === 'prompt' || line.kind === 'try')) {
      // stuck for a while? give a hint
      timer = setTimeout(() => {
        setHintGiven(true)
        say('hint', action.hint)
      }, 12000)
    }
    return () => clearTimeout(timer)
  }, [video, playing, lineEnded, line, phase, action, actionDone, hintGiven, advance, say])

  // the kid did the thing!
  const handleDone = () => {
    setActionDone(true)
    setTryMsg(null)
    if (video && action && stage === 'wait') {
      setPlaying(true)
      say('done', action.done)
    }
  }

  // the kid tried something else
  const handleTry = (message: string) => {
    if (actionDone) return
    setTryMsg(message)
    if (video) {
      setStage('wait')
      setPlaying(true)
      say('try', message)
    }
  }

  const skip = () => {
    if (!isLast) goTo(index + 1)
    else if (quiz.length > 0) startQuiz()
  }

  const switchMode = (m: Mode) => {
    localStorage.setItem('lesson-mode', m)
    setMode(m)
    if (m === 'video') {
      setPlaying(true)
      if (phase === 'slides') {
        setStage('text')
        say('text', slide.text)
      }
    }
  }

  const toggleMute = () => {
    localStorage.setItem('lesson-muted', muted ? '0' : '1')
    setMuted(!muted)
  }

  // ---------- quiz ----------

  const pick = (option: number) => {
    if (solved || wrong.includes(option)) return
    if (option === quiz[q].answer) {
      setSolved(true)
      if (wrong.length === 0) setFirstTry((n) => n + 1)
      say('quiz', LESSON_LINES.right(quiz[q].explain))
    } else {
      setWrong([...wrong, option])
      say('quiz', LESSON_LINES.wrong)
    }
  }

  const nextQuestion = () => {
    if (q === quiz.length - 1 && firstTry === 0) {
      // not one star: the lesson is not finished yet. Explain every answer, then learn and try again
      setPhase('again')
      say('quiz', LESSON_LINES.again)
      return
    }
    if (q === quiz.length - 1) {
      setPhase('done')
      say('quiz', LESSON_LINES.complete(firstTry, quiz.length))
      return
    }
    setQ(q + 1)
    setWrong([])
    setSolved(false)
    say('quiz', quiz[q + 1].question)
  }

  // ---------- pieces of the screen ----------

  const talking = video && playing && !!line && !lineEnded && !muted
  const waiting = video ? stage === 'wait' && !actionDone : !actionDone

  // in video mode the speech bubble shows subtitles, highlighting the sentence being spoken
  const captions =
    video && line && line.kind !== 'quiz'
      ? splitSentences(line.text).map((s, i) => (
          <span
            key={i}
            className={i === sentence && !lineEnded ? 'rounded bg-yellow-200 box-decoration-clone px-0.5' : ''}
          >
            {s}{' '}
          </span>
        ))
      : slide.text

  const actionCard = action && (
    <>
      {!actionDone && (!video || stage === 'wait') && (
        <div className="mt-3 flex w-full max-w-lg items-center gap-3 rounded-2xl border-4 border-amber-300 bg-amber-50 px-4 py-3">
          <span className="text-2xl">✋</span>
          <div className="flex-1">
            <p className="font-extrabold text-amber-800">Your turn! {action.prompt}</p>
            {!video && tryMsg && <p className="mt-1 text-sm font-bold text-rose-600">{tryMsg}</p>}
          </div>
          {video && (
            <button onClick={skip} className="shrink-0 text-sm font-bold text-slate-400 underline hover:text-slate-600">
              skip
            </button>
          )}
        </div>
      )}
      {actionDone && !video && (
        <div className="mt-3 w-full max-w-lg rounded-2xl border-4 border-green-300 bg-green-50 px-4 py-3 font-bold text-green-800">
          ✅ {action.done}
        </div>
      )}
    </>
  )

  const endButtons = (
    <div className="mt-5 flex flex-wrap justify-center gap-3 border-t-4 border-dashed border-sky-100 pt-4">
      <button
        onClick={onExit}
        className="rounded-full bg-slate-200 px-5 py-3 font-extrabold text-slate-700 shadow hover:bg-slate-300"
      >
        🏠 Exit
      </button>
      {onFreeBuild && (
        <button
          onClick={onFreeBuild}
          className="rounded-full bg-violet-500 px-5 py-3 font-extrabold text-white shadow hover:bg-violet-400"
        >
          🎨 Free Build
        </button>
      )}
      {onNext && (
        <button
          onClick={onNext}
          className="rounded-full bg-green-500 px-6 py-3 font-extrabold text-white shadow hover:bg-green-400"
        >
          {nextLabel}
        </button>
      )}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-sky-900/60 p-4">
      <div className="m-auto w-full max-w-2xl rounded-3xl border-4 border-yellow-300 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          {/* always there, so a kid can leave the lesson at any slide */}
          <button
            onClick={onExit}
            className="shrink-0 rounded-full bg-slate-200 px-4 py-1.5 text-sm font-extrabold text-slate-700 shadow hover:bg-slate-300"
          >
            🏠 Exit
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-extrabold uppercase tracking-wide text-amber-600">
            🎓 {lesson.title}
          </p>
          <button
            onClick={() => switchMode(video ? 'read' : 'video')}
            className="shrink-0 rounded-full bg-sky-100 px-4 py-1.5 text-sm font-extrabold text-sky-700 hover:bg-sky-200"
          >
            {video ? '📖 Read instead' : '▶ Watch as video'}
          </button>
        </div>

        {/* ---------- slides ---------- */}
        {phase === 'slides' && (
          <>
            <div className="mt-3 flex flex-col items-center">
              {slide.lab ? (
                <LabScene key={index} lab={slide.lab.lab} state={slide.lab.state} className="w-full max-w-md rounded-2xl border-4 border-sky-200" />
              ) : (
                <Scene
                  key={index}
                  name={slide.scene}
                  interact={{ waiting, onDone: handleDone, onTry: handleTry }}
                />
              )}
              <h2 className="mt-2 text-center text-2xl font-extrabold text-sky-700">{slide.title}</h2>
              {slide.formula && (
                <p className="mt-2 rounded-full bg-yellow-100 px-5 py-1 text-center text-xl font-extrabold text-amber-700">
                  {slide.formula}
                </p>
              )}
              <div className="mt-3 flex items-end gap-2">
                <Mascot happy={!talking} talking={talking} />
                <p className="min-h-[5rem] max-w-md rounded-2xl rounded-bl-none border-4 border-sky-300 bg-sky-50 px-4 py-3 text-lg font-bold text-slate-700">
                  {captions}
                </p>
              </div>

              {actionCard}

              {slide.deeper && (!video || !playing) && (
                <div className="mt-3 w-full max-w-lg">
                  <button
                    onClick={() => setDeeper(!deeper)}
                    className="mx-auto block rounded-full bg-violet-100 px-4 py-2 text-sm font-extrabold text-violet-700 hover:bg-violet-200"
                  >
                    {deeper ? '🔬 Hide the deep dive' : '🔬 Go deeper'}
                  </button>
                  {deeper && (
                    <div className="mt-2 rounded-2xl border-4 border-violet-200 bg-violet-50 px-4 py-3 text-base font-semibold text-slate-700">
                      <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-violet-600">
                        For curious minds
                      </p>
                      {slide.deeper}
                    </div>
                  )}
                </div>
              )}
              {slide.deeper && video && playing && (
                <p className="mt-2 text-xs font-bold text-violet-400">⏸ Pause to see the 🔬 Go deeper extra</p>
              )}
            </div>

            {video ? (
              // video player bar
              <div className="mt-4 flex items-center gap-1 rounded-2xl bg-slate-800 px-2 py-2">
                <BarButton onClick={() => goTo(index - 1)} disabled={index === 0} title="Previous part">
                  ⏮
                </BarButton>
                <button
                  onClick={() => setPlaying(!playing)}
                  title={playing ? 'Pause' : 'Play'}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xl hover:bg-amber-300"
                >
                  {playing ? '⏸' : '▶'}
                </button>
                <BarButton onClick={skip} disabled={isLast && quiz.length === 0} title="Next part">
                  ⏭
                </BarButton>
                <div className="mx-2 flex flex-1 items-center gap-1">
                  {lesson.slides.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      title={s.title}
                      className={`h-2.5 flex-1 rounded-full transition ${
                        i < index ? 'bg-sky-400' : i === index ? 'bg-amber-400' : 'bg-slate-600 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                  {quiz.length > 0 && <span className="ml-1 text-sm">🧠</span>}
                </div>
                <BarButton onClick={toggleMute} disabled={!canSpeak} title={muted ? 'Sound on' : 'Sound off'}>
                  {muted ? '🔇' : '🔊'}
                </BarButton>
              </div>
            ) : (
              // reading mode: back / dots / next
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => goTo(index - 1)}
                  disabled={index === 0}
                  className="rounded-full bg-slate-200 px-5 py-2 font-extrabold text-slate-600 hover:bg-slate-300 disabled:opacity-30"
                >
                  ← Back
                </button>

                <div className="flex gap-2">
                  {lesson.slides.map((_, i) => (
                    <span key={i} className={`h-3 w-3 rounded-full ${i === index ? 'bg-sky-500' : 'bg-sky-200'}`} />
                  ))}
                </div>

                {isLast && quiz.length > 0 ? (
                  <button
                    onClick={startQuiz}
                    className="rounded-full bg-amber-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-amber-400"
                  >
                    🧠 Quiz time!
                  </button>
                ) : (
                  <button
                    onClick={() => goTo(index + 1)}
                    disabled={isLast}
                    className="rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400 disabled:opacity-30"
                  >
                    Next →
                  </button>
                )}
              </div>
            )}

            {finished && endButtons}
          </>
        )}

        {/* ---------- quiz ---------- */}
        {phase === 'quiz' && (
          <div key={q} className="mt-3 flex flex-col items-center">
            <p className="font-extrabold text-amber-600">
              🧠 {quiz[q].pic ? 'What if?' : 'Quiz'} · question {q + 1} of {quiz.length}
            </p>
            <h2 className="mt-2 text-center text-2xl font-extrabold text-sky-700">{quiz[q].question}</h2>

            <div className="mt-4 grid w-full max-w-lg gap-3">
              {mixOrder(quiz[q].options, quiz[q].answer, seed, { n: q, sizes: quiz.map((x) => x.options.length) }).map((i) => {
                const option = quiz[q].options[i]
                const isWrong = wrong.includes(i)
                const isRight = solved && i === quiz[q].answer
                return (
                  <button
                    key={option}
                    onClick={() => pick(i)}
                    disabled={solved || isWrong}
                    className={`rounded-2xl border-4 px-4 py-3 text-left text-lg font-extrabold transition ${
                      isRight
                        ? 'border-green-400 bg-green-100 text-green-800'
                        : isWrong
                          ? 'border-rose-300 bg-rose-50 text-rose-400 line-through'
                          : 'border-sky-200 bg-sky-50 text-slate-700 hover:-translate-y-0.5 hover:border-sky-400 disabled:opacity-50'
                    }`}
                  >
                    {isRight ? '✅ ' : isWrong ? '❌ ' : ''}
                    {option}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex items-end gap-2">
              <Mascot happy={solved && !talking} talking={talking} />
              <p className="max-w-md rounded-2xl rounded-bl-none border-4 border-sky-300 bg-sky-50 px-4 py-3 text-lg font-bold text-slate-700">
                {solved
                  ? `Yes! ${quiz[q].explain}`
                  : wrong.length > 0
                    ? 'Not quite. Have another go!'
                    : 'Pick the answer you think is right!'}
              </p>
            </div>

            {solved && (
              <button
                onClick={nextQuestion}
                className="mt-4 rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400"
              >
                {q === quiz.length - 1 ? 'Finish ➜' : 'Next question →'}
              </button>
            )}
          </div>
        )}

        {/* ---------- no stars: teach it again, then quiz again ---------- */}
        {phase === 'again' && (
          <div className="mt-3 flex flex-col items-center text-center">
            <Mascot talking={talking} />
            <h2 className="mt-2 text-3xl font-extrabold text-sky-700">💪 Let’s learn it again together!</h2>
            <p className="mt-1 text-lg font-bold text-slate-600">No stars this time, and that’s OK. Everyone learns by trying again. Here are the right answers:</p>
            <ol className="mt-3 grid w-full max-w-xl gap-2 text-left">
              {quiz.map((item, i) => (
                <li key={i} className="rounded-2xl border-4 border-amber-200 bg-amber-50 px-4 py-3">
                  <p className="font-extrabold text-slate-700">
                    {i + 1}. {item.question}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-green-700">✅ {item.options[item.answer]}</p>
                  <p className="mt-1 font-bold text-slate-600">💡 {item.explain}</p>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setPhase('slides')
                  goTo(0)
                }}
                className="rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400"
              >
                📖 Learn it again
              </button>
              <button onClick={startQuiz} className="rounded-full bg-amber-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-amber-400">
                🧠 I read the tips: quiz again
              </button>
            </div>
          </div>
        )}

        {/* ---------- finished the quiz ---------- */}
        {phase === 'done' && (
          <div className="mt-3 flex flex-col items-center text-center">
            <Mascot happy={!talking} talking={talking} />
            <h2 className="mt-2 text-3xl font-extrabold text-sky-700">🎉 Lesson complete!</h2>
            <p className="mt-2 text-4xl">
              {Array.from({ length: quiz.length }).map((_, i) => (i < firstTry ? '⭐' : '☆')).join(' ')}
            </p>
            <p className="mt-2 text-lg font-bold text-slate-600">
              You got {firstTry} of {quiz.length} right on the first try
              {firstTry === quiz.length ? '. Perfect score!' : '. Great work!'}
            </p>
            <button
              onClick={() => {
                setPhase('slides')
                goTo(0)
              }}
              className="mt-3 rounded-full bg-sky-100 px-5 py-2 font-extrabold text-sky-700 hover:bg-sky-200"
            >
              ↺ Watch the lesson again
            </button>
            {onMore && (
              <button onClick={onMore} className="mt-2 rounded-full bg-violet-100 px-5 py-2 font-extrabold text-violet-700 hover:bg-violet-200">
                🔬 I want to know more
              </button>
            )}
            {endButtons}
          </div>
        )}
      </div>
    </div>
  )
}
