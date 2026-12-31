import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Admin, OwnerSensors } from '../cloud'
import type { AdminPlayer } from '../cloud'
import { ageLabel } from '../rules'
import AdminAccess from './AdminAccess'
import AdminOpinions from './AdminOpinions'
import AdminSensors from './AdminSensors'
import AdminSchools from './AdminSchools'
import AdminStudent from './AdminStudent'

// ======================================================================
// 🔐 The owner's page (/admin): who signed up, and how far they got.
// The admin password is the ADMIN_PASSWORD secret on Cloudflare. It is asked each time the page opens.
// ======================================================================

const DAY = 86_400_000

const when = (t: number | null, now: number) => {
  if (!t) return '—'
  const days = Math.floor((now - t) / DAY)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return new Date(t).toLocaleDateString()
}

function csv(players: AdminPlayer[]): string {
  const cols: (keyof AdminPlayer)[] = ['username', 'email', 'age', 'grade', 'country', 'school', 'trainer', 'language', 'experience', 'done', 'total', 'done_this_week', 'chapters', 'game_stars', 'builds', 'weekly_email', 'created_at', 'last_seen_at']
  const cell = (v: unknown) => {
    const t = v === null || v === undefined ? '' : typeof v === 'number' && String(v).length === 13 ? new Date(v).toISOString() : String(v)
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
  }
  return [cols.join(','), ...players.map((p) => cols.map((c) => cell(p[c])).join(','))].join('\n')
}

