import type { Part, Step } from '../../game/ModernParts'
import { Txt } from '../../kit'
import { fmt, FULL } from './cast'
import { Every, Force, Lamp, Load, Start, Storm } from './unitsArt'

// 🔤 What is behind the letters: the student first SEES and does mass, force, velocity, current and the speed of light. Only then the letters are asked.
// Only a small glimpse: motion comes again in Chapter 4, forces in Chapter 6.

const big = (a: string) => <Txt x={0} y={9} size={26}>{a}</Txt>
const letters = [['m', 'm'], ['F', 'F'], ['v', 'v'], ['I', 'I'], ['c', 'c']].map(([id, name]) => ({ id, name, art: big(name) }))
const ask: Part = { kind: 'quiz', cols: 3, h: 250, items: letters, rounds: [
  { todo: 'Three more suitcases go in. Which quantity of the plane gets bigger?', right: 'm', wrong: 'More kilograms! That was the MASS.', draw: (k, t) => <Load k={k * 3} t={t} /> },
  { todo: 'The engines PUSH harder. Which letter stands for this force?', right: 'F', wrong: 'A push or a pull is a FORCE.', draw: (k, t) => <Start v={FULL} s={k * 3.5} t={t} /> },
  { todo: 'The plane flies more metres in each second. Which letter stands for this?', right: 'v', wrong: 'How fast, and which way: that is the VELOCITY.', draw: (k, t) => <Every s={k * 3} t={t} /> },
  { todo: 'You close the switch and the lamp glows. Something flows in the wire. Which letter stands for it?', right: 'I', wrong: 'It is the CURRENT. Its letter is not C: that would be confusing.', draw: (k, t) => <Lamp on={k > 0} t={t} /> },
  { todo: 'Light is very fast. Which letter stands for the speed of light?', right: 'c', wrong: 'From the Latin word celeritas, “speed”.', draw: (k, t) => <Storm s={k * 3} t={t} /> },
] }

export const GLIMPSES: Step[] = [
  { rule: 'Mass and force', saw: 'More bags: more kilograms. More push: faster and faster.', means: 'Mass m: how much matter there is, in kilograms (kg). Force F: a push or a pull, in newtons (N).', parts: [
    { kind: 'pump', sfx: 'thump', see: 'More bags, more kilograms. That is more mass.', todo: 'How much MASS comes into the plane? Load the bags and see!', hint: 'Tap three times. Each bag is 20 kg.', go: '🧳 Load a bag', times: 3, pace: 0.8, draw: (k, t) => <Load k={k} t={t} /> },
    { kind: 'clip', todo: 'Watch: what is a force?', title: 'What is a force?', length: 12, lines: [{ at: 0, text: 'Jojo pushes the trolley. A push is a force.' }, { at: 4, text: 'Noor pulls it. A pull is a force, too.' }, { at: 8, text: 'We measure forces in newtons. To hold a small apple you need about 1 newton.' }], draw: (t) => <Force t={t} /> },
    { kind: 'drag', sfx: 'plane', todo: 'Now the engines push the plane. Set the FORCE so that it takes off before the red mark!', hint: 'A bigger push makes it faster sooner.', label: 'Force', from: [70, 252], to: [370, 252], min: 100000, max: FULL, step: 100000, start: 100000, go: '🛫 Start', secs: 3.8, h: 268, show: (v) => `${fmt(v)} N`, judge: (v) => (v === FULL ? '' : `${fmt(v)} N push too little. The plane is still too slow at the end of the runway!`), draw: (v, s, t) => <Start v={v} s={s} t={t} /> },
  ] },
  { rule: 'Velocity, current, light', saw: '240 metres in each second. A lamp that glows. A flash that is here at once.', means: 'Velocity v: how fast and which way, in m/s. Current I: the flow of charge, in amperes (A). Speed of light c: about 300,000 km in one second.', parts: [
    { kind: 'run', sfx: 'plane', see: 'In each second the plane flies 240 metres.', todo: 'How far does the plane fly in each second? Start the clock!', hint: 'Watch the marks.', go: '⏱️ Start the clock', secs: 3.6, draw: (s, t) => <Every s={s} t={t} /> },
    { kind: 'tap', sfx: 'switch', see: 'The switch is closed, the current flows, and the lamp glows.', todo: 'A lamp in the cockpit is dark. Close the switch!', hint: 'Tap the open switch below.', hold: 2.4, spots: [{ x: 230, y: 180, r: 40, label: 'The switch' }], draw: (age, t) => <Lamp on={age(0) >= 0} t={t} /> },
    { kind: 'run', sfx: 'thunder@3', todo: 'A storm, 1 km away. What reaches Jojo first: the light or the sound?', hint: 'Let the lightning flash and watch.', go: '⚡ Flash', secs: 4, draw: (s, t) => <Storm s={s} t={t} /> },
  ] },
  { rule: 'Short symbols for everybody', saw: 'm, F, v, I and c mean the same in India, Canada and Japan.', means: 'An equation is a compact statement about how things are related: mass in kg = mass in lb ÷ 2.2.', parts: [ask] },
]
