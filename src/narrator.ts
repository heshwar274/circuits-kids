// Volt's voice: reads lesson text aloud with the browser's built-in speech,
// one sentence at a time (so subtitles can follow along, and pausing is easy).
// With sound off, or no speech support, it just times each sentence instead.

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

// nicer-sounding voices first; otherwise any English voice
const PREFERRED = [
  'Microsoft Aria',
  'Microsoft Jenny',
  'Google UK English Female',
  'Google US English',
  'Samantha',
  'Microsoft Zira',
  'Karen',
  'Daniel',
]

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  for (const name of PREFERRED) {
    const v = voices.find((x) => x.name.includes(name))
    if (v) return v
  }
  return voices.find((v) => v.lang.startsWith('en')) ?? null
}

// some browsers load voices late: ask early so they are ready
if (canSpeak) window.speechSynthesis.getVoices()

// "330 Ω + 330 Ω = 660 Ω" → "330 ohms plus 330 ohms equals 660 ohms"
export function speakable(text: string) {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s*\((A|V|mA|Ω)\)/g, '')
    .replace(/(\d)\s*kΩ/g, '$1 kilo-ohms')
    .replace(/(\d)\s*Ω/g, '$1 ohms')
    .replace(/kΩ/g, 'kilo-ohms')
    .replace(/Ω/g, 'ohms')
    .replace(/(\d)\s*mA\b/g, '$1 milliamps')
    .replace(/(\d)\s*V\b/g, '$1 volts')
    .replace(/(\d)\s*A\b/g, '$1 amps')
    .replace(/\bLEDs\b/g, 'L-E-Ds')
    .replace(/\bLED\b/g, 'L-E-D')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s*[−-]\s+/g, ' minus ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\s*×\s*/g, ' times ')
    .replace(/\s*÷\s*/g, ' divided by ')
    .replace(/\s*→\s*/g, ', ')
}

// split into sentences (a full stop followed by a space, so "6.24" stays whole)
export function splitSentences(text: string) {
  return text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0)
}

// how long to show a sentence when we are not speaking it
const readTime = (sentence: string) => Math.max(1600, sentence.split(/\s+/).length * 380)

// keep utterances referenced, or some browsers drop them before they finish
const alive = new Set<SpeechSynthesisUtterance>()

/**
 * Read the sentences out loud, starting at `from`.
 * onSentence(i) fires as each sentence starts; onEnd() after the last one.
 * Returns a function that stops everything.
 */
export function narrate(
  sentences: string[],
  from: number,
  muted: boolean,
  onSentence: (i: number) => void,
  onEnd: () => void
) {
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const useVoice = canSpeak && !muted

  const playAt = (i: number) => {
    if (stopped) return
    if (i >= sentences.length) {
      onEnd()
      return
    }
    onSentence(i)
    const sentence = sentences[i]

    if (!useVoice) {
      timer = setTimeout(() => playAt(i + 1), readTime(sentence))
      return
    }

    let finished = false
    const next = () => {
      if (finished || stopped) return
      finished = true
      clearTimeout(timer)
      alive.delete(u)
      playAt(i + 1)
    }

    const u = new SpeechSynthesisUtterance(speakable(sentence))
    const voice = pickVoice()
    if (voice) {
      u.voice = voice
      u.lang = voice.lang
    }
    u.rate = 0.82 // a little slow, so every word is clear
    u.pitch = 1.1
    u.onend = () => {
      // a short breath between sentences
      clearTimeout(timer)
      timer = setTimeout(next, 350)
    }
    // speech blocked or failed: still give them time to read the subtitle
    u.onerror = () => {
      if (stopped || finished) return
      clearTimeout(timer)
      timer = setTimeout(next, readTime(sentence))
    }
    alive.add(u)
    // safety net in case the browser never says it finished
    timer = setTimeout(next, readTime(sentence) * 2.5 + 3000)
    window.speechSynthesis.speak(u)
  }

  if (useVoice) window.speechSynthesis.cancel()
  // a short gap after cancel() helps Chrome start speaking reliably
  timer = setTimeout(() => playAt(from), 60)

  return () => {
    stopped = true
    clearTimeout(timer)
    if (canSpeak) window.speechSynthesis.cancel()
  }
}
