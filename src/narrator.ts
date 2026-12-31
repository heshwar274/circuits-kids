// Volt's voice: plays the recordings of Kore, one sentence at a time (so subtitles can follow along, and
// pausing is easy). Without a recording (no or slow internet, a changed
// sentence) the phone's own voice reads it. With sound off it just times each sentence instead.
import { speakAloud } from './phoneVoice'
import { recordingName, splitSentences } from './voiceLines'

export { splitSentences } from './voiceLines'

// 🛑 EMERGENCY: something wrong with the recordings? Set this to false and push: the phone's own voice reads everything
const RECORDED: boolean = true

export const canSpeak = typeof window !== 'undefined' && 'Audio' in window

const FOLDER = '/voice/kore/'
const BREATH = 250 // ms between two sentences
const SLOW = 2500 // ms: a recording that has not come by then is left out (slow internet must never stop a game)
let patience = SLOW // shorter after one was too slow, until one comes again
const GAP = 1000 // ms after the last one, before anything new begins

// one player for everything: phones only let a player speak by itself after a tap has started it once
const player = canSpeak ? new Audio() : null
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA=='
if (player) {
  const unlock = () => {
    window.removeEventListener('click', unlock, true)
    if (!player.paused) return
    player.src = SILENCE
    player.play().catch(() => {})
  }
  window.addEventListener('click', unlock, true)
}

// recordings already fetched; null = there is none
const KEEP = 120 // (about 10 kB each)
const loaded = new Map<string, Promise<string | null>>()
function load(sentence: string, early = false): Promise<string | null> {
  if (!RECORDED) return Promise.resolve(null)
  const name = recordingName(sentence)
  const known = loaded.get(name)
  if (known) return known
  const url = fetch(`${FOLDER}${name}.mp3`, { signal: AbortSignal.timeout?.(early ? 15000 : patience), priority: early ? 'low' : 'high' })
    .then((r) => {
      patience = SLOW
      return r
    })
    // a missing file is answered with the home page
    .then(async (r) => (r.ok && r.headers.get('content-type')?.startsWith('audio') ? URL.createObjectURL(await r.blob()) : null))
    .catch(() => {
      if (!early) patience = 700
      loaded.delete(name) // no internet, or too slow: try again next time
      return null
    })
  loaded.set(name, url)
  if (loaded.size > KEEP) {
    const [oldest, old] = loaded.entries().next().value!
    loaded.delete(oldest)
    void old.then((u) => u && URL.revokeObjectURL(u))
  }
  return url
}

// an early fetch may take long; a sentence that is needed now waits no longer than `patience`.
// After one was too slow the next ones wait less, until a recording comes again.
const inTime = (url: Promise<string | null>) =>
  new Promise<string | null>((ok) => {
    const t = setTimeout(() => {
      patience = 700
      ok(null)
    }, patience)
    void url.then((u) => {
      clearTimeout(t)
      ok(u)
    })
  })

// ⏩ Fetch recordings before they are needed, so a film does not wait for its voice: the first text first, a few at a time.
// What is asked last goes first. Without sound nothing is fetched.
let ahead: string[] = []
let fetching = 0
export function prepare(texts: string[]) {
  if (!canSpeak || !RECORDED || localStorage.getItem('sound-muted') === 'yes') return
  const wanted = texts.flatMap(splitSentences)
  ahead = [...wanted, ...ahead.filter((s) => !wanted.includes(s))].slice(0, KEEP / 2)
  while (fetching < 3 && ahead.length) fetchNext()
}
function fetchNext() {
  const sentence = ahead.shift()
  if (!sentence) return
  fetching++
  void load(sentence, true).then(() => {
    fetching--
    fetchNext()
  })
}

// how long to show a sentence when we are not speaking it
const readTime = (sentence: string) => Math.max(1600, sentence.split(/\s+/).length * 380)

// Only one narration speaks. A new one takes over from the old one, which goes on silently.
// Two that begin together (a task and the clip below it) wait for each other: the task first.
type Turn = { born: number; go: () => void; lose: () => void }
let turns: Turn[] = []
function enter(turn: Turn) {
  const old = turns.filter((t) => turn.born - t.born > 40)
  turns = [turn, ...turns.filter((t) => !old.includes(t))]
  old.forEach((t) => t.lose())
}
function leave(turn: Turn) {
  const first = turns[0] === turn
  turns = turns.filter((t) => t !== turn)
  if (first) turns[0]?.go()
}

