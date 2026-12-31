import { useState } from 'react'
import type { Access } from '../access'
import type { StaffClass } from '../cloud'
import { chapterItems } from '../badges'
import { accessSteps, isOpen, openSteps } from '../openSteps'
import { CHAPTERS, LESSON_PATH } from '../path'
import { Message, Popup, btnMain, btnSoft } from './staff'

// ======================================================================
// 👁️ The teacher picks which missions and lessons one class sees: a switch per chapter and per step.
// ======================================================================

export function ClassLessons({ cls, access, save, onClose }: { cls: StaffClass; access: Access; save: (visible: string[] | null) => Promise<string | null>; onClose: () => void }) {
  const allowed = accessSteps(access) // 🔑 what the owner opened for this school: the rest stays locked
  const may = (id: string) => isOpen(allowed, id)
  const [on, setOn] = useState(() => {
    const open = openSteps(cls.visible)
    return new Set(LESSON_PATH.filter((p) => isOpen(open, p.id) && may(p.id)).map((p) => p.id))
  })
  const [unfolded, setUnfolded] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (ids: string[], open: boolean) =>
    setOn((old) => {
      const next = new Set(old)
      for (const id of ids) if (open && may(id)) next.add(id)
      else next.delete(id)
      return next
    })

  const submit = async () => {
    setBusy(true)
    const list = LESSON_PATH.filter((p) => on.has(p.id)).map((p) => p.id)
    const err = await save(list.length === LESSON_PATH.length ? null : list)
    setBusy(false)
    if (err) setError(err)
    else onClose()
  }

  return (
    <Popup title={`👁️ Lessons for ${cls.name}`} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        Students of this class see only what you switch on. The weeks of 🤖 My Arduino course have their own switch on the class card. Stars they already have are kept.
        {access !== null && ' 🔒 Not opened for your school: please contact the admin.'}
      </p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="mr-auto font-extrabold text-slate-700">
          {on.size} of {LESSON_PATH.length} on
        </span>
        <button onClick={() => set(LESSON_PATH.map((p) => p.id), true)} className={btnSoft}>
          All on
        </button>
        <button onClick={() => setOn(new Set())} className={btnSoft}>
          All off
        </button>
      </div>

      <div className="space-y-2">
        {CHAPTERS.map((ch, ci) => {
          if (ch.course || ch.quick) return null // (the weeks of 🤖 My Arduino course have their own switch)
          const items = chapterItems(ci)
          const free = items.filter((p) => may(p.id)).length // how many the teacher may switch
          const count = items.filter((p) => on.has(p.id)).length
          const open = unfolded === ci
          return (
            <div key={ch.from} className="rounded-xl ring-1 ring-slate-200">
              <div className="flex items-center gap-3 p-3">
                <input
                  type="checkbox"
                  aria-label={ch.title}
                  checked={free > 0 && count === free}
                  disabled={!free}
                  ref={(el) => {
                    if (el) el.indeterminate = count > 0 && count < free
                  }}
                  onChange={() => set(items.map((p) => p.id), count < free)}
                  className="h-5 w-5 shrink-0 accent-sky-600"
                />
                <button onClick={() => setUnfolded(open ? null : ci)} aria-expanded={open} className="flex flex-1 items-center gap-2 text-left">
                  <span className="mr-auto font-extrabold text-slate-800">
                    {ch.emoji} {ch.title} {!free && '🔒'}
                  </span>
                  <span className="whitespace-nowrap text-sm font-bold text-slate-500">
                    {count} / {items.length} {open ? '▲' : '▼'}
                  </span>
                </button>
              </div>
              {open && (
                <div className="grid gap-x-4 border-t border-slate-100 px-3 py-2 sm:grid-cols-2">
                  {items.map((p) => (
                    <label key={p.id} className="flex cursor-pointer items-center gap-2 py-1 text-sm font-semibold text-slate-700">
                      <input type="checkbox" disabled={!may(p.id)} checked={on.has(p.id)} onChange={(e) => set([p.id], e.target.checked)} className="h-4 w-4 shrink-0 accent-sky-600" />
                      {!may(p.id) ? '🔒' : p.kind === 'lesson' ? '📘' : '🔧'} {p.title}
                    </label>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {error && (
        <div className="mt-3">
          <Message kind="error">{error}</Message>
        </div>
      )}
      <div className="sticky bottom-0 mt-3 flex gap-2 bg-white py-2">
        <button disabled={busy} onClick={() => void submit()} className={btnMain}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button onClick={onClose} className={btnSoft}>
          Cancel
        </button>
      </div>
    </Popup>
  )
}
