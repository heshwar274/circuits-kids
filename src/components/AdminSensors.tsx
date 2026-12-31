import { useEffect, useState } from 'react'
import { OwnerSensors } from '../cloud'
import type { OwnerSensor } from '../cloud'
import { KINDS, ohmsText, stuffOf } from '../mySensors'
import { ownerBell, setOwnerBell } from '../ownerBell'
import SensorScene from './SensorScene'
import { Card, Message, btnMain, btnSoft } from './staff'

// 🧪 Owner only (inside /admin): every sensor the students invented, newest first, and 🔔 a notification for new ones
export default function AdminSensors({ adminKey, fresh, onSeen }: { adminKey: string; fresh: number; onSeen: () => void }) {
  const [rows, setRows] = useState<OwnerSensor[] | null>(null)
  const [error, setError] = useState('')
  const [bell, setBell] = useState<'on' | 'off' | 'no' | null>(null)
  const [note, setNote] = useState('')
  useEffect(() => void ownerBell().then(setBell), [])
  // (again when a new one comes in while this page is open)
  useEffect(() => {
    let alive = true
    void OwnerSensors.list(adminKey).then((res) => {
      if (!alive) return
      if (!res.ok) return setError(res.error)
      setError('')
      // the "NEW" marks stay on the screen until the page is opened again
      setRows((old) => res.data.sensors.map((s) => (old?.some((o) => o.id === s.id && !o.seen) ? { ...s, seen: 0 } : s)))
      if (res.data.sensors.some((s) => !s.seen)) void OwnerSensors.saw(adminKey, res.data.sensors[0].at).then((r) => r.ok && alive && onSeen())
    })
    return () => void (alive = false)
  }, [adminKey, fresh, onSeen])

  const ring = async (on: boolean) => {
    setNote('One moment…')
    const problem = await setOwnerBell(adminKey, on)
    if (problem) return setNote(problem)
    setBell(on ? 'on' : 'off')
    setNote(on ? 'Done! This device gets a message when a student finishes a new sensor.' : 'Switched off on this device.')
  }
  const test = async () => {
    setNote('One moment…')
    const res = await OwnerSensors.pushTest(adminKey)
    setNote(res.ok ? (res.data.sent ? 'Sent. It should appear in a few seconds.' : 'No device got it. Switch it off and on again here.') : res.error)
  }
  return (
    <div className="space-y-4">
      <Card title="🔔 Tell me at once">
        <p className="mb-3 font-semibold text-slate-600">
          {bell === 'no' ? 'This browser cannot show messages here. On an iPhone, first add Circuit Kids to the Home Screen and open it from there.' : 'Switch it on here, on every phone or computer where you want the message.'}
        </p>
        {bell !== 'no' && bell && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => void ring(bell === 'off')} className={bell === 'on' ? btnSoft : btnMain}>{bell === 'on' ? '🔕 Switch off on this device' : '🔔 Switch on for this device'}</button>
            {bell === 'on' && <button onClick={() => void test()} className={btnSoft}>Send a test</button>}
          </div>
        )}
        {note && <p role="status" className="mt-3 font-bold text-slate-700">{note}</p>}
      </Card>
      {error && <Message kind="error">{error}</Message>}
      {!rows && !error && <p className="font-bold text-slate-500">Loading…</p>}
      {rows?.length === 0 && <Card title="🧪 No sensors yet">Students see the sensor lab after half of Chapter 5.</Card>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows?.map((s) => {
          const k = KINDS[s.design.k]
          return (
            <li key={s.id} className="overflow-hidden rounded-2xl bg-white shadow">
              <SensorScene design={s.design} level={1} className="block w-full" />
              <div className="p-4">
                <h2 className="break-words text-lg font-extrabold text-slate-800">
                  {s.emoji} {s.name} {!s.seen && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">NEW</span>}
                </h2>
                <p className="font-bold text-slate-700">{s.avatar} {s.username}</p>
                <p className="text-sm font-semibold text-slate-600">{[s.grade, s.class_name, s.school].filter(Boolean).join(' · ') || 'No class'}</p>
                <p className="mt-2 text-sm font-semibold text-slate-600">{k.name} · {stuffOf(s.design)?.name}, {k.places[s.design.p].toLowerCase()} · {ohmsText(s.design.r)} · YES above {s.design.t}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{new Date(s.at).toLocaleString()}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
