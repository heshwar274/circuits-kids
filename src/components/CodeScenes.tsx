import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { InteractProps } from './InteractiveScenes'
import { CodeBlock } from './CodeEditor'
import { mixOrder, useSeed } from '../mix'

// ======================================================================
// Lesson scenes for learning to type Arduino code.
// Most are interactive: tap a line, step through a sketch, drag a slider.
// ======================================================================

// a little Arduino with an LED on pin 13 (on = glowing; level = how bright)
export function LittleBoard({ on, level = 1, volts, label }: { on: boolean; level?: number; volts?: string; label?: string }) {
  return (
    <svg viewBox="0 0 150 130" className="h-36 w-40 shrink-0 select-none">
      <rect x="6" y="40" width="110" height="70" rx="8" fill="#00878f" stroke="#005f63" strokeWidth="3" />
      <rect x="0" y="58" width="22" height="22" rx="3" fill="#d1d5db" stroke="#64748b" strokeWidth="2" />
      <rect x="40" y="66" width="60" height="22" rx="2" fill="#1f2937" />
      <text x="70" y="102" fontSize="9" fontWeight="bold" fill="white" textAnchor="middle">
        UNO
      </text>
      <rect x="86" y="40" width="26" height="10" fill="#111827" />
      <text x="99" y="60" fontSize="9" fontWeight="bold" fill="#f8fafc" textAnchor="middle">
        13
      </text>
      {/* wire from pin 13 to the LED */}
      <path d="M 99 42 V 26 H 128" fill="none" stroke={on ? '#facc15' : '#475569'} strokeWidth="4" strokeLinecap="round" />
      {on && <circle cx="134" cy="22" r={22 + 6 * level} fill="#f87171" opacity={0.25 * level} />}
      <path d="M 124 36 V 20 A 10 10 0 0 1 144 20 V 36 Z" fill={on ? '#ef4444' : '#7f1d1d'} opacity={on ? 0.6 + 0.4 * level : 1} stroke="#1f2937" strokeWidth="2" />
      {volts && (
        <text x="72" y="124" fontSize="12" fontWeight="bold" fill={on ? '#ca8a04' : '#64748b'} textAnchor="middle">
          {volts}
        </text>
      )}
      {label && (
        <text x="134" y="54" fontSize="10" fontWeight="bold" fill="#334155" textAnchor="middle">
          {label}
        </text>
      )}
    </svg>
  )
}

export const Frame = ({ children }: { children: ReactNode }) => <div className="mx-auto flex w-full max-w-xl items-center justify-center gap-3">{children}</div>
export const Say = ({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'red' }) => (
  <p
    className={`mx-auto mt-2 max-w-xl rounded-xl px-3 py-1 text-center text-sm font-bold ${
      tone === 'green' ? 'bg-emerald-100 text-emerald-800' : tone === 'red' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
    }`}
  >
    {children}
  </p>
)
export const Btn = ({ onClick, children, pulse }: { onClick: () => void; children: ReactNode; pulse?: boolean }) => (
  <button onClick={onClick} className={`rounded-full bg-amber-500 px-4 py-1.5 text-sm font-extrabold text-white shadow hover:bg-amber-400 ${pulse ? 'animate-pulse' : ''}`}>
    {children}
  </button>
)

// ---------- code is a recipe: the lines run one after another, again and again ----------

