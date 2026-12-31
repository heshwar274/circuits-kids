// 🔔 Real sounds for the chapter games: what is knocked, dropped, poured or lit sounds like the real thing.
// THE RULE (owner, 2026-12-29): a bell must ring. Everything that makes a noise in real life makes it here too.
// Made by the browser (no sound files), quieter than the voice, silent when the sound is muted.
// In the game data: sfx: 'bell' · two together: 'whoosh+thump@1.2' (@ = seconds later) · one for each spot or card: 'tock|plate|bell'

type Tone = { to?: number; type?: OscillatorType; rise?: number; at?: number }
type Hiss = { to?: number; q?: number; pass?: BiquadFilterType; rise?: number; at?: number }
type Kit = { tone: (f: number, len: number, vol: number, o?: Tone) => void; hiss: (f: number, len: number, vol: number, o?: Hiss) => void }

function kit(ctx: BaseAudioContext, out: AudioNode, start: number): Kit {
  const shape = (at: number, len: number, vol: number, rise: number) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + rise)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    g.connect(out)
    return g
  }
  return {
    tone(f, len, vol, { to, type = 'sine', rise = 0.005, at = 0 } = {}) {
      const o = ctx.createOscillator()
      const t = start + at
      o.type = type
      o.frequency.setValueAtTime(f, t)
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
      o.connect(shape(t, len, vol, rise))
      o.start(t)
      o.stop(t + len + 0.02)
    },
    hiss(f, len, vol, { to, q = 1, pass = 'bandpass', rise = 0.005, at = 0 } = {}) {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const [s, b] = [ctx.createBufferSource(), ctx.createBiquadFilter()]
      const t = start + at
      s.buffer = buffer
      b.type = pass
      b.Q.value = q
      b.frequency.setValueAtTime(f, t)
      if (to) b.frequency.exponentialRampToValueAtTime(to, t + len)
      s.connect(b).connect(shape(t, len, vol, rise))
      s.start(t)
    },
  }
}
const each = (n: number, gap: number, f: (at: number, i: number) => void) => { for (let i = 0; i < n; i++) f(i * gap, i) }
const bit = (i: number) => Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1 // looks random, but is always the same
// metal rings: uneven overtones that fade slowly
const metal = (k: Kit, f: number, len: number, vol: number, parts: number[] = [1, 1.19, 1.5, 2, 2.74, 4.1], at = 0) => parts.forEach((m, i) => k.tone(f * m, len / (1 + i * 0.45), vol / (1 + i * 0.8), { at }))
const low = { pass: 'lowpass' as const }
const high = { pass: 'highpass' as const }

