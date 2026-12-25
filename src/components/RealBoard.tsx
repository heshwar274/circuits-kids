import { useEffect, useRef, useState } from 'react'
import { DENIED, UNO, canUse } from '../access'
import { useAuth } from '../auth'
import { useAccess } from '../openSteps'
import type { BoardType } from '../board'
import { LIBRARIES } from '../libraries'
import { AfterStop, BeforeUpload } from './RealBoardPopups'
import { connect, readsSerial, sendToUno, startReading, startUno, stopReading, stopUno, uploadToUno, usesSerial, useUno } from '../real/uno'

// ======================================================================
// 🔌 The real Arduino in the code panel: the ⬆ Upload row, and the Serial tab
// (shared by typed code and blocks).
// ======================================================================

// why this code can't go to a real Uno (null = it can)
function onlyOnScreen(code: string, board: BoardType | null): string | null {
  if (board === 'esp32') return 'This circuit uses an ESP32. Only an Arduino Uno can be used for now.'
  const helper = LIBRARIES.find((l) => l.helper && l.headers.some((h) => code.includes(h)))
  return helper ? `This code uses ${helper.headers[0].replace('.h', '')}, which works only on the screen.` : null
}

function ConnectHelp() {
  return (
    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[11px]">
      <li>Is the cable pushed in at both ends? A light on the Arduino should be on.</li>
      <li>Some cables only charge. Try another USB cable.</li>
      <li>
        Uno copies may need the{' '}
        <a href="https://www.wch-ic.com/downloads/CH341SER_EXE.html" target="_blank" rel="noreferrer" className="underline">
          CH340 driver
        </a>{' '}
        on Windows. Ask a grown-up to install it.
      </li>
    </ul>
  )
}

type UploadProps = {
  board: BoardType | null // the board on the circuit
  code: string
  ready?: () => boolean // checks the code first; false = it has a mistake, so nothing is sent
  onMistake?: (line: number, msg: string) => void // the real tools found a mistake
  onReading: () => void // the board talks: open the Serial tab
}