const RECIPE = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`
// which line runs at each beat, and whether the LED is on after it
const RECIPE_BEATS: [number, boolean][] = [
  [2, false],
  [6, true],
  [7, true],
  [8, false],
  [9, false],
  [6, true],
  [7, true],
  [8, false],
  [9, false],
]

export function CodeIntroScene() {
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setBeat((b) => (b + 1 >= RECIPE_BEATS.length ? 1 : b + 1)), 900)
    return () => clearInterval(t)
  }, [])
  const [line, on] = RECIPE_BEATS[beat]
  return (
    <Frame>
      <div className="w-64">
        <CodeBlock code={RECIPE} active={line} />
      </div>
      <LittleBoard on={on} label={on ? 'ON' : 'OFF'} />
    </Frame>
  )
}

// ---------- from the computer to the board ----------

export function CodeUploadScene() {
  return (
    <svg viewBox="0 0 320 150" className="mx-auto h-44 w-full max-w-md select-none">
      {/* laptop with code */}
      <rect x="14" y="20" width="110" height="72" rx="6" fill="#0f172a" stroke="#1f2937" strokeWidth="3" />
      {['void setup() {', '  pinMode(13…', '}', 'void loop() {'].map((t, i) => (
        <text key={i} x="22" y={38 + i * 14} fontSize="9" fontFamily="monospace" fill={i % 3 === 0 ? '#38bdf8' : '#e2e8f0'}>
          {t}
        </text>
      ))}
      <rect x="4" y="92" width="130" height="10" rx="4" fill="#94a3b8" />
      {/* buttons */}
      <rect x="20" y="112" width="48" height="22" rx="11" fill="#d1fae5" />
      <text x="44" y="127" fontSize="11" fontWeight="bold" fill="#047857" textAnchor="middle">
        ✓ Check
      </text>
      <rect x="74" y="112" width="56" height="22" rx="11" fill="#bae6fd" />
      <text x="102" y="127" fontSize="11" fontWeight="bold" fill="#0369a1" textAnchor="middle">
        ▶ Start
      </text>
      {/* USB cable with code bits travelling */}
      <path id="cable" d="M 134 70 C 170 70, 170 100, 206 100" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <text key={i} fontSize="10" fontWeight="bold" fill="#facc15">
          {i % 2 ? '1' : '0'}
          <animateMotion dur="1.5s" begin={`${i * 0.5}s`} repeatCount="indefinite" path="M 134 66 C 170 66, 170 96, 206 96" />
        </text>
      ))}
      {/* the board, blinking */}
      <rect x="206" y="70" width="104" height="62" rx="8" fill="#00878f" stroke="#005f63" strokeWidth="3" />
      <rect x="236" y="92" width="50" height="18" rx="2" fill="#1f2937" />
      <circle cx="292" cy="80" r="5" fill="#f59e0b">
        <animate attributeName="opacity" values="1;1;0.15;0.15" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <text x="258" y="60" fontSize="12" fontWeight="bold" fill="#334155" textAnchor="middle">
        the board runs it!
      </text>
    </svg>
  )
}

// ---------- tap a line of code ----------

function TapCode({ code, onTap, marks }: { code: string; onTap: (line: number) => void; marks: Record<number, 'good' | 'bad'> }) {
  const lines = code.split('\n')
  return (
    <div className="overflow-hidden rounded-xl bg-slate-900 py-2 font-mono text-[13px] leading-6">
      {lines.map((l, i) => {
        const n = i + 1
        const mark = marks[n]
        return (
          <button
            key={i}
            onClick={() => onTap(n)}
            className={`flex w-full px-2 text-left transition hover:bg-white/10 ${mark === 'good' ? 'bg-emerald-500/30' : mark === 'bad' ? 'bg-rose-500/30' : ''}`}
          >
            <span className="mr-3 w-5 shrink-0 text-right text-slate-600">{mark === 'good' ? '✓' : mark === 'bad' ? '✗' : n}</span>
            <span className="whitespace-pre text-slate-100">{l || ' '}</span>
          </button>
        )
      })}
    </div>
  )
}

const ANATOMY = `// my first sketch
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
}`
const ANATOMY_QUESTIONS: { ask: string; lines: number[]; yes: string }[] = [
  { ask: 'Tap the line where the part that runs ONCE starts.', lines: [2], yes: 'Yes! setup() runs once, when the board wakes up.' },
  { ask: 'Tap the line where the part that runs FOREVER starts.', lines: [6], yes: 'Right! loop() runs again and again.' },
  { ask: 'Tap a note for people, that the board ignores.', lines: [1], yes: 'Correct: // starts a comment.' },
  { ask: 'Tap a } that closes a group of instructions.', lines: [4, 8], yes: 'Yes! Every { needs a } to close it.' },
]

export function CodeAnatomyScene({ waiting, onDone, onTry }: InteractProps) {
  const [q, setQ] = useState(0)
  const [marks, setMarks] = useState<Record<number, 'good' | 'bad'>>({})
  const [msg, setMsg] = useState<string | null>(null)
  const done = q >= ANATOMY_QUESTIONS.length
  const tap = (line: number) => {
    if (done) return
    const Q = ANATOMY_QUESTIONS[q]
    if (Q.lines.includes(line)) {
      setMarks({ ...marks, [line]: 'good' })
      setMsg(Q.yes)
      if (q + 1 >= ANATOMY_QUESTIONS.length) onDone()
      setQ(q + 1)
    } else {
      setMarks({ ...marks, [line]: 'bad' })
      onTry('Not that one. Read the question again!')
    }
  }
  return (
    <div className="mx-auto w-full max-w-md">
      <TapCode code={ANATOMY} onTap={tap} marks={marks} />
      <Say tone={done ? 'green' : 'slate'}>{done ? '🎉 You found every part of a sketch!' : `${waiting ? '👉 ' : ''}${ANATOMY_QUESTIONS[q].ask}`}</Say>
      {msg && !done && <Say tone="green">{msg}</Say>}
    </div>
  )
}

// ---------- find the missing semicolon ----------

const SEMI = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH)
  delay(500);
}`

