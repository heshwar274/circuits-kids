import { useEffect, useState } from 'react'
import type { InteractProps } from './InteractiveScenes'
import { CodeBlock } from './CodeEditor'
import { Btn, Frame, LittleBoard, Say } from './CodeScenes'
import { mixOrder, useSeed } from '../mix'

// ======================================================================
// Lesson scenes for Chapter 3, keywords 5–8: listening (digitalRead), deciding (if / else),
// repeating (for) and talking to the computer (Serial).
// ======================================================================

// ---------- a pin that listens: INPUT_PULLUP and a button ----------

// pin 2 inside the board is pulled up to 5 V; the button joins it to GND
function PullupPicture({ pressed, floating = false, reads }: { pressed: boolean; floating?: boolean; reads: 0 | 1 }) {
  const high = reads === 1
  return (
    <svg viewBox="0 0 230 160" className="h-44 w-56 shrink-0 select-none">
      {/* the board */}
      <rect x="4" y="20" width="100" height="120" rx="8" fill="#00878f" stroke="#005f63" strokeWidth="3" />
      <text x="54" y="134" fontSize="9" fontWeight="bold" fill="white" textAnchor="middle">
        inside the board
      </text>
      {/* 5 V rail and the pull-up spring (a big resistor) */}
      {!floating && (
        <>
          <text x="30" y="38" fontSize="10" fontWeight="bold" fill="#fde047">
            5V
          </text>
          <line x1="54" y1="34" x2="54" y2="44" stroke="#fde047" strokeWidth="3" />
          <path d="M 54 44 l 7 4 l -14 6 l 14 6 l -14 6 l 14 6 l -7 4" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
          <text x="66" y="62" fontSize="8" fontWeight="bold" fill="#e2e8f0">
            pull-up
          </text>
          <line x1="54" y1="76" x2="54" y2="86" stroke={high ? '#fde047' : '#475569'} strokeWidth="3" />
        </>
      )}
      {/* the pin */}
      <circle cx="54" cy="90" r="6" fill={high ? '#facc15' : '#334155'} stroke="#0f172a" strokeWidth="2" />
      <text x="32" y="108" fontSize="11" fontWeight="bold" fill="white">
        pin 2
      </text>
      {/* wire from pin 2 to the button */}
      <path d="M 60 90 H 140" stroke={high ? '#facc15' : '#64748b'} strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* the button */}
      <rect x="132" y="96" width="36" height="22" rx="4" fill="#1f2937" />
      <rect x="140" y={pressed ? 90 : 82} width="20" height="12" rx="6" fill="#ef4444" />
      <line x1="140" y1="90" x2="140" y2={pressed ? 118 : 104} stroke="#94a3b8" strokeWidth="3" />
      <line x1="160" y1="118" x2="160" y2="132" stroke="#64748b" strokeWidth="4" />
      <path d="M 160 132 H 200" stroke="#64748b" strokeWidth="4" fill="none" />
      <text x="204" y="136" fontSize="11" fontWeight="bold" fill="#334155">
        GND
      </text>
      {/* what digitalRead says */}
      <rect x="118" y="20" width="106" height="44" rx="10" fill={high ? '#fef3c7' : '#e2e8f0'} stroke={high ? '#f59e0b' : '#64748b'} strokeWidth="2" />
      <text x="171" y="38" fontSize="10" fontWeight="bold" fontFamily="monospace" fill="#334155" textAnchor="middle">
        digitalRead(2)
      </text>
      <text x="171" y="56" fontSize="13" fontWeight="bold" fontFamily="monospace" fill={high ? '#b45309' : '#334155'} textAnchor="middle">
        {high ? 'HIGH (1)' : 'LOW (0)'}
      </text>
    </svg>
  )
}