const SOUNDS = {
  // knock and strike
  bell: (k) => { metal(k, 660, 6, 0.17, [0.5, 1, 1.19, 1.5, 2, 2.74]); k.hiss(4000, 0.03, 0.12) },
  plate: (k) => { metal(k, 1150, 3.6, 0.1, [1, 1.59, 2.31, 3.4]); k.hiss(3500, 0.03, 0.12) },
  tock: (k) => { k.tone(420, 0.09, 0.22, { to: 300 }); k.hiss(900, 0.05, 0.35, { q: 2 }) },
  clack: (k) => { k.tone(190, 0.06, 0.2, { to: 140 }); k.hiss(1500, 0.05, 0.3) },
  clang: (k) => { metal(k, 520, 0.9, 0.12, [1, 1.47, 2.09, 2.9, 3.8]); k.hiss(2500, 0.05, 0.3) },
  hammer: (k) => each(3, 0.42, (at) => { metal(k, 780, 0.5, 0.1, [1, 1.47, 2.3, 3.1], at); k.hiss(2500, 0.04, 0.25, { at }) }),
  clink: (k) => { metal(k, 2100, 0.5, 0.07, [1, 1.6, 2.4]) },
  coins: (k) => each(5, 0.09, (at, i) => metal(k, 2300 + bit(i) * 1200, 0.3, 0.05, [1, 1.6, 2.3], at)),
  tink: (k) => { metal(k, 1760, 0.7, 0.07, [1, 2.3, 3.9]) },
  thump: (k) => { k.tone(240, 0.14, 0.12, { to: 120, type: 'triangle' }); k.tone(110, 0.3, 0.3, { to: 45 }); k.hiss(260, 0.2, 0.5, low) },
  boom: (k) => { k.tone(230, 0.5, 0.1, { to: 90, type: 'triangle' }); k.tone(80, 1.2, 0.3, { to: 30 }); k.hiss(300, 1.4, 0.6, { ...low, to: 60 }) },
  crash: (k) => { k.hiss(3000, 0.5, 0.2, high); each(9, 0.06, (at, i) => metal(k, 1800 + bit(i) * 2600, 0.35, 0.045, [1, 1.7], at)); k.tone(120, 0.25, 0.2, { to: 50 }) },
  crack: (k) => { each(4, 0.035, (at, i) => k.hiss(1800 + bit(i) * 1500, 0.05, 0.4, { at })); k.tone(160, 0.12, 0.2, { to: 70 }) },
  snap: (k) => { k.hiss(2600, 0.05, 0.4); k.tone(900, 0.04, 0.12, { to: 300 }) },
  click: (k) => { k.hiss(3200, 0.02, 0.35); k.hiss(1800, 0.03, 0.3, { at: 0.06 }) },
  roll: (k) => { k.hiss(180, 1.8, 0.55, { ...low, rise: 0.3 }); each(9, 0.19, (at) => k.tone(95, 0.12, 0.13, { at, to: 70 })) },
  clap: (k) => { k.hiss(1300, 0.08, 0.6) },
  applause: (k) => each(42, 0.05, (at, i) => k.hiss(900 + bit(i) * 1400, 0.07, 0.12 + bit(i + 9) * 0.14, { at: at + bit(i + 50) * 0.04 })),
  drum: (k) => each(4, 0.27, (at, i) => { k.tone(i % 2 ? 210 : 105, 0.35, 0.22, { at, to: i % 2 ? 180 : 80 }); k.hiss(700, 0.04, 0.2, { at }) }),
  // water
  splash: (k) => { k.hiss(1200, 0.8, 0.4, { to: 500, q: 0.6 }); each(6, 0.09, (at, i) => k.tone(500 + bit(i) * 600, 0.08, 0.05, { at: at + 0.15, to: 1300 })) },
  drip: (k) => { k.tone(620, 0.09, 0.16, { to: 1500 }) },
  drops: (k) => each(5, 0.26, (at, i) => k.tone(560 + bit(i) * 260, 0.09, 0.13, { at, to: 1400 })),
  pour: (k) => { k.hiss(900, 1.5, 0.2, { to: 1700, q: 1.4, rise: 0.12 }); each(15, 0.09, (at, i) => k.tone(380 + i * 26 + bit(i) * 160, 0.07, 0.05, { at, to: 900 + i * 30 })) },
  bubbles: (k) => each(16, 0.12, (at, i) => k.tone(300 + bit(i) * 500, 0.08, 0.09, { at: at + bit(i + 7) * 0.06, to: 800 + bit(i) * 700 })),
  fizz: (k) => { k.hiss(6000, 2, 0.16, { ...high, rise: 0.15 }); each(22, 0.08, (at, i) => k.tone(1500 + bit(i) * 2500, 0.03, 0.025, { at })) },
  stir: (k) => each(4, 0.36, (at, i) => { metal(k, 2500 + (i % 2) * 250, 0.25, 0.04, [1, 1.7], at); k.hiss(1100, 0.3, 0.12, { at, rise: 0.12 }) }),
  waves: (k) => { k.hiss(700, 2.6, 0.3, { to: 350, q: 0.5, rise: 1 }) },
  rain: (k) => { k.hiss(3800, 2.6, 0.12, { q: 0.4, rise: 0.4 }); each(26, 0.09, (at, i) => k.hiss(2500 + bit(i) * 3000, 0.02, 0.13, { at: at + bit(i + 3) * 0.05 })) },
  // air and weather
  whoosh: (k) => { k.hiss(400, 0.7, 0.4, { to: 1500, rise: 0.3 }) },
  wind: (k) => { k.hiss(380, 2.4, 0.5, { to: 620, q: 3, rise: 0.8 }); k.hiss(700, 2, 0.25, { to: 400, q: 5, rise: 1.1, at: 0.4 }) },
  storm: (k) => { SOUNDS.wind(k); SOUNDS.rain(k); k.tone(60, 1.3, 0.2, { at: 1, to: 34 }); k.hiss(220, 1.6, 0.6, { ...low, to: 60, at: 1 }) },
  thunder: (k) => { k.hiss(2500, 0.18, 0.4); k.hiss(300, 2.4, 0.8, { ...low, to: 60, at: 0.1 }); each(4, 0.35, (at) => k.tone(62, 0.5, 0.16, { at: at + 0.15, to: 36 })) },
  breath: (k) => { k.hiss(900, 1.1, 0.16, { to: 1500, rise: 0.6 }); k.hiss(1300, 1.1, 0.14, { to: 600, rise: 0.3, at: 1.2 }) },
  blow: (k) => { k.hiss(1100, 0.9, 0.24, { to: 700, rise: 0.12 }) },
  pump: (k) => { k.hiss(700, 0.35, 0.3, { to: 1500, rise: 0.1 }); k.hiss(1800, 0.25, 0.16, { to: 700, at: 0.4, rise: 0.06 }) },
  pop: (k) => { k.tone(500, 0.07, 0.25, { to: 160 }); k.hiss(1500, 0.05, 0.4) },
  bang: (k) => { k.hiss(2000, 0.25, 0.32, { to: 300, q: 0.5 }); k.tone(150, 0.35, 0.3, { to: 45 }) },
  // fire and heat
  match: (k) => { k.hiss(4500, 0.35, 0.3, { rise: 0.05 }); k.hiss(900, 0.8, 0.2, { at: 0.25, rise: 0.12 }) },
  fire: (k) => { k.hiss(320, 2.2, 0.35, { ...low, rise: 0.3 }); each(15, 0.14, (at, i) => bit(i) > 0.3 && k.hiss(1800 + bit(i) * 2500, 0.025, 0.3, { at: at + bit(i + 5) * 0.08 })) },
  sizzle: (k) => { k.hiss(5200, 2, 0.14, { q: 0.5, rise: 0.06 }); each(20, 0.09, (at, i) => k.hiss(3000 + bit(i) * 3000, 0.03, 0.16, { at: at + bit(i) * 0.05 })) },
  // electricity and machines
  switch: (k) => { k.hiss(2300, 0.025, 0.5); k.tone(240, 0.05, 0.16, { to: 150 }) },
  hum: (k) => { k.tone(100, 1.5, 0.12, { rise: 0.15 }); k.tone(200, 1.5, 0.05, { rise: 0.15 }); k.tone(300, 1.5, 0.03, { rise: 0.15 }) },
  zap: (k) => each(8, 0.05, (at, i) => k.hiss(2500 + bit(i) * 3000, 0.035, 0.4, { at: at + bit(i + 2) * 0.03 })),
  ping: (k) => { metal(k, 2600, 0.5, 0.09, [1, 2.2]) },
  beep: (k) => each(2, 0.22, (at) => k.tone(1000, 0.14, 0.07, { at, type: 'square' })),
  alarm: (k) => each(4, 0.3, (at, i) => k.tone(i % 2 ? 660 : 880, 0.26, 0.05, { at, type: 'square' })),
  radio: (k) => { k.hiss(2400, 0.5, 0.2, { q: 3 }); k.tone(1300, 0.12, 0.06, { at: 0.5 }) },
  phone: (k) => each(16, 0.055, (at, i) => k.tone(i % 2 ? 900 : 1120, 0.06, 0.09, { at: at + (i > 7 ? 0.35 : 0) })),
  camera: (k) => { k.hiss(3500, 0.03, 0.45); k.hiss(2300, 0.05, 0.35, { at: 0.11 }) },
  motor: (k) => { each(3, 0.01, (at, i) => k.tone(118 * (i + 1), 1.6, 0.08 / (i + 1), { at, type: 'sawtooth', rise: 0.25 })); k.hiss(900, 1.6, 0.07, { rise: 0.25 }) },
  engine: (k) => { k.tone(58, 2, 0.12, { to: 96, type: 'sawtooth', rise: 0.2 }); k.tone(87, 2, 0.08, { to: 144, type: 'square', rise: 0.2 }); k.hiss(260, 2, 0.35, { ...low, rise: 0.2 }) },
  drone: (k) => { k.tone(215, 2, 0.06, { to: 260, type: 'sawtooth', rise: 0.3 }); k.tone(223, 2, 0.06, { to: 268, type: 'sawtooth', rise: 0.3 }); k.hiss(1700, 2, 0.08, { rise: 0.3 }) },
  plane: (k) => { k.hiss(500, 2.8, 0.4, { to: 1100, q: 0.6, rise: 0.9 }); k.tone(170, 2.8, 0.05, { to: 240, type: 'sawtooth', rise: 0.9 }) },
  rocket: (k) => { k.hiss(240, 2.8, 0.9, { ...low, to: 700, rise: 0.5 }); k.tone(46, 2.6, 0.2, { rise: 0.4 }) },
  train: (k) => each(8, 0.25, (at, i) => k.hiss(i % 4 < 2 ? 700 : 480, 0.13, 0.35, { at: at + (i % 2 ? -0.09 : 0) + 0.09, rise: 0.02 })),
  whistle: (k) => each(2, 0.5, (at, i) => [523, 622, 784].forEach((f) => k.tone(f, i ? 0.8 : 0.35, 0.05, { at, rise: 0.05, type: 'triangle' }))),
  horn: (k) => { [147, 185].forEach((f) => { k.tone(f, 1.6, 0.1, { rise: 0.12, type: 'sawtooth' }) }) },
  honk: (k) => each(2, 0.28, (at) => [392, 494].forEach((f) => k.tone(f, 0.2, 0.05, { at, type: 'square', rise: 0.02 }))),
  brake: (k) => { k.tone(1500, 0.9, 0.05, { to: 900, type: 'sawtooth', rise: 0.05 }); k.hiss(2200, 0.9, 0.2, { to: 900, q: 3 }) },
  tick: (k) => each(4, 0.5, (at, i) => k.hiss(i % 2 ? 2100 : 2800, 0.03, 0.9, { at, q: 3 })),
  glass: (k) => { metal(k, 1320, 1.1, 0.05, [1, 2.7, 5.1]) },
  // rub, pull, dig
  rub: (k) => each(3, 0.17, (at, i) => k.hiss(i % 2 ? 2600 : 3300, 0.15, 0.28, { at, rise: 0.05 })),
  scratch: (k) => each(3, 0.16, (at) => k.hiss(4200, 0.13, 0.25, { at, q: 5, rise: 0.03 })),
  grind: (k) => { k.hiss(700, 0.9, 0.4, { rise: 0.1 }); each(9, 0.1, (at, i) => k.hiss(1400 + bit(i) * 900, 0.05, 0.25, { at })) },
  dig: (k) => { k.hiss(700, 0.3, 0.4, { to: 300, rise: 0.06 }); k.hiss(1500, 0.2, 0.16, { at: 0.24 }) },
  creak: (k) => { k.tone(210, 0.7, 0.09, { to: 330, type: 'sawtooth', rise: 0.15 }); each(7, 0.09, (at) => k.hiss(900, 0.04, 0.45, { at, q: 5 })) },
  rustle: (k) => each(6, 0.09, (at, i) => k.hiss(3200 + bit(i) * 2500, 0.1, 0.16, { at, rise: 0.03 })),
  paper: (k) => { k.hiss(4200, 0.35, 0.22, { to: 2500, rise: 0.12 }) },
  sand: (k) => { k.hiss(5000, 0.8, 0.18, { q: 0.6, rise: 0.12 }) },
  snip: (k) => { k.hiss(4500, 0.06, 0.3); metal(k, 3000, 0.15, 0.05, [1, 1.5], 0.07); k.hiss(3000, 0.05, 0.3, { at: 0.08 }) },
  chalk: (k) => each(5, 0.12, (at) => { k.hiss(3000, 0.07, 0.25, { at, q: 3 }) }),
  boing: (k) => { k.tone(170, 0.6, 0.18, { to: 90, type: 'triangle' }); k.tone(340, 0.5, 0.07, { to: 170 }) },
  // the body
  crunch: (k) => each(3, 0.2, (at, i) => { k.hiss(1300 + bit(i) * 900, 0.09, 0.4, { at }); k.hiss(500, 0.08, 0.35, { at: at + 0.03 }) }),
  gulp: (k) => { k.tone(230, 0.12, 0.25, { to: 130 }); k.tone(170, 0.16, 0.22, { to: 330, at: 0.14 }) },
  growl: (k) => each(9, 0.11, (at, i) => k.tone(75 + bit(i) * 70, 0.13, 0.13, { at, to: 60 + bit(i + 4) * 60, type: 'triangle' })),
  heart: (k) => each(3, 0.8, (at) => { k.tone(170, 0.12, 0.14, { at, to: 95, type: 'triangle' }); k.tone(200, 0.1, 0.1, { at: at + 0.25, to: 110, type: 'triangle' }); k.tone(72, 0.16, 0.35, { at, to: 46 }); k.tone(88, 0.13, 0.25, { at: at + 0.25, to: 52 }) }),
  heartFast: (k) => each(6, 0.38, (at) => { k.tone(180, 0.1, 0.14, { at, to: 100, type: 'triangle' }); k.tone(210, 0.08, 0.1, { at: at + 0.15, to: 115, type: 'triangle' }); k.tone(76, 0.13, 0.35, { at, to: 48 }); k.tone(92, 0.1, 0.24, { at: at + 0.15, to: 55 }) }),
  cough: (k) => each(2, 0.36, (at) => { k.hiss(850, 0.2, 0.55, { at, to: 480 }); k.tone(190, 0.14, 0.09, { at, to: 110, type: 'sawtooth' }) }),
  burp: (k) => { each(10, 0.05, (at, i) => k.tone(105 - i * 3, 0.06, 0.17, { at, type: 'sawtooth' })) },
  steps: (k) => each(4, 0.32, (at, i) => { k.hiss(i % 2 ? 420 : 340, 0.09, 0.55, { at, ...low }); k.tone(95, 0.08, 0.14, { at, to: 60 }) }),
  running: (k) => each(8, 0.17, (at, i) => { k.hiss(i % 2 ? 480 : 380, 0.07, 0.55, { at, ...low }); k.tone(100, 0.06, 0.13, { at, to: 60 }) }),
  shiver: (k) => each(12, 0.08, (at) => k.hiss(2600, 0.025, 0.8, { at, q: 5 })),
  // animals
  birds: (k) => each(5, 0.3, (at, i) => { k.tone(2600 + bit(i) * 900, 0.12, 0.06, { at, to: 3500 + bit(i) * 700, rise: 0.03 }); if (i % 2) k.tone(3300, 0.08, 0.05, { at: at + 0.14, to: 2600, rise: 0.02 }) }),
  frog: (k) => each(2, 0.6, (at) => each(7, 0.045, (b, i) => k.tone(270 + i * 14, 0.045, 0.1, { at: at + b, type: 'sawtooth' }))),
  snake: (k) => { k.hiss(6500, 1.2, 0.2, { ...high, rise: 0.25 }) },
  buzz: (k) => { k.tone(225, 1.3, 0.05, { to: 255, type: 'sawtooth', rise: 0.2 }); k.tone(231, 1.3, 0.05, { to: 240, type: 'sawtooth', rise: 0.2 }) },
  mosquito: (k) => { k.tone(620, 1.4, 0.05, { to: 720, type: 'sawtooth', rise: 0.4 }) },
  puppy: (k) => each(4, 0.28, (at, i) => k.tone(900 + bit(i) * 350, 0.17, 0.09, { at, to: 1450, rise: 0.04, type: 'triangle' })),
  bark: (k) => each(2, 0.32, (at) => { k.tone(430, 0.14, 0.15, { at, to: 230, type: 'sawtooth' }); k.hiss(900, 0.12, 0.25, { at }) }),
  meow: (k) => { k.tone(520, 0.35, 0.09, { to: 880, type: 'triangle', rise: 0.1 }); k.tone(880, 0.5, 0.09, { to: 430, type: 'triangle', at: 0.3, rise: 0.05 }) },
  goat: (k) => each(9, 0.07, (at, i) => k.tone(i % 2 ? 400 : 450, 0.075, 0.08, { at, type: 'sawtooth', rise: 0.01 })),
  squeak: (k) => { k.tone(1700, 0.12, 0.08, { to: 2500, rise: 0.02 }); k.tone(2300, 0.12, 0.07, { at: 0.16, to: 1800, rise: 0.02 }) },
  crickets: (k) => each(6, 0.32, (at) => each(3, 0.04, (b) => k.tone(4300, 0.03, 0.09, { at: at + b }))),
  // what has no sound in real life gets only a small, neutral sign
  grow: (k) => { k.tone(330, 0.8, 0.07, { to: 660, rise: 0.2 }) },
  glow: (k) => { [660, 990].forEach((f, i) => k.tone(f, 0.9, 0.05, { at: i * 0.1, rise: 0.2 })) },
  send: (k) => { k.tone(700, 0.2, 0.07, { to: 1500 }) },
  put: (k) => { k.tone(260, 0.07, 0.15, { to: 190 }); k.hiss(900, 0.03, 0.2) },
} satisfies Record<string, (k: Kit) => void>
export type SfxName = keyof typeof SOUNDS
export const SFX_NAMES = Object.keys(SOUNDS) as SfxName[]

