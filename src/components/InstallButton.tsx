import { useState } from 'react'
import { install, isApple, useInstall } from '../installApp'

// 📲 on Home: only where the app can be installed, and not inside the app itself
export default function InstallButton() {
  const { ask, installed } = useInstall()
  const [steps, setSteps] = useState(false)
  if (installed || (!ask && !isApple)) return null
  return (
    <>
      <button
        onClick={() => (ask ? void install() : setSteps(true))}
        className="mt-6 rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow-lg transition hover:bg-green-400 active:scale-95"
      >
        📲 Install app
      </button>
      {steps && <AppleSteps onClose={() => setSteps(false)} />}
    </>
  )
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2" />
  </svg>
)
const AddIcon = () => (
  <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M12 8v8M8 12h8" />
  </svg>
)

function AppleSteps({ onClose }: { onClose: () => void }) {
  const steps = [
    { icon: <ShareIcon />, text: 'Tap the Share button of your browser' },
    { icon: <AddIcon />, text: 'Tap "Add to Home Screen"' },
    { icon: <img src="/app/apple-touch-icon.png" alt="" className="h-10 w-10 rounded-lg" />, text: 'Tap Add. Then open Circuit Kids and log in' },
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={onClose}>
      <div role="dialog" aria-label="Install app" className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-center text-2xl font-extrabold text-sky-700">📲 Install app</h2>
        <ol className="mt-4 flex flex-col gap-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-sky-100 p-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white">{s.icon}</span>
              <span className="text-base font-extrabold text-slate-700">
                {i + 1}. {s.text}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-center text-sm font-bold text-slate-500">Log in here first, so your stars are saved.</p>
        <button onClick={onClose} className="mt-4 w-full rounded-full bg-green-500 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400">
          OK
        </button>
      </div>
    </div>
  )
}
