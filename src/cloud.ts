// ======================================================================
// Talking to the Circuit Kids server (worker/index.ts). Every call answers
// { ok: true, data } or { ok: false, error, code } with a message kind enough to show a child.
// ======================================================================

import { hasBook, hasCourse } from './access'
import type { Design, MySensor } from './mySensors'
import type { Access } from './access'
import type { How, HowSum } from './howText'
import type { GameRow, ModuleWork } from './modules/work'
import type { Player, Progress, SignUpDetails } from './rules'

export type ClassInfo = { code: string; name: string; school: string; teacher: string; logo: string | null; visible: string[] | null; books?: number[]; book?: boolean; course?: number; quick?: boolean } // course: how many weeks of the Arduino course the teacher opened; quick: 🚀 the Quick start is on; visible: the steps the teacher opened, null = all; books: school books opened besides the student's own class
// 📖 My school book: only where the owner ticked it (/admin → 🔑 Access), and in a class only when the teacher shows it too
export const bookShown = (a: Account | null | undefined, guest?: Access) => hasBook(a ? a.access : guest) && (!a?.class || !!a.class.book)
// 🤖 My Arduino course: the same
export const courseShown = (a: Account | null | undefined, guest?: Access) => hasCourse(a ? a.access : guest) && (!a?.class || !!a.class.course || !!a.class.quick)
export type Account = { email: string; weeklyEmail: boolean; class: ClassInfo | null; grade?: string; buildNews?: number; access?: Access; code?: { code: string; name: string; works: boolean } | null } // access: what the owner opened (access.ts); code: the owner's access code; grade: the class they study in, '' = not asked yet; buildNews: Free Builds with new stars or a comment
// face: 3 = 👍, 2 = 😐, 1 = 👎. level: 1 = too easy, 2 = good, 3 = too hard
export type Opinion = { id: string; face: number; level: number | null; text: string }
export type OpinionRow = Opinion & { username: string; avatar: string; grade: string | null; code: string | null; at: number; levels: number }
export type Session = { player: Player; progress: Progress; account: Account }
export type Answer<T> = { ok: true; data: T } | { ok: false; error: string; code: string; status: number }

const OFFLINE = "Can't reach Circuit Kids right now. Check the internet and try again."

async function call<T>(method: string, path: string, body?: unknown, keepalive = false): Promise<Answer<T>> {
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      keepalive,
    })
  } catch {
    return { ok: false, error: OFFLINE, code: 'offline', status: 0 }
  }
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    // not JSON (e.g. the server is missing): handled below
  }
  if (res.ok && data) return { ok: true, data: data as T }
  const err = (data ?? {}) as { error?: string; code?: string }
  return { ok: false, error: err.error ?? OFFLINE, code: err.code ?? (res.status >= 500 || !data ? 'offline' : ''), status: res.status }
}

// 🎨 a saved Free Build (the code comes when it is opened) and what the teacher said about it
export type Feedback = { stars: number; comment: string; comment_by: string; feedback_at: number | null }
export type Build = Feedback & { id: string; name: string; board: string; has_code: number; updated_at: number; seen?: number }
export type BuildOwner = { player_id: string; username: string; avatar: string }
export type StudentBuild = Build & BuildOwner
export type Draft = BuildOwner & { name: string; board: string; has_code: number } // the unfinished board of a student
export type ClassBuildList = { builds: StudentBuild[]; drafts: Draft[] }
export type BuildsApi = {
  list: (of: { student: string } | { code: string }) => Promise<Answer<ClassBuildList>>
  open: (which: { id: string } | { draft: string }) => Promise<Answer<{ board: string; code: string }>>
  feedback?: (id: string, stars: number, comment: string) => Promise<Answer<Feedback>> // teachers only
}

export type Upload = { progress: Progress; titles: Record<string, string>; total: number }

