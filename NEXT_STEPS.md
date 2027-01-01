# Circuit Kids: what to do next

_Saved on 11 December 2026. Pick up from here._

---

## 🎬 "Where is this used?" films (3 samples LIVE 1 January 2027, only with the tick)
After a sensor mission one video shows where the world uses the same sensor. It runs by itself, without buttons,
and nothing else can be used until it ends. Samples: Parking helper, Heat alarm, Step counter.
Opens only with the owner's tick "Where is it used? films" (/admin → Access).
After the user's OK: the other 20 sensor missions + the 8 secret missions. Files: `src/uses`, check: `npm run test:uses`.

## 🕵️ Secret missions (LIVE 1 January 2027, only with the owner's tick "Secret missions")
One rare mission in every chapter of Lessons (not in My school book), each right after a known one:
1. The broken cable under the road (after Detective)
2. The LED that can see (after Street light)
3. Talk with light, and trick the spy (after Code SOS)
4. The house that tells on you (after Night light)
5. Find the thief with your ears (after Clap)
6. Stop the car thief (after TV remote)
7. The motor that will break next week (after Robot car)
8. The Wi-Fi that sees through walls (after Dashboard)

## 🆕 New things behind the owner's ticks (2026-12-31)

Everything that was built but not live is on the website, locked for everybody. The owner opens each thing in /admin → 🔑 Access → 🆕 New things.
"Everything" does not include them. Keys in `src/access.ts` (`new:…`):

- Students: `new:start` easier first steps + goal, `new:lab` sensor lab, `new:tries` must-try experiments.
- Teachers (tick for the school): `new:report`, `new:guides`, `new:plans`, `new:films`, `new:pro`.

👁️ Each teacher: /admin → 🏫 Schools & teachers → **What this teacher sees** (`TEACHER_PARTS` in `src/access.ts`, column `teachers.sees`). Never ticked = the usual page.

`new:start` and `new:tries` change the lessons: `src/extras.ts` keeps the choice on the device and starts the app again when another person logs in. The easier lessons are in `src/easy`.

## 📱 A real phone controls the ESP32 on the screen (built 30 December 2026, live 31 December 2026 only with an access code)

- [x] Typed phone code works in missions 124 to 127 (`npm run test:phone`)
- [x] "Use my real phone" under the phone on the board: QR code or 6-number code, the phone opens `/phone`. It goes through the internet, not real Bluetooth, and the screen says so
- [x] One phone per code, no names, nothing is saved. Files: `worker/phoneRoom.ts`, `src/phoneLink.ts`, `src/phoneRules.ts`, `src/components/PhonePage.tsx`, `RealPhone.tsx`, `src/qr.ts`. Check: `npm run test:phone-link` (needs the local server)
- To try it with a phone on the same Wi-Fi: start the website with `VITE_PHONE_SITE=http://<this computer's address>:5173` and `npx vite --host`
- [x] 🔑 Opens only where the owner ticks "📱 Real phone controls the ESP32" in /admin → Access ("Everything" does not include it); the server checks it too
- [ ] The owner tries it with their own phone on the live website
- [ ] Copy it to the branches school-book and arduino-courses

## 🔔 Simple questions, real sounds, nothing jumps away (LIVE 30 December 2026)

- [x] 749 hard questions rewritten in all 63 chapters, 75 in the Arduino lessons, missions and labs. Rule: one short clear question
- [x] Real sounds in all classes (`src/modules/game/sfx.ts`): bell, wood, steel, coal, water, fire, thunder, train … In the game data: `sfx: 'bell'`
- [x] After an experiment the picture stays, one sentence says what was seen (`see`), and the student taps Next. `npm run test:mix` checks both
- [x] Class 7 metals: the student builds a pan, cooks an egg and touches the handle again and again (`PanLab.tsx`)
- [x] Kore's voice for the 1,598 new sentences (30 December 2026)
- [x] 11 more things to build and test (part kind `make`, `src/modules/game/Make.tsx`): iron gate, warm house, window, wet deck, ink, what floats, beach, carts, helmet, wire, lamps
- [x] The owner said on 30 December 2026: put it live. All changes are in Circuit_Kids_All_Changes.pdf on the Desktop
- [ ] Copy it to the branches school-book and arduino-courses
- [ ] The owner and a few students listen to the sounds and say which ones are not right

## 👋 Show it first, then ask + true pictures in all classes (LIVE 28 December 2026)

