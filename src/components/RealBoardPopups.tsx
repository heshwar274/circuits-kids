import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useUno } from '../real/uno'
import { useCircuit } from '../store'
import type { PartType } from '../store'

// ======================================================================
// ⚠️ The messages before ⬆ Upload (what to do and not to do) and with ⏹ Stop Arduino.
// ======================================================================

function Popup({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => box.current?.showModal(), [])
  return (
    <dialog
      ref={box}
      onClose={onClose} // also with the Esc key
      aria-labelledby="real-popup"
      className="m-auto max-h-[92vh] w-[min(28rem,92vw)] overflow-y-auto rounded-3xl border-4 border-sky-300 bg-white p-4 text-sm font-bold text-slate-700 shadow-2xl backdrop:bg-slate-900/60"
    >
      <h2 id="real-popup" className="mb-2 text-lg font-extrabold text-slate-900">
        {title}
      </h2>
      {children}
    </dialog>
  )
}

const big = 'rounded-full px-5 py-2 font-extrabold text-white shadow transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'

// only the tips for the parts in this circuit
function tips(has: (...types: PartType[]) => boolean) {
  const dos = [
    'Pull out the USB cable before you change any wire. Plug it in again after that.',
    'Check that every real wire is the same as on the screen.',
    has('led') && 'Give every LED its own resistor. The long leg goes to the + side.',
    has('temp', 'distance', 'pir', 'sound', 'soil', 'dht', 'flame', 'rain', 'gas', 'touch', 'line', 'irsensor', 'reed', 'tilt', 'hall', 'joystick', 'probes') &&
      'Read the pin names printed on your sensor. They may be in a different order from the picture.',
  ]
  const donts = [
    'Never join 5V straight to GND.',
    'Don’t put wires in pins 0 and 1. The upload needs them.',
    has('motor', 'pump', 'emagnet') && 'Never join a motor, pump or electromagnet straight to a pin. Use the transistor or relay.',
    'Never use electricity from the wall socket in a circuit.',
    'Don’t pull out the cable while the code is being sent.',
  ]
  return { dos: dos.filter((x) => typeof x === 'string'), donts: donts.filter((x) => typeof x === 'string') }
}

export function BeforeUpload({ canSend, onOk, onClose }: { canSend: boolean; onOk: () => void; onClose: () => void }) {
  const parts = useCircuit((s) => s.parts)
  const { dos, donts } = tips((...types) => parts.some((p) => types.includes(p.type)))
  return (
    <Popup title="⚠️ Check before you upload" onClose={onClose}>
      <div className="rounded-2xl bg-emerald-50 p-3">
        <h3 className="mb-1 font-extrabold text-emerald-800">✅ Do</h3>
        <ul className="list-disc space-y-1 pl-5">
          {dos.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div className="mt-2 rounded-2xl bg-rose-50 p-3">
        <h3 className="mb-1 font-extrabold text-rose-800">❌ Don’t</h3>
        <ul className="list-disc space-y-1 pl-5">
          {donts.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <p className="mt-2 rounded-2xl bg-amber-50 p-3 text-amber-900">🔥 Something hot, or a bad smell? Pull out the USB cable straight away and tell a grown-up.</p>
      <div className="mt-3 flex justify-end gap-2">
        <button onClick={onClose} className="rounded-full bg-slate-200 px-4 py-2 font-extrabold text-slate-700 hover:bg-slate-300">
          Not yet
        </button>
        <button autoFocus onClick={onOk} disabled={!canSend} className={`${big} bg-sky-600 hover:bg-sky-500`}>
          OK, Upload
        </button>
      </div>
    </Popup>
  )
}

// shown while the board is being stopped (stopping does not wait for OK)
export function AfterStop({ onClose }: { onClose: () => void }) {
  const { busy, note, sent } = useUno()
  const failed = !busy && !!note && !note.good
  return (
    <Popup title={busy ? '⏹ Stopping your Arduino…' : failed ? '⚠️ Your Arduino did not stop' : '⏹ Your Arduino is stopped'} onClose={onClose}>
      {failed ? (
        <p className="rounded-2xl bg-rose-50 p-3 text-rose-800">Pull out the USB cable to stop it. {note.text}</p>
      ) : (
        <ul className="list-disc space-y-1 rounded-2xl bg-sky-50 p-3 pl-8">
          <li>All its pins are switched off.</li>
          <li>The 5V pin still has power. Pull out the USB cable before you change any wire.</li>
          <li>{sent ? 'To run your code again, press ▶ Start Arduino.' : 'To run your code, press ⬆ Upload.'}</li>
        </ul>
      )}
      <div className="mt-3 flex justify-end">
        <button autoFocus onClick={onClose} disabled={!!busy} className={`${big} bg-sky-600 hover:bg-sky-500`}>
          OK
        </button>
      </div>
    </Popup>
  )
}
