import { useEffect, useState } from 'react'
import { BADGES, chapterItems, chapterSummary, earnedBadges, hasBadge } from '../badges'
import type { Badge } from '../badges'
import { CHAPTERS } from '../path'
import { bookGradeOf } from '../schoolBooks'
import { useCircuit } from '../store'
import { BadgesSeen, useAuth } from '../auth'
import { bookShown, courseShown } from '../cloud'
import { isOpen, useTeacherSteps } from '../openSteps'
import type { OpenSteps } from '../openSteps'
import Mascot from './Mascot'

// ======================================================================
// 🏅 Chapter badges: the round medal, the shelf of all eight, and the party when one is earned.
// ======================================================================

// a round medal with a ribbon; locked = grey with a 🔒
export function BadgeMedal({ badge, locked = false, size = 64 }: { badge: Badge; locked?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 64 74" width={size} height={size * (74 / 64)} className="shrink-0 select-none" aria-hidden>
      {/* ribbon */}
      <path d="M 20 44 L 12 72 L 22 66 L 28 74 L 32 48 Z" fill={locked ? '#cbd5e1' : badge.ring} opacity={locked ? 1 : 0.85} />
      <path d="M 44 44 L 52 72 L 42 66 L 36 74 L 32 48 Z" fill={locked ? '#94a3b8' : badge.ring} />
      {/* medal */}
      <circle cx="32" cy="30" r="27" fill={locked ? '#e2e8f0' : badge.ring} />
      <circle cx="32" cy="30" r="22" fill={locked ? '#f1f5f9' : badge.fill} stroke="white" strokeWidth="2.5" />
      <text x="32" y="38" fontSize="22" textAnchor="middle" opacity={locked ? 0.3 : 1}>
        {badge.emoji}
      </text>
      {locked && (
        <text x="48" y="54" fontSize="14" textAnchor="middle">
          🔒
        </text>
      )}
      {!locked && <circle cx="22" cy="18" r="4" fill="white" opacity="0.6" />}
    </svg>
  )
}

// a class sees only the badges of chapters its teacher opened (at least partly), plus any it already earned
// (a class-book badge shows only to students of that class, or once it is earned)
const badgesFor = (open: OpenSteps, completed: string[], seen?: string[]) => {
  const { account, guestAccess } = useAuth.getState()
  const mine = bookGradeOf(account?.grade)
  return BADGES.filter((b) => {
    const { grade, course } = CHAPTERS[b.chapter]
    if (grade && !(course ? courseShown(account, guestAccess) : bookShown(account, guestAccess))) return false // the teacher hides 📖 My school book or 🤖 My Arduino course
    return hasBadge(b.chapter, completed, seen) || (grade ? grade === mine : chapterItems(b.chapter).some((p) => isOpen(open, p.id)))
  })
}