- [x] Before a new idea is asked for the first time, a small moving picture shows it (all 63 chapters, Classes 6 to 10)
- [x] Logic mistakes fixed in Classes 6, 7, 8 and 10 as well: things that moved by themselves, wrong sizes, directions and numbers
- [ ] Record the voice for the new sentences (until then the phone's own voice reads them)

## 🎨 Free Build saved (LIVE 20 December 2026)

- The Free Build board comes back by itself. 💾 Save keeps it with a name in 📂 My builds (open, rename, copy, delete).
- Owner: /admin → schools → "🎨 Each student can save … Free Builds" (everybody) and 🎨 Builds (one school).
- Teacher: 🎨 Free builds on a class or a student: saved builds + the unfinished board, ▶ Open, 1 to 3 stars, a comment. The school only looks.
- Files: `worker/builds.ts`, `src/buildRules.ts`, `src/builds.ts`, `src/components/MyBuilds.tsx`, `ClassBuilds.tsx`, `BuildDemo.tsx`. Check: `npm run test:builds` (needs the local server).

---

## 💰 NEXT TASK (agreed 18 December 2026): price plans for schools and home students

Prices are before 18% GST (check with an accountant). Starting points, to test with the first schools.

**Schools (per year)**
| Plan | Price | What |
|---|---|---|
| Free pilot | ₹0, 30 days | 1 teacher, 1 class (up to 40), everything |
| Basic | ₹299 / student (min 50) | Chapters 1–8, My school book, stars/badges, teacher page, class codes, progress |
| Pro | ₹499 / student (min 50) | Basic + teaching sessions, code replay, projector demos, real Uno upload, school logo, login limits |
| Whole school | ₹1,50,000 flat, up to 600 students | Pro + teacher training + priority help |
| Government / ATL | ₹99 / student | Basic (or Pro at a discount) |
Extras: teacher training day ₹5,000 · Arduino kit per group (partner) ₹1,500–2,500 · science fair pack ₹50/student. First 5 schools: founder price ₹299 for Pro, in return for a photo story + review.

**Home students**
| Plan | Price | What |
|---|---|---|
| Free | ₹0 | Chapter 1 + wiring lessons, Free Build with basic parts |
| Monthly | ₹149 / month | Everything |
| Yearly | ₹999 / year | Everything |
| Family | ₹1,499 / year | Up to 3 children |
| In a paid school | ₹0 | Covered by the school |

**To build, in this order (suggest & agree each part first)**
1. Plan switches: each school / player has a plan (free, basic, pro, whole, home); Free and Basic hide the Pro features.
2. Plan end dates: access stops or renews after the year; owner sets plan + end date on /admin.
3. Public sign-up for home students (today accounts come only through schools; keep parent consent).
4. Payments (e.g. Razorpay) for home plans; schools pay by invoice.
5. Terms + refund page; GST on invoices.

Then the old order continues: iPhone stay-logged-in → PWA → faster first load → own domain + emails → Chapter 3 keywords 9–12 → split Playground.tsx.

---

## 🤖 Arduino course for every class (built 19 December 2026, live 31 December 2026 only where the owner ticks it in /admin → 🔑 Access)

- A full year for each of Class 6, 7, 8, 9 and 10, each at its own level: 32 weeks × 2 missions = 64 per class, **320 new missions**. Week 4 of each month is a 🐞 bug hunt + a mini project.
- A teacher session for every week (160): hook, ideas, code line by line, questions, high-end example, mistakes, homework.
- **Students:** Home → 🤖 My Arduino course: basics first, then the Quick start, then 📅 This week, then all months. Without a class, finishing a week opens the next one.
- **Teachers and schools:** "🤖 Arduino course" on the class card: hidden (as every class starts), or open up to week N. Teaching a course session opens its week.
- **🚀 Quick start (built 19 December 2026, NOT live):** short weeks before week 1 for students who did not do the class before. 7 weeks, 21 missions: Class 7 gets 2 weeks, Class 8 gets 3, Class 9 gets 4, Class 10 gets 5, Class 6 none.
- **🎯 Skip tests (8: the basics + each Quick start week):** 5 questions from a set of 12 (4 must be right) + one build without help. Not passed: finish one more mission, then try again. This replaces "I know this".
- Without a class, the basics and the Quick start come before week 1 (who has already begun the course goes on). In a class the teacher decides: class card → "🚀 Quick start: On/Off" (starts off), "🎯 Results" (who passed, hard questions, "Let skip"). 7 teacher sessions; teaching one switches it on.
- Files: `src/course/quickContent.ts`, `src/course/quick.ts`, `QuickUnit`, `QuickTest`, `ClassQuick`; `classes.quick_start` in the database; `marks` in the saved progress.
- **🎪 Class 6 teacher sessions are lively lessons (built 19 December 2026, NOT live):** all 32 weeks: 🎁 mystery part (3 clues) and 🔍 meet the part (11 parts, with moving pictures), 🙋 be the Arduino (role play), 🤔 vote: what will happen?, 🧪 on the table (with a kit or without), 🏆 team challenge with 3 levels. A 👩‍🏫 line on every page tells the teacher what to do. 39 to 49 minutes; the typed code is now an extra at the end.
- 🎒 Month 1 to 8 above the Class 6 sessions: a page to print with everything to bring.
- Files: `src/teach/lively6.ts`, `src/teach/partCards.ts`, `PartPicture`, `PrepareMonth`. Other classes can get the same slides: give them a list like `LIVELY_6`.
- 5 new year badges. Lists (arrays) show in 📦 the watch; more lines of code are explained.
- Files: `src/course/` (missions and sessions), `src/components/CoursePage.tsx`, `classes.course_week` in the database (added by itself at the first request).
- **To go live:** owner checks → commit → deploy.
- Known, older: on a brand-new empty database the server must start twice before logins work (the columns for "one device" are only added at the second start). The live database is not affected.

## 🆕 15 December 2026: user requests (LIVE)

- **Student logins:** owner sets a number per school (`/admin` → 🎟️ Logins), the school sets a share per teacher (`/school` → 🎟️ Logins). One login = one student in a class. Empty = no limit. Shares can't add up to more than the school's number.
- **Lessons per class:** teacher picks what each class sees (`/teacher` → 👁️ Lessons). New classes start with Chapter 1; classes made before this keep everything.
- **School looks at one teacher:** `/school` → 📊 Classes & students → tap a student to see what they finished (teachers can do this too).
- **Leaving a class:** only the teacher or school can take a student out.
- Not covered: guests, and accounts made without a class code, still see every lesson.

---

## 👆 Learn to connect wires (LIVE 18 December 2026)

- Before Mission 1: lesson **Let's connect wires!** (`learn-wires`). A hand shows press → drag → let go; the student copies it and learns why a full loop is needed. No GND here.
- In Mission 1 the same hand shows each wire on the real board until it is laid (or "Got it"). 💡 Help me shows the hand in every mission.
- After Mission 1: lesson **Plus, minus and GND** (`learn-plus-minus`): battery signs, LED legs, 5V/GND, sensor legs, parts that work both ways, short circuit.
- Wires on the board: red = +, black = − or GND, green = all others (`src/wireColors.ts`). The names of the dots show while a wire is laid.
- Both lessons are always open, also when a teacher opened only some steps, and they are on top of My school book.
- Phones: new parts keep their dots away from the zoom buttons and boxes.
- ✨ Clean wire (`src/cleanWire.ts`): right-click a wire (phones: tap it) for straight lines and square corners around the parts.
- The code window starts closed; 🧩 Code blinks when the next step is code.
- Typing box: clicks land on the right word, and suggestions only open while typing.
- 💾 Circuit, blocks and code of every mission come back (`src/savedBoard.ts`, `boards` in the saved progress). "Start this mission again from zero" is in the yellow step list.
- Breadboard (LIVE 18 December 2026). Part, lesson, practice mission, teacher session, and the first 5 Arduino missions.
- Next: test the breadboard with students, then decide about the other Arduino missions.

### ✍️ Students write their own code (LIVE 2026-12-18)
- 💡 Code help: the next hint opens after a change in the code, or after 1 minute. The answer can be read (with the meaning of each line) but not copied or put in.
- ✨ Type it for me: 2 lines per mission, then Volt shows only the letters.
- 🤔 Volt asks one easy question after a big help (`src/codeQuestion.ts`). A wrong answer shows the meaning and lets them try again.
- Teachers and schools: student → ▶ See → a replay of how the code was written, coloured by who wrote it (`src/howText.ts`, `src/howWritten.ts`, table `how_written`). Recording stops when the mission is finished.
- A teacher's demo keeps the one-click code and has no limits. Check with `npm run test:how`.
- Sign-up: the class code has its own green box and says which class you will join. A class code typed in the teacher or school box is moved there (before: the account was made without a class, with no warning). The teacher's list refreshes when they come back to the page.

### 📱 One device per student (LIVE 2026-12-18)
- A new login ends the student's other logins (`sessions.ended`); the old device checks `/api/alive` every 30 s and shows why. Unsent work stays there and is sent at the next login on it.
- Teachers/schools: ⚠️ "N devices today" (4 or more, `players.switches`), and 🔑 gives a student a new password (logs out every device). Teacher and school logins are not limited.

### 📖 School book switch (LIVE 2026-12-18)
- Each class: 📖 School book: Hidden / Shown (teacher's class card, and the school's class list). New and existing classes start hidden (`classes.show_book`). Students without a class always see it.

## 👆 Easier wires on phones (LIVE 17 December 2026)

- **Too many taps on the empty board** (the 4th) take the unfinished wire away, and Volt says so. With a mouse nothing changes (Esc cancels).
- **Bigger touch area around the dots** on touch screens, also when zoomed out; the dot nearest to the finger is taken.
- **The zoom buttons hide** while a finger lays a wire. Code: `TOUCH_CORNERS`, `dotSize` and `nearestTerminal` in `src/Playground.tsx`.

## 🔬 Experiments: every chapter with and without an Arduino (LIVE 17 December 2026)

- **65 new missions without an Arduino** ("experiments") and one with it (Brake in time, Class 9). Every chapter of Classes 6 to 10 now has at least one of each, 5 missions at most.
- Each one: a real problem, a guess first, a little world to play with, 2 to 4 things to find out, a lesson with its own pictures, a quiz question. Models say that they are models.
- **In My school book** each mission shows 🔋 Without Arduino or 🤖 With Arduino. ⭐ Extra = after the first one of each kind.
- **Teaching sessions:** 126 in all. Every experiment adds a "Guess first" idea to its session, made from the mission itself (`src/teach/index.ts`).
- **Where things are:** `src/lab/class6.tsx` … `class10.tsx` (one spec per experiment), `kit.ts` (makes the mission), `draw.tsx` (drawing helpers), `src/components/LabPanel.tsx`.
- **A new experiment:** write the spec, add the id to `src/schoolBooks.ts` and to a session in `src/teach/books*.ts`, then `npm run make:finished -- id`, `npm run test:missions -- id`, `npm run lab:sheet -- id` (pictures to look at), `npm run test:teach`.
- **To do:** a teacher should read the science; try it on real phones; a class that was given another class's book may need the new missions opened in 👁️ Lessons.

## 📖 School book missions: all 98 built (LIVE 17 December 2026)

- **Every chapter of Classes 6 to 10 now has its two missions.** The 100 "Coming soon" places are filled by 98 new missions (two are shared: Mirror beam alarm in Classes 7 and 10, Electromagnet crane in Classes 8 and 10).
- Each one has steps with hints, 💡 Help me, a finished version for teachers, a lesson with a quiz question, and works with blocks and typed code.
- **60 new teaching sessions** on `/teacher`, one for each book chapter with new missions (122 sessions in all).
- New parts: test probes 🔬, magnet sensor 🧭, electromagnet. A heater is a red light on a relay.
- Bug fixed on the way: with typed code, a button nobody touched could look pressed for a moment just after Start.
- **Where things are:** `src/book/class6.ts` … `class10.ts` (missions, made with `src/book/kit.ts`), `src/teach/books6to8.ts` and `books9to10.ts` (sessions).
- **Checks:** `npm run test:missions` plays all 98 (add ` -- word` for some), `npm run test:teach`. After a change in a circuit: `npm run make:finished -- word`.
- **A student's own class book is always open**, without waiting for the teacher (`src/openSteps.ts`). The Classes page still shows only what the teacher opened.
- **To do:** a few missions should be tried by a real class, and a teacher should read the science.

## 📖 My school book: all NCERT classes 6 to 10 (LIVE 16 December 2026)

- **The class they study in** is a must at sign-up. Older accounts are asked once after login ("Ask me later" is allowed), and it can be changed in ⚙️ My account.
- **A student sees only the book of their own class.** 63 chapters in all, 26 ready mission places, 100 marked 🛠️ Coming soon. Leaving a mission returns to its chapter. Guests see all five books.
- **Teachers open other books per class:** `/teacher` → 📖 Books (for example Class 8 for Class 7A). The book's ready missions open with it. Closing the book hides it, but its missions stay open until changed in 👁️ Lessons.
- **In a teacher's class, only the teacher changes the class a student studies in** (Students list → Studies in). Players without a teacher change it in ⚙️ My account.
- **Whole class signing up together:** students with a correct class code no longer count in the limit of 30 new accounts an hour per internet connection (300 an hour per class instead). 60 wrong class codes an hour are allowed, then codes stop for that connection.
- **When a mission is built:** in `src/schoolBooks.ts`, change its `soon(...)` to `ready(id, ...)`. `npm run test:teach` checks 2 to 5 missions per chapter, with and without an Arduino.
- **Next:** build the 18 Class 7 missions, starting with Chapters 1 and 2.

---

## 🧪 Show a mission to the class (LIVE 16 December 2026)

- **`/teacher` → 🔧 Show a mission:** any mission, with a search box, also ones not open for the class. For both Teach by teacher and Own teach.
- **In a teaching session** every mission has its own page. ← Back returns to the same page.
- **🔨 Build it live** starts like the students' version. **✨ Show it finished** has parts, wires and code ready. **↺ Start again** clears it for the next class.
- Nothing is saved, and it does not open the mission for the students. The Secret code lock starts as the AND lock: turn it into the OR lock with the class.
- Files: `src/components/MissionDemo.tsx`, `MissionPicker.tsx`, `src/finished.ts` (typed code), `src/finishedCircuits.ts` (made by `npm run make:finished`: run it after adding a mission or changing a plan in `src/guides.ts`). `npm run test:teach` checks them.

---

## 🧲 Magnets (built 15 December 2026)

- **Three lessons in Chapter 2:** What is a magnetic field? · Make a magnet with electricity · Motor and generator (after the fan mission). Each has its own teaching session with a **🧪 Try it** page: a real class experiment with safety notes.
- **A 🧲 Magnet moment in every chapter:** one slide in an existing lesson. Chapter 3 also has a bicycle computer to code live.
- Now 62 sessions cover all 123 lessons and missions. A chapter badge already earned stays, even when the chapter gets new lessons.
- Files: `src/lessonsMagnets.ts`, `src/magnets.ts` (field maths), `src/components/Magnet*.tsx`, `src/teach/others.ts`. `npm run test:teach` takes about 2 minutes.

---

## 📽️ LIVE 15 December 2026: "Teach by teacher" or "Own teach"

- **Owner chooses per school** (`/admin`, when making a school, or later with the two buttons in the school's row). **Own teach** = as before. Existing schools stay on Own teach.
- **Teach by teacher:** `/teacher` shows 📽️ Teaching sessions: 59 sessions cover all 120 lessons and missions. 📝 Prepare (notes) → ▶ Teach (full screen, voice) → ✅ Taught opens them for that class. 🔓 Just open skips the teaching. New classes start with nothing open.
- **Every session:** opening question, animated lesson, related ideas, high-end example, questions with answers. Chapter 3 also has live coding, find the mistake and homework. Chapters 4 to 8 show the mission's program as real code.
- Texts: `src/teach/coding.ts` (Chapter 3) and `src/teach/others.ts`. Check: `npm run test:teach`, `npm run test:schools`.

## ⭐ Latest (11 December 2026): cloud accounts + schools are LIVE

**https://circuits-kids.heshwarece.workers.dev**: Cloudflare (Workers), connected to github.com/heshwar274/circuits-kids.
Every push to `master` updates it in 1–2 minutes. Live commits up to `70461a6`.
Database: Cloudflare D1 `circuits-kids-db` (Asia-Pacific). Secrets: `ADMIN_PASSWORD`, `APP_SECRET` (both Type **Secret**).

| Who | Page | Can do |
|---|---|---|
| Owner (you) | `/admin` | all players · make school accounts (password + school code + logo) · approve/manage any teacher |
| School | `/school` | share the school code with teachers · approve teacher requests · new passwords · add classes · switch teachers off · see all its students |
| Teacher | `/teacher` | ask for an account with the school code · see own classes + codes · see own students' progress |
| Student | sign-up / ⚙️ My account | type a class code (optional) or join later · sees the lessons the teacher opened · school logo on Home |

"Done" messages (school/teacher passwords, codes) have **📧 Send with Gmail** / **✉️ Email app** buttons: they open a ready email from your own email; you press Send.

### Lessons from going live
- `npx wrangler login` can't reach this PC's localhost → use `npx wrangler login --device`.
- `! npx wrangler secret put …` in the Claude chat saves an **empty** value. Add secrets in the Cloudflare dashboard: Workers & Pages → circuits-kids → Settings → Variables and Secrets → + Add → **Type: Secret** (a Text variable gets deleted on deploy; `keep_vars: true` now guards against that).

### 🔔 One message a day (28 December 2026)
- A student switches it on (card on Home, or ⚙️ My account). Every evening at 18:00 India time one message comes; 19:00 is a second try for devices the first one missed.
- Code: `worker/remind.ts` (words: `DAILY`, sending), `src/remind.ts`, `src/components/RemindMe.tsx`, `offline/sw.js`. Time: `crons` in `wrangler.jsonc`. Test: `npm run test:remind`.
- iPhone and iPad: only after 📲 Install app.
- 🛑 Stop all messages: take `"30 12,13 * * *"` out of `crons` and push.

### Next plan (agreed order)
1. **You:** test the whole flow on the live site (/admin → test school → /teacher request → /school approve → kid signs up with class code → logo on Home → kid shows for teacher), on Android and an iPhone. Ask your friend to log in once so the old account moves to the cloud.
2. **Stay logged in on iPhones**: Safari wipes site data after 7 days unused → on open, ask the server "still logged in?" and continue automatically. ← **start here next session**
3. 📲 **Installable app (PWA)**: LIVE since 2026-12-23 (checked by the user).
   - Code: `offline/` (offline files + list made at each build), `src/installApp.ts`, `InstallButton.tsx`, `NewVersion.tsx`. Test: `npm run build`, `npm run dev:server`, then `npm run test:offline`.
   - 🛑 Something wrong with the installed app? Set `OFFLINE_APP_OFF = true` in `offline/plugin.ts` and push. Every device then removes its offline files when online; unsent work stays. Never just delete `sw.js`.
   - After merging `arduino-courses`: measure the download size again (all built files are kept on the device).
4. ⚡ Faster first load: split the 970 kB code file.
5. 🌐 **Own domain + emails** when bought: see `my_learn.doc` section 16 (domain → custom domain → SITE_URL/redirect/title → hello@ forwarding → Resend + `RESEND_API_KEY`/`MAIL_FROM` secrets → SSL Full strict). Then the teacher weekly class summary email, and the privacy page contact email (`src/components/Privacy.tsx`).
6. Chapter 3 keywords 9–12.
7. Split `src/Playground.tsx` (~2,800 lines) into smaller files.
8. Real board, Phase 1 (Chrome/Edge on a computer only, not phones).

---

## 0. Where things stand right now

| What | State |
|---|---|
| Chapters 1–7, all parts, realistic drawings, shelf tabs | ✅ Committed |
| Chapter 3 "Arduino coding" (typed code, editor, 4 lessons, 7 practicals) | ✅ Committed (`a333b4a`), **not yet checked in a real browser** |
| Login / register pages (local accounts, avatars, guest mode, saved stars + code) | ✅ Committed (`f5e2b36`), **not yet checked in a real browser** |

**Files of the login work:** `src/auth.ts`, `src/progress.ts`, `src/components/Welcome.tsx`, plus changes in `src/App.tsx`, `src/components/Home.tsx`, `src/store.ts`.

### Your checklist before we continue
- [ ] Run `npm run dev` and try everything in Chrome.
- [ ] Chapter 3: does the cursor in the code editor line up with the letters? Do Step mode, ⬆ Upload and the 🐞 error lines look right?
- [ ] Login: register a player, log out, log in again. Are the stars and code still there?
- [ ] Note anything to fix and tell Claude.

---

## 1. The agreed order of work

1. **Fix anything you found** while checking (login pages are already committed).
2. **Clean up the code panel (on screen):**
   - One tidy toolbar: `sketch.ino` · ✓ Check · ⬆ Upload (main) · 👣 Step + ➜ next · (later 🔌 board chip). Tabs become icons ✍️ 🖥️ 📖.
   - Errors shown **under the faulty line** instead of stacked boxes.
   - **One slim status bar** for messages ("Line 6: Pin 13 turns ON").
   - 📦 Variables in a fold-out drawer.
   - Typing suggestions as a **small pop-up at the cursor**.
   - Drag to resize the panel; A− / A+ text size.
   - Blocks panel gets the same header/toolbar style.
3. **Tidy the program code behind it:** split `src/Playground.tsx` (~1900 lines) into smaller files (board drawing, shelf, Volt messages, tools corner, code panel hookup). Nothing changes on screen.
4. **Real board, Phase 1** (see section 3).
5. Then continue with the other plans below (age tracks, Google Drive, Chapter 3 keywords 5–12).

---

## 2. Decisions still waiting for you

| Question | Claude's suggestion |
|---|---|
| Birth date: exact date, or month + year? | Month + year |
| School name: required or optional? | Optional (plus class/grade) |
| Ages 6–8: blocks first, typing later? | Yes, blocks first for 6–8; typing default for 9+ |
| Lock later chapters, or only recommend? | Only recommend ("⭐ Start here") |
| Keep local accounts next to Google sign-in? | Yes |
| Drive folder visible (so kids see their `.ino` files)? | Yes, visible |
| Where will the website be hosted (address)? | Vercel / Netlify (free HTTPS) |
| Real boards to test with? Genuine Uno or clone (CH340)? ESP32? | Needed for real-board testing |
| OK with a small paid compile server later (Phase 4)? | Yes, for full Arduino IDE replacement |

---

## 3. Plan: replace the Arduino IDE (real boards)

**Status 2026-12-17: ⬆ Upload to a real Uno + real Serial Monitor are BUILT. The website has the code, but the row stays hidden until the server has COMPILER_URL (/api/health → uno).**
- Website: `src/real/` (port, flash = STK500 bootloader, uno = store), `src/components/RealBoard.tsx` (Upload row, Serial tab).
- Server: `worker/build.ts` (`POST /api/build`, login needed, results kept in the `builds` table) → `compiler/server.mjs` (arduino-cli).
- On a new PC: put arduino-cli in `.compiler/`, run `npm run compiler:setup` once, then `npm run dev`.
- Test without a board: `npm run test:real` (pretend Uno + all mission codes).
- Every ⬆ Upload first shows the do’s and don’ts (OK sends); ⏹ Stop stops at once and shows a message (`RealBoardPopups.tsx`).
- ⏹ Stop Arduino sends an empty program (`src/real/empty.ts`); ▶ Start Arduino sends the last upload again.
- Upload tested on the real Uno 2026-12-17 (works).
- **Container for the website: LIVE 2026-12-18 (Workers Paid on).** `compiler/Dockerfile` + `worker/compiler.ts` (starts it, stops it after 5 quiet minutes) + `containers` in `wrangler.jsonc`. Check: `/api/health` → `uno: true`.
- Emergency stop: in the Cloudflare dashboard add the variable `UPLOADS_OFF` = `yes`. Limit: 2000 new programs a day for everyone together (`PER_DAY` in `worker/build.ts`).
- Later: ESP32, Android, real versions of the Kids* helpers.


**Idea:** build and test the circuit here → plug in a real board → the same code runs on it.

**Only when a board is plugged in:**
- The **first time** on a computer, Chrome shows its "pick a device" box once (browser security; cannot be skipped).
- After that the site **detects the board automatically** when plugged in and shows "🟢 Arduino Uno connected". No board = nothing shown, simulator works as now.
- Board type is recognised from its USB identity (genuine Arduino, CH340 clone, ESP32's CP2102/CH340).

| Phase | What | Needs |
|---|---|---|
| **1** | Auto-detect + 🔌 board chip + **real Serial Monitor** + parts list per mission + download `.ino` | Chrome/Edge, a real Uno |
| **2** | 🔨 **Breadboard "real-life view"** + **step-by-step build guide** + **safety check** before upload | Nothing extra |
| **3** | ⚡ **Live mode:** flash a helper firmware once, then instant upload, **Step mode on the real board**, real ↔ virtual comparison ("the real button on pin 2 never changes, check its wire") | Real Uno (later ESP32) |
| **4** | 📦 **Real compiled upload** via a small cloud server running `arduino-cli`, + ESP32 flashing (esptool-js) | A small server (Docker host, e.g. Fly.io / Railway / VPS) |

### What's needed to use real boards
- **Browser:** Chrome or Edge on Windows / Mac / Linux / Chromebook. (Not iPad/iPhone, Firefox, Safari.)
- **Secure site:** `https://` or `localhost`.
- **USB data cable**, not a charge-only cable (the #1 "not detected" problem).
- **Driver (sometimes):** clones (CH340) and many ESP32s (CP2102/CH340) may need a free driver on Windows / older Mac. Genuine Uno needs none.
- **Port must be free:** close the Arduino IDE or other apps using the board.
- **Boards:** Arduino Uno R3 (or clone), ESP32 DevKit. (Uno R4 later.)
- **Live mode:** helper firmware flashed once (the site does it).
- **Full upload:** the compile server (Phase 4).
- **Building in real life:** breadboard, jumper wires, parts.

---

## 4. Plan: age-based learning (registration)

**Ask at registration:** birth month + year, class/grade, school (optional), prior knowledge (🌱 never built a circuit / ⚡ built circuits / 💻 coded a board) + optional 1-minute placement quiz.

| | 🌟 Sparks (6–8) | ⚡ Inventors (9–12) | 🚀 Engineers (13+) |
|---|---|---|---|
| Words | Very simple, big text | As today | More technical |
| Narration | Read aloud by default | Video mode | Reading mode |
| "Deeper" slides | Hidden | Tap to open | Shown |
| Formulas | Hidden | Simple | With real units |
| Quiz | 1–2 picture questions | 3 | 3–5 harder |
| Coding | Blocks first, typing later | Typing + suggestions | Typing + pro challenges |
| Hints | Early, with pictures | As today | Only when asked |

- **Start point** from prior knowledge: beginner → Ch1; circuits → Ch1–2 marked "✓ You know this"; coded → start Ch3/4.
- **Recommend, don't lock**; "⭐ Start here" badge.
- **Level adjusts itself** from quiz results and hints used; a **profile page** to change details later.
- **Tasks:** A) new registration steps + placement quiz + profile page → B) age-track settings → C) simpler + pro text for Chapters 1–3.
- **Privacy:** for under-13s, if data ever goes online, a parent's email + consent is needed (COPPA).

---

## 5. Plan: save to the player's Google Drive

- Works only with **"Sign in with Google"** (just typing an email gives no access).
- Saves a **"Circuit Kids" folder** in their Drive: `progress.json` (stars, quiz results, time, badges) + `sketches/*.ino` (real Arduino files they can open in any Arduino tool).
- Uses the narrow Drive permission: only files our app creates.
- Under-13s: sign in with a **parent's** account (Family Link may block children's accounts); school accounts may be blocked by the school admin.
- Needs a simple **privacy policy page** (Claude can write it) before the public can use it.

