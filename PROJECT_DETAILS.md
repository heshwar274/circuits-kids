# ⚡ Circuit Kids — complete project details

_Written 18 December 2026. Everything here was read from the code itself._

Circuit Kids is a website where children (about 8 to 16 years old) learn electricity, electronics and Arduino coding **by building circuits on screen**, step by step, with **Volt the robot** as their guide. Schools and teachers run classes on it, and finished code can be uploaded to a **real Arduino Uno**.

| | |
|---|---|
| **Live website** | https://circuits-kids.heshwarece.workers.dev |
| **Code** | github.com/heshwar274/circuits-kids (public), branch `master` |
| **Hosting** | Cloudflare Workers (paid plan) + D1 database + Containers |
| **Deploys** | every push to `master` builds and goes live in about 2 minutes |
| **Size** | 188 source files, about 40,000 lines of TypeScript, 45 commits (3 Dec 2026 to today) |

---

## Contents

1. [What is inside, in numbers](#1-what-is-inside-in-numbers)
2. [Who uses it](#2-who-uses-it)
3. [All features](#3-all-features)
4. [Technology](#4-technology)
5. [How it works inside](#5-how-it-works-inside)
6. [Folders and every file](#6-folders-and-every-file)
7. [Server: every API route](#7-server-every-api-route)
8. [Database: every table](#8-database-every-table)
9. [Code samples](#9-code-samples)
10. [The full learning path: every chapter, lesson and mission](#10-the-full-learning-path)
11. [Parts, sensors, worlds, libraries](#11-parts-sensors-worlds-libraries)
12. [Running it on a computer](#12-running-it-on-a-computer)
13. [Tests and checks](#13-tests-and-checks)
14. [Deploying and settings](#14-deploying-and-settings)
15. [Safety and privacy](#15-safety-and-privacy)
16. [How to add things](#16-how-to-add-things)
17. [History: every commit](#17-history-every-commit)
18. [What is next](#18-what-is-next)
19. [Promo files](#19-promo-files)

---

## 1. What is inside, in numbers

| What | Count |
|---|---|
| Steps on the learning path | **291** |
| Missions (build + code) | **235** |
| Lessons (read or watch as video) | **56** |
| Main chapters | **8** (Electricity basics → ESP32 & the internet) |
| School book chapters | NCERT **Class 6 to 10** (5 books, 63 chapters) |
| School book experiments (without Arduino) | **65** |
| Teaching sessions for teachers | **126** |
| Real-life worlds | **17** |
| Sensors in "Sensors in real life" | **14** (16 sensor modules in all) |
| Chapter badges | **13** |
| Missions with a ready block answer | **132** |
| Code libraries in the 📚 Library Manager | **12** |

---

## 2. Who uses it

| Who | Page | What they can do |
|---|---|---|
| **Student** | `/` | Sign up (age, class, parent consent, class code), learn lessons, build missions, write code, earn stars and badges, Free Build, My school book, upload to a real Uno |
| **Guest** | `/` | Try everything without an account (nothing saved in the cloud) |
| **Teacher** | `/teacher` | Ask for an account with the school code; classes and class codes; choose lessons per class; 📖 school book on/off; 📚 extra books; students' progress; ▶ replay of how code was written; 🔑 new student passwords; 🔧 show any mission on the projector; 📽️ teaching sessions |
| **School** | `/school` | Approve teachers; share the school code; set login limits per teacher; all classes and students; logo; class switches |
| **Owner** | `/admin` | Make school accounts; every player; Teach-by-teacher or Own-teach per school; logins per school; send weekly report |
| **Parents** | `/privacy` | The privacy page in plain words; weekly progress email (when email is switched on) |

---

## 3. All features

### Learning
- **Lessons with Volt**: short slides with animated pictures, read or **watch as a video** with Volt's voice (browser speech, `src/narrator.ts`). A quiz at the end; **0 stars sends the child back** to relearn.
- **Teach before use**: a mission only uses what a lesson already taught.
- **Wiring lessons first**: "Let's connect wires!" (a hand shows press → drag → let go) before Mission 1; "Plus, minus and GND" after it.
- **Missions**: yellow step list, hints, checks after each step, ⭐ stars, explore ideas after finishing.
- **💡 Help me**: shows one correct way to wire every mission (`src/guides.ts`), with the moving hand.
- **Hints for mistakes** and after **2 minutes stuck**.
- **Mission checks**: no loose parts, the current code must really run, short circuits are caught.
- **🏅 Badges**: one per chapter.
- **Magnets**: 3 lessons in Chapter 2 and a 🧲 Magnet moment in every chapter.

### Building
- Drag parts from the shelf, draw wires between dots; zoom and move (two fingers on phones).
- **Real circuit solver** (`src/sim.ts`): voltages and currents, LEDs burn without a resistor, Ohm's law.
- **🔳 Breadboard** that works like a real one (rows of 5, power rails).
- **Wire colours**: red = +, black = − / GND, green = others. ✨ Clean wire (square corners).
- **💾 Saved boards**: every mission's circuit, blocks and code come back.
- **Free Build**: every part unlocked. The board saves itself; 💾 Save keeps a named build in 📂 My builds. Teachers see builds (and the unfinished board), give 1 to 3 stars and a comment. The owner sets how many builds a student can save.

### Coding
- **🧩 Blocks** (`src/program.ts`), shown as real code too.
- **✍️ Typed Arduino C++** (`src/arduino/lang.ts`, `run.ts`): a friendly checker and a pretend board that runs it 20 times a second.
- **👻 Ghost letters**: the next line shows faint; Tab fills it in.
- **💡 Code help** ladder; ✨ **Type it for me** only 2 lines per mission; 🤔 **Volt asks** a question after big help.
- **🐞 Bug missions**: ready code with a mistake to find.
- **Serial Monitor**, step-by-step mode, error lines in plain words (`src/arduino/explain.ts`), word book (`words.ts`).
- **📚 Library Manager**: install libraries, then `#include` them.
- **⬆ Upload to a real Arduino Uno** (Chrome/Edge on a computer): code → server compiler → USB.

### Real-life worlds
When the circuit and code are right and Start is on, a world appears behind the board: lighthouse, parking garage, farm, kitchen, street, house, door, museum, park, greenhouse, track, factory, living room, school gate, garden, room, night sky. Only related things are shown.

### School books (NCERT Class 6–10)
- **📖 My school book**: each student sees only their own class's book.
- Every chapter has missions **with and without Arduino**; 🔬 experiments with a guess first, a moving model, a quiz.
- The teacher **shows or hides** it per class (new classes start hidden), and can open extra books.

### Teachers and schools
- School account → approves teachers → classes with **class codes** → students join.
- **Login limits** per school and per teacher.
- **Lessons per class** (👁️ Lessons).
- **Teach by teacher**: 📝 Prepare → ▶ Teach (full screen) → ✅ Taught opens it for the class.
- **🔧 Show a mission**: 🔨 Build it live or ✨ Show it finished; nothing is saved.
- **▶ Code replay**: how a student wrote the code, coloured by who typed it (student, Volt, pasted…).
- **📱 One device per student login**; ⚠️ warning at 4+ devices a day; 🔑 new password.
- Weekly progress email (built; waits for an email service).

### Everywhere
- Works on laptops, tablets and **phones** (portrait layout, bigger touch areas).
- 🌙 / ☀️ light and dark look; sounds can be muted.

---

## 4. Technology

| Layer | What |
|---|---|
| Website | **React 19**, **TypeScript 6**, **Vite 8**, **Tailwind CSS 4**, **Zustand 5** (state) |
| Drawings | Hand-made **SVG** React components (parts, scenes, worlds) — no image files for parts |
| Sound | Web Audio (beeps made in the browser, `src/sound.ts`) and Speech Synthesis (Volt's voice) |
| Server | **Cloudflare Worker** (`worker/index.ts`), plain `fetch` handler, no framework |
| Database | **Cloudflare D1** (SQLite) `circuits-kids-db`; tables made on the first request |
| Compiler | **arduino-cli 1.6.0** in a **Cloudflare Container** (Docker, `compiler/Dockerfile`) behind a Durable Object (`worker/compiler.ts`) |
| Real board | **Web Serial** + STK500 bootloader protocol written in TypeScript (`src/real/`) |
| Email | Resend (switched off until `RESEND_API_KEY` and `MAIL_FROM` are set) |
| Weekly job | Cron `30 3 * * 1` (Monday 09:00 India time) |
| Checks | ESLint 10, `tsc -b`, own test scripts (`scripts/`) |

Dependencies (from `package.json`): react, react-dom, zustand, tailwindcss, @tailwindcss/vite; dev: vite, @vitejs/plugin-react, typescript, typescript-eslint, eslint, wrangler, @cloudflare/workers-types.

---

## 5. How it works inside

```
 Browser (React app)                         Cloudflare
 ┌──────────────────────────┐   /api/*    ┌──────────────────────────┐
 │ store.ts  (board state)  │ ─────────▶ │ worker/index.ts          │
 │ sim.ts    (circuit maths)│            │  accounts, progress,     │
 │ runtime.ts (blocks run)  │            │  schools, teachers       │──▶ D1 database
 │ arduino/run.ts (C++ run) │            │ worker/build.ts ─────────┼──▶ Compiler container
 │ real/ (USB to the Uno)   │ ◀───────── │  (arduino-cli)           │    (arduino-cli)
 └──────────────────────────┘  program   └──────────────────────────┘
          │ Web Serial (USB)
          ▼
     Real Arduino Uno
```

1. **The board** lives in `src/store.ts` (parts, wires, selected part, running or not).
2. **`src/facts.ts`** turns the board into short facts (`has:led`, `ledWired`, `lit:red`, `code:write`…). Every mission step is a check on these facts.
3. **`src/sim.ts`** solves the circuit (nodes, resistances, voltages, currents): LEDs glow, motors spin, buzzers beep.
4. **`src/runtime.ts`** runs block programs; **`src/arduino/run.ts`** runs typed code, both 20 times a second, driving the pins.
5. **Worlds** (`src/components/Worlds*.tsx`) read the same state and show the real-life scene.
6. **Progress** is saved locally and to the cloud (`src/auth.ts`, `PUT /api/progress`).
7. **Upload**: `POST /api/build` → compiler → Intel HEX → `src/real/flash.ts` writes it over USB.

---

## 6. Folders and every file

```
circuits-kids/
├── src/            the website (React)
│   ├── components/ screens and drawings
│   ├── arduino/    typed Arduino code: checker, runner, words, ghost letters
│   ├── book/       NCERT Class 6–10 missions
│   ├── lab/        🔬 experiments without Arduino
│   ├── teach/      teaching sessions for teachers
│   └── real/       USB upload to a real Uno
├── worker/         the server (Cloudflare Worker)
├── compiler/       arduino-cli server + Dockerfile
├── scripts/        dev runner and test scripts
├── public/         icons and static files
├── wrangler.jsonc  Cloudflare settings
└── NEXT_STEPS.md   the plan and the record of what is live
```

### `src/` — app logic
| File | Lines | What it does |
|---|---|---|
| `src/App.tsx` | 90 | 📖 came in through My school book: leaving a mission or lesson goes back there, not to Classes |
| `src/Playground.tsx` | 3314 | the tabs of the Free Build shelf |
| `src/Root.tsx` | 16 | extra pages, loaded only when opened: /privacy (parents), /teacher, /school, /admin (owner) |
| `src/auth.ts` | 466 | Player accounts: register, log in, and keep each player's stars and code. |
| `src/badges.ts` | 54 | 🏅 One badge for every chapter, earned when all its lessons and missions have a star. |
| `src/board.ts` | 77 | The two microcontroller boards: Arduino Uno (5 V) and ESP32 (3.3 V, with WiFi and Bluetooth). |
| `src/breadboard.ts` | 154 | 🔳 The breadboard. Holes a–e of one number are joined inside (a short line of 5), so are f–j, |
| `src/breadboardShape.ts` | 21 | The size of the breadboard, the places of its holes, and which holes are joined inside. |
| `src/cleanWire.ts` | 142 | ✨ Clean wire: finds a neat way for one wire. Only straight lines and square corners, |
| `src/cloud.ts` | 257 | Talking to the Circuit Kids server (worker/index.ts). Every call answers |
| `src/codeHelp.ts` | 157 | The 💡 Code help: a block program told in kid words, one line per block. |
| `src/codeQuestion.ts` | 77 | 🤔 One easy question after Volt helped a lot: about a line of code, or about the order of the blocks. |
| `src/ding.ts` | 23 | ✨ a soft two-note ding when a line is typed right (quiet, and silent when the sound is muted) |
| `src/facts.ts` | 354 | "Facts": short words for what is true on the board right now (e.g. 'lit:red', 'hot', 'ledWired'). |
| `src/finished.ts` | 74 | ✨ "Show it finished" (teacher's demo): every mission with its parts, wires and code already in place. |
| `src/finishedCircuits.ts` | 4007 | Made by scripts/make-finished.ts (npm run make:finished). Do not change by hand. |
| `src/guides.ts` | 167 | 💡 "Help me": one correct way to wire every mission. |
| `src/howText.ts` | 151 | ✍️ How a student wrote the code of a mission: every edit, and who made it. |
| `src/howWritten.ts` | 190 | ✍️ Watches how the code of a mission is written, for the student's teacher (and for "Volt types only 2 lines"). |
| `src/lessons.ts` | 621 | Learning-only lessons (no building). They sit between missions on the path. |
| `src/lessons2.ts` | 464 | Lessons for chapters 2 to 6: transistors, microcontrollers, code, sensors, relays, projects and the ESP32. |
| `src/lessons3.ts` | 468 | Chapter 3: learning to type real Arduino code. |
| `src/lessonsBreadboard.ts` | 135 | 🔳 The breadboard: a lesson and a practice mission, before the first Arduino mission. |
| `src/lessonsMagnets.ts` | 289 | 🧲 Magnets: three lessons in Chapter 2, and a small "Magnet moment" slide in one lesson of every chapter. |
| `src/lessonsSensors.ts` | 358 | One short lesson for every sensor (and moving part), just before its first mission. |
| `src/lessonsWires.ts` | 148 | 👆 The two wiring lessons. First only hands: how to connect, and why (before Mission 1). |
| `src/libraries.ts` | 169 | 📚 The library shelf: ready-made code a kid can install into their own space, |
| `src/logo.ts` | 29 | Shrinks a logo picture on this device before it is sent (max 256 px, kept small for phones). |
| `src/magnets.ts` | 76 | 🧲 Magnetic fields for the magnet lessons, worked out with real maths. |
| `src/main.tsx` | 10 |  |
| `src/missions.ts` | 941 | What the app knows about the board right now. |
| `src/missions2.ts` | 1234 | Missions for chapters 2 to 6: motors and transistors, the Arduino, sensors, big projects and the ESP32. |
| `src/missions3.ts` | 427 | Chapter 3 practicals: type real Arduino code. Some start empty, some start with a 🐞 bug to fix. |
| `src/missions3b.ts` | 679 | Chapter 3 practicals, keywords 5–8: digitalRead, if / else, for and Serial. |
| `src/missionsReal.ts` | 539 | Chapter "Sensors in real life": 14 sensors, each one solving a real problem in its own world |
| `src/narrator.ts` | 137 | Volt's voice: reads lesson text aloud with the browser's built-in speech, |
| `src/nextWire.ts` | 221 | 💡 "Help me": compare the kid's circuit with the mission's plan (guides.ts) |
| `src/openSteps.ts` | 48 | Which missions and lessons a student sees. Their teacher chooses, for each class (/teacher → 👁️ Lessons). |
| `src/path.ts` | 184 | The learning path shown on the menu: building missions and reading lessons, in order. |
| `src/plans.ts` | 55 | The building blocks of the wiring plans in guides.ts and book/*.ts. |
| `src/program.ts` | 686 | Block programs: what the kid builds in the 🧩 Code panel. |
| `src/progress.ts` | 20 | A tiny meeting point between the circuit store and the player's saved work. |
| `src/rules.ts` | 85 | Sign-up choices and rules, shared by the app and the cloud server (no imports here). |
| `src/runtime.ts` | 398 | The pretend microcontroller: while Start is on, it runs the blocks 20 times a second, |
| `src/savedBoard.ts` | 66 | 💾 A mission's board as a short text, so the circuit is still there when the player comes back. |
| `src/schoolBooks.ts` | 153 | 📖 My school book: chapters of real school books, linked to our own missions and lessons. |
| `src/sensorGames.ts` | 376 | 🎮 Sensor games: one small game for every sensor, used in its lesson. |
| `src/sensors.ts` | 261 | The "Sensors in real life" modules: 16 more sensors, all described in one place. |
| `src/sim.ts` | 716 | A buzzer works one way only (+ to −), like an LED: it needs about 1.5 V to start |
| `src/solutions.ts` | 196 | A working block program for every board mission. |
| `src/sound.ts` | 129 | The buzzer's beep, made by the browser (no sound files needed). |
| `src/staffText.ts` | 32 | Text helpers for the grown-up pages (/teacher, /school, /admin). |
| `src/store.ts` | 696 | e.g. 'pos', 'anode', 'a', 'w', a board pin like 'D13', or a module pin like 'vcc' |
| `src/theme.ts` | 16 | Light or dark look for the screens around the board (log in, home, classes). |
| `src/useBoardView.ts` | 177 | Zoom and move around the board. |
| `src/useScreen.ts` | 22 | true while a CSS media query matches (updates when the phone turns or the window resizes) |
| `src/wireColors.ts` | 37 | Wire colours, like real makers use them: red = joined to +, black = joined to − or GND, green = all others. |
| `src/worlds.ts` | 199 | Types and names for the real-life worlds behind the board (drawn in components/Worlds.tsx). |

### `src/components/` — screens and drawings
| File | Lines | What it does |
|---|---|---|
| `src/components/AdminPage.tsx` | 235 | 🔐 The owner's page (/admin): who signed up, and how far they got. |
| `src/components/AdminSchools.tsx` | 246 | Owner only (inside /admin): make one account per school, and look after every teacher. |
| `src/components/Badges.tsx` | 207 | 🏅 Chapter badges: the round medal, the shelf of all eight, and the party when one is earned. |
| `src/components/Battery.tsx` | 71 | A cartoon AA-style battery. Negative terminal on the left, positive on the right. |
| `src/components/Breadboard.tsx` | 40 | 🔳 The breadboard, drawn like a real one. glow: strips that light up (see stripOf). |
| `src/components/BreadboardScenes.tsx` | 173 | 🔳 Scenes of the breadboard lesson. They use the same drawing and the same rules as the real board. |
| `src/components/Buzzer.tsx` | 65 | A cartoon buzzer seen from above, with a + leg and a − leg. |
| `src/components/ChipScenes.tsx` | 529 | Lesson scenes for motors, transistors, microcontrollers, code, sensors and the internet. |
| `src/components/ClassBooks.tsx` | 70 | 📖 A student sees only the school book of the class they study in. |
| `src/components/ClassLessons.tsx` | 112 | 👁️ The teacher picks which missions and lessons one class sees: a switch per chapter and per step. |
| `src/components/ClassPicker.tsx` | 51 | the class a player studies in: picking one saves it in their account |
| `src/components/ClassQuestion.tsx` | 24 | 🎒 asked once after login, for accounts made before every player had to pick a class |
| `src/components/CodeEditor.tsx` | 856 | ✍️ The typed-code editor: write real Arduino code, check it, upload it, and step through it. |
| `src/components/CodeHelp.tsx` | 201 | 💡 Code help: a ladder of hints, from "what must it do?" to the whole answer. |
| `src/components/CodePanel.tsx` | 701 | The 🧩 Code panel: build a program from blocks, see it as real code, and read the Serial Monitor. |
| `src/components/CodeReplay.tsx` | 187 | ▶ How a student wrote the code of one mission: watch it grow, each letter in the colour of who wrote it. |
| `src/components/CodeScenes.tsx` | 590 | Lesson scenes for learning to type Arduino code. |
| `src/components/CodeScenes2.tsx` | 366 | Lesson scenes for Chapter 3, keywords 5–8: listening (digitalRead), deciding (if / else), |
| `src/components/Gadgets.tsx` | 144 | The pretend phone (talks to the ESP32) and the robot car's little arena. |
| `src/components/HandPath.tsx` | 24 | 👆 A hand that shows how to lay a wire, again and again: press on the first dot, drag, let go on the second. |
| `src/components/Home.tsx` | 118 | the first screen: three big choices |
| `src/components/InteractiveScenes.tsx` | 448 | Scenes where the video pauses and the kid has to do something. |
| `src/components/LDR.tsx` | 73 | A cartoon light sensor (LDR): its resistance drops when light shines on it. |
| `src/components/LED.tsx` | 131 | A cartoon LED. Long leg = anode (+), short leg = cathode (−). |
| `src/components/LabPanel.tsx` | 132 | 🔬 the experiment beside the board: the problem, the guess, the moving scene and what you can do in it |
| `src/components/LabPart.tsx` | 30 | 🔬 the experiment part on the board: a little stage between its two legs |
| `src/components/LabScene.tsx` | 20 | 🔬 an experiment's scene as a moving picture (for its lesson): the state stays, only the time goes on |
| `src/components/Lesson.tsx` | 566 | what Volt is currently saying, and why |
| `src/components/LibraryManager.tsx` | 153 | 📚 The Library Manager: find a library, install it into your own space, then #include it. |
| `src/components/LiveCode.tsx` | 316 | 🧑‍💻 Live coding for the class: big code the teacher can change, and a small pretend board that runs it. |
| `src/components/MagnetMoments.tsx` | 306 | 🧲 Magnet moments: one small magnet scene in every chapter. |
| `src/components/MagnetParts.tsx` | 130 | Small drawing pieces shared by the magnet scenes. Red = north, blue = south, everywhere. |
| `src/components/MagnetScenes.tsx` | 587 | 🧲 Scenes for the three magnet lessons: the field, electromagnets, motors and generators. |
| `src/components/Mascot.tsx` | 39 | Volt, our little robot helper. |
| `src/components/Menu.tsx` | 113 | each mission keeps its colour, whatever else is open |
| `src/components/MissionDemo.tsx` | 82 | 🧪 A teacher shows a mission to the class, full screen on the projector: |
| `src/components/MissionPicker.tsx` | 54 | 🔧 The teacher picks any mission to show to the class (also ones that are not open for it yet) |
| `src/components/MoreParts.tsx` | 952 | Drawings of the bigger parts, made to look like the real ones in an electronics kit: |
| `src/components/MoreScenes.tsx` | 445 | Lesson scenes for switches, the multimeter, potentiometers and sensors. |
| `src/components/MyAccount.tsx` | 254 | ⚙️ My account: weekly email, change password, delete the account. |
| `src/components/NewSensors.tsx` | 279 | Drawings of the 14 "Sensors in real life" modules, in the same style as the other kit parts. |
| `src/components/PanelHeader.tsx` | 51 | The one header row of the code panel (typed code and blocks look the same): |
| `src/components/PartScenes.tsx` | 181 | Lesson scenes for push buttons and buzzers. |
| `src/components/Potentiometer.tsx` | 68 | A cartoon potentiometer: a resistor with a knob. Two end legs and a middle "wiper" leg. |
| `src/components/Privacy.tsx` | 92 | 🛡️ The privacy page (/privacy), written for parents, in plain words. |
| `src/components/PushButton.tsx` | 72 | A cartoon push button. It only connects while you hold it down; let go and it springs back. |
| `src/components/RealBoard.tsx` | 250 | 🔌 The real Arduino in the code panel: the ⬆ Upload row, and the Serial tab |
| `src/components/RealBoardPopups.tsx` | 106 | ⚠️ The messages before ⬆ Upload (what to do and not to do) and with ⏹ Stop Arduino. |
| `src/components/RealParts.tsx` | 252 | 🏠 The real-life view: the kid's own parts, living in the world. |
| `src/components/Resistor.tsx` | 99 | the real resistor colour code: 0-9 |
| `src/components/ScenePieces.tsx` | 224 | Small drawing pieces shared by all lesson scenes. |
| `src/components/Scenes.tsx` | 491 | Animated pictures for lesson slides. All drawn in a 300 × 185 box. |
| `src/components/SchoolBook.tsx` | 148 | where the student is in the book, so leaving a mission comes back to the same chapter |
| `src/components/SchoolPage.tsx` | 210 | 🏫 /school: the school's own account (made by the owner). |
| `src/components/SensorControls.tsx` | 249 | The tools-corner controls for the "Sensors in real life" modules: |
| `src/components/SensorGames.tsx` | 132 | 🎮 the sensor game shown in each sensor lesson (the games themselves are in src/sensorGames.ts) |
| `src/components/Sessions.tsx` | 246 | 📽️ The teacher's list of sessions for one class: prepare, teach, then open it for the students. |
| `src/components/StudentProgress.tsx` | 113 | One student's progress, chapter by chapter (for their teacher and their school). |
| `src/components/Switch.tsx` | 58 | A cartoon toggle switch. Tap it on the board to flip it ON (closed) or OFF (open). |
| `src/components/TeachSession.tsx` | 358 | ▶ Teaching one session, full screen for the projector. |
| `src/components/TeacherPage.tsx` | 350 | 👩‍🏫 /teacher: ask for an account (with the school code), log in, and see your students' progress. |
| `src/components/ThemeButton.tsx` | 16 | the 🌙 / ☀️ button on the log-in, home and classes screens |
| `src/components/VoltAsks.tsx` | 53 | 🤔 One easy question after Volt helped. A wrong answer only shows the meaning: try again, nothing is lost. |
| `src/components/Welcome.tsx` | 525 | The front door: log in, make a new account, or play as a guest. |
| `src/components/WireScenes.tsx` | 445 | 👆 Scenes for the two wiring lessons: a hand shows how, and the kid copies it. |
| `src/components/Worlds.tsx` | 617 | Real-life worlds drawn behind the board. A sensor mission happens in a place |
| `src/components/Worlds2.tsx` | 401 | More worlds: kitchen, house, front door, museum, park and greenhouse. |
| `src/components/Worlds3.tsx` | 495 | Even more worlds: running track, factory, living room, school gate, garden, |
| `src/components/sceneGeometry.ts` | 26 | Shared sizes, paths and colours for the lesson scenes (all drawn in a 300 × 185 box). |
| `src/components/shade3d.tsx` | 139 | The shared "3D look" for every part on the board. |
| `src/components/staff.tsx` | 593 | Pieces shared by the grown-up pages: /teacher, /school and /admin. |
| `src/components/useVisibleArea.ts` | 26 | Which part of the 1600 × 900 picture is really on screen? Now the picture always fits whole |
| `src/components/worldKit.tsx` | 275 | Pieces shared by all the worlds (see Worlds.tsx): the picture frame, sun, clouds, |

### `src/arduino/` — typed code
| File | Lines | What it does |
|---|---|---|
| `src/arduino/colour.ts` | 81 | split one line into coloured pieces (inComment: inside a /* … */ that started on an earlier line) |
| `src/arduino/empty.ts` | 11 | a fresh, empty Arduino sketch |
| `src/arduino/explain.ts` | 74 | 🗣️ What a line of code means, in plain words for young coders. |
| `src/arduino/lang.ts` | 960 | Real Arduino code (the beginner part of C++), read by a friendly checker. |
| `src/arduino/run.ts` | 778 | Running typed Arduino code on the pretend board. |
| `src/arduino/trace.ts` | 78 | 👻 Trace typing: the next line of the mission shows as faint "ghost" letters, |
| `src/arduino/words.ts` | 161 | 📖 The Arduino word book: every word a kid can type, explained simply. |

### `src/book/` — school book missions
| File | Lines | What it does |
|---|---|---|
| `src/book/class10.ts` | 553 | 📖 Class 10, NCERT Science: the missions of its chapters (our own words and ideas). |
| `src/book/class6.ts` | 403 | 📖 Class 6, NCERT Curiosity: the missions of its chapters (our own words and ideas). |
| `src/book/class7.ts` | 477 | 📖 Class 7, NCERT Curiosity: the missions of its chapters (our own words and ideas). |
| `src/book/class8.ts` | 567 | 📖 Class 8, NCERT Curiosity: the missions of its chapters (our own words and ideas). |
| `src/book/class9.ts` | 663 | 📖 Class 9, NCERT Exploration: the missions of its chapters (our own words and ideas). |
| `src/book/index.ts` | 14 | every mission made for a chapter of a school book, class by class, in the order of the book |
| `src/book/kit.ts` | 318 | A small kit for the school-book missions (class6.ts … class10.ts). |

### `src/lab/` — experiments
| File | Lines | What it does |
|---|---|---|
| `src/lab/class10.tsx` | 921 | the two plants can have 4 kinds of children, all equally likely |
| `src/lab/class6.tsx` | 767 | rings 1, 2, 3 from below: neighbours push apart when one of them is turned over |
| `src/lab/class7.tsx` | 800 | 🔒 the sealed box: A, C and D are joined inside, B is alone |
| `src/lab/class8.tsx` | 820 | 💉 the village: 24 people; in this order they get a vaccine or fall ill (no pattern to be seen) |
| `src/lab/class9.tsx` | 842 | 🕵️ clue, and for which suspects the answer is yes |
| `src/lab/draw.tsx` | 168 | Small drawing helpers for the experiments' scenes (400 × 240). Everything moves with t, the seconds run. |
| `src/lab/kit.ts` | 110 | One spec for a school-book experiment (a mission without an Arduino): its circuit, its guess, |
| `src/lab/types.ts` | 51 | 🔬 Experiments: a school-book mission without an Arduino. One part of the circuit (the experiment part) |
| `src/lab/useLab.ts` | 22 | while Start is on, the experiment's little world goes on, 20 times a second |

### `src/teach/` — teaching sessions
| File | Lines | What it does |
|---|---|---|
| `src/teach/books6to8.ts` | 556 | 📖 Teaching sessions for the school-book missions of Classes 6, 7 and 8: one for each chapter of the book. |
| `src/teach/books9to10.ts` | 411 | 📖 Teaching sessions for the school-book missions of Classes 9 and 10: one for each chapter of the book. |
| `src/teach/coding.ts` | 598 | Chapter 3, Arduino coding: the full teaching sessions. |
| `src/teach/index.ts` | 105 | All teaching sessions, in the order they are taught, and the pages of each one. |
| `src/teach/make.ts` | 22 | a short way to write a teaching session |
| `src/teach/others.ts` | 813 | Teaching sessions for every chapter except 3 (that one is in coding.ts). |
| `src/teach/types.ts` | 28 | 📽️ Teaching sessions: one topic, about one school period, taught from the teacher's page (/teacher). |

### `src/real/` — real Arduino
| File | Lines | What it does |
|---|---|---|
| `src/real/empty.ts` | 30 | ⏹ The empty program (void setup() {} void loop() {}), prepared for an Uno: with it every pin is switched off. |
| `src/real/flash.ts` | 146 | Putting a program into an Arduino Uno over the USB cable. |
| `src/real/port.ts` | 86 | A USB cable to a real board, through the browser (Web Serial: Chrome and Edge on a computer). |
| `src/real/uno.ts` | 265 | 🔌 The real Arduino on the USB cable: is it there, ⬆ Upload, and its Serial Monitor. |

### `worker/` — server
| File | Lines | What it does |
|---|---|---|
| `worker/build.ts` | 75 | ⬆ Upload to a real Arduino: gets the code ready for the Uno (compiler/server.mjs does the work). |
| `worker/compiler.ts` | 51 | 🔨 The compiler's small Linux computer on Cloudflare (compiler/Dockerfile), and its keeper. |
| `worker/crypto.ts` | 52 | Passwords, login tokens and signed links (Web Crypto, built into Workers). |
| `worker/db.ts` | 202 | The cloud database (Cloudflare D1): tables, made on the first request. |
| `worker/env.ts` | 14 | What the server can use: the database, the website files, and secret settings. |
| `worker/http.ts` | 58 | Small helpers shared by every part of the server. |
| `worker/index.ts` | 524 | The Circuit Kids server (a Cloudflare Worker). |
| `worker/mail.ts` | 59 | Sending email through Resend (resend.com). Off until RESEND_API_KEY and MAIL_FROM are set: |
| `worker/teachers.ts` | 821 | Schools, teachers and classes: three levels. |
| `worker/weekly.ts` | 79 | The weekly progress email: what each player finished in the last 7 days. |

### `compiler/` — Arduino compiler
| File | Lines | What it does |
|---|---|---|
| `compiler/install.mjs` | 19 | Gets what is needed to build code for a real Arduino Uno: the board files and the libraries (fixed versions). |
| `compiler/server.mjs` | 119 | 🔨 The compiler: turns Arduino code into the numbers a real Uno understands (an Intel HEX file), |
| `compiler/tool.mjs` | 25 | Where arduino-cli and its files are. |
| `compiler/warm.mjs` | 13 | Only for the Dockerfile: builds one sketch with every library, so their finished pieces are already in the cache. |
| `compiler/Dockerfile` | | Linux image with arduino-cli, the Uno files and libraries |

### `scripts/` — tools and tests
| File | Lines | What it does |
|---|---|---|
| `scripts/dev.mjs` | 10 | `npm run dev`: the website (Vite, http://localhost:5173) + the server with a local test database (Wrangler, port 8787) |
| `scripts/lab-sheet.tsx` | 33 | 🔬 A picture sheet of the school-book experiments: each scene at the start and after every step of its test. |
| `scripts/make-finished.ts` | 264 | Draws a tidy finished circuit for every mission from its wiring plan (src/guides.ts) and writes |
| `scripts/pretendUno.ts` | 88 | A pretend Uno on a pretend USB cable, for tests: it follows the rules of the real bootloader |
| `scripts/test-how.ts` | 80 | Checks the record of how code is written (src/howText.ts) and Volt's questions, for every mission with an answer. |
| `scripts/test-missions.ts` | 230 | Plays every school-book mission: its finished circuit with its program, as blocks and as typed code. |
| `scripts/test-real.ts` | 94 | Checks "⬆ Upload to a real Arduino" without one: |
| `scripts/test-schools.mjs` | 303 | End-to-end check of schools → teachers → classes → students, against the local server. |
| `scripts/test-teach.ts` | 192 | Checks every teaching session: all missions and lessons are covered once, and every program really runs. |

---

## 7. Server: every API route

All routes are in `worker/index.ts` and `worker/teachers.ts`. Logins use an HTTP-only cookie; the server refuses writes from other websites (Origin check).

| Route | Who | What it does |
|---|---|---|
| `GET /api/admin/players` | Owner |  |
| `GET /api/admin/schools` | Owner |  |
| `GET /api/alive` | Student | Is this login still the current one (one device rule) |
| `GET /api/class` | Student | Check a class code before joining |
| `GET /api/health` | Student | Is the server up; is email on; is the Uno compiler on |
| `GET /api/how` | Student | Read how-written records |
| `GET /api/me` | Student | The logged-in student, their account info and saved progress |
| `GET /api/school/me` | School |  |
| `GET /api/teacher/me` | Teacher |  |
| `GET /api/unsubscribe` | Student | Stop the weekly email (signed link) |
| `POST /api/account/class` | Student |  |
| `POST /api/account/delete` | Student |  |
| `POST /api/account/email` | Student |  |
| `POST /api/account/grade` | Student |  |
| `POST /api/account/password` | Student |  |
| `POST /api/admin/delete` | Owner |  |
| `POST /api/admin/reset-password` | Owner |  |
| `POST /api/admin/school` | Owner |  |
| `POST /api/admin/school-code` | Owner |  |
| `POST /api/admin/school-delete` | Owner |  |
| `POST /api/admin/school-logo` | Owner |  |
| `POST /api/admin/school-on` | Owner |  |
| `POST /api/admin/school-password` | Owner |  |
| `POST /api/admin/school-seats` | Owner |  |
| `POST /api/admin/school-teach-mode` | Owner |  |
| `POST /api/admin/send-weekly` | Owner |  |
| `POST /api/build` | Student | Compile Arduino code for a real Uno (returns the program) |
| `POST /api/forgot` | Student | Send a reset code by email |
| `POST /api/login` | Student | Student login (ends other devices' logins) |
| `POST /api/logout` | Student | Log out |
| `POST /api/register` | Student | Make a student account (age, consent, class, optional class code) |
| `POST /api/reset` | Student | Set a new password with the code |
| `POST /api/school/login` | School |  |
| `POST /api/school/logo` | School |  |
| `POST /api/school/logout` | School |  |
| `POST /api/school/password` | School |  |
| `POST /api/school/remove-student` | School |  |
| `POST /api/school/student` | School |  |
| `POST /api/school/student-code` | School |  |
| `POST /api/school/student-password` | School |  |
| `POST /api/teacher/class` | Teacher |  |
| `POST /api/teacher/class-active` | Teacher |  |
| `POST /api/teacher/class-book` | Teacher |  |
| `POST /api/teacher/class-books` | Teacher |  |
| `POST /api/teacher/class-visible` | Teacher |  |
| `POST /api/teacher/login` | Teacher |  |
| `POST /api/teacher/logout` | Teacher |  |
| `POST /api/teacher/password` | Teacher |  |
| `POST /api/teacher/remove-student` | Teacher |  |
| `POST /api/teacher/request` | Teacher |  |
| `POST /api/teacher/session` | Teacher |  |
| `POST /api/teacher/student` | Teacher |  |
| `POST /api/teacher/student-code` | Teacher |  |
| `POST /api/teacher/student-grade` | Teacher |  |
| `POST /api/teacher/student-password` | Teacher |  |
| `POST /api/teacher/weekly` | Teacher |  |
| `POST /api/unsubscribe` | Student | Stop the weekly email (one-click) |
| `PUT /api/how` | Student | Save how the code was written |
| `PUT /api/progress` | Student | Save stars, code and boards |

School and owner also share these "manage" actions (under `/api/school/…` and `/api/admin/…`): `add-teacher`, `teacher-password`, `teacher-on`, `teacher-delete`, `teacher-class`, `class-on`, `class-book`, `teacher-seats`.
Teacher and school logos are served at `GET /api/logo/<id>`.

---

## 8. Database: every table

Made automatically by `worker/db.ts` (`ensureSchema`). Later columns are added with `ALTER TABLE` when missing.

```sql
CREATE TABLE IF NOT EXISTS players (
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
    class_code TEXT
  );

CREATE TABLE IF NOT EXISTS progress (
    player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    done_count INTEGER NOT NULL DEFAULT 0,
    total_steps INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  );

CREATE TABLE IF NOT EXISTS finished (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    step_id TEXT NOT NULL,
    title TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (player_id, step_id)
  );

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    ended INTEGER
  );

CREATE TABLE IF NOT EXISTS how_written (
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    step_id TEXT NOT NULL,
    data TEXT NOT NULL,
    summary TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    at INTEGER NOT NULL,
    PRIMARY KEY (player_id, step_id)
  );

CREATE TABLE IF NOT EXISTS attempts (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    window_start INTEGER NOT NULL
  );

CREATE TABLE IF NOT EXISTS builds (
    key TEXT PRIMARY KEY,
    result TEXT NOT NULL,
    at INTEGER NOT NULL
  );

CREATE TABLE IF NOT EXISTS reset_codes (
    player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    tries INTEGER NOT NULL DEFAULT 0
  );

CREATE TABLE IF NOT EXISTS schools (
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
    teach_mode TEXT NOT NULL DEFAULT 'own'
  );

CREATE TABLE IF NOT EXISTS school_sessions (
    token_hash TEXT PRIMARY KEY,
    school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

CREATE TABLE IF NOT EXISTS teachers (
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
  );

CREATE TABLE IF NOT EXISTS classes (
    code TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    visible TEXT,
    taught TEXT,
    books TEXT,
    show_book INTEGER NOT NULL DEFAULT 0
  );

CREATE TABLE IF NOT EXISTS teacher_sessions (
    token_hash TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

CREATE INDEX IF NOT EXISTS sessions_player ON sessions(player_id);

CREATE INDEX IF NOT EXISTS players_class ON players(class_code);

CREATE INDEX IF NOT EXISTS classes_teacher ON classes(teacher_id);

CREATE INDEX IF NOT EXISTS teachers_school ON teachers(school_id);

CREATE INDEX IF NOT EXISTS finished_at ON finished(at);
```

Columns added later: `players.class_code`, `players.switches`, `players.switch_day`, `sessions.ended`, `schools.logo`, `schools.logo_version`, `schools.seats`, `schools.teach_mode`, `teachers.seats`, `classes.visible`, `classes.taught`, `classes.books`, `classes.show_book`.

---

## 9. Code samples

### A mission (`src/missions2.ts`)
```ts
  {
    id: 'blink',
    title: 'Blink!',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Change both waits to 0.2 seconds. How fast can it blink?',
      'Look at the board: the little light marked L blinks too. It is wired to pin 13 inside!',
      'Open the ✍️ Code tab. Can you find digitalWrite and delay?',
    ],
    steps: [
      {
        label: 'Add an Arduino, an LED and a resistor',
        hint: 'Meet the Arduino! Add the Arduino 🟦, an LED 💡 and a resistor from the shelf.',
        check: (s) => now(s, 'has:arduino', 'has:led', 'has:resistor'),
      },
      {
        label: 'Wire pin 13 → resistor → LED → GND',
        hint: 'Wire pin 13 → resistor → LED long leg (+). Then LED short leg → GND (next to pin 13).',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Build the blink code',
        hint: 'In 🧩 Code, add these blocks to "forever": turn pin 13 ON, wait 1 second, turn pin 13 OFF, wait 1 second.',
        check: (s) => now(s, 'code:write', 'code:wait'),
      },
      {
        label: 'Press Start and watch it blink',
        hint: 'Press ▶ Start and watch your LED blink!',
        check: (s) => blinks(s) >= 3,
      },
    ],
    lesson: {
      title: 'Your first program!',
      slides: [
        {
          title: 'The board followed your blocks',
          text: 'Pin 13 turned ON, so 5 volts pushed current through the resistor and LED. Then OFF. Then the loop started again, forever.',
          scene: 'blocks',
        },
        {
          title: 'Hello, world!',
          text: 'Blink is the first program almost every engineer writes on a new board. You are one of them now!',
          scene: 'arduino',
        },
      ],
    },
  },
```

Its ready block answer (`src/solutions.ts`) and finished typed code (`src/finished.ts`):
```ts
blink: makeProgram([], [on('D13'), wait(1), off('D13'), wait(1)]),
'code-blink': sketch(['pinMode(13, OUTPUT);'], ['digitalWrite(13, HIGH);', 'delay(1000);', 'digitalWrite(13, LOW);', 'delay(1000);'], ['// Blink!']),
```

### The learning path (`src/path.ts`)
```ts
const MAIN_PATH: PathItem[] = [
  lesson('learn-wires', WIRES), // hands only: how to connect, and why
  mission('glow'),
  lesson('learn-plus-minus', PLUS_MINUS), // now the names: +, − and GND
  lesson('learn-voltage-current', VOLTAGE_CURRENT),
  mission('protect'),
  lesson('learn-resistors', RESISTORS),
  lesson('learn-series-parallel', SERIES_PARALLEL),
  mission('series'),
  mission('parallel'),
  mission('ohm'),
  lesson('learn-switches', SWITCHES),
  mission('switch'),
  …
]
```

### The server's front door (`worker/index.ts`)
```ts
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req)

    // only our own pages may call the server (stops other websites using a logged-in kid's cookie)
    const origin = req.headers.get('Origin')
    if (req.method !== 'GET' && origin && origin !== url.origin && url.pathname !== '/api/unsubscribe') return json({ error: 'Not allowed.' }, 403)

    const logo = req.method === 'GET' && url.pathname.match(/^\/api\/logo\/([a-f0-9]{1,40})$/)
    if (logo) {
      await ensureSchema(env.DB)
      return serveLogo(env, logo[1])
    }
    const route = ROUTES[`${req.method} ${url.pathname}`]
    if (!route) return json({ error: 'Not found.' }, 404)
    try {
      await ensureSchema(env.DB)
      return await route(req, env)
    } catch (e) {
      if (e instanceof Problem) return json({ error: e.message, code: e.code }, e.status)
      console.error(e)
      return json({ error: 'Oops, the server had a problem. Try again in a minute.' }, 500)
    }
  },
```

### One device per login (`worker/index.ts`)
```ts
// One device at a time: a new login ends the student's other logins (they see why on that device).
// Each time that happens it is counted per day, so a teacher can spot a password shared by friends.
async function newSession(env: Env, playerId: string): Promise<string> {
  const token = randomToken()
  const now = Date.now()
  const day = today(now)
  const [ended] = await env.DB.batch([
    env.DB.prepare('UPDATE sessions SET ended = ? WHERE player_id = ? AND ended IS NULL AND expires_at > ?').bind(now, playerId, now),
    env.DB.prepare('INSERT INTO sessions (token_hash, player_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), playerId, now + SESSION_DAYS * DAY),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ? OR ended < ?').bind(now, now - 7 * DAY),
  ])
  if (ended.meta.changes)
    await env.DB.prepare('UPDATE players SET switches = CASE WHEN switch_day = ?1 THEN switches + 1 ELSE 1 END, switch_day = ?1 WHERE id = ?2').bind(day, playerId).run()
  return token
}
```

---

## 10. The full learning path

📘 = lesson, 🔧 = mission. The id in `code` is the one used in the code and in saved progress.

### ⚡ Chapter 1: Electricity basics (11 missions, 9 lessons)

1. 📘 Let’s connect wires! `learn-wires`
2. 🔧 Make the bulb glow! `glow`
3. 📘 Plus, minus and GND `learn-plus-minus`
4. 📘 Voltage & current `learn-voltage-current`
5. 🔧 Protect the LED! `protect`
6. 📘 What is a resistor? `learn-resistors`
7. 📘 Series & parallel `learn-series-parallel`
8. 🔧 Series challenge `series`
9. 🔧 Parallel challenge `parallel`
10. 🔧 Ohm's law: soft glow! `ohm`
11. 📘 Switches: open & closed `learn-switches`
12. 🔧 Light switch `switch`
13. 🔧 Secret code lock `lock`
14. 📘 The multimeter `learn-meter`
15. 🔧 Circuit detective `detective`
16. 📘 Knobs & voltage dividers `learn-pots`
17. 🔧 Make a dimmer `dimmer`
18. 📘 Sensors: resistors that feel `learn-sensors`
19. 🔧 Light meter `lightmeter`
20. 🔧 🌈 Grand challenge: Rainbow board `rainbow`

### 🔔 Chapter 2: More parts (4 missions, 7 lessons)

21. 📘 Buttons vs switches `learn-buttons`
22. 🔧 Doorbell `doorbell`
23. 📘 What is a magnetic field? `learn-magnets`
24. 📘 Make a magnet with electricity `learn-electromagnets`
25. 📘 Motors: electricity that spins `learn-sensor-motor`
26. 🔧 Mini fan `fan`
27. 📘 Motor and generator `learn-generators`
28. 📘 The transistor: a tiny switch `learn-transistor`
29. 🔧 Super switch (transistor) `superswitch`
30. 📘 The light divider `learn-light-divider`
31. 🔧 Real street light `streetlight`

### ✍️ Chapter 3: Arduino coding (19 missions, 10 lessons)

32. 📘 The breadboard `learn-breadboard`
33. 🔧 Light on a breadboard `first-breadboard`
34. 📘 Meet the Arduino `learn-arduino`
35. 📘 Your first sketch `learn-sketch`
36. 🔧 Your first sketch `first-sketch`
37. 📘 pinMode and digitalWrite `learn-pins-code`
38. 🔧 Light it with code `code-light`
39. 🔧 🐞 Fix the bug: the dim light `bug-pinmode`
40. 📘 delay: making time `learn-delay`
41. 🔧 Blink in code `code-blink`
42. 🔧 🐞 Fix the bug: it won’t blink `bug-blink`
43. 📘 Boxes called variables `learn-vars-code`
44. 🔧 Speed in a box `code-variable`
45. 🔧 🐞 Fix the bug: mixed-up names `bug-name`
46. 📘 digitalRead: pins that listen `learn-read-code`
47. 🔧 The upside-down lamp `code-upside`
48. 🔧 🐞 Fix the bug: the ghost button `bug-ghost`
49. 📘 if and else: making choices `learn-if-code`
50. 🔧 Button lamp in code `code-button`
51. 🔧 Night light in code `code-night`
52. 🔧 🐞 Fix the bug: the lamp that never lights `bug-equals`
53. 📘 for: repeat a number of times `learn-for-code`
54. 🔧 Rocket countdown `code-countdown`
55. 🔧 SOS in code `code-sos`
56. 🔧 🐞 Fix the bug: the endless countdown `bug-forever`
57. 📘 Serial: the board talks back `learn-serial-code`
58. 🔧 Hello, world! `code-hello`
59. 🔧 Knob reader in code `code-knob`
60. 🔧 🐞 Fix the bug: the silent board `bug-serial`

### 🟦 Chapter 4: Arduino projects (7 missions, 2 lessons)

61. 📘 Code blocks: a quick way to build `learn-code`
62. 🔧 Blink! `blink`
63. 🔧 Traffic light `traffic`
64. 🔧 SOS signal `sos`
65. 🔧 Button lamp `buttonlamp`
66. 📘 Analog vs digital `learn-analog`
67. 🔧 Knob reader `knob`
68. 🔧 Smooth dimmer `smoothdim`
69. 🔧 Automatic night light `nightlight`

### 🌡️ Chapter 5: Sensors & outputs (9 missions, 11 lessons)

70. 📘 Variables: boxes for numbers `learn-variables`
71. 🔧 Play a tune `tune`
72. 📘 Sensors are just numbers `learn-modules`
73. 📘 The temperature sensor `learn-sensor-temp`
74. 🔧 Too hot! alarm `hotalarm`
75. 📘 The distance sensor `learn-sensor-distance`
76. 🔧 Parking helper `parking`
77. 📘 The motion sensor `learn-sensor-pir`
78. 🔧 Burglar alarm `burglar`
79. 📘 The servo motor `learn-sensor-servo`
80. 🔧 Robot arm wave `wave`
81. 📘 The RGB LED `learn-sensor-rgb`
82. 🔧 Mood lamp `moodlamp`
83. 📘 The screen `learn-sensor-display`
84. 🔧 Message board `message`
85. 📘 The sound sensor `learn-sensor-sound`
86. 🔧 Clap light `clap`
87. 📘 Relays: big things, safely `learn-relay`
88. 📘 The soil sensor `learn-sensor-soil`
89. 🔧 Plant helper `plant`

### 🔥 Chapter 6: Sensors in real life (14 missions, 15 lessons)

90. 📘 Sensors in real life `learn-sensors-real`
91. 📘 The touch sensor `learn-sensor-touch`
92. 🔧 Touch lamp `touchlamp`
93. 📘 The flame sensor `learn-sensor-flame`
94. 🔧 Kitchen fire alarm `firealarm`
95. 📘 The rain sensor `learn-sensor-rain`
96. 🔧 Rain-proof window `autowindow`
97. 📘 The magnet switch `learn-sensor-reed`
98. 🔧 Door alarm `dooralarm`
99. 📘 The tilt sensor `learn-sensor-tilt`
100. 🔧 Treasure guard `treasure`
101. 📘 The IR obstacle sensor `learn-sensor-irsensor`
102. 🔧 Smart dustbin `dustbin`
103. 📘 The gas sensor `learn-sensor-gas`
104. 🔧 Gas leak alarm `gasalarm`
105. 📘 The DHT11 sensor `learn-sensor-dht`
106. 🔧 Greenhouse monitor `greenhouse`
107. 📘 The joystick `learn-sensor-joystick`
108. 🔧 Joystick camera `camera`
109. 📘 The step counter `learn-sensor-accel`
110. 🔧 Step counter `stepcounter`
111. 📘 The line sensor `learn-sensor-line`
112. 🔧 Factory sorter `sorter`
113. 📘 The remote receiver `learn-sensor-irrecv`
114. 🔧 TV remote lights `tvremote`
115. 📘 The keypad `learn-sensor-keypad`
116. 🔧 Keypad door lock `doorlock`
117. 📘 The card reader `learn-sensor-rfid`
118. 🔧 School gate card reader `schoolgate`

### 🤖 Chapter 7: Big projects (3 missions, 1 lesson)

119. 📘 How inventors build projects `learn-projects`
120. 🔧 Smart room `smartroom`
121. 🔧 Robot car `robotcar`
122. 🔧 Weather station `weather`

### 📶 Chapter 8: ESP32 & the internet (4 missions, 1 lesson)

123. 📘 Meet the ESP32 `learn-esp32`
124. 🔧 Phone-controlled light `phonelight`
125. 🔧 Live temperature dashboard `dashboard`
126. 🔧 Smart plant (IoT) `smartplant`
127. 🔧 Bluetooth robot `btrobot`

### 📖 Class 6 book missions (30 missions, 0 lessons)

128. 🔧 What makes it brighter? `b6-brighter`
129. 🔧 Animal spotter `b6-spotter`
130. 🔧 Tall or short sorter `b6-height`
131. 🔧 Healthy plate quiz `b6-platequiz`
132. 🔧 Mealtime reminder `b6-mealtime`
133. 🔧 Magnet finder `b6-magnet`
134. 🔧 Digital ruler `b6-ruler`
135. 🔧 Conductor tester `b6-conductor`
136. 🔧 See-through tester `b6-seethrough`
137. 🔧 Digital thermometer `b6-thermometer`
138. 🔧 Ice, water, steam lights `b6-states`
139. 🔧 Spinning separator `b6-spinner`
140. 🔧 Touch-me-not plant `b6-mimosa`
141. 🔧 Water tank saver `b6-tank`
142. 🔧 Sun-following panel `b6-sunpanel`
143. 🔧 Star pattern lights `b6-stars`
144. 🔧 Twinkling stars `b6-twinkle`
145. 🔧 Dead torch detective `b6-deadtorch`
146. 🔧 Camera trap `b6-trap`
147. 🔧 Power a cricketer `b6-cricketer`
148. 🔧 The sleeping screen `b6-sleep`
149. 🔧 Floating magnets `b6-float`
150. 🔧 Draw your own dimmer `b6-pencil`
151. 🔧 Fix the phone pen `b6-phonepen`
152. 🔧 Fool your hands `b6-hands`
153. 🔧 Vaccine box guard `b6-vaccine`
154. 🔧 Recycling plant `b6-recycle`
155. 🔧 The plant that counts `b6-flytrap`
156. 🔧 Firki power station `b6-firki`
157. 🔧 Stars on your ceiling `b6-starsky`

### 📖 Class 7 book missions (31 missions, 0 lessons)

158. 🔧 Mystery circuit `b7-mystery`
159. 🔧 Science data notebook `b7-notebook`
160. 🔧 Indicator colour lamp `b7-indicator`
161. 🔧 Acid or base quiz `b7-acidquiz`
162. 🔧 Metal tester `b7-metal`
163. 🔧 Metal contact bell `b7-bell`
164. 🔧 Melt and freeze lights `b7-melt`
165. 🔧 Screen-time timer `b7-screentime`
166. 🔧 Sun and shade logger `b7-sunshade`
167. 🔧 Automatic cooling fan `b7-fan`
168. 🔧 Stopwatch `b7-stopwatch`
169. 🔧 Toy car speed meter `b7-speed`
170. 🔧 Breathing guide light `b7-breathe`
171. 🔧 Food’s journey lights `b7-food`
172. 🔧 Sunlight meter `b7-sunmeter`
173. 🔧 Shadow detector `b7-shadow`
174. 🔧 Mirror beam alarm `b7-beam`
175. 🔧 Moon phase lights `b7-moon`
176. 🔧 X-ray a sealed box `b7-xray`
177. 🔧 The spy letter `b7-spy`
178. 🔧 Safety-pin switch `b7-safetypin`
179. 🔧 Rust detective `b7-rust`
180. 🔧 Firefighter school `b7-fire`
181. 🔧 It stops with me `b7-kind`
182. 🔧 Race of the falling pins `b7-strip`
183. 🔧 Who makes the sea wind? `b7-breeze`
184. 🔧 Water clock alarm `b7-waterclock`
185. 🔧 Breathing machine `b7-ventilator`
186. 🔧 The leaf factory `b7-leaf`
187. 🔧 Laser maze `b7-laser`
188. 🔧 Night at noon `b7-eclipse`

### 📖 Class 8 book missions (35 missions, 0 lessons)

189. 🔧 Fair test `b8-fairtest`
190. 🔧 Curd warmer `b8-curd`
191. 🔧 Handwash timer `b8-handwash`
192. 🔧 Fever alarm `b8-fever`
193. 🔧 No-touch sanitiser `b8-sanitiser`
194. 🔧 Electromagnet crane `b8-crane`
195. 🔧 Heater auto cut-off `b8-cutoff`
196. 🔧 Tilt and balance `b8-tilt`
197. 🔧 Magnetic force finder `b8-force`
198. 🔧 Cyclone siren `b8-cyclone`
199. 🔧 Hot particles move faster `b8-particles`
200. 🔧 Mixture sorter `b8-mixture`
201. 🔧 Element quiz `b8-elementquiz`
202. 🔧 Salt water tester `b8-saltwater`
203. 🔧 Speed-control stirrer `b8-stirrer`
204. 🔧 Bounce the beam `b8-bounce`
205. 🔧 Focus distance finder `b8-focus`
206. 🔧 Moon calendar `b8-mooncal`
207. 🔧 Digital sundial `b8-sundial`
208. 🔧 Forest fire watch `b8-forest`
209. 🔧 Wildlife counter `b8-counter`
210. 🔧 Energy-saving light `b8-savelight`
211. 🔧 Who blows up the balloon? `b8-yeastgas`
212. 🔧 Stop the outbreak `b8-outbreak`
213. 🔧 Lemon power station `b8-lemon`
214. 🔧 Earthquake alarm `b8-quake`
215. 🔧 Where is it safe? `b8-lightning`
216. 🔧 Squeeze the air `b8-syringe`
217. 🔧 Split water in two `b8-split`
218. 🔧 The iron that vanished `b8-sulphide`
219. 🔧 The egg that rings a bell `b8-egg`
220. 🔧 Sun catcher `b8-suncatcher`
221. 🔧 Hold the Moon in your hand `b8-holdmoon`
222. 🔧 Who took the frogs? `b8-frogs`
223. 🔧 Build a planet for humans `b8-planet`

### 📖 Class 9 book missions (36 missions, 0 lessons)

224. 🔧 Average of 3 readings `b9-average`
225. 🔧 Cell gate `b9-cellgate`
226. 🔧 Cell parts quiz `b9-cellquiz`
227. 🔧 Nerve signal lights `b9-nerve`
228. 🔧 Muscle pull `b9-muscle`
229. 🔧 Speed meter `b9-speed`
230. 🔧 Distance-time graph `b9-graph`
231. 🔧 Brake in time `b9-brake`
232. 🔧 Centrifuge `b9-centrifuge`
233. 🔧 Cloudy water tester `b9-cloudy`
234. 🔧 Crash alarm `b9-crash`
235. 🔧 Lever gate `b9-gate`
236. 🔧 Energy meter `b9-energy`
237. 🔧 Electron shell lights `b9-shells`
238. 🔧 Atom builder `b9-atom`
239. 🔧 Molecule recipe `b9-molecule`
240. 🔧 Ratio checker `b9-ratio`
241. 🔧 Seed growing box `b9-seedbox`
242. 🔧 Egg incubator `b9-incubator`
243. 🔧 Yes/no animal key `b9-key`
244. 🔧 Species ID cards `b9-cards`
245. 🔧 Air quality light `b9-air`
246. 🔧 Water cycle model `b9-watercycle`
247. 🔧 Test your model `b9-modeltest`
248. 🔧 Crunchy or soft? `b9-carrot`
249. 🔧 Robot finger `b9-finger`
250. 🔧 Read the race `b9-race`
251. 🔧 Make light visible `b9-tyndall`
252. 🔧 Save the falling phone `b9-softfall`
253. 🔧 Tiny motor, huge load `b9-pulleys`
254. 🔧 Find the hidden nucleus `b9-goldfoil`
255. 🔧 Set the ions free `b9-ions`
256. 🔧 Silence the bell `b9-belljar`
257. 🔧 Wake the seed `b9-seedwake`
258. 🔧 Animal detective `b9-detective`
259. 🔧 Black roof, white roof `b9-coolroof`

### 📖 Class 10 book missions (32 missions, 0 lessons)

260. 🔧 Reaction heat alarm `b10-heat`
261. 🔧 Gas detector `b10-gas`
262. 🔧 pH scale display `b10-ph`
263. 🔧 Auto neutraliser `b10-neutral`
264. 🔧 Conductivity tester `b10-conduct`
265. 🔧 Reactivity light bar `b10-react`
266. 🔧 Flame checker `b10-flame`
267. 🔧 Heartbeat beeper `b10-heart`
268. 🔧 Drip watering `b10-drip`
269. 🔧 Reaction timer `b10-reaction`
270. 🔧 Reflex arm `b10-reflex`
271. 🔧 Cell doubling lights `b10-cells`
272. 🔧 Pollination arm `b10-pollen`
273. 🔧 Pea plant chance game `b10-pea`
274. 🔧 Gene combination board `b10-genes`
275. 🔧 Light vs distance `b10-lightdist`
276. 🔧 Automatic pupil `b10-pupil`
277. 🔧 Sunset colours `b10-sunset`
278. 🔧 Wet/dry waste sorter `b10-waste`
279. 🔧 No atom gets lost `b10-balance`
280. 🔧 Strong or weak? `b10-strongweak`
281. 🔧 Copper-plate a key `b10-plating`
282. 🔧 Pencil or diamond? `b10-carbon`
283. 🔧 The secret of the smartwatch `b10-pulse`
284. 🔧 Spine or brain? `b10-hotpan`
285. 🔧 The pollen lock `b10-pollenlock`
286. 🔧 Design a pea `b10-shortpea`
287. 🔧 The internet is made of light `b10-fibre`
288. 🔧 The eye clinic `b10-eyeclinic`
289. 🔧 Blow the fuse! `b10-fuse`
290. 🔧 The bell that argues with itself `b10-bell`
291. 🔧 The 10% game `b10-tenpercent`

---

### 🤖 Arduino courses (320 missions, 160 teacher sessions; not live yet on 19 December 2026)

One course per class (6 to 10), 32 weeks, 2 missions a week, in `src/course/class6a.ts` … `class10b.ts`; `kit.ts` turns the short specs into missions, programs and wiring plans. Mission ids: `a7-12b` = Class 7, week 12, second mission. A class sees the weeks its teacher opened (`classes.course_week`, 0 = hidden); a student without a class opens the next week by finishing this one.

#### 🎪 Lively lessons for Class 6 (not live yet)

- **🎪 Class 6 teacher sessions are lively lessons (built 19 December 2026, NOT live):** all 32 weeks: 🎁 mystery part (3 clues) and 🔍 meet the part (11 parts, with moving pictures), 🙋 be the Arduino (role play), 🤔 vote: what will happen?, 🧪 on the table (with a kit or without), 🏆 team challenge with 3 levels. A 👩‍🏫 line on every page tells the teacher what to do. 39 to 49 minutes; the typed code is now an extra at the end.
- 🎒 Month 1 to 8 above the Class 6 sessions: a page to print with everything to bring.
- Files: `src/teach/lively6.ts`, `src/teach/partCards.ts`, `PartPicture`, `PrepareMonth`. Other classes can get the same slides: give them a list like `LIVELY_6`.

#### 🚀 Quick start and skip tests (21 missions, 8 tests, 7 teacher sessions; not live yet)

- **🚀 Quick start (built 19 December 2026, NOT live):** short weeks before week 1 for students who did not do the class before. 7 weeks, 21 missions: Class 7 gets 2 weeks, Class 8 gets 3, Class 9 gets 4, Class 10 gets 5, Class 6 none.
- **🎯 Skip tests (8: the basics + each Quick start week):** 5 questions from a set of 12 (4 must be right) + one build without help. Not passed: finish one more mission, then try again. This replaces "I know this".
- Without a class, the basics and the Quick start come before week 1 (who has already begun the course goes on). In a class the teacher decides: class card → "🚀 Quick start: On/Off" (starts off), "🎯 Results" (who passed, hard questions, "Let skip"). 7 teacher sessions; teaching one switches it on.
- Files: `src/course/quickContent.ts`, `src/course/quick.ts`, `QuickUnit`, `QuickTest`, `ClassQuick`; `classes.quick_start` in the database; `marks` in the saved progress.

## 11. Parts, sensors, worlds, libraries

**Parts** (`PartType` in `src/store.ts`): battery, LED (red, green, yellow, blue, white), resistor, switch, potentiometer, LDR, push button, buzzer, motor, transistor, Arduino Uno, ESP32, breadboard, temperature sensor, distance sensor, motion (PIR), sound sensor, soil moisture, servo, RGB LED, 16×2 LCD screen (I2C), relay, water pump, electromagnet, robot car, 🔬 experiment parts, and the "Sensors in real life" modules.

**Sensor modules** (`src/sensors.ts`): touch, flame, rain, magnet switch, tilt, IR obstacle, line sensor, gas, joystick, DHT11, step counter, IR receiver, keypad, card reader, test probes, magnet sensor.

**Worlds** (`src/worlds.ts`): sea (lighthouse), street, garage, farm, kitchen, house, door, museum, park, greenhouse, track, factory, living room, gate, garden, room, night.

**Libraries** (`src/libraries.ts`): LiquidCrystal I2C, DHT sensor library, ESP32Servo, KidsRemote, KidsKeypad, KidsCardReader, KidsSteps, and built-in Servo, Wire, SPI, WiFi, BluetoothSerial.

**Boards** (`src/board.ts`): Arduino Uno (5 V) and ESP32 (3.3 V, WiFi and Bluetooth). Upload to real hardware works for the Uno.

---

## 12. Running it on a computer

```bash
npm install
npm run dev            # website http://localhost:5173 + server http://localhost:8787 (local test database)
npm run compiler:setup # once: Uno files and libraries for arduino-cli (put arduino-cli in .compiler/)
npm run dev:compiler   # the compiler on port 8790 (for ⬆ Upload)
npm run build          # type check + production build into dist/
npm run lint           # ESLint
```

Local secrets go in `.dev.vars` (never committed): `ADMIN_PASSWORD`, `APP_SECRET`.
Clear local login limits: `npx wrangler d1 execute circuits-kids-db --local --command "DELETE FROM attempts"`.

---

## 13. Tests and checks

| Command | What it checks |
|---|---|
| `npm run build` | TypeScript types + production build |
| `npm run lint` | Code style and React rules |
| `npm run test:missions` | Plays every school-book and course mission with its finished circuit, as blocks and typed code (513 pass). In parts side by side: `… test-missions.js "" 1/3` |
| `npm run test:teach` | Every teaching session: all missions and lessons covered once, every program runs. In parts side by side: `… test-teach.js 1/3` |
| `npm run test:how` | How-written record and Volt's questions for every mission with an answer |
| `npm run test:real` | ⬆ Upload with a pretend Uno (`scripts/pretendUno.ts`) |
| `npm run test:builds` | Saved Free Builds: save, open, the owner's number, unfinished boards, stars and comments, who may see what (needs the local server) |
| `npm run test:schools` | End to end: owner → school → teachers → classes → students, one device, how-written, school book switch (needs the local server and `ADMIN_PASSWORD`) |
| `npm run make:finished` | Re-draws finished circuits (`src/finishedCircuits.ts`) after a wiring plan changes |
| `npm run lab:sheet` | Picture sheet of the experiments for checking by eye |

---

## 14. Deploying and settings

- Push to `master` → Cloudflare builds (`npm run build`) and deploys (`wrangler deploy`) by itself.
- `wrangler.jsonc`: Worker `circuits-kids`, assets from `dist/` (single-page app), D1 binding `DB`, container class `Compiler` (1 vCPU, 3 GB memory), cron `30 3 * * 1`, `SITE_URL`.
- **Settings** (Cloudflare dashboard → Workers & Pages → circuits-kids → Settings → Variables and Secrets, **Type = Secret**):

| Name | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Opens `/admin` |
| `APP_SECRET` | Signs "stop weekly email" links |
| `RESEND_API_KEY`, `MAIL_FROM` | Email (not set yet) |
| `UPLOADS_OFF` | Any text = emergency stop for ⬆ Upload |
| `COMPILER_URL` | Only on a computer: address of the local compiler |

- Upload limits: 2,000 new programs a day in total; compiled results kept 60 days (`builds` table).
- `npx wrangler login --device` is needed on this PC.

---

## 15. Safety and privacy

- **Closed to the public**: accounts come through schools and class codes; parent consent and age at sign-up.
- Passwords hashed with PBKDF2 (100,000 rounds, `worker/crypto.ts`); session tokens stored only as SHA-256 hashes.
- Login cookies are HTTP-only; writes from other websites are refused.
- Wrong passwords and sign-ups are counted and slowed down (`attempts` table).
- One device per student login; teachers see a warning if a login moves a lot.
- Teacher demos never save anything to a student.
- `/privacy` explains everything for parents in plain words; accounts can be deleted by the user (⚙️ My account).

---

## 16. How to add things

**A new mission**
1. Write it in a `src/missions*.ts` file (id, title, parts, steps with `check`, lesson).
2. Put it on the path in `src/path.ts`.
3. Add a wiring plan in `src/guides.ts` (for 💡 Help me) and a block answer in `src/solutions.ts`.
4. Typed-code missions: finished code in `src/finished.ts`.
5. Run `npm run make:finished -- <id>`, then the tests.

**A school-book experiment**: spec in `src/lab/classN.tsx`, add the id in `src/schoolBooks.ts` and to a session in `src/teach/books*.ts`, then `make:finished`, `test:missions`, `lab:sheet`.

**A new lesson**: slides in a `src/lessons*.ts` file, then `lesson(id, DATA)` in `src/path.ts`.

---

## 17. History: every commit

| Date | Commit | What |
|---|---|---|
| 2026-12-03 | `7dde4d5` | Menu, missions, Ohm's law working |
| 2026-12-05 | `b9c94fe` | Add mission menu, adjustable parts, Ohm's law simulation and two new missions |
| 2026-12-05 | `a82b08b` | Add lessons, interactive video mode, real circuit solver and new missions |
| 2026-12-05 | `5ae5b43` | Add switches, meter, knob and light sensor with 10 new path steps |
| 2026-12-05 | `7496b18` | Add Home/Classes screens, chapters 2-6, Arduino/ESP32 boards and block coding |
| 2026-12-05 | `fcae413` | Make all parts look like real kit parts, with animations |
| 2026-12-06 | `a333b4a` | Add Chapter 3: typed Arduino coding, plus shelf categories |
| 2026-12-06 | `f5e2b36` | Add login and register pages with saved progress, and the next-steps plan |
| 2026-12-06 | `29b2d0c` | Update NEXT_STEPS.md: login pages are committed |
| 2026-12-06 | `d87678b` | Add Chapter 6 "Sensors in real life", live worlds and code help |
| 2026-12-06 | `4ca4787` | Add typed-code sensor libraries and a Library Manager |
| 2026-12-07 | `7508bc0` | Lock typed code while running and show mistakes in red with fix tips |
| 2026-12-07 | `69d549c` | Remove the 0.02 A question from the first quiz |
| 2026-12-07 | `2a3a84e` | Lay wires with corners: tap the board to bend, tap a dot to finish |
| 2026-12-08 | `6431200` | Add Help me wiring guide, real-life worlds, street light lesson and themes |
| 2026-12-08 | `bbd9050` | Type sketches line by line, multi-select, wider code area, Arduino history |
| 2026-12-09 | `842c93e` | Add sensor lessons, class-5 typing helpers, badges and stricter mission checks |
| 2026-12-09 | `bf299ae` | Ask email, age and parent consent at sign-up; delay red code lines |
| 2026-12-10 | `91e46fa` | Add phone-friendly layout and board view |
| 2026-12-10 | `b65402d` | Add Cloudflare hosting config |
| 2026-12-10 | `5c2c98f` | Cloud accounts: Cloudflare Worker + D1 server, account settings, admin and privacy pages |
| 2026-12-10 | `67b9cd5` | Schools, teachers and class codes |
| 2026-12-10 | `0ef290e` | School logos on students' Home screen |
| 2026-12-11 | `e6d693c` | Connect the live D1 database |
| 2026-12-11 | `6286c64` | Send school and teacher messages from your own email (Gmail or email app) |
| 2026-12-11 | `70461a6` | Keep dashboard variables on deploy |
| 2026-12-11 | `ba7a803` | Plan: live status, go-live lessons and next steps |
| 2026-12-15 | `c0ab6a3` | Move mode: drag the board with one finger, with a first-time tip |
| 2026-12-15 | `810d4f6` | Student login limits, lessons per class, and a teacher view for schools |
| 2026-12-15 | `cca73b8` | Teach by teacher: 59 teaching sessions with live coding, opened per class |
| 2026-12-15 | `27ef324` | Admin: choose how each school's students learn with two clear buttons |
| 2026-12-15 | `0ce940a` | Magnets: three lessons, a Magnet moment in every chapter, and class experiments |
| 2026-12-16 | `5b26de3` | Home: add My school book button with an empty page |
| 2026-12-16 | `0156362` | My school book: add NCERT Class 7 Chapter 3 (Electricity) |
| 2026-12-16 | `16ee4f2` | School books for Classes 6 to 10, Show a mission, and whole-class sign-up |
| 2026-12-17 | `b241d19` | School books: all 98 missions for Classes 6 to 10, with 60 teaching sessions |
| 2026-12-17 | `2f51d2b` | School books: 65 experiments without an Arduino, and Brake in time |
| 2026-12-17 | `a1d77be` | Phones: easier wires |
| 2026-12-17 | `07099e0` | Real Arduino Uno: upload, stop, start and Serial Monitor; free dragging; close buttons |
| 2026-12-18 | `b86cbc8` | Wiring lessons with a moving hand, Clean wire, saved circuits, and code box fixes |
| 2026-12-18 | `7e15cc2` | Breadboard: the part, a lesson, a practice mission, and the first 5 Arduino missions |
| 2026-12-18 | `213384a` | Real Arduino Uno upload on the website: the compiler runs in a Cloudflare container |
| 2026-12-18 | `ab9a7db` | Students write their own code; teachers see how it was written; class code fix |
| 2026-12-18 | `c3c84ed` | One device per student login: the newest login wins |
| 2026-12-18 | `6ef303b` | School book switch: teachers show or hide My school book per class |

---

## 18. What is next

Agreed order: stay logged in on iPhones → installable app (PWA) → faster first load → own domain + emails → Chapter 3 keywords 9–12 → split `src/Playground.tsx` (about 3,300 lines).
Later: "Check before upload", ESP32 upload, state boards and other languages, breadboard in the other Arduino missions, weekly email when an email service is set up.

The full plan and the record of everything live is in `NEXT_STEPS.md`.

---

## 19. Promo files

Kept in this folder, not in git:

| File | What |
|---|---|
| `Circuit_Kids_Overview.pptx` | 15 slides: every feature |
| `Circuit_Kids_Young_Pros_and_Your_School.pptx` | 11 slides: students to young pros, and the school's name |
| `Circuit_Kids_Video.mp4` | 64-second video with original 128 BPM music |
