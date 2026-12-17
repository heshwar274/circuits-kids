// What the server can use: the database, the website files, and secret settings.
// Secrets are set with `npx wrangler secret put NAME` (or in .dev.vars on this computer).
export type Env = {
  DB: D1Database
  ASSETS: Fetcher
  ADMIN_PASSWORD?: string // opens /admin (no password set = admin page switched off)
  APP_SECRET?: string // signs the "stop weekly email" links
  RESEND_API_KEY?: string // email service (resend.com); empty = no emails yet
  MAIL_FROM?: string // e.g. "Circuit Kids <hello@yourdomain.com>"
  COMPILER_URL?: string // prepares code for a real Arduino (compiler/server.mjs); empty = switched off
  COMPILER_KEY?: string // the password between this server and the compiler
  SITE_URL?: string // e.g. "https://circuits-kids.heshwarece.workers.dev"
}
