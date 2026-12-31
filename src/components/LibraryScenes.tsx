import { useEffect, useState } from 'react'
import type { InteractProps } from './InteractiveScenes'
import { CodeBlock } from './CodeEditor'
import { Say } from './CodeScenes'

// ======================================================================
// 📚 The pictures of the two library lessons (lessonsLibraries.ts).
// ======================================================================

const choice = (on: boolean, pulse: boolean) =>
  `rounded-full px-4 py-1.5 text-sm font-extrabold shadow ${on ? 'bg-indigo-500 text-white' : 'bg-white text-slate-700 ring-2 ring-slate-200 hover:bg-indigo-50'} ${pulse ? 'animate-pulse' : ''}`

function LittleScreen() {
  return (
    <svg viewBox="0 0 150 80" role="img" aria-label="A small screen shows Hello!" className="w-36 shrink-0">
      <rect x="3" y="6" width="144" height="68" rx="6" fill="#166534" />
      <rect x="15" y="18" width="120" height="44" rx="3" fill="#2563eb" stroke="#0f172a" strokeWidth="3" />
      <text x="24" y="38" fontSize="16" fontWeight="bold" fontFamily="monospace" fill="#eff6ff">
        Hello!
      </text>
    </svg>
  )
}

// ---------- the same job, without and with a library ----------

// (a small piece of what the screen's library really does for one letter)
const LONG = `sendHalf(letter & 0xF0);
sendHalf((letter << 4) & 0xF0);

void sendHalf(byte half) {
  Wire.beginTransmission(0x27);
  Wire.write(half | LIGHT);
  Wire.endTransmission();
  pulse(half);
}`

export function LibWhyScene({ waiting, onDone }: InteractProps) {
  const [look, setLook] = useState<'without' | 'with' | null>(null)
  const [seen, setSeen] = useState<string[]>([])
  const pick = (v: 'without' | 'with') => {
    setLook(v)
    if (seen.includes(v)) return
    setSeen([...seen, v])
    if (seen.length === 1) onDone()
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-2 flex justify-center gap-2">
        <button onClick={() => pick('without')} className={choice(look === 'without', waiting && !seen.includes('without'))}>
          Without a library
        </button>
        <button onClick={() => pick('with')} className={choice(look === 'with', waiting && seen.includes('without') && !seen.includes('with'))}>
          With a library
        </button>
      </div>
      <div className="flex min-h-56 flex-wrap items-center justify-center gap-3">
        {look && (
          <div className="w-72">
            {look === 'without' ? (
              <div className="relative">
                <CodeBlock code={LONG} />
                <div className="absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-slate-900 to-slate-900/70 pb-1 pt-4 text-center text-sm font-extrabold text-amber-300">… and hundreds of lines more</div>
              </div>
            ) : (
              <CodeBlock code={'lcd.print("Hello!");'} size="lg" />
            )}
          </div>
        )}
        <LittleScreen />
      </div>
    </div>
  )
}

// ---------- the include line goes at the very top ----------

const PLACES = [
  { before: '', wrong: '' },
  { before: 'Servo arm;\n\nvoid setup() {\n  arm.attach(9);\n}\n\nvoid loop() {', wrong: 'Too late! The code has already used the servo above this line.' },
  { before: '  arm.write(90);\n}', wrong: 'This is the end of the code. The library must come before it is used.' },
]

export function LibIncludeScene({ waiting, onDone, onTry }: InteractProps) {
  const [tried, setTried] = useState<number[]>([])
  const right = tried.includes(0)
  const tap = (i: number) => {
    if (right || tried.includes(i)) return
    setTried([...tried, i])
    if (i === 0) onDone()
    else onTry(PLACES[i].wrong)
  }
  return (
    <div className="mx-auto w-full max-w-xs space-y-1">
      {PLACES.map((p, i) => (
        <div key={i} className="space-y-1">
          {p.before && <CodeBlock code={p.before} />}
          {right && i === 0 ? (
            <div className="rounded-xl ring-4 ring-emerald-400">
              <CodeBlock code="#include <Servo.h>" />
            </div>
          ) : (
            !right && (
              <button
                onClick={() => tap(i)}
                disabled={tried.includes(i)}
                className={`w-full rounded-xl border-2 border-dashed px-2 py-1 text-sm font-extrabold ${
                  tried.includes(i) ? 'border-rose-300 bg-rose-50 text-rose-500' : `border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 ${waiting ? 'animate-pulse' : ''}`
                }`}
              >
                {tried.includes(i) ? '❌ Not here' : '➕ Here?'}
              </button>
            )
          )}
        </div>
      ))}
    </div>
  )
}