/**
 * Read the sentences out loud, starting at `from`.
 * onSentence(i) fires as each sentence starts; onEnd() after the last one.
 * A sentence without a recording is shown for as long as reading takes, or skipped (when nobody sees subtitles).
 * onLength(i, seconds) fires when sentence i really begins to sound, with how long it takes (pictures follow it).
 * Returns a function that stops everything.
 */
export function narrate(
  sentences: string[],
  from: number,
  muted: boolean,
  onSentence: (i: number) => void,
  onEnd: () => void,
  missing: 'show' | 'skip' = 'show',
  onLength: (i: number, seconds: number) => void = () => {}
) {
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let voice = !!player && !muted
  let begun = false
  let at = from
  let playing = 0 // counts the sentences, so a late answer of an old one is ignored

  let quiet: (() => void) | null = null // stops the phone's voice
  const hush = () => {
    playing++
    quiet?.()
    quiet = null
    if (!player) return
    player.onended = player.onerror = null
    player.pause()
  }

  const playAt = (i: number) => {
    if (stopped) return
    at = i
    if (i >= sentences.length) {
      if (voice) leave(turn)
      stopped = true
      onEnd()
      return
    }
    onSentence(i)
    const sentence = sentences[i]
    const silent = () => {
      onLength(i, readTime(sentence) / 1000)
      timer = setTimeout(() => playAt(i + 1), missing === 'skip' && voice ? 0 : readTime(sentence))
    }
    if (!voice || !player) return silent()

    const me = ++playing
    const mine = () => !stopped && voice && me === playing
    void inTime(load(sentence)).then((url) => {
      if (!mine()) return
      if (!url) {
        // no recording: the phone's own voice
        quiet = speakAloud(sentence, (seconds) => mine() && onLength(i, seconds), (spoken) => {
          if (!mine()) return
          quiet = null
          if (spoken) timer = setTimeout(() => playAt(i + 1), i === sentences.length - 1 && turns.length < 2 ? GAP : BREATH)
          else silent()
        })
        return
      }
      let over = false
      const next = (wait: number) => {
        if (over || !mine()) return
        over = true
        clearTimeout(timer)
        timer = setTimeout(() => playAt(i + 1), wait)
      }
      player.onended = () => next(i === sentences.length - 1 && turns.length < 2 ? GAP : BREATH)
      // blocked or broken: still give them time to read the subtitle
      let gaveUp = false
      const failed = () => {
        if (gaveUp || over || !mine()) return
        gaveUp = true
        onLength(i, readTime(sentence) / 1000)
        next(missing === 'skip' ? 0 : readTime(sentence))
      }
      player.onerror = failed
      player.src = url
      // the browser took it, but no sound begins: a film must not stand still for that
      const late = setTimeout(() => {
        if (over || !mine()) return
        player.onended = player.onerror = null
        player.pause()
        failed()
      }, 1500)
      player.play().then(() => {
        clearTimeout(late)
        if (!over && mine()) onLength(i, Number.isFinite(player.duration) ? player.duration : readTime(sentence) / 1000)
      }, () => {
        clearTimeout(late)
        failed()
      })
      // safety net in case the player never says it finished
      timer = setTimeout(() => next(0), readTime(sentence) * 2.5 + 5000)
    })
    if (sentences[i + 1]) void load(sentences[i + 1]) // have the next one ready
  }

  const turn: Turn = {
    born: performance.now(),
    go: () => {
      if (stopped || begun) return
      begun = true
      playAt(from)
    },
    lose: () => {
      if (stopped) return
      clearTimeout(timer)
      if (begun) hush()
      voice = false
      begun = true
      timer = setTimeout(() => playAt(at + (at < sentences.length ? 1 : 0)), readTime(sentences[at] ?? ''))
    },
  }

  if (voice) {
    enter(turn)
    // wait a moment: something else on the same screen may want to speak first
    timer = setTimeout(() => turns[0] === turn && turn.go(), 60)
  } else timer = setTimeout(() => playAt(from), 60)

  return () => {
    if (stopped) return
    stopped = true
    clearTimeout(timer)
    if (!voice) return
    if (begun) hush()
    leave(turn)
  }
}
