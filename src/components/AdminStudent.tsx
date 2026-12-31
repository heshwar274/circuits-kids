import { useCallback, useEffect, useMemo, useState } from 'react'
import { Admin, ownerGames, ownerStudentBuilds } from '../cloud'
import type { AdminPlayer, OwnerStudent, StaffClass } from '../cloud'
import { StudentProgress } from './StudentProgress'
import { Message, Popup } from './staff'

// ======================================================================
// 🔐 /admin → a student: 📖 NCERT chapters, 🎨 Free builds and 🚀 missions, the same page a teacher sees. The owner only looks.
// ======================================================================

export default function AdminStudent({ adminKey, player, now, onClose }: { adminKey: string; player: AdminPlayer; now: number; onClose: () => void }) {
  const [got, setGot] = useState<OwnerStudent | null>(null)
  const [error, setError] = useState<string | null>(null)
  const id = player.id
  useEffect(() => {
    let alive = true
    void Admin.student(adminKey, id).then((res) => {
      if (!alive) return
      if (res.ok) setGot(res.data)
      else setError(res.error)
    })
    return () => {
      alive = false
    }
  }, [adminKey, id])

  const builds = useMemo(() => ownerStudentBuilds(adminKey), [adminKey])
  const games = useMemo(() => ownerGames(adminKey), [adminKey])
  const load = useCallback(async () => ({ ok: true as const, data: got ?? { steps: [], how: [] } }), [got])
  const loadCode = useCallback((student: string, step: string) => Admin.studentCode(adminKey, student, step), [adminKey])

  if (!got)
    return (
      <Popup title={`${player.avatar} ${player.username}`} onClose={onClose}>
        {error ? <Message kind="error">{error}</Message> : <p className="font-semibold text-slate-500">Loading…</p>}
      </Popup>
    )
  return (
    <StudentProgress
      forOwner
      student={{ ...player, class_code: player.class_code ?? '', switches_today: 0 }}
      cls={{ visible: got.visible, course_week: got.week } as StaffClass}
      place={got.place || (player.access_code ? `🔑 ${player.access_code}` : 'No class')}
      access={got.access}
      now={now}
      load={load}
      loadCode={loadCode}
      builds={builds}
      games={games}
      onClose={onClose}
    />
  )
}
