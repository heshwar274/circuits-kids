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

  // lists, own functions, the clock, and the things with a library
  const T = '(?:const\\s+)?(?:unsigned\\s+)?(?:int|long|float|bool|byte|char)'
  if ((m = line.match(new RegExp(`^${T}\\s+(\\w+)\\s*\\[(\\w*)\\]\\s*=\\s*\\{([^}]*)\\}\\s*;?$`)))) return `🗂️ A list called ${m[1]} with ${m[3].split(',').length} boxes. The first one is ${m[1]}[0].`
  if ((m = line.match(new RegExp(`^${T}\\s+(\\w+)\\s*\\[(\\w+)\\]\\s*;?$`)))) return `🗂️ A list called ${m[1]} with ${m[2]} empty boxes.`
  if ((m = line.match(/^void\s+(\w+)\s*\((.*)\)\s*\{?$/))) return `🧩 Our own command: ${m[1]}. ${m[2].trim() ? 'It gets values in the brackets.' : 'This is what it does.'}`
  if ((m = line.match(new RegExp(`^${T}\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{$`)))) return `🧩 Our own function ${m[1]}: it gives an answer back.`
  if (/^return\s*;$/.test(line)) return '↩️ Leave this function now.'
  if ((m = line.match(/^return\s+(.+?);?$/))) return `↩️ Give back the answer: ${m[1]}.`
  if ((m = line.match(/^unsigned\s+long\s+(\w+)\s*=\s*millis\s*\(\s*\)\s*;$/)) || (m = line.match(/^(\w+)\s*=\s*millis\s*\(\s*\)\s*;$/))) return `⏱️ Note the time now in ${m[1]}.`
  if ((m = line.match(/^(\w+)\s*\[(.+?)\]\s*=\s*([^=].*?);$/))) return `🗂️ Put ${m[3]} into box number ${m[2]} of the list ${m[1]}.`
  if (/^\w+\.backlight\(/.test(line)) return '📺 Switch on the light of the screen.'
  if (/^\w+\.(init|begin)\(/.test(line)) return '🚀 Get it ready.'
  if (/^\w+\.clear\(/.test(line)) return '🧽 Wipe the screen.'
  if ((m = line.match(/^\w+\.setCursor\(\s*(\w+)\s*,\s*([01])\s*\);$/))) return `📍 Write next on line ${Number(m[2]) + 1}, box ${m[1]} (the first box is 0).`
  if ((m = line.match(/^lcd\.print\(\s*"([^"]*)"\s*\);$/))) return m[1].trim() ? `📺 Show “${m[1].trim()}” on the screen.` : '📺 Write spaces, to wipe old signs away.'
  if ((m = line.match(/^lcd\.print\(\s*([^,]+?)\s*(?:,\s*\d\s*)?\);$/))) return `📺 Show the value of ${m[1]} on the screen.`
  if ((m = line.match(/^(\w+)\.attach\(\s*(\w+)\s*\);$/))) return `🦾 ${cap(m[1])} listens on ${pin(m[2])}.`
  if ((m = line.match(/^(\w+)\.write\(\s*(.+?)\s*\);$/))) return `🦾 Turn ${m[1]} to ${m[2]}${/^\d+$/.test(m[2]) ? ' degrees' : ''}.`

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
