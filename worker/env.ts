// What the server can use: the database, the website files, and secret settings.
// Secrets are set with `npx wrangler secret put NAME` (or in .dev.vars on this computer).
import type { PhoneRoom } from './phoneRoom'

export type Env = {
  DB: D1Database
  ASSETS: Fetcher
  ADMIN_PASSWORD?: string // opens /admin (no password set = admin page switched off)
  APP_SECRET?: string // signs the "stop weekly email" links
  RESEND_API_KEY?: string // email service (resend.com); empty = no emails yet
  MAIL_FROM?: string // e.g. "Circuit Kids <hello@yourdomain.com>"
  COMPILER?: DurableObjectNamespace // prepares code for a real Arduino: the container (worker/compiler.ts)
  COMPILER_URL?: string // on this computer: the address of compiler/server.mjs, used instead of the container
  UPLOADS_OFF?: string // any text = ⬆ Upload is switched off (an emergency stop in the Cloudflare dashboard)
  PHONE?: DurableObjectNamespace<PhoneRoom> // 📱 a real phone controls the ESP32 on the screen (worker/phoneRoom.ts)
  SITE_URL?: string // e.g. "https://circuits-kids.heshwarece.workers.dev"
}
