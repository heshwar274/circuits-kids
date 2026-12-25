import { useState } from 'react'
import { useAuth } from '../auth'
import { bookShown } from '../cloud'
import ClassPicker from './ClassPicker'

// 🎒 asked once after login, for accounts made before every player had to pick a class
export default function ClassQuestion() {
  const missing = useAuth((s) => s.status === 'in' && s.account?.grade === '')
  const book = useAuth((s) => bookShown(s.account, s.guestAccess))
  const [later, setLater] = useState(false)
  if (!missing || later) return null
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="class-question" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border-4 border-white bg-sky-50 p-5 shadow-2xl">
        <h2 id="class-question" className="text-center text-2xl font-extrabold text-sky-800">
          🎒 Which class do you study in?
        </h2>
        {book && <p className="text-center font-bold text-slate-600">Then 📖 My school book opens at your class.</p>}
        <ClassPicker />
        <button onClick={() => setLater(true)} className="w-full text-center text-sm font-extrabold text-sky-600 underline">
          Ask me later
        </button>
      </div>
    </div>
  )
}
