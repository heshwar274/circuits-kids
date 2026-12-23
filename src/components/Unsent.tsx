import { useEffect, useState } from 'react'
import { useAuth } from '../auth'

const starsText = (n: number) => (n === 0 ? 'Your work is' : n === 1 ? '1 star is' : `${n} stars are`)

// 📶 on Home: stars or work made without internet, not sent yet. It waits a moment first (often the
// sending is already on its way), and stays while the app tries again, so it doesn't blink.
export function UnsentNote() {
  const syncing = useAuth((s) => s.syncing)
  const stars = useAuth((s) => s.unsentStars)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (syncing === 'saving') return
    const timer = setTimeout(() => setShown(syncing === 'waiting'), syncing === 'waiting' ? 1500 : 0)
    return () => clearTimeout(timer)
  }, [syncing])
  if (!shown || syncing === 'saved') return null
  return (
    <p role="status" className="mt-2 max-w-md rounded-2xl bg-amber-100 px-5 py-3 text-center text-base font-extrabold text-amber-800 shadow">
      📶 {starsText(stars)} waiting on this device. Connect to the internet to send {stars === 1 ? 'it' : stars ? 'them' : 'it'}!
    </p>
  )
}

// 🚪 log out: first try to send everything; still something left? Then ask.
export function LogoutButton({ onLogout }: { onLogout: () => void }) {
  const send = useAuth((s) => s.sendBeforeLogout)
  const stars = useAuth((s) => s.unsentStars)
  const [step, setStep] = useState<'' | 'sending' | 'ask'>('')
  const tryLogout = async () => {
    setStep('sending')
    if (await send()) onLogout()
    else setStep('ask')
  }
  return (
    <>
      <button onClick={() => void tryLogout()} disabled={step === 'sending'} className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
        {step === 'sending' ? '☁️ Saving…' : '🚪 Log out'}
      </button>
      {step === 'ask' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={() => setStep('')}>
          <div role="dialog" aria-label="Not sent yet" className="w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-5xl">📶</p>
            <h2 className="mt-2 text-2xl font-extrabold text-sky-700">Wait! Not sent yet</h2>
            <p className="mt-3 text-base font-bold text-slate-700">
              {starsText(stars)} only on this device. Connect to the internet first, then log out.
            </p>
            <p className="mt-2 text-sm font-bold text-slate-500">If you log out now, log in again on this same device to send {stars > 1 ? 'them' : 'it'}.</p>
            <button onClick={() => setStep('')} className="mt-4 w-full rounded-full bg-green-500 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400">
              Stay logged in
            </button>
            <button onClick={onLogout} className="mt-3 w-full rounded-full bg-slate-100 py-2 font-extrabold text-slate-600 hover:bg-slate-200">
              Log out anyway
            </button>
          </div>
        </div>
      )}
    </>
  )
}
