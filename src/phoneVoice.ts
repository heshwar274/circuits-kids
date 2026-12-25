import { speakable } from './voiceLines'

// 📱 Reads one sentence with the voice of the phone or computer (for sentences without a recording).

const PREFERRED = ['Microsoft Aria', 'Microsoft Jenny', 'Google UK English Female', 'Google US English', 'Samantha', 'Microsoft Zira', 'Karen', 'Daniel']
const speech = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
speech?.getVoices() // some browsers load the voices late: ask early

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = (speech?.getVoices() ?? []).filter((v) => navigator.onLine || v.localService) // (some voices need the internet)
  return PREFERRED.map((name) => voices.find((v) => v.name.includes(name))).find(Boolean) ?? voices.find((v) => v.lang.startsWith('en')) ?? null
}

const alive = new Set<SpeechSynthesisUtterance>() // or some browsers drop them before they finish
let perLetter = 0.075 // seconds; learnt from what this voice really needs

// onStart(seconds): it begins, and will take about so long. onDone(false): this device could not speak it.
// Returns a function that stops it (then onDone is not called).
export function speakAloud(sentence: string, onStart: (seconds: number) => void, onDone: (spoken: boolean) => void): () => void {
  let over = false
  const words = speakable(sentence)
  const guess = () => Math.max(0.8, words.length * perLetter)
  const end = (spoken: boolean) => {
    if (over) return
    over = true
    clearTimeout(guard)
    onDone(spoken)
  }
  let guard: ReturnType<typeof setTimeout> | undefined
  if (!speech || !words) {
    guard = setTimeout(() => end(false), 0)
    return () => {
      over = true
      clearTimeout(guard)
    }
  }
  speech.cancel()
  const u = new SpeechSynthesisUtterance(words)
  const voice = pickVoice()
  if (voice) {
    u.voice = voice
    u.lang = voice.lang
  }
  u.rate = 0.9
  u.pitch = 1.1
  let from = 0
  u.onstart = () => {
    if (over) return
    from = performance.now()
    clearTimeout(guard)
    guard = setTimeout(() => end(true), guess() * 2500 + 4000) // in case the browser never says it has finished
    onStart(guess())
  }
  u.onend = () => {
    alive.delete(u)
    if (from && !over && words.length > 15) perLetter = Math.min(0.14, Math.max(0.04, (performance.now() - from) / 1000 / words.length))
    end(from > 0)
  }
  u.onerror = () => {
    alive.delete(u)
    end(false)
  }
  alive.add(u)
  guard = setTimeout(() => end(false), 2500) // it never began (blocked, or no voice on this device)
  speech.speak(u)
  return () => {
    over = true
    clearTimeout(guard)
    alive.delete(u)
    speech.cancel()
  }
}