export default function AdminPage() {
  const [key, setKey] = useState('')
  const [typed, setTyped] = useState('')
  const [data, setData] = useState<{ players: AdminPlayer[]; mail: boolean; now: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [student, setStudent] = useState<AdminPlayer | null>(null) // 👀 what this student did
  const [tab, setTab] = useState<'players' | 'schools' | 'access' | 'opinions' | 'sensors'>(window.location.hash === '#sensors' ? 'sensors' : 'players')
  const [fresh, setFresh] = useState(0) // 🧪 sensors the owner has not seen yet
  const looked = useCallback(() => setFresh(0), [])
  const inside = !!data
  useEffect(() => {
    if (!inside) return
    const look = () => document.visibilityState === 'visible' && void OwnerSensors.fresh(key).then((r) => r.ok && setFresh(r.data.fresh))
    look()
    const timer = setInterval(look, 60_000) // (the server allows 60 calls in 15 minutes)
    document.addEventListener('visibilitychange', look)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', look)
    }
  }, [inside, key])
  const [busy, setBusy] = useState(false)

  const load = async (k: string) => {
    setBusy(true)
    const res = await Admin.players(k)
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      if (res.status === 401) setKey('')
      return
    }
    setKey(k)
    setError(null)
    setData(res.data)
  }

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = data?.players ?? []
    return q ? list.filter((p) => [p.username, p.email, p.school, p.trainer, p.country].some((v) => v?.toLowerCase().includes(q))) : list
  }, [data, search])

  if (!key || !data)
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-100 p-4">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            void load(typed)
          }}
          className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6 shadow-xl"
        >
          <h1 className="text-2xl font-extrabold text-slate-800">🔐 Circuit Kids admin</h1>
          <input type="password" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="admin password" autoComplete="current-password" className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 font-bold outline-none focus:border-sky-400" />
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">{error}</p>}
          <button disabled={busy || (!typed && !key)} className="w-full rounded-full bg-sky-600 py-2 font-extrabold text-white hover:bg-sky-500 disabled:opacity-60">
            {busy ? 'Opening…' : 'Open'}
          </button>
          <a href="/" className="block text-center text-sm font-bold text-slate-500 underline">
            ← Back to Circuit Kids
          </a>
        </form>
      </div>
    )

  const { players, now, mail } = data
  const week = players.filter((p) => now - p.created_at < 7 * DAY).length
  const active = players.filter((p) => now - p.last_seen_at < 7 * DAY).length

  const resetPassword = async (p: AdminPlayer) => {
    if (!confirm(`Give ${p.username} a new password? Their old one stops working.`)) return
    const res = await Admin.resetPassword(key, p.id)
    setNote(res.ok ? `New password for ${p.username}: ${res.data.password} (tell them to change it in ⚙️ My account)` : res.error)
  }
  const remove = async (p: AdminPlayer) => {
    if (prompt(`Delete ${p.username} and all their progress for ever? Type the name to confirm:`) !== p.username) return
    const res = await Admin.remove(key, p.id)
    setNote(res.ok ? `${p.username} was deleted.` : res.error)
    if (res.ok) void load(key)
  }
  const sendWeekly = async () => {
    if (!confirm('Send the weekly email now to everyone who has not had one in the last 6 days?')) return
    const res = await Admin.sendWeekly(key)
    setNote(res.ok ? `Weekly email: sent ${res.data.sent} of ${res.data.players}.` : res.error)
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([csv(players)], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `circuit-kids-players-${new Date(now).toISOString().slice(0, 10)}.csv` })
    a.click()
    URL.revokeObjectURL(url)
  }

  const stat = (label: string, value: number | string) => (
    <div className="rounded-2xl bg-white p-4 shadow">
      <div className="text-3xl font-extrabold text-slate-800">{value}</div>
      <div className="text-sm font-bold text-slate-500">{label}</div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="mr-auto text-2xl font-extrabold text-slate-800">🔐 Circuit Kids admin</h1>
          <button onClick={() => void load(key)} className="rounded-full bg-white px-4 py-2 font-bold shadow hover:bg-slate-50">
            {busy ? '…' : '🔄 Refresh'}
          </button>
          <button onClick={download} className="rounded-full bg-white px-4 py-2 font-bold shadow hover:bg-slate-50">
            ⬇️ Download CSV
          </button>
          <button onClick={() => void sendWeekly()} disabled={!mail} title={mail ? '' : 'Email is not set up yet'} className="rounded-full bg-white px-4 py-2 font-bold shadow hover:bg-slate-50 disabled:opacity-50">
            📧 Send weekly email now
          </button>
          <button
            onClick={() => {
              setKey('')
              setData(null)
            }}
            className="rounded-full bg-white px-4 py-2 font-bold shadow hover:bg-slate-50"
          >
            🚪 Lock
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stat('players', players.length)}
          {stat('joined this week', week)}
          {stat('played this week', active)}
          {stat('email service', mail ? '✅ on' : '⏸️ off')}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['players', '👧 Players'],
              ['schools', '🏫 Schools & teachers'],
              ['access', '🔑 Access'],
              ['opinions', '💬 Opinions'],
              ['sensors', `🧪 Sensors${fresh ? ` (${fresh} new)` : ''}`],
            ] as const
          ).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 font-extrabold shadow ${tab === t ? 'bg-sky-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'schools' ? (
          <AdminSchools adminKey={key} />
        ) : tab === 'access' ? (
          <AdminAccess adminKey={key} players={players} onPlayers={() => void load(key)} />
        ) : tab === 'opinions' ? (
          <AdminOpinions adminKey={key} />
        ) : tab === 'sensors' ? (
          <AdminSensors adminKey={key} fresh={fresh} onSeen={looked} />
        ) : (
        <>
        {note && <p className="rounded-2xl bg-amber-50 px-4 py-3 font-bold text-amber-900">{note}</p>}
        {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 font-bold text-rose-700">{error}</p>}

        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search name, email, school, trainer, country" className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 font-bold outline-none focus:border-sky-400" />

        <p className="text-sm font-bold text-slate-500">Tap a name to see the student's NCERT chapters, free builds and missions.</p>
        {student && <AdminStudent key={student.id} adminKey={key} player={student} now={now} onClose={() => setStudent(null)} />}
        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {['Player', 'Email', 'Age', 'Class', 'Country', 'School / trainer / code', 'Missions', 'This week', '📖 Chapters', '🎨 Builds', 'Joined', 'Last seen', ''].map((h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 align-top">
                  <td className="whitespace-nowrap px-3 py-2 font-extrabold text-slate-800">
                    <button onClick={() => setStudent(p)} title="See what this student did" className="text-sky-700 underline hover:text-sky-900">
                      {p.avatar} {p.username}
                    </button>
                    {p.moved_from_device ? <span title="Moved from a device-only account" className="ml-1 text-xs text-slate-400">📦</span> : null}
                  </td>
                  <td className="px-3 py-2">
                    {p.email ?? '—'} {p.email && !p.weekly_email ? <span title="Weekly email is off">🔕</span> : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">{ageLabel(p.age)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{p.grade ?? '—'}</td>
                  <td className="px-3 py-2">{p.country ?? '—'}</td>
                  <td className="px-3 py-2">
                    {p.school ?? '—'}
                    {p.class_code ? <div className="font-mono text-xs text-sky-700">🏫 {p.class_code}</div> : null}
                    {p.access_code ? <div className="font-mono text-xs text-sky-700">🔑 {p.access_code}</div> : null}
                    {p.trainer ? <div className="text-xs text-slate-500">👩‍🏫 {p.trainer}</div> : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {p.done}
                    {p.total ? ` / ${p.total}` : ''}
                  </td>
                  <td className="px-3 py-2">{p.done_this_week || '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2">{p.chapters ? `${p.chapters} · ⭐ ${p.game_stars}` : '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2">{p.builds || (p.on_board ? <span title="Something is on the board, not saved yet">✏️</span> : '—')}</td>
                  <td className="whitespace-nowrap px-3 py-2">{when(p.created_at, now)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{when(p.last_seen_at, now)}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <button onClick={() => void resetPassword(p)} title="Give a new password" className="rounded-full px-2 py-1 hover:bg-slate-100">
                      🔑
                    </button>
                    <button onClick={() => void remove(p)} title="Delete" className="rounded-full px-2 py-1 hover:bg-rose-50">
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={13} className="px-3 py-6 text-center font-bold text-slate-400">
                    No players yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        </>
        )}
      </div>
    </div>
  )
}
