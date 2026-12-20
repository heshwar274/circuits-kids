// Text helpers for the grown-up pages (/teacher, /school, /admin).

export const DAY = 86_400_000

export const when = (t: number | null | undefined, now: number) => {
  if (!t) return '—'
  const days = Math.floor((now - t) / DAY)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return new Date(t).toLocaleDateString()
}

// 🎨 how many Free Builds a student can save: for everybody (school null) or one school
export const askBuilds = (school: string | null, now: number | null, all: number | null) =>
  prompt(`How many Free Builds can each student ${school ? `of ${school} ` : ''}save? (1 to 500)${school ? ` Leave it empty for the same as everybody (${all ?? 30}).` : ''}`, now === null ? '' : String(now))
// ask for a number of student logins: null = cancelled, '' = no limit
export const askSeats = (who: string, now: number | null) => prompt(`How many student logins for ${who}? Leave it empty for no limit.`, now === null ? '' : String(now))

// the note to pass on to a teacher after approving them
export const teacherWelcome = (a: { email: string; password: string; code?: string }, site = window.location.origin) =>
  `Your Circuit Kids teacher account is ready.\nLog in at ${site}/teacher\nEmail: ${a.email}\nPassword: ${a.password}${a.code ? `\nYour class code for students: ${a.code}` : ''}\n(You can change the password after logging in.)`

// ---------- sending a message from your own email ----------

// a message to pass on: shown on screen, copied, or emailed from the user's own email (they press Send)
export type PassOnNote = { text: string; to?: string; subject?: string }

// Gmail's "new email" page, already filled in (opens in the browser, sent from the logged-in Gmail)
export const gmailLink = (n: PassOnNote) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(n.to ?? '')}&su=${encodeURIComponent(n.subject ?? '')}&body=${encodeURIComponent(n.text)}`

// the device's own email app (Outlook, Apple Mail, Gmail app on phones…)
export const mailtoLink = (n: PassOnNote) =>
  `mailto:${encodeURIComponent(n.to ?? '')}?subject=${encodeURIComponent(n.subject ?? '')}&body=${encodeURIComponent(n.text.replace(/\n/g, '\r\n'))}`
