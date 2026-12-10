# Circuit Kids: what to do next

_Saved on 6 December 2026. Pick up from here._

---

## ⭐ Latest (10 December 2026): start here tomorrow

### Built, NOT committed yet (waiting for your check)
| What | Where |
|---|---|
| 🧊 **3D look for every part**: light from the top-left, shine, thick edges, metal legs, socket dots, shadows, round wires | `src/components/shade3d.tsx` + all part drawings |
| 📱 **Phone website (all 9 fixes)**: Code panel slides up on phones · pinch / ➕ ➖ 🔍 zoom · short top bar with ⚙️ · steps as a full-width card · part settings at the bottom · 🧰 tools button · swipe shelf · badge row · no overlaps | `src/useBoardView.ts`, `src/useScreen.ts`, `src/Playground.tsx` and a few screens |

Decided: **no 3D worlds** (parts only). Phone plan: **phone website now → installable app (PWA) next → app stores maybe later.**

### Problem to solve first: the phone can't open the dev site
On the phone, `http://192.168.1.12:5173` shows **"This site can't provide a secure connection"**. The phone wants **https**, and the dev server only speaks http.

**Fix (needs your OK; Claude was blocked from doing it without it):**
1. Stop the dev server.
2. Tell Claude: **"yes, add https"**. Claude will:
   - install the dev-only tool `@vitejs/plugin-basic-ssl`
   - add it to `vite.config.ts` with `server: { host: true }`

   Or type it yourself: `! npm i -D @vitejs/plugin-basic-ssl`, then ask Claude to edit `vite.config.ts`.
3. Start again: `npm run dev`
4. On the phone (same Wi-Fi) open **`https://192.168.1.12:5173`**. The first time it says "Your connection is not private": tap **Advanced → Proceed**. That's normal for a dev computer.
5. If it then loads forever: Windows Firewall is blocking it. Allow **Node.js** on **Private networks** (Windows asks when the server starts, or Claude can give the steps).

Your PC's Wi-Fi address was `192.168.1.12` on 10 Dec. If it changes, run `ipconfig` and look for the `192.168.1.x` line.

### Then check on the phone
- [ ] Pinch zoom, ➕ ➖ 🔍, drag one finger on the empty board to move around
- [ ] Lay a wire (tap a dot, tap another dot)
- [ ] A code mission (e.g. 29 "Your first sketch"): 🧩 Code opens the slide-up sheet; 🔌 See the board; ▲ Bigger
- [ ] Free Build: swipe the shelf rows
- [ ] Turn the phone sideways
- [ ] The 3D-looking parts
- [ ] Tell Claude what to fix → then **commit** the 3D parts and the phone work

### After that
1. 📲 **Installable app (PWA)**: "Add to Home screen" icon, opens full screen, works offline.
2. Split `src/Playground.tsx` (now ~2,800 lines) into smaller files.
3. Chapter 3 keywords 9–12.
4. Weekly email: cloud backend.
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