### Steps for you: create the Google Client ID (~10 min)
1. Go to **console.cloud.google.com** and sign in with **your** Google account.
2. **New project** → name `Circuit Kids` → Create.
3. **APIs & Services → Library** → search **Google Drive API** → **Enable**.
4. **APIs & Services → OAuth consent screen** → **External** → app name `Circuit Kids`, support + developer email → scopes: `.../auth/drive.file`, `email`, `profile` → add your email as a **Test user**.
5. **APIs & Services → Credentials → Create credentials → OAuth client ID** → **Web application** → Authorized JavaScript origins: `http://localhost:5173` (add the real site address later) → Create.
6. Send Claude the **Client ID** (ends with `.apps.googleusercontent.com`). It is safe to share. **Do not** send the Client secret.

---

## 6. Plan: Chapter 3, remaining keywords

| Task | Lessons + practicals |
|---|---|
| **Keywords 5–8** | `digitalRead` & `INPUT_PULLUP` (button lamp, 🐞 forgot INPUT_PULLUP) · `if`/`else` (night light, 🐞 `=` vs `==`) · `for` (SOS, countdown) · Serial Monitor (hello world, knob reader, 🐞 forgot `Serial.begin`) |
| **Keywords 9–12** | `analogRead`/`map`/`analogWrite` (dimmer) · `tone` (tune) · `#include` + `Servo` (robot arm) · `while`/`millis`/functions + **final challenge** (traffic light with crossing button, from an empty page) |
| **Then** | "💡 Try it in code" starter for every block mission in Chapters 4–7 |

**Later ideas:** code badges (🐞 Bug hunter, 👣 Stepper), "copy for real Arduino" button, hint ladder when stuck, more sensors (IR remote, joystick, 7-segment display, NeoPixel strip, keypad, DHT11).

---

## How to continue

Open Claude Code in this folder and say, for example:
> "Read NEXT_STEPS.md. I've checked everything: here is what to fix … then commit the login work and start the code panel clean-up."