export function RealUpload({ board, code, ready, onMistake, onReading }: UploadProps) {
  const uno = useUno()
  const [popup, setPopup] = useState<'upload' | 'stop' | null>(null)
  const guest = useAuth((s) => s.status !== 'in')
  const mayUpload = canUse(useAccess(), UNO) // 🔑 the owner decides
  // the code was changed: the old message is not about it any more
  useEffect(() => useUno.setState({ note: null }), [code])
  if (uno.can === 'no') return null
  const blocked = guest ? 'You are playing as a guest. To upload, press 🏠 Exit, go to the home page and tap 💾 Log in to save.' : !mayUpload ? DENIED : onlyOnScreen(code, board)
  const canPress = !!uno.board && !uno.board.wrong && !blocked && !uno.busy
  const pct = Math.round(uno.done * 100)
  const stopped = !!uno.sent?.stopped
  const doing = uno.busy === 'preparing' ? 'Preparing your code…' : uno.job === 'stop' ? 'Stopping…' : uno.job === 'start' ? `Starting ${pct}%` : uno.busy === 'sending' ? `Sending ${pct}%` : `Checking ${pct}%`

  // ⬆ Upload: the code is checked, then the do's and don'ts, and OK sends it
  const askFirst = () => {
    if (ready && !ready()) return useUno.setState({ note: { good: false, text: 'Fix the mistake in your code first. Nothing was sent.' } })
    setPopup('upload')
  }
  const upload = async () => {
    setPopup(null)
    const bad = await uploadToUno(code)
    if (bad?.line) onMistake?.(bad.line, bad.msg)
    else if (!bad && usesSerial(code)) onReading()
  }

  return (
    <div className="border-b-2 border-indigo-200 bg-white/70 px-2 py-1.5 text-xs font-bold text-slate-600">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={askFirst}
          disabled={!canPress}
          title={canPress ? 'Send this code to your real Arduino' : (blocked ?? 'Connect your Arduino first')}
          className="rounded-full bg-sky-600 px-3.5 py-1 font-extrabold text-white shadow transition enabled:hover:bg-sky-500 enabled:active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
        >
          ⬆ Upload
        </button>
        {uno.board && !uno.board.wrong && !uno.busy && (
          <button
            onClick={async () => {
              if (stopped) return (await startUno()) && onReading()
              setPopup('stop')
              await stopUno()
            }}
            title={stopped ? 'Run your last uploaded code on the real Arduino again' : 'Stop the real Arduino: its pins are switched off'}
            className={`rounded-full px-3 py-1 font-extrabold text-white shadow transition active:scale-95 ${stopped ? 'bg-green-700 hover:bg-green-600' : 'bg-rose-600 hover:bg-rose-500'}`}
          >
            {stopped ? '▶ Start Arduino' : '⏹ Stop Arduino'}
          </button>
        )}
        {uno.busy ? (
          <span className="flex min-w-40 flex-1 items-center gap-2" role="status">
            <span>{doing}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
              <span
                className={`block h-full rounded-full bg-sky-500 ${uno.busy === 'preparing' ? 'animate-pulse' : ''}`}
                style={{ width: uno.busy === 'preparing' ? '15%' : `${pct}%` }}
              />
            </span>
          </span>
        ) : uno.can === 'browser' ? (
          <span>To use a real Arduino, open Circuit Kids in Chrome or Edge on a computer.</span>
        ) : !uno.board ? (
          <>
            <span>No Arduino connected. Plug in its USB cable, then press</span>
            <button onClick={connect} className="rounded-full bg-emerald-600 px-3 py-1 font-extrabold text-white shadow hover:bg-emerald-500">
              🔌 Connect
            </button>
          </>
        ) : uno.board.wrong ? (
          <span className="text-amber-800">🟡 This is an {uno.board.name}. Only an Arduino Uno can be used for now.</span>
        ) : blocked ? (
          <span className="text-amber-800">🟡 {blocked}</span>
        ) : (
          <span className="text-emerald-700">🟢 {uno.board.name} connected</span>
        )}
      </div>
      {popup === 'upload' && <BeforeUpload canSend={canPress} onOk={upload} onClose={() => setPopup(null)} />}
      {popup === 'stop' && <AfterStop onClose={() => setPopup(null)} />}
      {uno.note && !uno.busy && (
        <div className={`mt-1.5 flex items-start gap-2 rounded-lg px-2 py-1 ${uno.note.good ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`} role="status">
          <div className="flex-1">
            {uno.note.good ? '✅' : '⚠️'} {uno.note.text}
            {uno.note.help && <ConnectHelp />}
          </div>
          <button onClick={() => useUno.setState({ note: null })} aria-label="Close this message" className="px-1 font-extrabold opacity-60 hover:opacity-100">
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

// ---------- the Serial tab ----------

function Say({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('')
  return (
    <form
      className="flex gap-1.5 border-t-2 border-slate-700 bg-slate-800 p-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!text) return
        onSend(text)
        setText('')
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={60}
        placeholder="Type a message to the board"
        aria-label="Message to the board"
        className="min-w-0 flex-1 rounded-full bg-slate-950 px-3 py-1 font-mono text-sm text-green-200 outline-none ring-sky-400 placeholder:text-slate-500 focus:ring-2"
      />
      <button className="rounded-full bg-sky-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-sky-500">Send</button>
    </form>
  )
}

type SerialProps = {
  screen: string[] // what the on-screen board printed
  running: boolean
  code: string
  startWord: string // the button that runs it on the screen
  printWord: string
  missed?: boolean // printed before Serial.begin
  fontSize?: number
  onSend?: (text: string) => void // a message to the on-screen board
}

export function SerialTab({ screen, running, code, startWord, printWord, missed = false, fontSize = 14, onSend }: SerialProps) {
  const uno = useUno()
  const stopped = !!uno.sent?.stopped
  const hasReal = !!uno.board || uno.lines.length > 0
  const real = hasReal && uno.show === 'real'
  const lines = real ? uno.lines : screen
  const box = useRef<HTMLDivElement>(null)
  const atEnd = useRef(true) // scrolled up to read something? then stay there
  useEffect(() => {
    if (atEnd.current && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [lines])

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-900">
      {hasReal && (
        <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-slate-700 px-2 py-1.5 text-xs font-extrabold">
          {(['screen', 'real'] as const).map((k) => (
            <button
              key={k}
              onClick={() => useUno.setState({ show: k })}
              className={`rounded-full px-2.5 py-1 ${uno.show === k ? 'bg-sky-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              {k === 'screen' ? '🖥️ On screen' : '🔌 My Arduino'}
            </button>
          ))}
          {real && uno.board && !uno.board.wrong && !stopped && (
            <span className="ml-auto flex gap-1.5">
              {uno.reading && (
                <button onClick={startReading} title="Start the Arduino's program again from the beginning" className="rounded-full bg-slate-700 px-2.5 py-1 text-slate-200 hover:bg-slate-600">
                  ↻ Restart
                </button>
              )}
              <button
                onClick={uno.reading ? stopReading : startReading}
                disabled={!!uno.busy}
                className={`rounded-full px-2.5 py-1 text-white disabled:opacity-40 ${uno.reading ? 'bg-rose-600 hover:bg-rose-500' : 'bg-green-700 hover:bg-green-600'}`}
              >
                {uno.reading ? '⏹ Stop reading' : '▶ Read'}
              </button>
            </span>
          )}
        </div>
      )}
      <div
        ref={box}
        onScroll={(e) => {
          const t = e.currentTarget
          atEnd.current = t.scrollHeight - t.scrollTop - t.clientHeight < 30
        }}
        className="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-green-300"
        style={{ fontSize }}
      >
        <p className="mb-2 font-sans text-xs font-bold text-slate-400">
          {real
            ? uno.reading
              ? 'Serial Monitor: what your real Arduino is sending now.'
              : stopped
                ? 'Your Arduino is stopped.'
                : 'Press ▶ Read to see what your real Arduino sends.'
            : `Serial Monitor: what your board prints with ${printWord}. ${running ? '' : `Press ${startWord} to run.`}`}
        </p>
        {missed && !real && <p className="mb-2 font-sans text-xs font-bold text-amber-300">Nothing shows up? Add Serial.begin(9600); inside setup().</p>}
        {lines.length === 0 ? (
          <p className="text-slate-500">(nothing printed yet)</p>
        ) : (
          lines.map((l, i) => (
            <p key={i} className="min-h-[1em] whitespace-pre-wrap break-all">
              {l}
            </p>
          ))
        )}
      </div>
      {real ? uno.reading && uno.sent?.listens && <Say onSend={sendToUno} /> : running && onSend && readsSerial(code) && <Say onSend={onSend} />}
    </div>
  )
}
