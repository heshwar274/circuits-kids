# Circuit Kids: what to do next

_Saved on 10 December 2026. Pick up from here._

---

## ⭐ Latest (10 December 2026): the website is LIVE

**https://circuits-kids.heshwarece.workers.dev**: Cloudflare (Workers), connected to github.com/heshwar274/circuits-kids.
Every push to `master` updates it in 1–2 minutes. 3D parts + phone website are committed and work on a real phone.
Own domain: buy later on Cloudflare → project **Settings → Domains & Routes → Custom domain** (keep the project name `circuits-kids`).

### Next task: ☁️ Cloud accounts (plan, waiting for your OK)
Today an account lives only in one browser: you can't see sign-ups, and progress doesn't follow the kid to another device.
Everything stays on Cloudflare (free tier is plenty): the same `circuits-kids` Worker gets a small server part
(`/api/...`) and a **D1 database**. `src/auth.ts` was built for this swap, so the screens barely change.

**Database (D1)**
- `players`: name (unique, any case), avatar, email, age, consent time, class, experience, language, country, school, trainer, password hash, created / last seen
- `progress`: one row per player: finished missions, saved code per mission, libraries, badges seen
- `sessions`: login tokens (kept in a secure cookie, stay logged in ~60 days)

**Steps, one at a time, each checked by you before the next**
| # | What | You'll see |
|---|---|---|
| 1 | Server + database: sign up, log in, log out, load / save progress. Passwords scrambled strongly on the server (PBKDF2). Too many wrong passwords → short wait. `npm run dev` runs the server too. | Works on your computer |
| 2 | App uses the cloud: sign up once, log in on any phone or computer, progress follows. A copy is kept on the device so a short Wi-Fi drop loses nothing. "Who's playing?" lists players who logged in on this device. Guest mode stays. | Pushed live |
| 3 | Old accounts move over by themselves: logging in with an account that only exists on this device copies it (with its stars and code) to the cloud. | Your friend's account isn't lost |
| 4 | 🔐 Admin page `/admin` (your secret password): sign-ups, ages, countries, last seen, missions done. | You can see who joined |
| 5 | 🛡️ Privacy page + "Delete my account" in settings (needed now that kids' emails are stored on a server). | Linked from sign-up |
| Later | Forgot password + weekly report email (needs an email service). Until then you can reset a password from the admin page. | |

**What you'll need to do (once, ~5 min, Claude guides):** run `! npx wrangler login` (opens a browser to allow it),
then Claude creates the database and you pick the admin password.

**Change to note:** player names become unique across the whole world, not per device ("Someone is already called Sam").

### After that
1. 📲 **Installable app (PWA)**: "Add to Home screen" icon, opens full screen, works offline.
2. ⚡ Faster first load: split the 970 kB code file.
3. Split `src/Playground.tsx` (now ~2,800 lines) into smaller files.
4. Chapter 3 keywords 9–12.
5. Real board, Phase 1 (Chrome/Edge on a computer only, not phones).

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
