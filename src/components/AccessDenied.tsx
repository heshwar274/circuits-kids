import { useEffect, useRef } from 'react'
import { DENIED } from '../access'
import { useDenied } from '../accessGate'
import { useAuth } from '../auth'

// 🔒 a tap on something the owner has not opened
export default function AccessDenied() {
  const { message, close } = useDenied()
  const inClass = useAuth((s) => !!s.account?.class)
  const guest = useAuth((s) => s.status !== 'in')
  const ok = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!message) return
    ok.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [message, close])
  if (!message) return null
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 p-4" onClick={close}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="denied-text" className="w-full max-w-sm rounded-3xl border-4 border-white bg-white p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <p className="text-6xl">🔒</p>
        <p id="denied-text" className="mt-3 text-2xl font-extrabold text-slate-800">
          {message}
        </p>
        {message === DENIED && !inClass && <p className="mt-2 font-bold text-slate-600">{guest ? 'Do you have a code? Log in or make an account, and type it there.' : 'Do you have a code? Type it in ⚙️ My account.'}</p>}
        <button ref={ok} onClick={close} className="mt-5 rounded-full bg-sky-600 px-8 py-2 text-lg font-extrabold text-white shadow hover:bg-sky-500">
          OK
        </button>
      </div>
    </div>
  )
}