export const Cloud = {
  register: (username: string, avatar: string, password: string, details: Partial<SignUpDetails>, moved?: Upload) =>
    call<Session>('POST', 'register', { username, avatar, password, details, ...(moved ? { moved: true, ...moved } : {}) }),
  login: (username: string, password: string) => call<Session>('POST', 'login', { username, password }),
  logout: () => call<{ ok: true }>('POST', 'logout', {}),
  me: () => call<Session>('GET', 'me'),
  alive: () => call<{ ok: true }>('GET', 'alive'),
  // keepalive: still sent when the page is closing (only small bodies are allowed)
  save: (upload: Upload) => {
    const size = JSON.stringify(upload).length
    return call<{ progress: Progress }>('PUT', 'progress', upload, size < 60_000)
  },
  // ✍️ how the code of one mission was written (howText.ts)
  how: (step: string) => call<{ how: How | null }>('GET', `how?step=${encodeURIComponent(step)}`),
  saveHow: (step: string, how: How) => call<{ ok: true }>('PUT', 'how', { step, how }, true),
  // 🎨 saved Free Builds
  sensors: () => call<{ sensors: MySensor[] }>('GET', 'sensors'),
  saveSensor: (b: { name: string; emoji: string; design: Design }) => call<{ sensor: MySensor }>('POST', 'sensors/save', b),
  deleteSensor: (id: string) => call<{ ok: true }>('POST', 'sensors/delete', { id }),
  builds: () => call<{ builds: Build[]; max: number }>('GET', 'builds'),
  openBuild: (id: string) => call<{ name: string; board: string; code: string }>('POST', 'builds/open', { id }),
  saveBuild: (b: { id?: string; name?: string; board: string; code: string }) => call<{ id: string; name: string }>('POST', 'builds/save', b),
  renameBuild: (id: string, name: string) => call<{ name: string }>('POST', 'builds/rename', { id, name }),
  copyBuild: (id: string) => call<{ id: string; name: string }>('POST', 'builds/copy', { id }),
  deleteBuild: (id: string) => call<{ ok: true }>('POST', 'builds/delete', { id }),
  seenBuilds: () => call<{ ok: true }>('POST', 'builds/seen', {}),
  // 🔔 one message a day (remind.ts)
  remindKey: () => call<{ key: string }>('GET', 'remind/key'),
  remind: (b: { on: boolean; endpoint?: string; hello?: boolean }) => call<{ ok: true }>('POST', 'remind', b),
  changePassword: (old: string, password: string) => call<{ ok: true }>('POST', 'account/password', { old, password }),
  setEmail: (change: Partial<Account>) => call<{ account: Account }>('POST', 'account/email', change),
  deleteAccount: (password: string) => call<{ ok: true }>('POST', 'account/delete', { password }),
  setClass: (code: string) => call<{ account: Account }>('POST', 'account/class', { code }),
  setGrade: (grade: string) => call<{ account: Account }>('POST', 'account/grade', { grade }),
  findClass: (code: string) => call<{ class: ClassInfo; access?: undefined } | { class?: undefined; access: { code: string; name: string } }>('GET', `class?code=${encodeURIComponent(code)}`), // a class code, or the owner's access code
  // 🎮 chapter games of My school book
  games: () => call<{ games: { id: string; work: ModuleWork }[] }>('GET', 'games'),
  saveGame: (id: string, work: ModuleWork) => call<{ work: ModuleWork }>('PUT', 'games', { id, work }, true),
  // 💬 what a student thinks of a chapter
  opinions: () => call<{ opinions: Opinion[] }>('GET', 'opinion'),
  sendOpinion: (o: Opinion) => call<{ ok: true }>('POST', 'opinion', o),
  guestAccess: () => call<{ access: Access }>('GET', 'access'), // what is open without a code
  // what the server can do: uno = prepare code for a real Arduino
  health: () => call<{ uno?: boolean }>('GET', 'health'),
  // ⬆ Upload to a real Uno: the code as numbers the chip understands, or the line with a mistake
  build: (code: string) => call<{ ok: true; hex: string; flash: number; ram: number } | { ok: false; line: number; msg: string }>('POST', 'build', { code }),
  forgot: (username: string) => call<{ mail: boolean }>('POST', 'forgot', { username }),
  reset: (username: string, code: string, password: string) => call<Session>('POST', 'reset', { username, code, password }),
}

