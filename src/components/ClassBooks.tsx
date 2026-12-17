import { useState } from 'react'
import type { StaffClass } from '../cloud'
import { BOOKS, bookSteps } from '../schoolBooks'
import { Message, Popup, btnMain, btnSoft } from './staff'

// ======================================================================
// 📖 A student sees only the school book of the class they study in.
// Here the teacher opens other books too, for one class (a Class 8 book for Class 7 students).
// ======================================================================

type ClassBooksProps = {
  cls: StaffClass
  save: (books: number[], steps: string[]) => Promise<string | null> // steps: missions to open with the new books
  onClose: () => void
}

export function ClassBooks({ cls, save, onClose }: ClassBooksProps) {
  const [on, setOn] = useState<number[]>(cls.books)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    const opened = BOOKS.filter((b) => on.includes(b.grade) && !cls.books.includes(b.grade))
    const err = await save(on, [...new Set(opened.flatMap(bookSteps))])
    setBusy(false)
    if (err) setError(err)
    else onClose()
  }

  return (
    <Popup title={`📖 School books for ${cls.name}`} onClose={onClose}>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        Every student can always open the book of the class they study in, with all its missions. Tick a book to open it for <b>all</b> students of {cls.name} as well. Its ready missions open with it.
      </p>
      <div className="space-y-2">
        {BOOKS.map((b) => (
          <label key={b.grade} className="flex cursor-pointer items-center gap-3 rounded-xl p-3 ring-1 ring-slate-200">
            <input
              type="checkbox"
              checked={on.includes(b.grade)}
              onChange={(e) => setOn(e.target.checked ? [...on, b.grade].sort((x, y) => x - y) : on.filter((g) => g !== b.grade))}
              className="h-5 w-5 shrink-0 accent-sky-600"
            />
            <span>
              <span className="block font-extrabold text-slate-800">Class {b.grade}</span>
              <span className="block text-sm font-semibold text-slate-500">
                {b.board} · {b.book} · {b.chapters.length} chapters
              </span>
            </span>
          </label>
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-500">If you close a book again, its missions stay open for this class. Change those with 👁️ Lessons.</p>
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