export function CodeListenScene({ waiting, onDone }: InteractProps) {
  const [pressed, setPressed] = useState(false)
  const [seen, setSeen] = useState({ pressed: false, released: false })
  const done = seen.pressed && seen.released
  const down = () => {
    setPressed(true)
    setSeen((s) => ({ ...s, pressed: true }))
  }
  const up = () => {
    if (!pressed) return
    setPressed(false)
    if (!seen.released) onDone()
    setSeen({ ...seen, released: true })
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-56">
          <CodeBlock code={'void setup() {\n  pinMode(2, INPUT_PULLUP);\n}'} active={2} />
        </div>
        <PullupPicture pressed={pressed} reads={pressed ? 0 : 1} />
      </Frame>
      <div className="mt-2 flex justify-center">
        <button
          onPointerDown={down}
          onPointerUp={up}
          onPointerLeave={up}
          className={`select-none rounded-full px-5 py-2 text-sm font-extrabold text-white shadow ${pressed ? 'bg-rose-700' : 'bg-rose-500 hover:bg-rose-400'} ${
            waiting && !done ? 'animate-pulse' : ''
          }`}
        >
          {pressed ? '✋ Holding the button…' : '👆 Hold the button'}
        </button>
      </div>
      <Say tone={done ? 'green' : 'slate'}>
        {done
          ? 'Not pressed: the pull-up keeps pin 2 HIGH. Pressed: the button joins it to GND, so it reads LOW. Pressed = LOW!'
          : pressed
            ? 'The button joins pin 2 to GND: it reads LOW. Now let go!'
            : 'Nobody is pressing: the pull-up spring holds pin 2 at 5 V, so it reads HIGH.'}
      </Say>
    </div>
  )
}

// ---------- a floating pin: INPUT alone reads random noise ----------