export function CodeSemicolonScene({ waiting, onDone, onTry }: InteractProps) {
  const [marks, setMarks] = useState<Record<number, 'good' | 'bad'>>({})
  const found = marks[6] === 'good'
  const tap = (line: number) => {
    if (found) return
    if (line === 6) {
      setMarks({ ...marks, 6: 'good' })
      onDone()
    } else {
      setMarks({ ...marks, [line]: 'bad' })
      onTry('That line is fine. Look at the END of each instruction.')
    }
  }
  return (
    <div className="mx-auto w-full max-w-md">
      <TapCode code={found ? SEMI.replace('HIGH)\n', 'HIGH);\n') : SEMI} onTap={tap} marks={marks} />
      <Say tone={found ? 'green' : 'slate'}>
        {found ? 'Found it! A ; was missing after digitalWrite(13, HIGH). Fixed!' : `${waiting ? '👉 ' : ''}One instruction forgot its ; . Tap that line!`}
      </Say>
    </div>
  )
}

// ---------- every pin has a job ----------

export function CodePinModeScene() {
  return (
    <svg viewBox="0 0 320 150" className="mx-auto h-44 w-full max-w-md select-none">
      {[
        { x: 70, title: 'OUTPUT', sub: 'talks: sends power out', color: '#f59e0b', out: true },
        { x: 240, title: 'INPUT', sub: 'listens: feels what comes in', color: '#0ea5e9', out: false },
      ].map((p) => (
        <g key={p.title}>
          <rect x={p.x - 30} y="70" width="60" height="40" rx="6" fill="#00878f" stroke="#005f63" strokeWidth="3" />
          <rect x={p.x - 6} y="62" width="12" height="12" fill="#111827" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${p.x} 58 l -7 0 l 7 -10 l 7 10 Z`} fill={p.color} opacity="0" transform={p.out ? undefined : `rotate(180 ${p.x} 50)`}>
              <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={p.out ? '0 0;0 -30' : '0 -30;0 0'} dur="1.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" additive="sum" />
            </path>
          ))}
          <text x={p.x} y="130" fontSize="15" fontWeight="bold" fontFamily="monospace" fill={p.color} textAnchor="middle">
            {p.title}
          </text>
          <text x={p.x} y="146" fontSize="10" fontWeight="bold" fill="#475569" textAnchor="middle">
            {p.sub}
          </text>
        </g>
      ))}
      <text x="160" y="16" fontSize="13" fontWeight="bold" fontFamily="monospace" fill="#334155" textAnchor="middle">
        pinMode(pin, job);
      </text>
    </svg>
  )
}

// ---------- HIGH and LOW ----------

export function CodeHighLowScene({ waiting, onDone }: InteractProps) {
  const [high, setHigh] = useState(false)
  const [seen, setSeen] = useState({ high: false, low: false })
  const pick = (h: boolean) => {
    setHigh(h)
    const next = { high: seen.high || h, low: seen.low || (!h && seen.high) }
    setSeen(next)
    if (next.high && next.low && !(seen.high && seen.low)) onDone()
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64 space-y-2">
          <CodeBlock code={`digitalWrite(13, ${high ? 'HIGH' : 'LOW'});`} size="lg" />
          <div className="flex justify-center gap-2">
            <button
              onClick={() => pick(true)}
              className={`rounded-full px-4 py-1.5 font-mono text-sm font-extrabold shadow ${high ? 'bg-amber-400 text-slate-900' : 'bg-white text-amber-700'} ${waiting && !seen.high ? 'animate-pulse' : ''}`}
            >
              HIGH
            </button>
            <button
              onClick={() => pick(false)}
              className={`rounded-full px-4 py-1.5 font-mono text-sm font-extrabold shadow ${!high ? 'bg-slate-700 text-white' : 'bg-white text-slate-700'} ${waiting && seen.high && !seen.low ? 'animate-pulse' : ''}`}
            >
              LOW
            </button>
          </div>
        </div>
        <LittleBoard on={high} volts={high ? 'pin 13: 5 V' : 'pin 13: 0 V'} />
      </Frame>
    </div>
  )
}

// ---------- capital letters matter ----------

const CASE_ROUNDS: { options: string[]; right: number }[] = [
  { options: ['digitalwrite(13, HIGH);', 'digitalWrite(13, HIGH);', 'DigitalWrite(13, HIGH);'], right: 1 },
  { options: ['pinMode(13, output);', 'PinMode(13, OUTPUT);', 'pinMode(13, OUTPUT);'], right: 2 },
  { options: ['void setup() {', 'Void Setup() {', 'void Setup() {'], right: 0 },
]

export function CodeCaseScene({ waiting, onDone, onTry }: InteractProps) {
  const seed = useSeed()
  const [round, setRound] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const done = round >= CASE_ROUNDS.length
  const pick = (i: number) => {
    const r = CASE_ROUNDS[round]
    if (i === r.right) {
      setWrong([])
      if (round + 1 >= CASE_ROUNDS.length) onDone()
      setRound(round + 1)
    } else {
      setWrong([...wrong, i])
      onTry('Look closely at the BIG and small letters!')
    }
  }
  return (
    <div className="mx-auto w-full max-w-md">
      {done ? (
        <Say tone="green">🎉 Sharp eyes! The board only understands words spelled exactly right, capitals and all.</Say>
      ) : (
        <>
          <p className="mb-2 text-center text-sm font-extrabold text-slate-600">
            {waiting ? '👉 ' : ''}Which one will the Arduino understand? ({round + 1}/{CASE_ROUNDS.length})
          </p>
          <div className="space-y-2">
            {mixOrder(CASE_ROUNDS[round].options, CASE_ROUNDS[round].right, seed, { n: round, sizes: CASE_ROUNDS.map((x) => x.options.length) }).map((i) => (
              <button
                key={i}
                onClick={() => pick(i)}
                disabled={wrong.includes(i)}
                className={`block w-full rounded-xl px-3 py-2 text-left font-mono text-[15px] font-bold shadow transition ${
                  wrong.includes(i) ? 'bg-rose-100 text-rose-400 line-through' : 'bg-slate-900 text-slate-100 hover:-translate-y-0.5'
                }`}
              >
                {CASE_ROUNDS[round].options[i]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ---------- 👣 step through a sketch, line by line ----------

type Beat = { line: number; on: boolean; say: string }

function StepScene({ code, beats, loopFrom, waiting, onDone }: { code: string; beats: Beat[]; loopFrom: number; waiting: boolean; onDone: () => void }) {
  const [i, setI] = useState(-1)
  const [ran, setRan] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const beat = i >= 0 ? beats[i] : null
  const next = () => {
    const n = i + 1 >= beats.length ? loopFrom : i + 1
    if (i + 1 >= beats.length && !finished) {
      setFinished(true)
      onDone()
    }
    setI(n)
    setRan(n === loopFrom && i + 1 >= beats.length ? [] : [...ran, beats[n].line])
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64">
          <CodeBlock code={code} active={beat?.line} done={ran} />
        </div>
        <LittleBoard on={beat?.on ?? false} label={beat?.on ? 'ON' : 'OFF'} />
      </Frame>
      <div className="mt-2 flex items-center justify-center gap-2">
        <Btn onClick={next} pulse={waiting && !finished}>
          👣 Next line ➜
        </Btn>
      </div>
      <Say tone={finished ? 'green' : 'slate'}>{beat ? beat.say : 'Tap “Next line” to run the first line.'}</Say>
    </div>
  )
}

const LIGHT_CODE = `void setup() {
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);
}

void loop() {
}`
export function CodeStepLightScene({ waiting, onDone }: InteractProps) {
  return (
    <StepScene
      code={LIGHT_CODE}
      waiting={waiting}
      onDone={onDone}
      loopFrom={2}
      beats={[
        { line: 2, on: false, say: 'pinMode(13, OUTPUT): pin 13 gets its job. It can now send power out.' },
        { line: 3, on: true, say: 'digitalWrite(13, HIGH): pin 13 gives 5 volts. The LED lights up!' },
        { line: 6, on: true, say: 'loop() is empty, so the board just keeps the light on, forever.' },
      ]}
    />
  )
}

export function CodeStepBlinkScene({ waiting, onDone }: InteractProps) {
  return (
    <StepScene
      code={RECIPE}
      waiting={waiting}
      onDone={onDone}
      loopFrom={1}
      beats={[
        { line: 2, on: false, say: 'setup: pin 13 becomes an OUTPUT. This happens only once.' },
        { line: 6, on: true, say: 'Pin 13 HIGH: the LED turns ON.' },
        { line: 7, on: true, say: 'delay(1000): wait 1 second. The LED stays on.' },
        { line: 8, on: false, say: 'Pin 13 LOW: the LED turns OFF.' },
        { line: 9, on: false, say: 'delay(1000): wait 1 second in the dark. Then loop() starts again from the top!' },
      ]}
    />
  )
}

// ---------- delay: drag to change the blink speed ----------

export function CodeDelayScene({ waiting, onDone }: InteractProps) {
  const [ms, setMs] = useState(1000)
  const [on, setOn] = useState(true)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const t = setInterval(() => setOn((o) => !o), ms)
    return () => clearInterval(t)
  }, [ms])
  const change = (v: number) => {
    setMs(v)
    if (v <= 200 && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64">
          <CodeBlock code={`void loop() {\n  digitalWrite(13, HIGH);\n  delay(${ms});\n  digitalWrite(13, LOW);\n  delay(${ms});\n}`} active={on ? 3 : 5} />
        </div>
        <LittleBoard on={on} label={`${(ms / 1000).toFixed(ms < 1000 ? 2 : 1)} s`} />
      </Frame>
      <input
        type="range"
        min={100}
        max={2000}
        step={50}
        value={ms}
        onChange={(e) => change(Number(e.target.value))}
        className={`mt-2 w-full cursor-pointer accent-amber-500 ${waiting && !done ? 'animate-pulse' : ''}`}
      />
      <Say tone={done ? 'green' : 'slate'}>{done ? 'Super fast! A small delay means a quick blink.' : `delay(${ms}) waits ${ms} milliseconds = ${(ms / 1000).toFixed(2)} seconds.`}</Say>
    </div>
  )
}

// ---------- milliseconds ----------

export function CodeMsScene() {
  return (
    <svg viewBox="0 0 320 130" className="mx-auto h-40 w-full max-w-md select-none">
      <text x="160" y="22" fontSize="15" fontWeight="bold" fill="#334155" textAnchor="middle">
        1000 milliseconds = 1 second
      </text>
      <rect x="20" y="50" width="280" height="24" rx="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
      <rect x="20" y="50" width="0" height="24" rx="12" fill="#f59e0b">
        <animate attributeName="width" values="0;280;280" keyTimes="0;0.9;1" dur="1s" repeatCount="indefinite" />
      </rect>
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={i}>
          <line x1={20 + i * 28} y1="78" x2={20 + i * 28} y2={i % 5 === 0 ? 92 : 86} stroke="#64748b" strokeWidth="2" />
          {i % 5 === 0 && (
            <text x={20 + i * 28} y="106" fontSize="11" fontWeight="bold" fill="#475569" textAnchor="middle">
              {i * 100}
            </text>
          )}
        </g>
      ))}
      <text x="160" y="124" fontSize="11" fontWeight="bold" fill="#64748b" textAnchor="middle">
        delay(500) = half a second · delay(2000) = 2 seconds
      </text>
    </svg>
  )
}

// ---------- variables: change the box, change everything ----------

export function CodeVariableScene({ waiting, onDone }: InteractProps) {
  const [wait, setWait] = useState(1000)
  const [changes, setChanges] = useState(0)
  const [on, setOn] = useState(true)
  useEffect(() => {
    const t = setInterval(() => setOn((o) => !o), wait)
    return () => clearInterval(t)
  }, [wait])
  const change = (d: number) => {
    const v = Math.max(100, Math.min(2000, wait + d))
    setWait(v)
    if (changes + 1 === 2) onDone()
    setChanges(changes + 1)
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64 space-y-1">
          <CodeBlock code={`int wait = ${wait};\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(wait);\n  digitalWrite(13, LOW);\n  delay(wait);\n}`} active={1} />
        </div>
        <div className="flex flex-col items-center">
          {/* the box itself */}
          <div className="relative flex h-16 w-24 flex-col items-center justify-center rounded-xl border-4 border-orange-400 bg-orange-100 shadow">
            <span className="absolute -top-3 rounded-full bg-orange-400 px-2 text-xs font-extrabold text-white">wait</span>
            <span className="font-mono text-lg font-extrabold text-orange-800">{wait}</span>
          </div>
          <div className="mt-1 flex gap-1">
            <button onClick={() => change(-250)} className={`rounded-full bg-white px-3 py-1 font-extrabold shadow ${waiting && changes < 2 ? 'animate-pulse' : ''}`}>
              −
            </button>
            <button onClick={() => change(250)} className={`rounded-full bg-white px-3 py-1 font-extrabold shadow ${waiting && changes < 2 ? 'animate-pulse' : ''}`}>
              +
            </button>
          </div>
          <LittleBoard on={on} />
        </div>
      </Frame>
      <Say tone={changes >= 2 ? 'green' : 'slate'}>
        {changes >= 2 ? 'See? You changed ONE box, and both delays changed together.' : 'Tap − or + to change what is inside the box called wait.'}
      </Say>
    </div>
  )
}

// ---------- kinds of boxes ----------

export function CodeTypesScene() {
  const boxes = [
    { type: 'int', name: 'count', value: '42', note: 'whole numbers', color: '#f97316' },
    { type: 'float', name: 'temp', value: '22.5', note: 'numbers with a dot', color: '#0ea5e9' },
    { type: 'bool', name: 'isOn', value: 'true', note: 'true or false', color: '#22c55e' },
  ]
  return (
    <svg viewBox="0 0 320 140" className="mx-auto h-40 w-full max-w-md select-none">
      {boxes.map((b, i) => {
        const x = 18 + i * 100
        return (
          <g key={b.type}>
            <rect x={x} y="34" width="84" height="54" rx="10" fill="white" stroke={b.color} strokeWidth="4" />
            <rect x={x + 12} y="24" width="60" height="18" rx="9" fill={b.color} />
            <text x={x + 42} y="37" fontSize="11" fontWeight="bold" fill="white" textAnchor="middle" fontFamily="monospace">
              {b.name}
            </text>
            <text x={x + 42} y="70" fontSize="18" fontWeight="bold" fill="#1f2937" textAnchor="middle" fontFamily="monospace">
              {b.value}
            </text>
            <text x={x + 42} y="108" fontSize="13" fontWeight="bold" fill={b.color} textAnchor="middle" fontFamily="monospace">
              {b.type}
            </text>
            <text x={x + 42} y="124" fontSize="9.5" fontWeight="bold" fill="#475569" textAnchor="middle">
              {b.note}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
