import { useState } from 'react'
import { FREE, NEW_THINGS, PHONE, UNO, bookKey, canUse, courseCap, courseKey } from '../access'
import type { Access } from '../access'
import { accessText } from '../accessText'
import { chapterItems } from '../badges'
import { COURSES } from '../course'
import { allAccess, allBook, allCourses } from '../openSteps'
import { CHAPTERS } from '../path'
import { BOOKS } from '../schoolBooks'
import { btnMain, btnSoft, Message, Popup } from './staff'

// ======================================================================
// 🔑 The owner ticks what is open: for a code, for people without a code, or for a school.
// ======================================================================

type Item = { key: string; label: string }

function Group({ title, items, on, set }: { title: string; items: Item[]; on: Set<string>; set: (keys: string[], open: boolean) => void }) {
  const [unfolded, setUnfolded] = useState(false)
  const count = items.filter((i) => on.has(i.key)).length
  return (
    <div className="rounded-xl ring-1 ring-slate-200">
      <div className="flex items-center gap-3 p-3">
        <input
          type="checkbox"
          aria-label={title}
          checked={count === items.length}
          ref={(el) => {
            if (el) el.indeterminate = count > 0 && count < items.length
          }}
          onChange={() => set(items.map((i) => i.key), count < items.length)}
          className="h-5 w-5 shrink-0 accent-sky-600"
        />
        <button type="button" onClick={() => setUnfolded(!unfolded)} aria-expanded={unfolded} className="flex flex-1 items-center gap-2 text-left">
          <span className="mr-auto font-extrabold text-slate-800">{title}</span>
          <span className="whitespace-nowrap text-sm font-bold text-slate-500">
            {count} / {items.length} {unfolded ? '▲' : '▼'}
          </span>
        </button>
      </div>
      {unfolded && (
        <div className="grid gap-x-4 border-t border-slate-100 px-3 py-2 sm:grid-cols-2">
          {items.map((i) => (
            <label key={i.key} className="flex cursor-pointer items-center gap-2 py-1 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={on.has(i.key)} onChange={(e) => set([i.key], e.target.checked)} className="h-4 w-4 shrink-0 accent-sky-600" />
              {i.label}
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

const Heading = ({ children }: { children: string }) => <h3 className="pb-1 pt-3 font-extrabold text-slate-800">{children}</h3>

// the ticks themselves (also inside the form for a new school)
export function AccessFields({ value, onChange, name }: { value: Access; onChange: (a: Access) => void; name: string }) {
  const on = new Set(value ?? [])
  const set = (keys: string[], open: boolean) => {
    const next = new Set(on)
    for (const k of keys) if (open) next.add(k)
      else next.delete(k)
    onChange([...next])
  }
  const setWeek = (grade: number, week: number) => onChange([...[...on].filter((k) => !k.startsWith(`course:${grade}:`)), ...(week ? [courseKey(grade, week)] : [])])
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { all: true, label: '✅ Everything', about: 'Also what is added later. But not 📖 My school book, 🤖 My Arduino course, 📱 the real phone and 🆕 new things: these open only where you tick them.' },
          { all: false, label: '☑️ Only what I tick', about: 'The rest shows its name with a 🔒.' },
        ].map((o) => (
          <label key={o.label} className={`flex cursor-pointer items-start gap-2 rounded-xl bg-white p-3 ring-2 ${(value === null) === o.all ? 'ring-sky-500' : 'ring-slate-200'}`}>
            <input type="radio" name={name} checked={(value === null) === o.all} onChange={() => onChange(o.all ? null : allAccess())} className="mt-1 accent-sky-600" />
            <span>
              <span className="block font-extrabold text-slate-800">{o.label}</span>
              <span className="block text-sm font-semibold text-slate-500">{o.about}</span>
            </span>
          </label>
        ))}
      </div>
      {value !== null && (
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-sm font-bold text-slate-600">{accessText(value)}</span>
            <button type="button" onClick={() => onChange(allAccess())} className={btnSoft}>
              Tick all
            </button>
            <button type="button" onClick={() => onChange([])} className={btnSoft}>
              Untick all
            </button>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-xl p-3 ring-1 ring-slate-200">
            {[
              [FREE, '🎨 Free Build'],
              [UNO, '🔌 Upload to a real Arduino'],
              [PHONE, '📱 Real phone controls the ESP32 (new)'],
            ].map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 font-extrabold text-slate-800">
                <input type="checkbox" checked={canUse(value, key)} onChange={(e) => set([key], e.target.checked)} className="h-5 w-5 accent-sky-600" />
                {label}
              </label>
            ))}
          </div>
          <Heading>🆕 New things (locked for everybody until you tick them)</Heading>
          <div className="grid gap-2 sm:grid-cols-2">
            {(['students', 'teachers'] as const).map((who) => (
              <div key={who} className="space-y-2 rounded-xl p-3 ring-1 ring-slate-200">
                <p className="text-sm font-extrabold text-slate-600">{who === 'students' ? '👧 For students' : '👩‍🏫 For all teachers of a school (or tick them for one teacher: 🏫 Schools & teachers → 👁️)'}</p>
                {NEW_THINGS.filter((x) => x.for === who).map((x) => (
                  <label key={x.key} className="flex cursor-pointer items-start gap-2">
                    <input type="checkbox" checked={on.has(x.key)} onChange={(e) => set([x.key], e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-sky-600" />
                    <span>
                      <span className="block font-extrabold text-slate-800">{x.emoji} {x.name}</span>
                      <span className="block text-sm font-semibold text-slate-500">{x.about}</span>
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </div>
          <Heading>📚 Lessons</Heading>
          {CHAPTERS.map((ch, i) =>
            ch.grade ? null : <Group key={ch.from} title={`${ch.emoji} ${ch.title}`} items={chapterItems(i).map((p) => ({ key: p.id, label: `${p.kind === 'lesson' ? '📘' : '🔧'} ${p.title}` }))} on={on} set={set} />,
          )}
          <Heading>🤖 My Arduino course (new)</Heading>
          <p className="text-sm font-semibold text-slate-500">In a class, the teacher then opens it week by week on the class card.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onChange([...[...on].filter((k) => !k.startsWith('course:')), ...allCourses()])} className={btnSoft}>Open all five courses</button>
            <button type="button" onClick={() => onChange([...on].filter((k) => !k.startsWith('course:')))} className={btnSoft}>Lock all</button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {COURSES.map((c) => (
              <label key={c.grade} className="flex items-center gap-2 rounded-xl p-3 font-extrabold text-slate-800 ring-1 ring-slate-200">
                <span className="mr-auto">Class {c.grade}</span>
                <select value={Math.min(courseCap(value, c.grade), c.weeks.length)} onChange={(e) => setWeek(c.grade, Number(e.target.value))} className="rounded-lg border-2 border-slate-200 bg-white px-2 py-1 font-bold">
                  <option value={0}>🔒 Locked</option>
                  {c.weeks.map((w) => (
                    <option key={w.no} value={w.no}>
                      {w.no === c.weeks.length ? 'All weeks' : w.no === 1 ? 'Week 1' : `Weeks 1 to ${w.no}`}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <Heading>📖 My school book (new, for people who test it)</Heading>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => set(allBook(), true)} className={btnSoft}>Tick the whole book</button>
            <button type="button" onClick={() => set(allBook(), false)} className={btnSoft}>Untick the book</button>
          </div>
          {BOOKS.map((b) => (
            <Group key={b.grade} title={`Class ${b.grade}`} items={b.chapters.map((c) => ({ key: bookKey(b.grade, c.no), label: `${c.emoji} ${c.no}. ${c.title}` }))} on={on} set={set} />
          ))}
        </div>
      )}
    </div>
  )
}

// change what is open, in a popup
export function AccessPopup({ title, about, access, save, onClose }: { title: string; about: string; access: Access; save: (a: Access) => Promise<string | null>; onClose: () => void }) {
  const [value, setValue] = useState(access)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <Popup title={title} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">{about}</p>
      <AccessFields value={value} onChange={setValue} name="access-popup" />
      {error && (
        <div className="mt-3">
          <Message kind="error">{error}</Message>
        </div>
      )}
      <div className="sticky bottom-0 mt-3 flex gap-2 bg-white py-2">
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            const err = await save(value)
            setBusy(false)
            if (err) setError(err)
            else onClose()
          }}
          className={btnMain}
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button onClick={onClose} className={btnSoft}>
          Cancel
        </button>
      </div>
    </Popup>
  )
}
