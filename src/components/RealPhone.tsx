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
        </button>
      )}
      {show &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4" onClick={() => setOpen(false)}>
            <div role="dialog" aria-modal="true" aria-labelledby="real-phone" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl">
              <h2 id="real-phone" className="text-2xl font-extrabold text-indigo-700">
                📱 Use your real phone
              </h2>
              {status === 'ready' ? (
                <>
                  <p className="mt-2 text-base font-bold text-slate-700">Point your phone's camera at this picture.</p>
                  <QrPicture text={`${SITE}/phone#${code}`} />
                  <p className="text-sm font-bold text-slate-600">
                    Or open <b className="break-all text-slate-800">{SITE.replace(/^https?:\/\//, '')}/phone</b> and type:
                  </p>
                  <p data-code={code} className="mt-1 text-4xl font-extrabold tracking-widest text-slate-900">
                    {code.slice(0, 3)} {code.slice(3)}
                  </p>
                  <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-800">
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
