import type { ReactNode } from 'react'

// 🧒 The drawn characters of the games: a child in a team shirt with a number, and a face that shows how they feel.
// Every game has its own cast (cricketers, rover engineers, island keepers…) and the student ('you') plays with them.
// (x, y) = between the feet. s = size.

export type Mood = 'happy' | 'tired' | 'sick' | 'sleepy' | 'hurt' | 'puzzled' | 'sad'
export type Person = { id: string; name: string; no: number; jersey: string; skin: string; hair: string; girl: boolean; look?: 'glasses' | 'tail' | 'band' | 'cap' | 'helmet'; pants?: string }

export function Kid({ p, x, y, s = 1, mood = 'happy', bat = false, swing = 0 }: { p: Person; x: number; y: number; s?: number; mood?: Mood; bat?: boolean; swing?: number }) {
  const eye = mood === 'sleepy' || mood === 'tired' ? 'M-9 -88h6M3 -88h6' : ''
  const mouth = mood === 'happy' ? 'M-6 -79q6 6 12 0' : mood === 'sick' || mood === 'hurt' || mood === 'sad' ? 'M-6 -76q6 -6 12 0' : mood === 'puzzled' ? 'M-5 -78q5 -3 10 1' : 'M-5 -78h10'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* legs */}
      <path d="M-7 -40L-10 0M7 -40L10 0" stroke="#1f2937" strokeWidth="12" strokeLinecap="round" />
      <path d="M-7 -40L-10 0M7 -40L10 0" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
      <path d="M-12 0h8M8 0h8" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
      {/* body */}
      <path d="M-16 -66Q-18 -40 -14 -38H14Q18 -40 16 -66Q0 -72 -16 -66Z" fill={p.jersey} stroke="#1f2937" strokeWidth="2" />
      <text x={0} y={-46} fontSize="13" fontWeight="900" textAnchor="middle" fill="#fff">{p.no}</text>
      {/* arms (and a bat) */}
      <g transform={`rotate(${-swing * 70} 12 -60)`}>
        <path d="M-14 -62L6 -50L14 -56" stroke={p.skin} strokeWidth="6" strokeLinecap="round" fill="none" />
        {bat && <path d="M14 -56L22 -16" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />}
      </g>
      {/* head */}
      <circle cx={0} cy={-86} r={15} fill={p.skin} stroke="#1f2937" strokeWidth="2" />
      <path d={p.girl ? 'M-16 -86Q-16 -106 0 -104Q16 -106 16 -86L14 -92Q0 -98 -14 -92Z' : 'M-15 -88Q-14 -104 0 -103Q14 -104 15 -88Q6 -96 -15 -88Z'} fill={p.hair} />
      {p.girl && <path d="M14 -90q10 6 4 22" stroke={p.hair} strokeWidth="5" fill="none" strokeLinecap="round" />}
      {eye ? <path d={eye} stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" /> : <g fill="#1f2937"><circle cx={-6} cy={-88} r={2.2} /><circle cx={6} cy={-88} r={2.2} /></g>}
      <path d={mouth} stroke="#1f2937" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {mood === 'sick' && <circle cx={0} cy={-86} r={15} fill="#84cc16" opacity="0.25" />}
      {mood === 'tired' && <text x={20} y={-96} fontSize="14">💦</text>}
      {mood === 'sleepy' && <text x={18} y={-98} fontSize="13">💤</text>}
      {mood === 'hurt' && <text x={-30} y={-30} fontSize="16">🩹</text>}
      {mood === 'puzzled' && <text x={18} y={-98} fontSize="16">❓</text>}
      {mood === 'sad' && <text x={18} y={-96} fontSize="13">💧</text>}
    </g>
  )
}

// a round face badge for lists and charts
export function Face({ p, mood = 'happy', size = 44 }: { p: Person; mood?: Mood; size?: number }) {
  return (
    <svg viewBox="-22 -110 44 44" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx={0} cy={-88} r={21} fill={p.jersey} />
      <Kid p={p} x={0} y={0} mood={mood} />
    </svg>
  )
}

// a bar chart that compares the cast and the student ('you'), with their faces
export function Compare({ title, rows, unit }: { title: string; rows: { p: Person; value: number; label: string; note?: string; mood?: Mood }[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <figure className="rounded-2xl bg-white p-3 shadow">
      <figcaption className="mb-2 text-lg font-extrabold text-slate-800">📊 {title}</figcaption>
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li key={r.p.id} className={`flex items-center gap-2 rounded-xl p-1 ${r.p.id === 'you' ? 'bg-fuchsia-50 ring-2 ring-fuchsia-400' : ''}`}>
            <Face p={r.p} mood={r.mood} size={40} />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2 text-base font-extrabold text-slate-800"><span className="truncate">{r.p.name} <span className="font-bold text-slate-500">{r.note}</span></span><span className="shrink-0">{r.label}</span></div>
              <div className="h-3.5 overflow-hidden rounded-full bg-slate-100"><div className="pop-in h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: r.p.jersey }} /></div>
            </div>
          </li>
        ))}
      </ul>
      <p className="sr-only">Values in {unit}.</p>
    </figure>
  )
}

// one line of a character, in a speech bubble next to their face
export function Says({ p, mood, children }: { p: Person; mood?: Mood; children: ReactNode }) {
  return (
    <div className="pop-in flex items-start gap-2">
      <Face p={p} mood={mood} size={48} />
      <div className={`relative flex-1 rounded-2xl px-3 py-2 text-lg font-bold text-slate-800 shadow ${p.id === 'you' ? 'bg-fuchsia-50' : 'bg-white'}`}>
        <span className="crew-name mr-1 inline-block font-extrabold" style={{ color: p.jersey }}>{p.name}:</span>{children}
      </div>
    </div>
  )
}