// the badges in a row: earned ones in colour, the rest locked
export function BadgeShelf({ completed }: { completed: string[] }) {
  const [seen] = useState(BadgesSeen.get)
  const count = earnedBadges(completed, seen).length
  const badges = badgesFor(useTeacherSteps(), completed, seen)
  // phones: one short row you swipe sideways; tap "See names" for the full shelf
  const [open, setOpen] = useState(false)
  return (
    <div className="w-full rounded-3xl border-4 border-white bg-white/70 px-4 py-3 shadow">
      <div className="mb-2 flex items-center justify-center gap-3">
        <p className="text-center text-lg font-extrabold text-sky-800">
          🏅 My badges <span className="text-amber-600">{count} / {badges.length}</span>
        </p>
        <button onClick={() => setOpen(!open)} className="rounded-full bg-sky-100 px-3 py-0.5 text-sm font-extrabold text-sky-700 sm:hidden">
          {open ? 'Less ▲' : 'See names ▼'}
        </button>
      </div>
      <div className={`flex gap-3 sm:flex-wrap sm:justify-center ${open ? 'flex-wrap justify-center' : 'no-scrollbar flex-nowrap overflow-x-auto'}`}>
        {badges.map((b) => {
          const got = hasBadge(b.chapter, completed, seen)
          const items = chapterItems(b.chapter)
          const done = items.filter((p) => completed.includes(p.id)).length
          return (
            <div
              key={b.name}
              title={got ? `${b.name}: you finished ${CHAPTERS[b.chapter].title}!` : `Finish ${CHAPTERS[b.chapter].title} to unlock (${done} / ${items.length} done)`}
              className={`flex shrink-0 flex-col items-center text-center sm:w-24 ${open ? 'w-24' : 'w-14'} ${got ? '' : 'opacity-80'}`}
            >
              <BadgeMedal badge={b} locked={!got} size={56} />
              <span className={`mt-1 text-xs font-extrabold leading-tight sm:block ${open ? 'block' : 'hidden'} ${got ? 'text-slate-800' : 'text-slate-400'}`}>{b.name}</span>
              {!got && <span className={`text-[10px] font-bold text-slate-400 sm:block ${open ? 'block' : 'hidden'}`}>{CHAPTERS[b.chapter].course ? 'My Arduino course' : CHAPTERS[b.chapter].grade ? 'My school book' : `Chapter ${b.chapter + 1}`}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- the party ----------

const guestSeen: string[] = [] // guests: only until the page closes

// players: saved with their progress in the cloud, so a new device doesn't celebrate again
const readSeen = (playerId: string | null): string[] => (playerId ? BadgesSeen.get() : [...guestSeen])

// ta-da! a little rising tune (quiet, and silent when the sound is muted)
function fanfare() {
  if (localStorage.getItem('sound-muted') === 'yes') return
  try {
    const ctx = new AudioContext()
    ;[523, 659, 784, 1047].forEach((freq, i) => {
      const at = ctx.currentTime + i * 0.13
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.value = freq
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(0.07, at + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, at + (i === 3 ? 0.9 : 0.3))
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 1)
    })
    setTimeout(() => void ctx.close(), 1500)
  } catch {
    // no sound: the confetti still flies
  }
}

const CONFETTI = ['🎉', '⭐', '✨', '🎊', '💛', '⚡', '🌟']

// Shows once for every badge earned (not while building on the board: it waits for the menu or a lesson).
// Remount with key = player id, so each player has their own list of badges already celebrated.
export function BadgeCelebration() {
  const completed = useCircuit((s) => s.completed)
  const screen = useCircuit((s) => s.screen)
  const openClasses = useCircuit((s) => s.openClasses)
  const player = useAuth((s) => s.player)
  const open = useTeacherSteps()
  const [seen, setSeen] = useState(() => readSeen(player?.id ?? null))

  const badge = screen === 'play' ? undefined : earnedBadges(completed).find((b) => !seen.includes(b.name))

  useEffect(() => {
    if (badge) fanfare()
  }, [badge])

  if (!badge) return null
  const chapter = CHAPTERS[badge.chapter]
  const sum = chapterSummary(badge.chapter)
  const nextBadge = badgesFor(open, completed).find((b) => b.chapter > badge.chapter)

  const close = (thenClasses = false) => {
    const next = [...seen, badge.name]
    if (player) BadgesSeen.add(badge.name)
    else guestSeen.push(badge.name)
    setSeen(next)
    if (thenClasses && screen !== 'menu') openClasses()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-slate-900/60 p-4 backdrop-blur-sm">
      {/* confetti */}
      {Array.from({ length: 28 }).map((_, i) => (
        <span
          key={i}
          className="badge-confetti pointer-events-none absolute top-0 text-2xl"
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.35}s`, animationDuration: `${2.6 + (i % 5) * 0.4}s` }}
        >
          {CONFETTI[i % CONFETTI.length]}
        </span>
      ))}

      <div className="badge-pop relative w-full max-w-md rounded-3xl border-4 border-amber-300 bg-white px-6 pb-6 pt-5 text-center shadow-2xl">
        <p className="text-sm font-extrabold uppercase tracking-widest text-amber-600">🎉 Chapter complete! 🎉</p>
        <div className="badge-spin mx-auto my-3 w-fit drop-shadow-xl">
          <BadgeMedal badge={badge} size={130} />
        </div>
        <p className="text-sm font-bold text-slate-500">You earned the</p>
        <h2 className="text-3xl font-extrabold" style={{ color: badge.ring }}>
          {badge.name} badge
        </h2>

        <div className="mt-3 flex items-end justify-center gap-2 text-left">
          <div className="shrink-0">
            <Mascot happy small />
          </div>
          <p className="mb-2 rounded-2xl rounded-bl-none border-4 border-sky-300 bg-sky-50 px-3 py-2 text-sm font-bold text-slate-700">
            Amazing{player ? `, ${player.username}` : ''}! You finished <b>{chapter.title.replace(/^Chapter \d+: /, '')}</b>. I’m so proud of you! ⚡
          </p>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2 text-sm font-extrabold">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">🔧 {sum.missions} missions</span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-800">📘 {sum.lessons} lessons</span>
          {sum.bugs > 0 && <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-800">🐞 {sum.bugs} bugs fixed</span>}
        </div>
        {nextBadge && (
          <p className="mt-3 text-xs font-bold text-slate-500">
            Next badge: {nextBadge.emoji} <b>{nextBadge.name}</b> in {CHAPTERS[nextBadge.chapter].title}
          </p>
        )}

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button onClick={() => close()} className="rounded-full bg-green-500 px-6 py-2.5 text-lg font-extrabold text-white shadow-lg hover:bg-green-400 active:scale-95">
            {nextBadge ? 'Keep going ➜' : 'Yay! 🎉'}
          </button>
          <button onClick={() => close(true)} className="rounded-full bg-white px-5 py-2.5 font-extrabold text-slate-600 shadow ring-2 ring-slate-200 hover:bg-slate-50">
            🏅 See my badges
          </button>
        </div>
      </div>
    </div>
  )
}
