import { useId } from 'react'
import { BOARDS } from '../board'
import { beatOf } from '../mustTry'
import type { WhatIf } from '../mustTry'
import { LED_COLORS, formatOhms } from '../store'

// 🧠 The picture of a "What if?" question or a must-try experiment: a small loop, and the blocks when there is a program.
// Before the answer the LED has a "?". After it, the picture shows what really happens.

const words = (p: WhatIf) => {
  const from = p.pin ? `Arduino pin ${p.pin.slice(1)}` : `${p.volts} volt battery`
  const links = p.chain.map((l) => (l === 'led' ? 'LED' : l === 'turned' ? 'LED turned around' : l === 'gap' ? 'a gap' : `${formatOhms(l)} resistor`))
  return `A loop: ${from}, ${links.join(', ')}, and back`
}
const RESULT = { bright: 'It glows', soft: 'It glows softly', dark: 'It stays dark', pop: 'Pop!', blink: 'It blinks', on: 'It looks always on' }

function Led({ x, turned, color, then, shown, beat }: { x: number; turned: boolean; color: keyof typeof LED_COLORS; then: WhatIf['then']; shown: boolean; beat: { on: number; off: number } }) {
  const id = useId()
  const c = LED_COLORS[color]
  const glows = shown && then !== 'dark' && then !== 'pop'
  const level = then === 'soft' ? 0.5 : 1
  const round = beat.on + beat.off
  const [long, short] = turned ? [x + 13, x - 13] : [x - 13, x + 13]
  const dome = `M${x - 24} 62 V40 a24 24 0 0 1 48 0 V62 Z`
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={c.glow} stopOpacity="0.95" />
          <stop offset="1" stopColor={c.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* legs: the long one is + */}
      <path d={`M${x - 13} 64 V92 H${x - 34} M${x + 13} 64 V92 H${x + 34}`} fill="none" stroke="#64748b" strokeWidth="5" strokeLinejoin="round" />
      <text x={long} y="112" textAnchor="middle" fontSize="18" fontWeight="800" fill="#dc2626">+</text>
      <text x={short} y="112" textAnchor="middle" fontSize="18" fontWeight="800" fill="#334155">−</text>
      <path d={dome} fill={shown && then === 'pop' ? '#334155' : c.off} opacity={shown && then === 'pop' ? 1 : 0.55} />
      {glows && (
        <g opacity={level}>
          <circle cx={x} cy="40" r="44" fill={`url(#${id})`} />
          <path d={dome} fill={c.on} />
          {then === 'blink' && <animate attributeName="opacity" values="1;0" keyTimes={`0;${beat.on / round}`} calcMode="discrete" dur={`${round}s`} repeatCount="indefinite" />}
        </g>
      )}
      <rect x={x - 28} y="60" width="56" height="8" rx="3" fill={shown && then === 'pop' ? '#1e293b' : c.off} />
      <ellipse cx={x - 10} cy="36" rx="5" ry="10" fill="white" opacity="0.4" />
      {!shown && <text x={x} y="52" textAnchor="middle" fontSize="32" fontWeight="800" fill="white">?</text>}
      {shown && then === 'pop' && <text x={x} y="50" textAnchor="middle" fontSize="40">💥</text>}
    </g>
  )
}

export default function WhatIfPicture({ pic, shown }: { pic: WhatIf; shown: boolean }) {
  const { chain, pin, volts, program, then, color = 'red' } = pic
  const step = 250 / chain.length
  const at = chain.map((_, i) => 140 + step * (i + 0.5))
  const beat = program ? beatOf(program) : { on: 0, off: 0 }
  const last = chain[chain.length - 1] === 'gap'
  const end = last ? at[at.length - 1] - 22 : 392
  return (
    <figure className="flex w-full max-w-lg flex-col items-center rounded-2xl border-4 border-sky-100 bg-gradient-to-b from-sky-50 to-indigo-50 p-2">
      {program && (
        <ol aria-label="The blocks in the loop" className="mb-1 flex flex-wrap items-center justify-center gap-1 text-sm font-extrabold text-white">
          {program.loop.map((s, i) => (
            <li key={i} className={`rounded-lg px-2 py-1 ${s.t === 'wait' ? 'bg-amber-700' : 'bg-indigo-600'}`}>
              {s.t === 'write' ? `pin ${s.pin.slice(1)} ${s.on ? 'ON' : 'OFF'}` : s.t === 'wait' && s.secs.k === 'num' ? `wait ${s.secs.n} s` : ''}
            </li>
          ))}
          <li className="text-lg text-indigo-700" aria-label="and again">🔁</li>
        </ol>
      )}
      <svg viewBox="0 0 410 175" className="w-full" role="img" aria-label={`${words(pic)}. ${shown ? RESULT[then] : 'What happens?'}`}>
        {/* the loop */}
        <path d={`M112 92 H${end}`} fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
        <path d={`M392 ${last ? 110 : 92} V160 H56 V136`} fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* the power */}
        {pin ? (
          <g>
            <rect x="8" y="50" width="104" height="86" rx="12" fill="#0f766e" />
            <rect x="18" y="104" width="30" height="20" rx="4" fill="#cbd5e1" />
            <text x="58" y="72" textAnchor="middle" fontSize="15" fontWeight="800" fill="white">{BOARDS.arduino.name.split(' ')[0]}</text>
            <text x="106" y="98" textAnchor="end" fontSize="17" fontWeight="800" fill="#fef08a">pin {pin.slice(1)}</text>
            <text x="56" y="133" textAnchor="start" fontSize="13" fontWeight="800" fill="white">GND</text>
          </g>
        ) : (
          <g>
            <rect x="8" y="50" width="96" height="86" rx="12" fill="#1e293b" />
            <rect x="8" y="50" width="96" height="26" rx="12" fill="#f59e0b" />
            <rect x="103" y="80" width="9" height="24" rx="3" fill="#94a3b8" />
            <text x="54" y="112" textAnchor="middle" fontSize="26" fontWeight="800" fill="white">{volts} V</text>
            <text x="92" y="98" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fca5a5">+</text>
            <text x="56" y="132" textAnchor="middle" fontSize="18" fontWeight="800" fill="#cbd5e1">−</text>
          </g>
        )}
        {chain.map((l, i) => {
          const x = at[i]
          if (l === 'led' || l === 'turned') return (
            <g key={i}>
              <path d={`M${x - 32} 92 H${x + 32}`} stroke="#eef6ff" strokeWidth="8" />
              <Led x={x} turned={l === 'turned'} color={color} then={then} shown={shown} beat={beat} />
            </g>
          )
          if (l === 'gap') return (
            <g key={i}>
              <path d={`M${x - 22} 92 q14 2 16 20`} fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
              <text x={x + 12} y="86" textAnchor="middle" fontSize="24">✂️</text>
            </g>
          )
          return (
            <g key={i}>
              <rect x={x - 36} y="78" width="72" height="28" rx="12" fill="#e7c999" stroke="#a16207" strokeWidth="2" />
              {[-20, -8, 4, 20].map((d, k) => <rect key={d} x={x + d - 3} y="79" width="6" height="26" fill={['#ea580c', '#ea580c', '#78350f', '#ca8a04'][k]} opacity={l === 330 ? 1 : 0.35} />)}
              <text x={x} y="128" textAnchor="middle" fontSize="17" fontWeight="800" fill="#334155">{formatOhms(l)}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className={`text-lg font-extrabold ${shown ? 'text-green-800' : 'text-slate-600'}`}>{shown ? RESULT[then] : 'What happens?'}</figcaption>
    </figure>
  )
}
