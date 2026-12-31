import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PHONE, canUse } from '../access'
import { useAccess } from '../openSteps'
import { endLink, openLink, usePhoneLink } from '../phoneLink'
import { qr } from '../qr'
import { ring } from '../sound'

// 📱 Under the phone on the screen: "Use my real phone" → a QR code and a code to type.

// while testing on this computer, a phone can't open "localhost": VITE_PHONE_SITE gives this computer's address
const SITE = (import.meta.env.VITE_PHONE_SITE as string | undefined) || location.origin

function QrPicture({ text }: { text: string }) {
  const grid = qr(text)
  const n = grid.length
  const d = grid.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x + 4} ${y + 4}h1v1h-1z`] : []))).join('')
  return (
    <svg role="img" aria-label="QR code for your phone" viewBox={`0 0 ${n + 8} ${n + 8}`} className="mx-auto w-56 rounded-xl bg-white" shapeRendering="crispEdges">
      <path d={d} fill="#000" />
    </svg>
  )
}

// 💻 + 📱 the idea in one look: a finger presses the switch on the phone, a signal travels, the light on the laptop goes on
function TwoDevices() {
  return (
    <svg viewBox="0 0 300 118" role="img" aria-label="You press a switch on your phone, and the light on the other screen turns on" className="two-devices mx-auto mt-2 w-full max-w-xs">
      <rect x="14" y="10" width="138" height="82" rx="8" fill="#334155" />
      <rect x="21" y="17" width="124" height="68" rx="3" fill="#e0f2fe" />
      <path d="M2 94h162l-8 10H10z" fill="#94a3b8" />
      <rect x="32" y="50" width="40" height="24" rx="3" fill="#1e293b" />
      <text x="52" y="65" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">ESP32</text>
      <path d="M72 56h38v-6M72 68h46V50" fill="none" stroke="#64748b" strokeWidth="2" />
      <circle className="td-on" cx="114" cy="36" r="17" fill="#fde047" opacity=".6" />
      <path d="M106 50V36a8 8 0 0 1 16 0v14z" fill="#fca5a5" />
      <path className="td-on" d="M106 50V36a8 8 0 0 1 16 0v14z" fill="#ef4444" />
      <path className="td-wave" d="M222 50H172" stroke="#6366f1" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 9" />
      <rect x="230" y="8" width="54" height="98" rx="9" fill="#334155" />
      <rect x="235" y="17" width="44" height="78" rx="3" fill="#fff" />
      <text x="257" y="36" textAnchor="middle" fontSize="9" fontWeight="800" fill="#475569">Light</text>
      <rect x="243" y="46" width="28" height="15" rx="7.5" fill="#cbd5e1" />
      <rect className="td-on" x="243" y="46" width="28" height="15" rx="7.5" fill="#22c55e" />
      <circle className="td-knob" cx="250.5" cy="53.5" r="6" fill="#fff" stroke="#94a3b8" />
      <text className="td-finger" x="250" y="80" fontSize="20">👆</text>
    </svg>
  )
}

export default function RealPhone() {
  const { status, code, phoneOn } = usePhoneLink()
  const mayUse = canUse(useAccess(), PHONE) // 🔑 only where the owner ticked it; nobody else sees the button
  const [open, setOpen] = useState(false)
  const was = useRef(phoneOn)
  useEffect(() => {
    if (phoneOn && !was.current) ring()
    was.current = phoneOn
  }, [phoneOn])
  const show = open && !phoneOn // the phone is in: the board is free again

  if (!mayUse) return null

  const start = () => {
    setOpen(true)
    if (status === 'off' || status === 'busy') openLink()
  }
  const end = () => {
    setOpen(false)
    endLink()
  }

  return (
    <div className="mt-1.5">
      {phoneOn ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-green-100 px-3 py-2 text-xs font-extrabold text-green-800">
          <span>✅ Your phone is connected</span>
          <button onClick={end} className="rounded-full bg-white px-2 py-1 text-slate-600 shadow hover:bg-rose-50">
            Disconnect
          </button>
        </div>
      ) : (
        <button onClick={start} className="w-full rounded-2xl bg-indigo-500 px-3 py-2 text-sm font-extrabold text-white shadow hover:bg-indigo-600">
          📱 Use my real phone
          <span className="block text-xs">💻 + 📱 You need 2 devices</span>
        </button>
      )}
      {show &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex overflow-y-auto bg-slate-900/60 p-4" onClick={() => setOpen(false)}>
            <div role="dialog" aria-modal="true" aria-labelledby="real-phone" onClick={(e) => e.stopPropagation()} className="m-auto w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl">
              <h2 id="real-phone" className="text-2xl font-extrabold text-indigo-700">
                💻 + 📱 You need 2 devices
              </h2>
              <TwoDevices />
              <ol className="mt-2 space-y-1 text-left text-base font-bold text-slate-700">
                <li>1️⃣ Keep this lesson open on this screen.</li>
                <li>2️⃣ Take another phone. Scan the picture below with its camera. A website opens.</li>
                <li>3️⃣ The website asks for a number. Type the 6 numbers from below.</li>
                <li>4️⃣ Press ▶ Start here. Then press the buttons on the phone.</li>
              </ol>
              {status === 'ready' ? (
                <>
                  {/* the number is not in the picture: the website asks for it */}
                  <QrPicture text={`${SITE}/phone`} />
                  <p className="text-sm font-bold text-slate-600">
                    No camera? On the phone, open <b className="break-all text-slate-800">{SITE.replace(/^https?:\/\//, '')}/phone</b>
                  </p>
                  <p className="mt-3 text-base font-extrabold text-slate-700">Type this number on the phone:
                  </p>
                  <p data-code={code} className="mt-1 text-4xl font-extrabold tracking-widest text-slate-900">
                    {code.slice(0, 3)} {code.slice(3)}
                  </p>
                  <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">Only 1 device? Close this, and use the phone drawn on this screen.</p>
                  <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-800">
                    🌐 Your phone connects through the internet. A real ESP32 uses its own WiFi or Bluetooth.
                  </p>
                </>
              ) : (
                <p className="my-10 text-lg font-extrabold text-slate-600">
                  {status === 'again' ? '🌐 No connection. Trying again…' : status === 'busy' ? 'Too many tries. Wait 10 minutes, then try again.' : 'Making your code…'}
                </p>
              )}
              <div className="mt-4 flex justify-center gap-2">
                <button onClick={end} className="rounded-full bg-slate-100 px-4 py-2 font-extrabold text-slate-600 hover:bg-slate-200">
                  Cancel
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
