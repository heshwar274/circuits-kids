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
    last_report_at INTEGER,
    class_code TEXT,
    access_code TEXT,
    switches INTEGER NOT NULL DEFAULT 0,
    switch_day INTEGER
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
    expires_at INTEGER NOT NULL,
    ended INTEGER
  )`,
  // how the code of a mission was written: every edit (data) and the short story of it (summary), see src/howText.ts
  `CREATE TABLE IF NOT EXISTS how_written (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    step_id TEXT NOT NULL,
    data TEXT NOT NULL,
    summary TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    at INTEGER NOT NULL,
    PRIMARY KEY (player_id, step_id)
  )`,
  // 🎨 saved Free Builds (builds.ts). stars + comment: from the teacher; seen = 0: the student has not looked at them yet
  `CREATE TABLE IF NOT EXISTS free_builds (
    id TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    board TEXT NOT NULL,
    code TEXT NOT NULL,
    has_code INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    stars INTEGER NOT NULL DEFAULT 0,
    comment TEXT NOT NULL DEFAULT '',
    comment_by TEXT NOT NULL DEFAULT '',
    feedback_at INTEGER,
    seen INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE INDEX IF NOT EXISTS free_builds_player ON free_builds(player_id)`,
  // 🧪 sensors invented by students (worker/sensors.ts). seen: the owner looked at it
  `CREATE TABLE IF NOT EXISTS my_sensors (
    id TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    design TEXT NOT NULL,
    at INTEGER NOT NULL,
    seen INTEGER NOT NULL DEFAULT 0
  )`,
  'CREATE INDEX IF NOT EXISTS my_sensors_player ON my_sensors (player_id)',
  // 🔔 the devices of the owner that want a notification (worker/push.ts)
  'CREATE TABLE IF NOT EXISTS owner_push (endpoint TEXT PRIMARY KEY, at INTEGER NOT NULL)',
  // 🎮 chapter games of My school book (games.ts): one row for each student and chapter. data: src/modules/work.ts
  `CREATE TABLE IF NOT EXISTS game_work (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    data TEXT NOT NULL,
    levels INTEGER NOT NULL DEFAULT 0,
    stars INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (player_id, module_id)
  )`,
  // 💬 what a student thinks of a chapter (games.ts)
  `CREATE TABLE IF NOT EXISTS opinions (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    face INTEGER NOT NULL,
    level INTEGER,
    text TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL,
    PRIMARY KEY (player_id, module_id)
  )`,
  // 🔑 access codes, made only by the owner (access.ts). access: what is open, a JSON list, NULL = everything (src/access.ts)
  `CREATE TABLE IF NOT EXISTS access_codes (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    access TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    max_students INTEGER,
    ends_on TEXT,
    created_at INTEGER NOT NULL
  )`,
  // choices of the owner for the whole site ('builds' = saved Free Builds per student, 'nocode' = what is open without a code)
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  // 🔔 one message a day (remind.ts): the device of a student who switched it on. last_day: the last day it got one
  `CREATE TABLE IF NOT EXISTS student_push (
    endpoint TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    last_day INTEGER,
    hello_at INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS student_push_player ON student_push(player_id)`,
  // wrong passwords and sign-ups, counted per name / per address, to slow down guessing
  `CREATE TABLE IF NOT EXISTS attempts (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    window_start INTEGER NOT NULL
  )`,
  // code already prepared for a real Arduino (see build.ts)
  `CREATE TABLE IF NOT EXISTS builds (
    key TEXT PRIMARY KEY,
    result TEXT NOT NULL,
    at INTEGER NOT NULL
  )`,
  // "forgot password" codes sent by email
  `CREATE TABLE IF NOT EXISTS reset_codes (
    player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    tries INTEGER NOT NULL DEFAULT 0
  )`,
  // seats (schools, teachers): how many students may be in their classes; NULL = no limit set
  // teach_mode: 'own' = students learn by themselves; 'teacher' = the teacher teaches a session, then opens it
  // schools: made only by the owner. A school's account approves its own teachers.
  // join_code: the school shares it with its teachers, who type it when they ask for an account
  `CREATE TABLE IF NOT EXISTS schools (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    email TEXT NOT NULL,
    email_key TEXT NOT NULL UNIQUE,
    join_code TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at INTEGER NOT NULL,
    last_seen_at INTEGER,
    logo TEXT,
    logo_version INTEGER NOT NULL DEFAULT 0,
    seats INTEGER,
    builds_max INTEGER,
    teach_mode TEXT NOT NULL DEFAULT 'own',
    access TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS school_sessions (
    token_hash TEXT PRIMARY KEY,
    school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  // teachers: ask on /teacher with the school code (status 'pending'); the school (or the owner) switches them on
  `CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    email_key TEXT NOT NULL UNIQUE,
    school TEXT NOT NULL,
    phone TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    password TEXT,
    weekly_email INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    approved_at INTEGER,
    last_seen_at INTEGER,
    last_report_at INTEGER,
    seats INTEGER
  )`,
  // visible: the missions and lessons its students see, a JSON list of step ids; NULL = all of them
  // taught: which teaching sessions the teacher has given, and when: JSON { session id: time }
  // books: school books opened besides the student's own class, a JSON list of classes like [8]
  // a class: students type its code at sign-up (or later in My account)
  `CREATE TABLE IF NOT EXISTS classes (
    code TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    visible TEXT,
    taught TEXT,
    books TEXT,
    show_book INTEGER NOT NULL DEFAULT 0,
    course_week INTEGER NOT NULL DEFAULT 0,
    quick_start INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS teacher_sessions (
    token_hash TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_player ON sessions(player_id)`,
  `CREATE INDEX IF NOT EXISTS players_class ON players(class_code)`,
  `CREATE INDEX IF NOT EXISTS players_access ON players(access_code)`,
  `CREATE INDEX IF NOT EXISTS classes_teacher ON classes(teacher_id)`,
  `CREATE INDEX IF NOT EXISTS teachers_school ON teachers(school_id)`,
  `CREATE INDEX IF NOT EXISTS finished_at ON finished(at)`,
]

// columns added after a table was first made (ALTER fails harmlessly when the column is already there)
const LATER_COLUMNS = [
  'ALTER TABLE players ADD COLUMN class_code TEXT',
  'ALTER TABLE schools ADD COLUMN logo TEXT',
  'ALTER TABLE schools ADD COLUMN logo_version INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE schools ADD COLUMN seats INTEGER',
  'ALTER TABLE teachers ADD COLUMN seats INTEGER',
  // saved Free Builds per student of this school, NULL = the number for everybody
  'ALTER TABLE schools ADD COLUMN builds_max INTEGER',
  'ALTER TABLE classes ADD COLUMN visible TEXT',
  "ALTER TABLE schools ADD COLUMN teach_mode TEXT NOT NULL DEFAULT 'own'",
  'ALTER TABLE classes ADD COLUMN taught TEXT',
  'ALTER TABLE classes ADD COLUMN books TEXT',
  // 📖 My school book: shown to the class's students only when the teacher switches it on
  'ALTER TABLE classes ADD COLUMN show_book INTEGER NOT NULL DEFAULT 0',
  // 🤖 My Arduino course: open up to this week, 0 = hidden
  'ALTER TABLE classes ADD COLUMN course_week INTEGER NOT NULL DEFAULT 0',
  // 🚀 Quick start before week 1 of the course: 1 = the students see it
  'ALTER TABLE classes ADD COLUMN quick_start INTEGER NOT NULL DEFAULT 0',
  // one device at a time: a login elsewhere ends the old session (ended = when; kept a week to say why)
  'ALTER TABLE sessions ADD COLUMN ended INTEGER',
  // how often this student's login moved to another device on day switch_day (a shared password?)
  'ALTER TABLE players ADD COLUMN switches INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE players ADD COLUMN switch_day INTEGER',
  // 🔑 the owner's access code of a student; and what the owner opened for a school, NULL = everything
  'ALTER TABLE players ADD COLUMN access_code TEXT',
  'ALTER TABLE schools ADD COLUMN access TEXT',
  // 👁️ the parts of the teacher page the owner ticked for this teacher, NULL = as the school has it
  'ALTER TABLE teachers ADD COLUMN sees TEXT',
]

let ready: Promise<void> | null = null

export function ensureSchema(db: D1Database): Promise<void> {
  ready ??= (async () => {
    for (const sql of LATER_COLUMNS) await db.prepare(sql).run().catch(() => undefined)
    await db.batch(SCHEMA.map((sql) => db.prepare(sql)))
  })()
    .catch((e) => {
      ready = null // try again on the next request
      throw e
    })
  return ready
}

// ---------- counting tries (simple rate limit) ----------

// true = still allowed; counts this try
// is this key used up? (looks only, counts nothing)
export async function triesUsedUp(db: D1Database, key: string, max: number, windowMs: number): Promise<boolean> {
  const row = await db.prepare('SELECT count, window_start FROM attempts WHERE key = ?').bind(key).first<{ count: number; window_start: number }>()
  return !!row && Date.now() - row.window_start <= windowMs && row.count >= max
}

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
