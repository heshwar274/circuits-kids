// 🗣️ What Volt's voice says, and which recording belongs to it. Every sentence is one small recording in
// public/voice/kore. Its name comes from the spoken words, so a changed sentence needs a new recording:
// run `npm run voice` after changing any text that is read aloud.

// WORDS in capitals become normal words (the voice would spell some of them: "O-F-F"). These are really spelled:
const SPELLED = /^(SOS|PIR|IR|AO|DO|ATP|ADC|ER|ORS|OH|CHO|COOH|CO|AB|AD|AA|ISS|IMD|UN|US|USB|UV|AC|IDE|IO|AI|DIY|RNA|DNA|HIV|MRI)$/

// "330 Ω + 330 Ω = 660 Ω" → "330 ohms plus 330 ohms equals 660 ohms"
export function speakable(text: string) {
  return text
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]|\u{FE0F}|\u{200D}/gu, '')
    // chemistry is spelled out: "CO₂" → "C O 2", "C₆H₁₂O₆" → "C 6 H 12 O 6"
    .replace(/[A-Za-z()₀-₉]*[₀-₉][A-Za-z()₀-₉]*/g, (f) => (f.replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).match(/[A-Za-z]|\d+/g) ?? []).join(' ').toUpperCase())
    .replace(/(\d)\s*(cm|m|mm|km)²/g, (_, n, unit) => `${n} square ${{ cm: 'centimetres', m: 'metres', mm: 'millimetres', km: 'kilometres' }[unit as string]}`)
    .replace(/²/g, ' squared')
    .replace(/³/g, ' cubed')
    .replace(/½/g, ' half ')
    .replace(/¼/g, ' quarter ')
    .replace(/⁺/g, ' plus')
    .replace(/⁻/g, ' minus')
    .replace(/₹\s*([\d,]+)/g, '$1 rupees')
    .replace(/\s+·\s+/g, ', ')
    .replace(/ == /g, ' double equals ')
    .replace(/ != /g, ' is not equal to ')
    .replace(/ (>=|≥) /g, ' is at least ')
    .replace(/ (<=|≤) /g, ' is at most ')
    .replace(/ < /g, ' is less than ')
    .replace(/ > (?=[\w(])/g, ' is more than ')
    .replace(/ && /g, ' and-and ')
    .replace(/ \|\| /g, ' or-or ')
    .replace(/[“”„]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s*\((A|V|mA|Ω)\)/g, '')
    .replace(/[−–](?=\d)/g, 'minus ')
    .replace(/(\d)\s*kΩ/g, '$1 kilo-ohms')
    .replace(/(\d)\s*Ω/g, '$1 ohms')
    .replace(/kΩ/g, 'kilo-ohms')
    .replace(/Ω/g, 'ohms')
    .replace(/(\d)\s*mA\b/g, '$1 milliamps')
    .replace(/(\d)\s*V\b/g, '$1 volts')
    .replace(/(\d)\s*A\b/g, '$1 amps')
    .replace(/(\d)\s*°\s*C\b/g, '$1 degrees Celsius')
    .replace(/(\d)\s*°\s*F\b/g, '$1 degrees Fahrenheit')
    .replace(/°\s*C\b/g, 'degrees Celsius')
    .replace(/°\s*F\b/g, 'degrees Fahrenheit')
    .replace(/(\d)\s*°/g, '$1 degrees')
    .replace(/(\d)\s*km\/h\b/g, '$1 kilometres per hour')
    .replace(/(\d)\s*m\/s\b/g, '$1 metres per second')
    .replace(/(\d)\s*%/g, '$1 percent')
    .replace(/\b[A-Z]{2,}\b/g, (w) => (w === 'LED' || SPELLED.test(w) || !/[AEIOUY]/.test(w) ? w : w.toLowerCase()))
    .replace(/\bLEDs\b/g, 'L-E-Ds')
    .replace(/\bLED\b/g, 'L-E-D')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s*[−-]\s+/g, ' minus ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\s*×\s*/g, ' times ')
    .replace(/\s*÷\s*/g, ' divided by ')
    .replace(/\s*→\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

// split into sentences (a full stop followed by a space, so "6.24" stays whole)
export function splitSentences(text: string) {
  return text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0)
}

// the name of the recording: a short fingerprint of the spoken words (cyrb53)
export function recordingName(sentence: string) {
  const s = speakable(sentence)
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

// ---- lines put together from pieces: the app and the recorder (scripts/voice-lines.ts) both use these ----

const ended = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`)

// the rule line of a finished step: "N + S = PULL" is said as "N S PULL."
export const spokenRule = (rule: string) => ended(rule.replace(/[=+→]/g, ' ').trim())

export const spokenSum = (x: { concept: string; short: string; learnt: string[]; real: string }) =>
  [`You learnt: ${ended(x.concept)}`, x.short, ...x.learnt, `In real life: ${x.real}`].map(ended).join(' ')

export const spokenStars = (stars: number) => `${stars} star${stars === 1 ? '' : 's'}.`

export const LESSON_LINES = {
  wrong: 'Not quite. Have another go!',
  again: 'That was tricky! Let’s learn it again together. Read Volt’s tips, then watch the lesson once more and try the quiz again.',
  right: (explain: string) => `Yes! ${explain}`,
  complete: (right: number, of: number) => `Lesson complete! You got ${right} of ${of} right on the first try.`,
}