// ---------- admin page ----------

export type AdminPlayer = {
  id: string
  username: string
  avatar: string
  email: string | null
  age: number | null
  grade: string | null
  experience: string | null
  language: string | null
  country: string | null
  school: string | null
  trainer: string | null
  weekly_email: number
  created_at: number
  last_seen_at: number
  moved_from_device: number
  consent_at: number | null
  class_code: string | null
  access_code: string | null
  done: number
  total: number
  done_this_week: number
  chapters: number // 📖 chapters of the school book with something done
  game_stars: number // ⭐ of these chapters together
  builds: number // 🎨 saved free builds
  on_board: number // 1 = something is on the Free Build board now
}
// what the owner sees of one student. place = class · teacher · school, '' without a class
export type OwnerStudent = StudentWork & { access: Access; visible: string[] | null; week: number | null; place: string } // week: the open weeks of the Arduino course, null = no class

async function adminCall<T>(key: string, method: string, path: string, body?: unknown): Promise<Answer<T>> {
  try {
    const res = await fetch(`/api/admin/${path}`, {
      method,
      headers: { 'X-Admin-Key': key, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await res.json().catch(() => null)
    if (res.ok && data) return { ok: true, data: data as T }
    const err = (data ?? {}) as { error?: string; code?: string }
    return { ok: false, error: err.error ?? OFFLINE, code: err.code ?? '', status: res.status }
  } catch {
    return { ok: false, error: OFFLINE, code: 'offline', status: 0 }
  }
}

export const Admin = {
  players: (key: string) => adminCall<{ players: AdminPlayer[]; mail: boolean; now: number }>(key, 'GET', 'players'),
  resetPassword: (key: string, id: string) => adminCall<{ password: string }>(key, 'POST', 'reset-password', { id }),
  remove: (key: string, id: string) => adminCall<{ ok: true }>(key, 'POST', 'delete', { id }),
  sendWeekly: (key: string) => adminCall<{ players: number; sent: number }>(key, 'POST', 'send-weekly', {}),
  student: (key: string, id: string) => adminCall<OwnerStudent>(key, 'POST', 'student', { id }),
  studentCode: (key: string, id: string, step: string) => adminCall<{ how: How }>(key, 'POST', 'student-code', { id, step }),
}

// ---------- teachers and schools ----------

export type Student = {
  id: string
  username: string
  avatar: string
  age: number | null
  grade: string | null
  class_code: string
  created_at: number
  last_seen_at: number
  done: number
  total: number
  done_this_week: number
  switches_today: number // how often the login moved to another device today
  teacher?: string
  game_stars: number // ⭐ of all chapters of My school book together
}
export type HowRow = { id: string; sum: HowSum } // how the code of this mission was written, in short
export type StudentWork = { steps: FinishedStep[]; how: HowRow[] }
export type FinishedStep = { id: string; at: number } // at 0 = finished before the account moved to the cloud
export type StaffClass = { code: string; teacher_id?: string; name: string; active: number; students: number; visible: string[] | null; taught: Record<string, number>; books: number[]; show_book: number; course_week: number; quick_start: number } // quick_start: 🚀 the Quick start stands before week 1; course_week: weeks of the Arduino course that are open, 0 = hidden; taught: teaching sessions given, and when
export type QuickRow = { id: string; username: string; avatar: string; grade: string; completed: string[]; marks: string[] } // one student's Quick start (course/quick.ts)
export type StepCount = { code: string; id: string; n: number } // n students of this class finished this step
export type TeachMode = 'own' | 'teacher' // own = students learn by themselves; teacher = teach a session, then open it
export type StaffTeacher = {
  id: string
  school_id: string
  name: string
  email: string
  school: string
  phone: string | null
  message: string | null
  status: 'pending' | 'active' | 'off'
  created_at: number
  approved_at: number | null
  last_seen_at: number | null
  seats: number | null // student logins this teacher may use, null = no number set
  sees: string[] | null // 👁️ the ticked parts of the teacher page, null = never ticked
}
export type TeacherHome = { teacher: { name: string; email: string; school: string; seats: number | null; teachMode: TeachMode; access: Access; sees: string[] }; counts: StepCount[]; classes: StaffClass[]; students: Student[]; now: number }
export type SchoolHome = {
  school: { name: string; contactName: string; email: string; joinCode: string; logo: string | null; seats: number | null; teachMode: TeachMode; access: Access }
  teachers: StaffTeacher[]
  classes: StaffClass[]
  students: Student[]
  now: number
}
export type SchoolRow = {
  id: string
  name: string
  contact_name: string
  email: string
  join_code: string
  status: 'active' | 'off'
  created_at: number
  last_seen_at: number | null
  logo: string | null
  teachers: number
  waiting: number
  students: number
  seats: number | null
  builds_max: number | null // saved Free Builds per student, null = the number for everybody
  teach_mode: TeachMode
  access: Access // what the owner opened for this school
}
export type Approved = { email: string; password: string; code: string }

export const TeacherApi = {
  request: (b: { name: string; email: string; schoolCode: string; phone: string; message: string }) => call<{ ok: true; school: string; already?: boolean }>('POST', 'teacher/request', b),
  login: (email: string, password: string) => call<{ ok: true }>('POST', 'teacher/login', { email, password }),
  logout: () => call<{ ok: true }>('POST', 'teacher/logout', {}),
  me: () => call<TeacherHome>('GET', 'teacher/me'),
  addClass: (name: string) => call<{ code: string }>('POST', 'teacher/class', { name }),
  setClassOn: (code: string, active: boolean) => call<{ ok: true }>('POST', 'teacher/class-active', { code, active }),
  setVisible: (code: string, visible: string[] | null) => call<{ ok: true }>('POST', 'teacher/class-visible', { code, visible }),
  setBook: (code: string, show: boolean) => call<{ ok: true }>('POST', 'teacher/class-book', { code, show }),
  setCourse: (code: string, week: number) => call<{ ok: true }>('POST', 'teacher/class-course', { code, week }),
  setQuick: (code: string, on: boolean) => call<{ ok: true }>('POST', 'teacher/class-quick', { code, on }),
  quickResults: (code: string) => call<{ students: QuickRow[] }>('POST', 'teacher/quick-results', { code }),
  quickSkip: (id: string, unit: string) => call<{ ok: true }>('POST', 'teacher/quick-skip', { id, unit }),
  setBooks: (code: string, books: number[], steps: string[]) => call<{ ok: true }>('POST', 'teacher/class-books', { code, books, steps }),
  setGrade: (id: string, grade: string) => call<{ ok: true }>('POST', 'teacher/student-grade', { id, grade }),
  // open a session's lessons and missions for a class (taught = it was taught just now)
  // week: a session of the Arduino course opens the course up to this week
  session: (code: string, session: string, steps: string[], taught: boolean, week?: number) => call<{ ok: true }>('POST', 'teacher/session', { code, session, steps, taught, week }),
  student: (id: string) => call<StudentWork>('POST', 'teacher/student', { id }),
  studentCode: (id: string, step: string) => call<{ how: How }>('POST', 'teacher/student-code', { id, step }),
  removeStudent: (id: string) => call<{ ok: true }>('POST', 'teacher/remove-student', { id }),
  studentPassword: (id: string) => call<{ password: string }>('POST', 'teacher/student-password', { id }),
  changePassword: (old: string, password: string) => call<{ ok: true }>('POST', 'teacher/password', { old, password }),
}

export const SchoolApi = {
  login: (email: string, password: string) => call<{ ok: true }>('POST', 'school/login', { email, password }),
  logout: () => call<{ ok: true }>('POST', 'school/logout', {}),
  me: () => call<SchoolHome>('GET', 'school/me'),
  changePassword: (old: string, password: string) => call<{ ok: true }>('POST', 'school/password', { old, password }),
  setLogo: (logo: string | null) => call<{ logo: string | null }>('POST', 'school/logo', { logo }),
  student: (id: string) => call<StudentWork>('POST', 'school/student', { id }),
  studentCode: (id: string, step: string) => call<{ how: How }>('POST', 'school/student-code', { id, step }),
  removeStudent: (id: string) => call<{ ok: true }>('POST', 'school/remove-student', { id }),
  studentPassword: (id: string) => call<{ password: string }>('POST', 'school/student-password', { id }),
}

export const teacherBuilds: BuildsApi = {
  list: (of) => call('POST', 'teacher/builds', of),
  open: (which) => call('POST', 'teacher/build', which),
  feedback: (id, stars, comment) => call('POST', 'teacher/build-feedback', { id, stars, comment }),
}
export const schoolBuilds: BuildsApi = {
  list: (of) => call('POST', 'school/builds', of),
  open: (which) => call('POST', 'school/build', which),
}

// approving and looking after teachers: the same actions for a school (its cookie) and the owner (admin key)
export type ManageApi = {
  approve: (id: string, className?: string) => Promise<Answer<Approved>>
  addTeacher: (b: { name: string; email: string; className: string; schoolId?: string }) => Promise<Answer<Approved>>
  teacherPassword: (id: string) => Promise<Answer<{ email: string; password: string }>>
  teacherOn: (id: string, on: boolean) => Promise<Answer<{ ok: true }>>
  teacherDelete: (id: string) => Promise<Answer<{ ok: true }>>
  teacherClass: (id: string, name: string) => Promise<Answer<{ code: string }>>
  classOn: (code: string, active: boolean) => Promise<Answer<{ ok: true }>>
  classBook: (code: string, show: boolean) => Promise<Answer<{ ok: true }>> // 📖 My school book shown or hidden
  classCourse: (code: string, week: number) => Promise<Answer<{ ok: true }>> // 🤖 weeks of the Arduino course, 0 = hidden
  teacherSeats: (id: string, seats: string) => Promise<Answer<{ ok: true }>> // '' = no limit
}

function manageApi(post: <T>(path: string, body: unknown) => Promise<Answer<T>>): ManageApi {
  return {
    approve: (id, className) => post('approve', { id, className }),
    addTeacher: (b) => post('add-teacher', b),
    teacherPassword: (id) => post('teacher-password', { id }),
    teacherOn: (id, on) => post('teacher-on', { id, on }),
    teacherDelete: (id) => post('teacher-delete', { id }),
    teacherClass: (id, name) => post('teacher-class', { id, name }),
    classOn: (code, active) => post('class-on', { code, active }),
    classBook: (code, show) => post('class-book', { code, show }),
    classCourse: (code, week) => post('class-course', { code, week }),
    teacherSeats: (id, seats) => post('teacher-seats', { id, seats }),
  }
}

export const schoolManage = manageApi((path, body) => call('POST', `school/${path}`, body))
export const adminManage = (key: string) => manageApi((path, body) => adminCall(key, 'POST', path, body))

// 🔑 access codes: only the owner
export type AccessCode = { code: string; name: string; access: Access; active: number; works: boolean; max_students: number | null; ends_on: string | null; students: number }
// 🧪 sensors invented by students, and 🔔 a notification when there is a new one
export type OwnerSensor = MySensor & { seen: number; username: string; avatar: string; grade: string | null; class_name: string | null; school: string | null }
export const OwnerSensors = {
  list: (key: string) => adminCall<{ sensors: OwnerSensor[] }>(key, 'GET', 'sensors'),
  saw: (key: string, upTo: number) => adminCall<{ ok: true }>(key, 'POST', 'sensors-seen', { upTo }),
  fresh: (key: string) => adminCall<{ fresh: number }>(key, 'GET', 'news'),
  pushKey: (key: string) => adminCall<{ key: string }>(key, 'GET', 'push-key'),
  push: (key: string, endpoint: string, on: boolean) => adminCall<{ ok: true }>(key, 'POST', 'push', { endpoint, on }),
  pushTest: (key: string) => adminCall<{ sent: number }>(key, 'POST', 'push-test', {}),
}
export const ownerOpinions = (key: string) => adminCall<{ opinions: OpinionRow[] }>(key, 'GET', 'opinions')
export const OwnerAccess = {
  list: (key: string) => adminCall<{ noCode: Access; codes: AccessCode[] }>(key, 'GET', 'access'),
  save: (key: string, b: { code?: string; name: string; access: Access; max: string; endsOn: string }) => adminCall<{ code: string }>(key, 'POST', 'access-code', b),
  setNoCode: (key: string, access: Access) => adminCall<{ ok: true }>(key, 'POST', 'access-nocode', { access }),
  setOn: (key: string, code: string, on: boolean) => adminCall<{ ok: true }>(key, 'POST', 'access-on', { code, on }),
  remove: (key: string, code: string) => adminCall<{ ok: true }>(key, 'POST', 'access-delete', { code }),
  takeOut: (key: string, id: string) => adminCall<{ ok: true }>(key, 'POST', 'access-out', { id }),
}

export const OwnerSchools = {
  setAccess: (key: string, id: string, access: Access) => adminCall<{ ok: true }>(key, 'POST', 'school-access', { id, access }),
  list: (key: string) => adminCall<{ schools: SchoolRow[] }>(key, 'GET', 'schools'),
  teachers: (key: string) => adminCall<{ teachers: StaffTeacher[]; classes: StaffClass[] }>(key, 'GET', 'teachers'),
  setLogo: (key: string, id: string, logo: string | null) => adminCall<{ logo: string | null }>(key, 'POST', 'school-logo', { id, logo }),
  add: (key: string, b: { name: string; contactName: string; email: string; logo?: string; seats?: string; teachMode?: TeachMode; access?: Access }) => adminCall<{ email: string; password: string; joinCode: string }>(key, 'POST', 'school', b),
  newPassword: (key: string, id: string) => adminCall<{ password: string }>(key, 'POST', 'school-password', { id }),
  newCode: (key: string, id: string) => adminCall<{ joinCode: string }>(key, 'POST', 'school-code', { id }),
  setSeats: (key: string, id: string, seats: string) => adminCall<{ ok: true }>(key, 'POST', 'school-seats', { id, seats }), // '' = no limit
  builds: (key: string) => adminCall<{ max: number }>(key, 'GET', 'builds'), // saved Free Builds per student, for everybody
  setBuilds: (key: string, max: string, school?: string) => adminCall<{ ok: true }>(key, 'POST', 'builds', { max, school }), // '' for a school = the number for everybody
  setTeachMode: (key: string, id: string, teachMode: TeachMode) => adminCall<{ ok: true }>(key, 'POST', 'school-teach-mode', { id, teachMode }),
  setSees: (key: string, id: string, sees: string[], all: boolean) => adminCall<{ ok: true }>(key, 'POST', 'teacher-sees', { id, sees, all }),
  setOn: (key: string, id: string, on: boolean) => adminCall<{ ok: true }>(key, 'POST', 'school-on', { id, on }),
  remove: (key: string, id: string) => adminCall<{ ok: true }>(key, 'POST', 'school-delete', { id }),
}

// 🎮 chapter results: of one student or one chapter of a class (with the reasons for the stars), or a whole book of a class in short
export type GamesApi = (of: { student: string } | { code: string; id: string } | { code: string; grade: number }) => Promise<Answer<{ games: GameRow[] }>>
export const teacherGames: GamesApi = (of) => call('POST', 'teacher/games', of)
export const schoolGames: GamesApi = (of) => call('POST', 'school/games', of)
// the owner only looks: no stars and no comments
export const ownerGames = (key: string): GamesApi => (of) => adminCall(key, 'POST', 'student-games', of)
export const ownerStudentBuilds = (key: string): BuildsApi => ({
  list: (of) => adminCall(key, 'POST', 'student-builds', of),
  open: (which) => adminCall(key, 'POST', 'student-build', which),
})
