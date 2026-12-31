import { useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Student } from '../cloud'
import { when } from '../staffText'
import type { Point, Report } from '../studentReport'
import { btnMain, btnSoft } from './staff'

// ======================================================================
// 📄 One student on one modern page, for their teacher, their school and (printed) their parents.
// What it says is worked out in studentReport.ts. The same page is printed on one sheet of A4.
// ======================================================================

export type ReportPlace = { school: string; logo?: string | null; className?: string }

const BLUE = '#257de0'
const day = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const box = 'rounded-2xl bg-white p-4 border border-slate-200 print:p-3'
const Head = ({ children }: { children: ReactNode }) => <h3 className="mb-3 text-base font-extrabold text-slate-900 print:mb-2">{children}</h3>

function Ring({ percent }: { percent: number }) {
  const r = 42
  const round = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 sm:h-28 sm:w-28 print:h-28 print:w-28" role="img" aria-label={`${percent}% of the open missions and lessons done`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="9" />
      {percent > 0 && <circle cx="50" cy="50" r={r} fill="none" stroke="#fde047" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(percent / 100) * round} ${round}`} transform="rotate(-90 50 50)" />}
      <text x="50" y="54" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">{percent}%</text>
      <text x="50" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e0f2fe">done</text>
    </svg>
  )
}

const Tile = ({ n, label, note, last }: { n: ReactNode; label: string; note?: string; last?: boolean }) => (
  <div className={`${box} ${last ? 'col-span-2 sm:col-span-1 print:col-span-1' : ''}`}>
    <p className="text-3xl font-extrabold leading-none text-slate-900">{n}</p>
    <p className="mt-2 text-sm font-bold text-slate-600">{label}</p>
    {note && <p className="text-xs font-semibold text-slate-500">{note}</p>}
  </div>
)

function Weeks({ weeks }: { weeks: Report['weeks'] }) {
  const top = Math.max(4, ...weeks.map((w) => w.n))
  return (
    <div className="flex items-start gap-2" role="img" aria-label={`Finished each week: ${weeks.map((w) => `${day(w.from)}: ${w.n}`).join(', ')}`}>
      {weeks.map((w, i) => (
        <div key={w.from} title={`7 days from ${day(w.from)}: ${w.n} finished`} className="min-w-0 flex-1 text-center">
          <div className="flex h-28 flex-col justify-end border-b border-slate-300 print:h-20">
            <span className={`text-sm font-extrabold ${w.n ? 'text-slate-900' : 'text-slate-400'}`}>{w.n}</span>
            {w.n > 0 && <span className="mx-auto w-full max-w-7 rounded-t" style={{ height: `${(w.n / top) * 78}%`, background: BLUE }} />}
          </div>
          <span className={`mt-1 block text-[11px] font-bold leading-tight ${i === weeks.length - 1 ? 'text-slate-900' : 'text-slate-500'}`}>{i === weeks.length - 1 ? 'Now' : day(w.from)}</span>
        </div>
      ))}
    </div>
  )
}

const MOST = 8 // chapters shown one by one
function Chapters({ chapters }: { chapters: Report['chapters'] }) {
  if (!chapters.length) return <p className="font-semibold text-slate-500">No chapter started yet.</p>
  return (
    <div className="space-y-2">
      {chapters.slice(0, MOST).map((c) => (
        <div key={c.title} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 sm:grid-cols-[minmax(0,13rem)_1fr_auto] print:grid-cols-[13rem_1fr_auto]">
          <span className="truncate text-sm font-bold text-slate-700">{c.emoji} {c.title}</span>
          <span className="order-last col-span-2 h-2.5 overflow-hidden rounded-full bg-slate-200 sm:order-none sm:col-span-1 print:order-none print:col-span-1"><span className="block h-full rounded-full" style={{ width: `${(c.done / c.of) * 100}%`, background: BLUE }} /></span>
          <span className="w-16 text-right text-sm font-extrabold tabular-nums text-slate-900">{c.done} / {c.of}{c.done === c.of ? ' ✓' : ''}</span>
        </div>
      ))}
      {chapters.length > MOST && <p className="text-sm font-semibold text-slate-500">and {chapters.length - MOST} more chapters</p>}
    </div>
  )
}

function Code({ code }: { code: Report['code'] }) {
  if (!code.of) return <p className="font-semibold text-slate-500">No code mission finished yet.</p>
  const parts = [
    { n: code.alone.length, color: '#1baf7a', label: 'Did it alone' },
    { n: code.help.length, color: '#eda100', label: "Used Volt's help" },
    { n: code.pasted.length, color: '#e34948', label: 'Pasted code' },
  ]
  return (
    <>
      <div className="flex h-4 gap-0.5 overflow-hidden rounded" aria-hidden="true">{parts.map((p) => p.n > 0 && <span key={p.label} title={`${p.label}: ${p.n}`} style={{ flex: p.n, background: p.color }} />)}</div>
      <ul className="mt-3 space-y-1">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2 text-sm font-bold text-slate-700"><span className="h-3 w-3 rounded-sm" style={{ background: p.color }} />{p.label}<span className="ml-auto font-extrabold text-slate-900">{p.n}</span></li>
        ))}
      </ul>
    </>
  )
}

function Points({ title, icon, look, points, none }: { title: string; icon: string; look: string; points: Point[]; none: string }) {
  return (
    <section className={`rounded-2xl border p-4 print:p-3 ${look}`}>
      <Head>{icon} {title}</Head>
      {points.length ? (
        <ul className="space-y-2">{points.map((p) => <li key={p.title}><p className="font-extrabold leading-snug text-slate-900">{p.title}</p><p className="text-sm font-semibold text-slate-700">{p.why}</p></li>)}</ul>
      ) : (
        <p className="text-sm font-semibold text-slate-600">{none}</p>
      )}
    </section>
  )
}

type PageProps = { student: Student; place: ReportPlace; report: Report; now: number; note: string; onNote?: (v: string) => void }
function Page({ student, place, report: r, now, note, onNote }: PageProps) {
  return (
    <article className="space-y-3 bg-slate-50 text-slate-800 [print-color-adjust:exact] print:space-y-2 print:bg-white">
      <header className="rounded-2xl bg-gradient-to-br from-[#0b1c44] via-[#123a7a] to-[#0369a1] p-4 text-white sm:p-5 print:p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-white/20 pb-3">
          <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#fde047" /><path d="M23 5L10 22H18L15 35L30 16H21Z" fill="#0b1c44" /></svg>
          <div className="mr-auto"><p className="text-2xl font-extrabold leading-none">Circuit Kids</p><p className="mt-1 text-sm font-bold text-sky-100">Student report · {new Date(now).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
          <div className="flex items-center gap-2"><span className="text-right text-sm font-bold text-sky-50">{place.school}</span>{place.logo && <img src={place.logo} alt="" className="h-10 w-10 rounded-lg bg-white object-contain" />}</div>
        </div>
        <div className="mt-4 flex items-center gap-4 print:mt-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-4xl">{student.avatar}</span>
              <div className="min-w-0"><h2 className="text-2xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-3xl">{student.username}</h2><p className="text-sm font-bold text-sky-100">{[place.className, student.grade].filter(Boolean).join(' · ')}</p></div>
            </div>
          </div>
          <Ring percent={r.percent} />
        </div>
        <p className="mt-3 text-base font-bold leading-snug">{r.summary}</p>
        <p className="mt-1 text-sm font-semibold text-sky-100">{r.doneOfAll} of {r.ofAll} open missions and lessons are done · last played {when(student.last_seen_at, now)}</p>
      </header>

      <div className={`grid grid-cols-2 gap-3 print:gap-2 ${r.book ? 'sm:grid-cols-5 print:grid-cols-5' : 'sm:grid-cols-4 print:grid-cols-4'}`}>
        <Tile n={r.missions} label="Missions done" />
        <Tile n={r.lessons} label="Lessons done" />
        <Tile n={r.badges.length} label="Badges" note={r.badges.length ? r.badges.slice(-5).map((b) => b.emoji).join(' ') : undefined} />
        <Tile n={r.days} label="Active days" note="days with work finished" />
        {r.book && <Tile last n={<>{r.book.stars}<span className="text-lg text-slate-500"> / {r.book.of}</span></>} label="School book stars" note={`${r.book.chapters} ${r.book.chapters === 1 ? 'chapter' : 'chapters'} played`} />}
      </div>

      <div className="grid gap-3 sm:grid-cols-[3fr_2fr] print:grid-cols-[3fr_2fr] print:gap-2">
        <section className={box}><Head>Finished each week</Head><Weeks weeks={r.weeks} />{r.undated > 0 && <p className="mt-2 text-xs font-semibold text-slate-500">{r.undated} older ones have no date.</p>}</section>
        <section className={box}><Head>Writing code</Head><Code code={r.code} /></section>
      </div>

      <section className={box}><Head>Chapters</Head><Chapters chapters={r.chapters} /></section>

      <div className="grid gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
        <Points title="Going well" icon="🌟" look="bg-emerald-50 border-emerald-200" points={r.well} none="Not enough work yet to say." />
        <Points title="Needs help" icon="🤝" look="bg-amber-50 border-amber-200" points={r.needs} none="Nothing stands out right now." />
      </div>

      <section className="flex flex-wrap items-center gap-x-3 rounded-2xl border border-sky-200 bg-sky-100 p-4 print:p-3">
        <span className="font-extrabold text-sky-900">➜ Next step</span>
        <span className="font-bold text-slate-900">{r.next ? `${r.next.kind === 'mission' ? 'Mission' : 'Lesson'}: ${r.next.title}` : 'Everything that is open is done. Open something new!'}</span>
      </section>

      {onNote ? (
        <label className={`block ${box}`}>
          <span className="block text-base font-extrabold text-slate-900">✏️ Teacher's note</span>
          <span className="block text-sm font-semibold text-slate-500">It is printed on the report. It is not saved: print before you close this page.</span>
          <textarea value={note} onChange={(e) => onNote(e.target.value)} maxLength={300} rows={2} placeholder="For example: Very careful with wires. Please practise at home." className="mt-2 w-full rounded-xl border-2 border-slate-200 p-3 font-semibold text-slate-800 outline-none focus:border-sky-400" />
        </label>
      ) : (
        note.trim() && <section className={box}><Head>✏️ Teacher's note</Head><p className="whitespace-pre-wrap font-semibold [overflow-wrap:anywhere]">{note}</p></section>
      )}
    </article>
  )
}

export function StudentReport({ onAll, ...page }: Omit<PageProps, 'note' | 'onNote'> & { onAll: () => void }) {
  const [note, setNote] = useState('')
  return (
    <>
      <Page {...page} note={note} onNote={setNote} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => window.print()} className={btnMain}>🖨️ Print or save as PDF</button>
        <button onClick={onAll} className={btnSoft}>🔎 Every mission, code and builds</button>
      </div>
      {/* the sheet for the printer: only this is printed (see index.css) */}
      {createPortal(<div className="print-sheet report-sheet hidden print:block"><Page {...page} note={note} /></div>, document.body)}
    </>
  )
}