export function CodeFloatScene() {
  const [noise, setNoise] = useState<0 | 1>(1)
  useEffect(() => {
    const t = setInterval(() => setNoise(Math.random() > 0.5 ? 1 : 0), 260)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-2">
      <div className="rounded-2xl bg-rose-50 p-2 text-center">
        <p className="font-mono text-xs font-extrabold text-rose-700">pinMode(2, INPUT);</p>
        <PullupPicture pressed={false} floating reads={noise} />
        <p className="text-xs font-bold text-rose-700">👻 Joined to nothing: it “floats” and reads HIGH or LOW at random!</p>
      </div>
      <div className="rounded-2xl bg-emerald-50 p-2 text-center">
        <p className="font-mono text-xs font-extrabold text-emerald-700">pinMode(2, INPUT_PULLUP);</p>
        <PullupPicture pressed={false} reads={1} />
        <p className="text-xs font-bold text-emerald-700">✅ The pull-up holds it steady at HIGH until you press.</p>
      </div>
    </div>
  )
}

// ---------- if / else: the code takes one path or the other ----------

const IF_CODE = `void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}`

export function CodeIfScene({ waiting, onDone }: InteractProps) {
  const [pressed, setPressed] = useState<boolean | null>(null)
  const [seen, setSeen] = useState({ yes: false, no: false })
  const done = seen.yes && seen.no
  const pick = (p: boolean) => {
    setPressed(p)
    const next = { yes: seen.yes || p, no: seen.no || !p }
    if (next.yes && next.no && !done) onDone()
    setSeen(next)
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64">
          <CodeBlock code={IF_CODE} active={pressed === null ? 2 : pressed ? 3 : 5} dim={pressed !== null} />
        </div>
        <LittleBoard on={!!pressed} label={pressed ? 'ON' : 'OFF'} />
      </Frame>
      <div className="mt-2 flex items-center justify-center gap-2">
        <span className="text-sm font-extrabold text-slate-600">Is the button pressed?</span>
        <button
          onClick={() => pick(true)}
          className={`rounded-full px-4 py-1.5 text-sm font-extrabold shadow ${pressed === true ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-700'} ${waiting && !seen.yes ? 'animate-pulse' : ''}`}
        >
          Yes (LOW)
        </button>
        <button
          onClick={() => pick(false)}
          className={`rounded-full px-4 py-1.5 text-sm font-extrabold shadow ${pressed === false ? 'bg-slate-700 text-white' : 'bg-white text-slate-700'} ${waiting && !seen.no ? 'animate-pulse' : ''}`}
        >
          No (HIGH)
        </button>
      </div>
      <Say tone={done ? 'green' : 'slate'}>
        {pressed === null
          ? 'The board asks a question in the ( ). Pick an answer!'
          : pressed
            ? 'TRUE: digitalRead(2) is LOW, so the first { } runs and the LED turns ON. The else part is skipped.'
            : 'FALSE: pin 2 is HIGH, so the board skips the first { } and runs the else part: LED OFF.'}
      </Say>
    </div>
  )
}

// ---------- = and == and < > : pick the right one ----------

const COMPARE_ROUNDS: { ask: string; options: string[]; right: number; why: string }[] = [
  {
    ask: 'Which line ASKS “is the button LOW?”',
    options: ['if (button = LOW) {', 'if (button == LOW) {', 'if (button LOW) {'],
    right: 1,
    why: 'Two equals signs == ask a question. One = puts a value into a box!',
  },
  {
    ask: 'Which line PUTS 5 into the box called count?',
    options: ['count == 5;', 'count = 5;', '5 = count;'],
    right: 1,
    why: 'One = means “put this into the box”.',
  },
  {
    ask: 'Turn the light on when it is DARK (a small number). Which one?',
    options: ['if (light > 300) {', 'if (light < 300) {', 'if (light = 300) {'],
    right: 1,
    why: '< means “smaller than”. The open side of < faces the bigger number.',
  },
]

export function CodeCompareScene({ waiting, onDone, onTry }: InteractProps) {
  const seed = useSeed()
  const [round, setRound] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [why, setWhy] = useState<string | null>(null)
  const done = round >= COMPARE_ROUNDS.length
  const pick = (i: number) => {
    const r = COMPARE_ROUNDS[round]
    if (i === r.right) {
      setWrong([])
      setWhy(r.why)
      if (round + 1 >= COMPARE_ROUNDS.length) onDone()
      setRound(round + 1)
    } else {
      setWrong([...wrong, i])
      onTry('Not that one. Count the = signs, and look which way < or > points!')
    }
  }
  return (
    <div className="mx-auto w-full max-w-md">
      {done ? (
        <Say tone="green">🎉 == asks, = puts in a box, and &lt; &gt; compare sizes. You’ve got it!</Say>
      ) : (
        <>
          <p className="mb-2 text-center text-sm font-extrabold text-slate-600">
            {waiting ? '👉 ' : ''}
            {COMPARE_ROUNDS[round].ask} ({round + 1}/{COMPARE_ROUNDS.length})
          </p>
          <div className="space-y-2">
            {mixOrder(COMPARE_ROUNDS[round].options, COMPARE_ROUNDS[round].right, seed, { n: round, sizes: COMPARE_ROUNDS.map((x) => x.options.length) }).map((i) => (
              <button
                key={i}
                onClick={() => pick(i)}
                disabled={wrong.includes(i)}
                className={`block w-full rounded-xl px-3 py-2 text-left font-mono text-[15px] font-bold shadow transition ${
                  wrong.includes(i) ? 'bg-rose-100 text-rose-400 line-through' : 'bg-slate-900 text-slate-100 hover:-translate-y-0.5'
                }`}
              >
                {COMPARE_ROUNDS[round].options[i]}
              </button>
            ))}
          </div>
          {why && <Say tone="green">{why}</Say>}
        </>
      )}
    </div>
  )
}

// ---------- for: step through a loop that counts ----------

const FOR_CODE = `void setup() {
  pinMode(13, OUTPUT);
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
  }
}`
type ForBeat = { line: number; i: number | null; on: boolean; say: string }
const FOR_BEATS: ForBeat[] = (() => {
  const b: ForBeat[] = [{ line: 2, i: null, on: false, say: 'Pin 13 becomes an OUTPUT.' }]
  for (let i = 0; i < 3; i++) {
    b.push({ line: 3, i, on: false, say: i === 0 ? 'int i = 0: a counting box starts at 0. Is 0 < 3? Yes, so go inside!' : `i++ made i = ${i}. Is ${i} < 3? Yes, go inside again!` })
    b.push({ line: 4, i, on: true, say: `Flash number ${i + 1}: LED ON.` })
    b.push({ line: 6, i, on: false, say: 'LED OFF. At the } the board jumps back up to the for line.' })
  }
  b.push({ line: 3, i: 3, on: false, say: 'i++ made i = 3. Is 3 < 3? NO! The loop is finished: 3 flashes.' })
  b.push({ line: 9, i: 3, on: false, say: 'Done! The for loop ran its { } exactly 3 times.' })
  return b
})()

export function CodeForScene({ waiting, onDone }: InteractProps) {
  const [k, setK] = useState(-1)
  const [finished, setFinished] = useState(false)
  const beat = k >= 0 ? FOR_BEATS[k] : null
  const next = () => {
    const n = k + 1 >= FOR_BEATS.length ? 0 : k + 1
    if (n === FOR_BEATS.length - 1 && !finished) {
      setFinished(true)
      onDone()
    }
    setK(n)
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="w-64">
          <CodeBlock code={FOR_CODE} active={beat?.line} />
        </div>
        <div className="flex flex-col items-center">
          <div className="relative flex h-14 w-20 flex-col items-center justify-center rounded-xl border-4 border-violet-400 bg-violet-100 shadow">
            <span className="absolute -top-3 rounded-full bg-violet-500 px-2 text-xs font-extrabold text-white">i</span>
            <span className="font-mono text-lg font-extrabold text-violet-800">{beat?.i ?? '–'}</span>
          </div>
          <LittleBoard on={beat?.on ?? false} />
        </div>
      </Frame>
      <div className="mt-2 flex justify-center">
        <Btn onClick={next} pulse={waiting && !finished}>
          👣 Next line ➜
        </Btn>
      </div>
      <Say tone={k === FOR_BEATS.length - 1 ? 'green' : 'slate'}>{beat ? beat.say : 'Tap “Next line” to start.'}</Say>
    </div>
  )
}

// ---------- Serial: print vs println ----------

export function CodeSerialScene({ waiting, onDone }: InteractProps) {
  const [lines, setLines] = useState<string[]>([])
  const [open, setOpen] = useState(false) // the last line is still waiting for more
  const [used, setUsed] = useState({ print: false, println: false })
  const done = used.print && used.println
  const send = (newline: boolean) => {
    setLines((ls) => {
      const next = open && ls.length ? [...ls.slice(0, -1), ls[ls.length - 1] + 'Hi! '] : [...ls, 'Hi! ']
      return next.slice(-6)
    })
    setOpen(!newline)
    const u = { print: used.print || !newline, println: used.println || newline }
    if (u.print && u.println && !done) onDone()
    setUsed(u)
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Frame>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => send(false)}
            className={`rounded-xl bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-sky-200 shadow hover:-translate-y-0.5 ${waiting && !used.print ? 'animate-pulse' : ''}`}
          >
            Serial.print("Hi! ");
          </button>
          <button
            onClick={() => send(true)}
            className={`rounded-xl bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-emerald-200 shadow hover:-translate-y-0.5 ${waiting && !used.println ? 'animate-pulse' : ''}`}
          >
            Serial.println("Hi! ");
          </button>
        </div>
        {/* the computer screen with the Serial Monitor */}
        <div className="w-56 shrink-0">
          <div className="rounded-t-xl bg-slate-700 px-2 py-1 text-xs font-extrabold text-white">🖥️ Serial Monitor</div>
          <div className="h-36 overflow-hidden rounded-b-xl bg-slate-950 p-2 font-mono text-xs leading-5 text-emerald-300">
            {lines.length === 0 ? <span className="text-slate-500">(nothing yet)</span> : lines.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </div>
      </Frame>
      <Say tone={done ? 'green' : 'slate'}>
        {done ? 'print keeps writing on the same line. println writes, then jumps to a NEW line (ln = line).' : 'Tap both buttons a few times. Watch where the words go!'}
      </Say>
    </div>
  )
}
