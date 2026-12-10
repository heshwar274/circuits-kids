// ======================================================================
// The cloud database (Cloudflare D1): tables, made on the first request.
// (CREATE ... IF NOT EXISTS, so it is safe to run again; no separate setup step.)
// ======================================================================

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    username_key TEXT NOT NULL UNIQUE,
    avatar TEXT NOT NULL,
    email TEXT,
    age INTEGER,
    consent_at INTEGER,
    grade TEXT, experience TEXT, language TEXT, country TEXT, school TEXT, trainer TEXT,
    password TEXT NOT NULL,
    weekly_email INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,
    moved_from_device INTEGER NOT NULL DEFAULT 0,
    last_report_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS progress (
    player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    done_count INTEGER NOT NULL DEFAULT 0,
    total_steps INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )`,
  // one row each time a mission or lesson is finished (for the weekly report)
  `CREATE TABLE IF NOT EXISTS finished (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    step_id TEXT NOT NULL,
    title TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (player_id, step_id)
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  // wrong passwords and sign-ups, counted per name / per address, to slow down guessing
  `CREATE TABLE IF NOT EXISTS attempts (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    window_start INTEGER NOT NULL
  )`,
  // "forgot password" codes sent by email
  `CREATE TABLE IF NOT EXISTS reset_codes (
    player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    tries INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_player ON sessions(player_id)`,
  `CREATE INDEX IF NOT EXISTS finished_at ON finished(at)`,
]

let ready: Promise<void> | null = null

export function ensureSchema(db: D1Database): Promise<void> {
  ready ??= db
    .batch(SCHEMA.map((sql) => db.prepare(sql)))
    .then(() => undefined)
    .catch((e) => {
      ready = null // try again on the next request
      throw e
    })
  return ready
}

// ---------- counting tries (simple rate limit) ----------

// true = still allowed; counts this try
export async function allowTry(db: D1Database, key: string, max: number, windowMs: number): Promise<boolean> {
  const now = Date.now()
  const row = await db.prepare('SELECT count, window_start FROM attempts WHERE key = ?').bind(key).first<{ count: number; window_start: number }>()
  if (!row || now - row.window_start > windowMs) {
    await db.prepare('INSERT OR REPLACE INTO attempts (key, count, window_start) VALUES (?, 1, ?)').bind(key, now).run()
    return true
  }
  if (row.count >= max) return false
  await db.prepare('UPDATE attempts SET count = count + 1 WHERE key = ?').bind(key).run()
  return true
}

export async function clearTries(db: D1Database, key: string) {
  await db.prepare('DELETE FROM attempts WHERE key = ?').bind(key).run()
}
