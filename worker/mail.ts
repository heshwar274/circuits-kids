// ======================================================================
// Sending email through Resend (resend.com). Off until RESEND_API_KEY and MAIL_FROM are set:
// then "forgot password" codes and the weekly report start working by themselves.
// ======================================================================

import type { Env } from './env'

export type Mail = { to: string; subject: string; html: string; text: string; unsubscribe?: string }

export const mailReady = (env: Env) => !!(env.RESEND_API_KEY && env.MAIL_FROM)

const body = (env: Env, m: Mail) => ({
  from: env.MAIL_FROM,
  to: [m.to],
  subject: m.subject,
  html: m.html,
  text: m.text,
  ...(m.unsubscribe ? { headers: { 'List-Unsubscribe': `<${m.unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
})

export async function sendMail(env: Env, m: Mail): Promise<boolean> {
  if (!mailReady(env)) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body(env, m)),
  })
  if (!res.ok) console.error('mail failed', res.status, await res.text())
  return res.ok
}

// up to 100 emails in one call (the free Workers plan allows only 50 outgoing calls per run)
export async function sendMany(env: Env, mails: Mail[]): Promise<number> {
  if (!mailReady(env)) return 0
  let sent = 0
  for (let i = 0; i < mails.length; i += 100) {
    const chunk = mails.slice(i, i + 100)
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(chunk.map((m) => body(env, m))),
    })
    if (res.ok) sent += chunk.length
    else console.error('batch mail failed', res.status, await res.text())
  }
  return sent
}

export const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// a simple, friendly email layout
export function layout(title: string, inner: string, footer = ''): string {
  return `<!doctype html><html><body style="margin:0;background:#e0f2fe;font-family:Arial,Helvetica,sans-serif;color:#334155">
<div style="max-width:560px;margin:0 auto;padding:24px">
<h1 style="color:#0369a1;font-size:26px;margin:0 0 12px">Circuit Kids ⚡</h1>
<div style="background:#fff;border-radius:18px;padding:20px;font-size:16px;line-height:1.5">
<h2 style="margin:0 0 12px;font-size:20px">${title}</h2>${inner}</div>
<p style="font-size:12px;color:#64748b;margin-top:16px">${footer}</p></div></body></html>`
}