// ---------- built in, or install it ----------

export function LibInstallScene({ waiting, onDone, onTry }: InteractProps) {
  const [pct, setPct] = useState<number | null>(null)
  const busy = pct !== null && pct < 100
  useEffect(() => {
    if (!busy) return
    const t = window.setTimeout(() => {
      setPct(pct + 10)
      if (pct + 10 >= 100) onDone()
    }, 150)
    return () => window.clearTimeout(t)
  }, [busy, pct, onDone])
  return (
    <div className="mx-auto w-full max-w-md space-y-2 rounded-2xl bg-slate-100 p-3">
      <p className="text-sm font-extrabold text-slate-600">📚 Libraries</p>
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
        <span className="text-3xl">🦾</span>
        <span className="flex-1">
          <span className="block font-extrabold text-slate-800">Servo</span>
          <span className="block text-sm font-bold text-slate-500">Turns a servo motor</span>
        </span>
        <button onClick={() => waiting && onTry('The Servo library is built in. It is already there.')} className="shrink-0 rounded-full bg-slate-200 px-3 py-1.5 text-sm font-extrabold text-slate-600">
          Built in
        </button>
      </div>
      <div className="rounded-2xl bg-white p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📺</span>
          <span className="flex-1">
            <span className="block font-extrabold text-slate-800">LiquidCrystal I2C</span>
            <span className="block text-sm font-bold text-slate-500">Shows words on a screen</span>
          </span>
          {pct !== null && pct >= 100 ? (
            <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-extrabold text-emerald-700">✓ Installed</span>
          ) : (
            <button
              onClick={() => setPct(0)}
              disabled={busy}
              className={`shrink-0 rounded-full bg-indigo-500 px-4 py-1.5 text-sm font-extrabold text-white shadow hover:bg-indigo-600 disabled:opacity-50 ${waiting && !busy ? 'animate-pulse' : ''}`}
            >
              ⬇ Install
            </button>
          )}
        </div>
        {busy && (
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-indigo-500 transition-all duration-150" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- one short line turns the servo ----------

export function LibUseScene({ waiting, onDone }: InteractProps) {
  const [angle, setAngle] = useState(90)
  const [zero, setZero] = useState(false)
  const [done, setDone] = useState(false)
  const turn = (a: number) => {
    setAngle(a)
    if (a === 0) setZero(true)
    if (a === 180 && zero && !done) {
      setDone(true)
      onDone()
    }
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="w-60">
          <CodeBlock code={`#include <Servo.h>\n\nServo arm;\n\nvoid setup() {\n  arm.attach(9);\n  arm.write(${angle});\n}`} active={7} />
        </div>
        <svg viewBox="0 0 180 150" role="img" aria-label={`The arm of the servo points to ${angle} degrees`} className="w-44 shrink-0">
          <path d="M20 88A70 70 0 0 1 160 88" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="3 6" />
          {[
            [166, 104, '0°'],
            [90, 12, '90°'],
            [14, 104, '180°'],
          ].map(([x, y, t]) => (
            <text key={t} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#475569">
              {t}
            </text>
          ))}
          <rect x="44" y="96" width="92" height="9" rx="2" fill="#1d4ed8" />
          <rect x="58" y="76" width="64" height="66" rx="6" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
          <text x="90" y="130" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#fff">
            servo
          </text>
          <g style={{ transform: `rotate(${-angle}deg)`, transformOrigin: '90px 88px', transition: 'transform .7s ease-in-out' }}>
            <rect x="82" y="81" width="68" height="14" rx="7" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
            <circle cx="142" cy="88" r="2.5" fill="#64748b" />
          </g>
          <circle cx="90" cy="88" r="5" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="mt-2 flex justify-center gap-2">
        {[0, 90, 180].map((a) => (
          <button key={a} onClick={() => turn(a)} className={choice(angle === a, waiting && !done && a === (zero ? 180 : 0))}>
            {a}°
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- WiFi connects, KidsPhone puts a switch on the phone ----------

export function LibPhoneScene({ waiting, onDone }: InteractProps) {
  const [wifi, setWifi] = useState(false)
  const [kids, setKids] = useState(false)
  const [light, setLight] = useState(false)
  const both = wifi && kids
  const add = (what: 'wifi' | 'kids') => {
    if (what === 'wifi' ? wifi : kids) return
    if (what === 'wifi') setWifi(true)
    else setKids(true)
    if (what === 'wifi' ? kids : wifi) onDone()
  }
  const card = (on: boolean, what: 'wifi' | 'kids', emoji: string, name: string) => (
    <button onClick={() => add(what)} className={`rounded-2xl px-3 py-2 text-sm font-extrabold shadow ${on ? 'bg-emerald-100 text-emerald-800' : `bg-indigo-500 text-white hover:bg-indigo-600 ${waiting ? 'animate-pulse' : ''}`}`}>
      {emoji} {on ? `✓ ${name}` : `Add ${name}`}
    </button>
  )
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-2 flex justify-center gap-2">
        {card(wifi, 'wifi', '📶', 'WiFi')}
        {card(kids, 'kids', '📱', 'KidsPhone')}
      </div>
      <svg viewBox="0 0 320 150" className="mx-auto w-full max-w-md select-none">
        <rect x="16" y="66" width="96" height="58" rx="6" fill="#1f2937" />
        <rect x="26" y="76" width="44" height="38" rx="3" fill="#94a3b8" />
        <text x="48" y="99" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1f2937">
          ESP32
        </text>
        <path d="M92 66V46" stroke="#64748b" strokeWidth="3" />
        {both && light && <circle cx="92" cy="30" r="20" fill="#fde047" opacity=".6" />}
        <path d="M83 46V31a9 9 0 0 1 18 0v15z" fill={both && light ? '#ef4444' : '#fca5a5'} />
        {wifi ? (
          <g fill="none" stroke="#6366f1" strokeWidth="4" strokeLinecap="round">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${130 + i * 24} 78a26 26 0 0 1 0 34`}>
                <animate attributeName="opacity" values=".2;1;.2" dur="1.5s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
              </path>
            ))}
          </g>
        ) : (
          <text x="165" y="100" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#94a3b8">
            not connected
          </text>
        )}
        <rect x="222" y="6" width="76" height="138" rx="12" fill="#334155" />
        <rect x="228" y="18" width="64" height="112" rx="4" fill="#fff" />
        {kids ? (
          <g opacity={wifi ? 1 : 0.4} onClick={() => both && setLight(!light)} className={both ? 'cursor-pointer' : ''}>
            <text x="260" y="54" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#475569">
              Light
            </text>
            <rect x="240" y="64" width="40" height="22" rx="11" fill={both && light ? '#22c55e' : '#cbd5e1'} />
            <circle cx={both && light ? 269 : 251} cy="75" r="9" fill="#fff" stroke="#94a3b8" />
          </g>
        ) : (
          <text x="260" y="78" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#94a3b8">
            empty
          </text>
        )}
      </svg>
      <Say tone={both ? 'green' : 'slate'}>
        {both ? 'Try it: tap the switch on the phone.' : wifi ? 'Connected. But the phone is still empty.' : kids ? 'The phone has a switch. But nothing is connected yet.' : 'No library yet.'}
      </Say>
    </div>
  )
}

// ---------- which board is this library for? ----------

const MATCH = [
  { file: 'WiFi.h', esp: true, no: 'The Uno has no WiFi inside.' },
  { file: 'Servo.h', esp: false, no: 'On the ESP32, a servo needs its own library.' },
  { file: 'ESP32Servo.h', esp: true, no: 'Read the name of the library again.' },
]

export function LibMatchScene({ waiting, onDone, onTry }: InteractProps) {
  const [round, setRound] = useState(0)
  const pick = (esp: boolean) => {
    if (esp !== MATCH[round].esp) return onTry(MATCH[round].no)
    if (round === MATCH.length - 1) onDone()
    setRound(round + 1)
  }
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <div className="flex min-h-20 flex-wrap items-center justify-center gap-2">
        {MATCH.slice(0, round).map((m) => (
          <span key={m.file} className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-extrabold text-emerald-800">
            ✓ {m.file} → {m.esp ? 'ESP32' : 'Uno'}
          </span>
        ))}
        {round < MATCH.length && <span className="rounded-2xl bg-slate-900 px-5 py-3 font-mono text-lg font-bold text-sky-300">#include &lt;{MATCH[round].file}&gt;</span>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[false, true].map((esp) => (
          <button
            key={String(esp)}
            onClick={() => pick(esp)}
            disabled={round >= MATCH.length}
            className={`rounded-2xl p-3 font-extrabold text-white shadow hover:brightness-110 ${esp ? 'bg-slate-800' : 'bg-[#00878f]'} ${waiting && round < MATCH.length ? 'ring-4 ring-amber-300' : ''}`}
          >
            <span className="block text-lg">{esp ? 'ESP32' : 'Arduino Uno'}</span>
            <span className="block text-sm">{esp ? '📶 has WiFi' : 'no WiFi'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