const known = (name: string): name is SfxName => name in SOUNDS
// 'whoosh+thump@1.2' → [{ name: 'whoosh', at: 0 }, { name: 'thump', at: 1.2 }]
export const parseSfx = (line: string) => line.split('+').filter(Boolean).map((x) => {
  const [name, at] = x.split('@')
  if (!known(name)) throw new Error(`No sound called ${name}`)
  return { name, at: Number(at ?? 0) }
})
// the sound of spot or card number i; one sound without | is for all of them
export const sfxOf = (line: string | undefined, i: number) => { const all = line?.split('|'); return all && (all.length > 1 ? all[i] : all[0]) }

export function renderSfx(ctx: BaseAudioContext, out: AudioNode, line: string, at: number) {
  for (const s of parseSfx(line)) SOUNDS[s.name](kit(ctx, out, at + s.at))
}
let shared: AudioContext | null = null
let last: GainNode | null = null
// plays; a new sound lets the one before fade out, so nothing piles up when a child taps fast. true = it was heard
export function sfx(line: string | undefined, keep = false) {
  if (!line) return false
  if (localStorage.getItem('sound-muted') === 'yes') return true
  try {
    shared ??= new AudioContext()
    if (shared.state === 'suspended') void shared.resume()
    const out = shared.createGain()
    out.gain.value = 0.8
    out.connect(shared.destination)
    if (!keep) last?.gain.setTargetAtTime(0, shared.currentTime, 0.12)
    last = out
    renderSfx(shared, out, line, shared.currentTime + 0.01)
  } catch {
    // no sound on this device: the pictures still show it
  }
  return true
}
// in a film: plays what belongs between second `from` and `to` of the picture
export function playSfx(line: string | undefined, from: number, to: number) {
  if (line) parseSfx(line).forEach((s) => { const at = Math.max(0.2, s.at); if (from < at && to >= at) sfx(s.name, true) })
}
// the next picture has its own sounds
export const quiet = () => { if (shared) last?.gain.setTargetAtTime(0, shared.currentTime, 0.08) }
