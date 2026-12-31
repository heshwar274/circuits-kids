// ======================================================================
// 🗣️ What a line of code means, in plain words for young coders.
// Shown faintly beside each line in the editor. Unknown lines get no words.
// ======================================================================

const pin = (p: string) => (p === 'LED_BUILTIN' ? 'the board’s little light' : `pin ${p}`)

const secs = (ms: string) => {
  if (!/^\d+$/.test(ms)) return `${ms} milliseconds`
  const n = Number(ms)
  if (n === 1000) return '1 second'
  if (n % 1000 === 0) return `${n / 1000} seconds`
  return n < 1000 ? `${n} milliseconds (${(n / 1000).toString()} s)` : `${n / 1000} seconds`
}

// the question inside if ( ), in words
function question(q: string): string {
  q = q.trim()
  let m: RegExpMatchArray | null
  if ((m = q.match(/^digitalRead\s*\(\s*(\w+)\s*\)\s*==\s*LOW$/))) return `Is the button on ${pin(m[1])} pressed?`
  if ((m = q.match(/^digitalRead\s*\(\s*(\w+)\s*\)\s*==\s*HIGH$/))) return `Is ${pin(m[1])} HIGH (not pressed)?`
  if ((m = q.match(/^\w+\.switchOn\s*\(\s*"([^"]*)"\s*\)$/))) return `Is the phone switch “${m[1]}” ON?`
  if ((m = q.match(/^\w+\.held\s*\(\s*"([^"]*)"\s*\)$/))) return `Is the phone button “${m[1]}” held down?`
  if ((m = q.match(/^(\w+)\s*==\s*LOW$/))) return `Is ${m[1]} LOW (pressed)?`
  if ((m = q.match(/^(\w+)\s*(<=|>=|<|>|==|!=)\s*(\w+)$/))) {
    const op = { '<': 'smaller than', '>': 'bigger than', '<=': 'smaller than or equal to', '>=': 'bigger than or equal to', '==': 'equal to', '!=': 'NOT equal to' }[m[2]]
    return `Is ${m[1]} ${op} ${m[3]}?`
  }
  if ((m = q.match(/^(\w+)\s*=\s*(\w+)$/))) return `Careful! One = puts ${m[2]} in the box. Use == to ask.`
  return 'Is this true?'
}

export function explainLine(raw: string): string | null {
  const line = raw.replace(/\/\/.*$/, '').trim()
  if (!line) return null
  let m: RegExpMatchArray | null
  if (/^void\s+setup\s*\(\s*\)\s*\{?\s*\}?$/.test(line)) return '▶ Starts here. Runs ONCE.'
  if (/^void\s+loop\s*\(\s*\)\s*\{?\s*\}?$/.test(line)) return '🔁 Runs again and again, forever.'
  if (/^\}\s*else\s*\{?$/.test(line) || /^else\s*\{?$/.test(line)) return '↪️ If not: do this instead.'
  if (/^\}+$/.test(line)) return null

  if ((m = line.match(/^pinMode\s*\(\s*(\w+)\s*,\s*OUTPUT\s*\)\s*;?$/))) return `🔌 ${cap(pin(m[1]))}: get ready to give power.`
  if ((m = line.match(/^pinMode\s*\(\s*(\w+)\s*,\s*INPUT_PULLUP\s*\)\s*;?$/))) return `👂 ${cap(pin(m[1]))} listens to a button (stays HIGH).`
  if ((m = line.match(/^pinMode\s*\(\s*(\w+)\s*,\s*INPUT\s*\)\s*;?$/))) return `👂 ${cap(pin(m[1]))} listens.`
  if ((m = line.match(/^digitalWrite\s*\(\s*(\w+)\s*,\s*HIGH\s*\)\s*;?$/))) return `💡 ${cap(pin(m[1]))} ON.`
  if ((m = line.match(/^digitalWrite\s*\(\s*(\w+)\s*,\s*LOW\s*\)\s*;?$/))) return `⚫ ${cap(pin(m[1]))} OFF.`
  if ((m = line.match(/^digitalWrite\s*\(\s*(\w+)\s*,\s*digitalRead\s*\(\s*(\w+)\s*\)\s*\)\s*;?$/))) return `🪞 Copy ${pin(m[2])} onto ${pin(m[1])}.`
  if ((m = line.match(/^analogWrite\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*;?$/))) return `🔆 ${cap(pin(m[1]))} at brightness ${m[2]} (0 to 255).`
  if ((m = line.match(/^delay\s*\(\s*(\w+)\s*\)\s*;?$/))) return `⏳ Wait ${secs(m[1])}.`
  if ((m = line.match(/^tone\s*\(\s*(\w+)\s*,\s*(\w+)/))) return `🎵 Play a note (${m[2]}) on ${pin(m[1])}.`
  if (/^noTone\s*\(/.test(line)) return '🔇 Stop the sound.'

  if (/^Serial\.begin\s*\(/.test(line)) return '📞 Open the line to the computer.'
  if ((m = line.match(/^Serial\.println\s*\(\s*"([^"]*)"\s*\)\s*;?$/))) return `💬 Show “${m[1]}”, then a new line.`
  if ((m = line.match(/^Serial\.print\s*\(\s*"([^"]*)"\s*\)\s*;?$/))) return `💬 Show “${m[1]}” (same line).`
  if ((m = line.match(/^Serial\.println\s*\(\s*(\w+)\s*\)\s*;?$/))) return `💬 Show what is in ${m[1]}, then a new line.`
  if ((m = line.match(/^Serial\.print\s*\(\s*(\w+)\s*\)\s*;?$/))) return `💬 Show what is in ${m[1]} (same line).`

  if ((m = line.match(/^for\s*\(\s*int\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\w+)\s*;\s*\1\s*\+\+\s*\)\s*\{?$/))) return `🔁 Do this ${m[2]} times (${m[1]} counts 0, 1, 2…).`
  if (/^for\s*\(/.test(line)) return '🔁 Repeat, while counting.'
  if ((m = line.match(/^if\s*\((.*)\)\s*\{?$/))) return `🤔 ${question(m[1])}`
  if (/^while\s*\(/.test(line)) return '🔁 Keep repeating while this is true.'

  if ((m = line.match(/^(?:const\s+)?(int|long|float|bool|byte)\s+(\w+)\s*=\s*analogRead\s*\(\s*(\w+)\s*\)\s*;?$/))) return `📏 Measure ${pin(m[3])} (0 to 1023), keep it in box ${m[2]}.`
  if ((m = line.match(/^(?:const\s+)?(int|long|float|bool|byte)\s+(\w+)\s*=\s*digitalRead\s*\(\s*(\w+)\s*\)\s*;?$/))) return `👂 Read ${pin(m[3])} (HIGH or LOW) into box ${m[2]}.`
  if ((m = line.match(/^(?:const\s+)?(int|long|float|bool|byte)\s+(\w+)\s*=\s*([^;]+);?$/))) return `📦 A box called ${m[2]}, holding ${m[3].trim()}.`
  if ((m = line.match(/^(?:const\s+)?(int|long|float|bool|byte)\s+(\w+)\s*;?$/))) return `📦 An empty box called ${m[2]}.`
  if ((m = line.match(/^(\w+)\s*=\s*\1\s*\+\s*1\s*;?$/)) || (m = line.match(/^(\w+)\s*\+\+\s*;?$/))) return `➕ Add 1 to ${m[1]}.`
  if ((m = line.match(/^(\w+)\s*=\s*analogRead\s*\(\s*(\w+)\s*\)\s*;?$/))) return `📏 Measure ${pin(m[2])} into box ${m[1]}.`
  if ((m = line.match(/^(\w+)\s*=\s*digitalRead\s*\(\s*(\w+)\s*\)\s*;?$/))) return `👂 Read ${pin(m[2])} into box ${m[1]}.`
  if ((m = line.match(/^(\w+)\s*=\s*([^=;][^;]*);?$/))) return `📦 Put ${m[2].trim()} into box ${m[1]}.`
  if (/^KidsPhone\s+\w+\s*;?$/.test(line)) return '📱 Make the phone helper.'
  if (/^WiFi\.begin\s*\(/.test(line)) return '📶 Join the Wi-Fi: its name, then its password.'
  if ((m = line.match(/^phone\.begin\s*\(\s*"([^"]*)"\s*\)\s*;?$/))) return `📱 The phone sees the board as “${m[1]}”.`
  if ((m = line.match(/^phone\.show\s*\(\s*"([^"]*)"/))) return `📈 Send “${m[1]}” to the phone.`
  if ((m = line.match(/^phone\.notify\s*\(\s*"([^"]*)"/))) return `🔔 Phone alert: “${m[1]}”.`
  if (/^#include/.test(line)) return '📚 Use a library (extra words).'
  return null
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
