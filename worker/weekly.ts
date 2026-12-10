// ======================================================================
// The weekly progress email: what each player finished in the last 7 days.
// Runs every Monday (cron in wrangler.jsonc), or from the admin page. Each player gets at most one per 6 days.
// ======================================================================

import { sign } from './crypto'
import type { Env } from './env'
import { esc, layout, sendMany } from './mail'
import type { Mail } from './mail'

const DAY = 24 * 60 * 60 * 1000
const MAX_PER_RUN = 4000 // the free plan allows 50 outgoing calls per run: 40 batches of 100

export async function unsubscribeLink(env: Env, playerId: string): Promise<string> {
  return `${env.SITE_URL ?? ''}/api/unsubscribe?p=${playerId}&s=${await sign(env.APP_SECRET ?? '', `unsub:${playerId}`)}`
}

type Row = { id: string; username: string; avatar: string; email: string; done: number; total: number }

export async function sendWeeklyReports(env: Env): Promise<{ players: number; sent: number }> {
  const now = Date.now()
  const weekAgo = now - 7 * DAY
  const { results: players } = await env.DB.prepare(
    `SELECT p.id, p.username, p.avatar, p.email, COALESCE(g.done_count, 0) AS done, COALESCE(g.total_steps, 0) AS total
     FROM players p LEFT JOIN progress g ON g.player_id = p.id
     WHERE p.weekly_email = 1 AND p.email IS NOT NULL AND (p.last_report_at IS NULL OR p.last_report_at < ?)
     LIMIT ?`,
  )
    .bind(now - 6 * DAY, MAX_PER_RUN)
    .all<Row>()
  if (!players.length) return { players: 0, sent: 0 }

  const { results: finished } = await env.DB.prepare('SELECT player_id, title FROM finished WHERE at >= ? ORDER BY at').bind(weekAgo).all<{ player_id: string; title: string }>()
  const byPlayer = new Map<string, string[]>()
  for (const f of finished) byPlayer.set(f.player_id, [...(byPlayer.get(f.player_id) ?? []), f.title])

  const site = env.SITE_URL ?? ''
  const mails: Mail[] = []
  for (const p of players) mails.push(await reportFor(env, p, byPlayer.get(p.id) ?? [], site))

  const sent = await sendMany(env, mails)
  if (sent > 0) {
    const ids = players.slice(0, sent).map((p) => p.id)
    for (let i = 0; i < ids.length; i += 90)
      await env.DB.prepare(`UPDATE players SET last_report_at = ? WHERE id IN (${ids.slice(i, i + 90).map(() => '?').join(',')})`)
        .bind(now, ...ids.slice(i, i + 90))
        .run()
  }
  return { players: players.length, sent }
}

async function reportFor(env: Env, p: Row, titles: string[], site: string): Promise<Mail> {
  const stop = await unsubscribeLink(env, p.id)
  const name = esc(p.username)
  const progressLine = p.total > 0 ? `${p.done} of ${p.total} steps done so far` : `${p.done} steps done so far`
  const pct = p.total > 0 ? Math.min(100, Math.round((p.done / p.total) * 100)) : 0

  const list = titles.length
    ? `<p>This week <b>${name}</b> finished <b>${titles.length}</b> ${titles.length === 1 ? 'step' : 'steps'}: 🎉</p>
       <ul style="padding-left:20px">${titles.slice(0, 30).map((t) => `<li>⭐ ${esc(t)}</li>`).join('')}</ul>
       ${titles.length > 30 ? `<p>…and ${titles.length - 30} more!</p>` : ''}`
    : `<p><b>${name}</b> did not finish a new step this week. A short 10-minute mission together is a great way to start again! 🔋</p>`

  const bar = p.total > 0
    ? `<div style="background:#e2e8f0;border-radius:99px;height:14px;margin:8px 0 4px"><div style="background:#22c55e;border-radius:99px;height:14px;width:${pct}%"></div></div>`
    : ''

  const html = layout(
    `${name}'s week ${esc(p.avatar)}`,
    `${list}${bar}<p style="color:#475569">${progressLine}.</p>
     ${site ? `<p><a href="${site}" style="display:inline-block;background:#22c55e;color:#fff;text-decoration:none;font-weight:bold;padding:10px 20px;border-radius:99px">Keep building ⚡</a></p>` : ''}`,
    `You get this because a grown-up asked for weekly reports when ${name}'s account was made. <a href="${stop}">Stop these emails</a>.`,
  )
  const text = `${p.username}'s week on Circuit Kids\n\n${
    titles.length ? `Finished this week:\n${titles.map((t) => `- ${t}`).join('\n')}` : 'No new steps this week. A short mission together is a great way to start again!'
  }\n\n${progressLine}.\n${site}\n\nStop these emails: ${stop}`

  return { to: p.email, subject: titles.length ? `⭐ ${p.username} finished ${titles.length} ${titles.length === 1 ? 'step' : 'steps'} this week` : `${p.username}'s week on Circuit Kids`, html, text, unsubscribe: stop }
}
