import { Bar, Clock, E, Flow, Lamp, Line, Place, T, Tag } from '../lab/draw'
import type { LabState } from '../lab/types'
import { buzzerOn, esp, ledOn, module3 } from '../plans'
import type { Plan } from '../plans'
import type { PartType } from '../store'
import { GAP, near, noted, now, phoneNear, secret } from './kit'

// ---------- 📡 10 more ESP32 missions ----------
const lcd: Plan = { roles: { screen: { type: 'display' as PartType } }, nets: [['screen.vcc', 'B.PWR'], ['screen.gnd', 'B.GND'], ['screen.sda', 'B.D21'], ['screen.scl', 'B.D22']] }
const two = (n: number) => String(n).padStart(2, '0')
const clock = (m: number) => `${Math.floor(m / 60)}:${two(m % 60)}`
const messages = (facts: string[]) => Number(facts.find((f) => f.startsWith('notes:'))?.slice(6) ?? 0)
// a time of day to pick (key "what"), and how long it is already chosen
const pickStep = (s: LabState, dt: number) => (s.what !== s.was ? { was: s.what, same: 0 } : { same: s.same + dt })
const SCREEN = 'Screen: VCC → 3V3, GND → GND, SDA → D21, SCL → D22.'
const WIFI = `#include <WiFi.h>\n`

const TIMES = [545, 870, 1275]
export const CLOCK = secret({
  id: 'esp-clock',
  title: 'The clock that is never wrong',
  parts: ['esp32', 'display'],
  plans: [esp, lcd],
  lab: {
    part: { name: 'Internet time', emoji: '🕰️', help: '' }, cell: false, noPart: true,
    problem: 'The clock in the kitchen is 7 minutes late. After every power cut it blinks 0:00. Somebody must set it again and again.',
    guess: { question: 'where can an ESP32 get the exact time?', options: ['From the internet', 'From the sun', 'From its battery'], answer: 0, why: 'Very exact atomic clocks are joined to the internet. Your phone asks them too.' },
    start: { what: 0, was: 0, same: 0 },
    controls: [{ kind: 'pick', key: 'what', label: '🕰️ What time is it?', options: ['Morning, 9:05', 'Afternoon, 14:30', 'Evening, 21:15, after a power cut'] }],
    step: pickStep, wire: () => GAP, room: (s) => ({ netMinutes: TIMES[s.what] }),
    say: (s) => s.what === 2 ? 'The old clock blinks 0:00. And yours?' : `It is ${clock(TIMES[s.what])}. The old clock is 7 minutes late.`,
    draw: (s) => { const m = TIMES[s.what]; const cut = s.what === 2; return <><Place is={cut ? 'dark' : 'room'} floor={206} /><Clock x={110} y={110} r={62} m={cut ? 0 : m - 7} light={!cut} /><Tag x={110} y={196}>{cut ? '0:00 … 0:00' : 'old clock: late'}</Tag><E e="🌐" x={300} y={74} size={70} /><T x={300} y={134} size={28} color={cut ? '#fff' : '#1e293b'}>{clock(m)}</T><Flow path={[[300, 150], [300, 200]]} t={s.t} n={3} speed={0.6} color="#818cf8" /></> },
    model: 'KidsInternet is a Circuit Kids helper. Real code asks a time server (NTP), and the real answer depends on your country.',
  },
  wire: ['Wire the screen to the ESP32 (D21, D22)', SCREEN, (s) => now(s.facts, 'powered:display')],
  code: { label: 'Code: ask the internet for hour and minute', hint: 'net.hour() and net.minute() give two numbers. Show them with a ":" in between. If the minute is below 10, print a "0" first, or 9:05 looks like 9:5.', words: ['WiFi.begin', 'Net.hour', 'Net.minute', 'LCD.print'] },
  tests: [
    ['Morning: 9:05', 'Press ▶ Start. In 🔬 Experiment: it is morning. The screen shows 9:05.', (s, v) => s.what === 0 && s.same > 0.8 && near(v, 9, 0) && near(v, 5, 0)],
    ['Afternoon: 14:30', 'In 🔬 Experiment: choose the afternoon.', (s, v) => s.what === 1 && s.same > 0.8 && near(v, 14, 0) && near(v, 30, 0)],
    ['After a power cut: right at once', 'In 🔬 Experiment: choose the evening. Nobody has to set your clock.', (s, v) => s.what === 2 && s.same > 0.8 && near(v, 21, 0) && near(v, 15, 0)],
  ],
  learn: [
    ['It asks, so it knows', 'An old clock counts by itself. Each small mistake stays forever. Your clock asks again and again, so its mistakes disappear.', { what: 0 }],
    ['Atomic clocks', 'The best clocks in the world count the swings of atoms. They are wrong by less than one second in millions of years. The internet carries their time to everybody.', { what: 1, was: 1 }],
    ['All phones agree', 'Railways, banks and phones need exactly the same time. India has one time for the whole country: IST. It is kept by the National Physical Laboratory in New Delhi.', { what: 2, was: 2 }],
  ],
  ask: [
    ['The power was gone for an hour. What does your clock do?', ['It asks the internet and is right', 'It blinks 0:00 all day', 'It is an hour late'], 0, 'It never needs to be set.'],
    ['Why print a "0" when the minute is below 10?', ['9:05 would look like 9:5', 'The screen needs it', 'To make it faster'], 0, 'People expect two signs for the minutes.'],
    ['Your Wi-Fi is broken. What happens?', ['The clock cannot ask any more', 'The clock gets more exact', 'Nothing can happen'], 0, 'A good clock then counts on by itself until the Wi-Fi is back.'],
  ],
  explore: ['Show “Good morning” before 12 and “Good evening” after 17.', 'Add a second line: how many minutes until your favourite time?', 'Show the 12-hour time with AM and PM.'],
  rounds: [{ sketch: `${WIFI}#include "KidsInternet.h"
#include <LiquidCrystal_I2C.h>
KidsInternet net;
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  net.begin();
  lcd.init();
  lcd.backlight();
}

void loop() {
  int m = net.minute();
  lcd.clear();
  lcd.print(net.hour());
  lcd.print(":");
  if (m < 10) {
    lcd.print("0");
  }
  lcd.print(m);
  delay(500);
}
`, play: [{ secs: 2 }, { what: 1, secs: 2 }, { what: 2, secs: 2 }] }],
})

const SKY = [{ name: 'Mumbai: sunny', t: 33, r: 5, e: '☀️' }, { name: 'Mumbai: a monsoon day', t: 27, r: 95, e: '🌧️' }, { name: 'Mumbai: some clouds', t: 30, r: 30, e: '⛅' }]
export const WEATHER = secret({
  id: 'esp-weather',
  title: 'Umbrella, yes or no?',
  parts: ['esp32', 'display', 'led', 'resistor'],
  plans: [esp, lcd, ledOn('D2')],
  lab: {
    part: { name: 'Weather service', emoji: '🌦️', help: '' }, cell: false, noPart: true, lit: (s) => SKY[s.what].r > 50,
    problem: 'Every morning the same question at the door: do I need an umbrella? Nobody has time to look at a phone. A lamp beside the door could say it.',
    guess: { question: 'how does a small board at your door know if it will rain?', options: ['It asks a weather service on the internet', 'It looks out of the window', 'It feels the wind'], answer: 0, why: 'Satellites, balloons and thousands of weather stations send their numbers to big computers. Everybody may ask for the result.' },
    start: { what: 0, was: 0, same: 0 }, controls: [{ kind: 'pick', key: 'what', label: '🌦️ What does the service say today?', options: SKY.map((x) => x.name) }],
    step: pickStep, wire: () => GAP, room: (s) => ({ cities: { Mumbai: [SKY[s.what].t, SKY[s.what].r], Delhi: [31, 10], Chennai: [32, 40], Kolkata: [30, 60], Leh: [4, 5] } }),
    say: (s, v) => SKY[s.what].r > 50 ? (v.on ? 'The lamp says: take the umbrella!' : 'It will rain, but the lamp is dark. Everybody gets wet!') : v.on ? 'The lamp is on, but it will stay dry.' : 'No umbrella today.',
    draw: (s, v) => { const k = SKY[s.what]; return <><Place is={k.r > 50 ? 'storm' : 'day'} floor={200} /><E e={k.e} x={76} y={58} size={70} />{k.r > 50 && Array.from({ length: 18 }, (_, i) => <Line key={i} path={[[(i * 47) % 230, ((i * 53 + s.t * 220) % 190)], [((i * 47) % 230) - 5, ((i * 53 + s.t * 220) % 190) + 14]]} color="#bae6fd" w={2} />)}<rect x={246} y={56} width={154} height={146} fill="#fde68a" stroke="#1e293b" strokeWidth={4} /><rect x={270} y={92} width={56} height={110} fill="#92400e" stroke="#1e293b" strokeWidth={3} />
      <Lamp x={358} y={110} on={v.on} color="#3b82f6" r={15} /><E e="☂️" x={358} y={168} size={38} fade={v.on ? 1 : 0.25} /><E e={k.r > 50 && !v.on ? '😖' : '🧒'} x={180} y={170} size={48} /><Tag x={150} y={222}>{`${k.t} °C, rain ${k.r}%`}</Tag></> },
    model: 'In this simulator the weather is made up. A real board asks a service such as Open-Meteo, and needs its address in the code.',
  },
  wire: ['Wire the screen (D21, D22) and an LED (D2)', `${SCREEN} LED: D2 → resistor → LED → GND.`, (s) => now(s.facts, 'powered:display', 'ledWired')],
  code: { label: 'Code: show the degrees, lamp on for rain', hint: 'int t = net.temperature("Mumbai"); int r = net.rain("Mumbai"); Show t on the screen. r is the chance of rain in percent: if r > 50, switch pin 2 on. Else off.', words: ['Net.temperature', 'Net.rain', 'LCD.print', 'if', 'digitalWrite'] },
  tests: [
    ['A sunny day: 33 degrees, no lamp', 'Press ▶ Start. In 🔬 Experiment: the sunny day.', (s, v) => s.what === 0 && s.same > 0.8 && near(v, 33, 0) && !now(v.facts, 'lit')],
    ['A monsoon day: lamp on', 'In 🔬 Experiment: choose the monsoon day.', (s, v) => s.what === 1 && s.same > 0.8 && near(v, 27, 0) && now(v.facts, 'lit')],
    ['Some clouds: lamp off', 'In 🔬 Experiment: choose the clouds. 30% is not enough.', (s, v) => s.what === 2 && s.same > 0.8 && near(v, 30, 0) && !now(v.facts, 'lit')],
  ],
  learn: [
    ['A sensor as big as a country', 'Your board has no weather sensor. It asks a service that collects thousands of them. So a small board can know what happens far away.', { what: 0 }],
    ['What does 30% mean?', 'On 10 days with such weather it rains on about 3. Nobody can know it exactly. So you decide: at which number do you take the umbrella?', { what: 2, was: 2 }],
    ['Farmers use it too', 'A farmer who knows that rain comes tomorrow does not water today. And fishermen stay at home before a storm.', { what: 1, was: 1 }],
  ],
  ask: [
    ['The chance of rain is 80%. What does it mean?', ['Rain is likely, but not sure', 'It rains 80 minutes', '80 drops fall'], 0, 'On 8 of 10 such days it rains.'],
    ['Which word do you change to ask for your own town?', ['"Mumbai"', 'rain', 'net'], 0, 'The name of the city stands in quotation marks.'],
    ['Why is the weather of next month so hard to know?', ['Small changes grow bigger every day', 'The satellites sleep', 'It is a secret'], 0, 'After about ten days nobody can say it well.'],
  ],
  explore: ['Show “Umbrella!” in the second line when it rains.', 'Compare Delhi and Leh. How many degrees are between them?', 'Let the lamp blink when it is over 40 degrees: drink water!'],
  rounds: [{ sketch: `${WIFI}#include "KidsInternet.h"
#include <LiquidCrystal_I2C.h>
KidsInternet net;
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  net.begin();
  lcd.init();
  lcd.backlight();
  pinMode(2, OUTPUT);
}

void loop() {
  int t = net.temperature("Mumbai");
  int r = net.rain("Mumbai");
  lcd.clear();
  lcd.print(t);
  lcd.print(" degrees");
  if (r > 50) {
    digitalWrite(2, HIGH);
  } else {
    digitalWrite(2, LOW);
  }
  delay(500);
}
`, play: [{ secs: 2 }, { what: 1, secs: 2 }, { what: 2, secs: 2 }] }],
})

export const DOOR = secret({
  id: 'esp-door',
  title: 'The door that writes to your phone',
  parts: ['esp32', 'reed'],
  plans: [esp, module3('d', 'reed', 'D4')],
  lab: {
    part: { name: 'House door', emoji: '🚪', help: '' }, cell: false, noPart: true,
    problem: 'The family is at the market. Did somebody open the door at home? A bell does not help, because nobody is there to hear it.',
    guess: { question: 'the door stays open for 5 minutes. How many messages do you want?', options: ['One', 'One every second: 300', 'None'], answer: 0, why: 'One message tells you everything. After 300 messages you would switch them off.' },
    start: { open: 0, was: 0, opens: 0, long: 0, shut: 0 },
    controls: [{ kind: 'toggle', key: 'open', label: '🚪 Open the door', on: '🚪 The door is open. Shut it' }],
    fresh: () => ({ open: 0, was: 0, opens: 0, long: 0, shut: 0 }),
    step: (s, dt) => ({ was: s.open, opens: s.opens + (s.open && !s.was ? 1 : 0), long: s.open ? s.long + dt : 0, shut: s.open ? 0 : s.shut + dt }),
    wire: () => GAP, room: (s) => ({ doorOpen: !!s.open }),
    say: (s, v) => !v.running ? 'Press ▶ Start.' : s.open ? 'The door is open. Look at the 📱 phone: exactly one message?' : s.opens ? 'The door is shut again.' : 'The door is shut, and the phone is quiet.',
    draw: (s) => <><Place is="day" floor={204} /><polygon points="20,78 110,22 200,78" fill="#b45309" stroke="#1e293b" strokeWidth={3} /><rect x={36} y={78} width={148} height={126} fill="#fef3c7" stroke="#1e293b" strokeWidth={3} /><rect x={84} y={116} width={52} height={88} fill={s.open ? '#0f172a' : '#92400e'} stroke="#1e293b" strokeWidth={3} />{s.open > 0 && <path d="M84 116l-24 14v84l24-10z" fill="#92400e" stroke="#1e293b" strokeWidth={2} />}
      {s.open > 0 && s.long < 1.5 && <E e="✉️" x={140 + s.long * 110} y={90 - Math.sin((s.long / 1.5) * Math.PI) * 50} size={30} />}<E e="🧺" x={352} y={178} size={36} /><E e="👩" x={312} y={160} size={56} /><E e="📱" x={284} y={176} size={26} /><T x={310} y={224}>at the market</T></>,
  },
  wire: ['Wire the door magnet to the ESP32 (OUT → D4)', 'Door magnet: VCC → 3V3, GND → GND, OUT → D4.', (s) => now(s.facts, 'powered:reed')],
  code: { label: 'Code: one message for each opening', hint: 'remember how the door was: int before = LOW; In loop(): int door = digitalRead(4); if (door == HIGH && before == LOW) phone.notify("Door open!"); Then before = door;', words: ['digitalRead', 'if', 'Phone.notify'] },
  tests: [
    ['Open the door: a message comes', 'Press ▶ Start. In 🔬 Experiment: open the door. Look at the 📱 phone.', (s, v) => s.opens >= 1 && messages(v.facts) >= 1 && noted(v, 'door')],
    ['It stays open: still one message', 'Leave the door open for 3 seconds. No second message may come.', (s, v) => s.long >= 3 && messages(v.facts) === s.opens],
    ['Shut it and open it again: a second message', 'In 🔬 Experiment: shut the door, wait a second, and open it again.', (s, v) => s.opens >= 2 && !!s.open && s.long > 0.5 && messages(v.facts) === s.opens],
  ],
  learn: [
    ['Ask for the change', 'Your code does not ask: is the door open? It asks: has it just been opened? So one opening gives one message.', { open: 1, opens: 1, long: 0.7 }],
    ['The way of a message', 'Door → ESP32 → Wi-Fi at home → internet → phone network → your phone. Thousands of kilometres in less than a second.', { open: 1, opens: 1, long: 1.2 }],
    ['Good messages are rare', 'A phone that rings all day is soon ignored. Good engineers ask: does the person need to know this now?', { opens: 1 }],
  ],
  ask: [
    ['You forget the box “before”. What happens?', ['Messages come again and again while the door is open', 'No message comes', 'The door stays shut'], 0, 'Each time the loop sees HIGH, it writes again.'],
    ['What must work at home for the message to come?', ['The Wi-Fi', 'The television', 'The door bell'], 0, 'Without internet the message cannot leave the house.'],
    ['Where could you use the same idea?', ['For a fridge that was left open', 'For a wall', 'For a stone'], 0, 'A fridge door open for too long spoils food.'],
  ],
  explore: ['Send a second kind of message when the door is shut again.', 'Send “Door still open!” after 10 seconds.', 'Show how often the door was opened today: phone.show("Opened", n);'],
  rounds: [{ sketch: `${WIFI}#include "KidsPhone.h"
KidsPhone phone;
int before = LOW;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  phone.begin("my-door");
  pinMode(4, INPUT);
}

void loop() {
  int door = digitalRead(4);
  if (door == HIGH && before == LOW) {
    phone.notify("Door open!");
  }
  before = door;
  delay(100);
}
`, play: [{ secs: 1 }, { open: 1, secs: 4 }, { open: 0, secs: 1.5 }, { open: 1, secs: 1.5 }] }],
  extra: { phone: 'wifi' },
})

const HOURS = [780, 1110, 1290, 1380]
export const TIMER = secret({
  id: 'esp-timer',
  title: 'Lights that look as if you are at home',
  parts: ['esp32', 'led', 'resistor'],
  plans: [esp, ledOn('D2')],
  lab: {
    part: { name: 'Holiday house', emoji: '🏠', help: '' }, cell: false, noPart: true, lit: (s) => s.what === 1 || s.what === 2,
    problem: 'The family goes on a holiday. A house that is dark every evening tells thieves: nobody is at home! A lamp should go on from 18:00 to 22:00, every day.',
    guess: { question: 'why not leave the lamp on for the whole week?', options: ['It wastes electricity and looks strange at noon', 'The lamp would fly away', 'Lamps cannot do that'], answer: 0, why: 'A lamp that is on day and night is also a sign that nobody is there.' },
    start: { what: 0, was: 0, same: 0 }, controls: [{ kind: 'pick', key: 'what', label: '🕰️ What time is it?', options: HOURS.map(clock) }],
    step: pickStep, wire: () => GAP, room: (s) => ({ netMinutes: HOURS[s.what] }),
    say: (s, v) => { const want = s.what === 1 || s.what === 2; return want === v.on ? (want ? 'It looks as if the family sits at dinner. The thief walks on.' : 'Dark is right at this time.') : want ? 'Evening, and the house is dark. The thief smiles …' : 'The lamp is on at the wrong time.' },
    draw: (s, v) => { const m = HOURS[s.what]; const day = m < 1080; return <><Place is={day ? 'day' : 'night'} floor={204} /><E e={day ? '☀️' : '🌙'} x={346} y={40} size={38} /><polygon points="80,84 190,26 300,84" fill="#b45309" stroke="#1e293b" strokeWidth={3} /><rect x={96} y={84} width={188} height={120} fill={day ? '#fef3c7' : '#57534e'} stroke="#1e293b" strokeWidth={3} />{[120, 210].map((x) => <rect key={x} x={x} y={106} width={48} height={44} fill={v.on ? '#fde047' : day ? '#bae6fd' : '#1e293b'} stroke="#1e293b" strokeWidth={3} />)}{v.on && !day && <circle cx={190} cy={130} r={100} fill="#fde047" opacity={0.14} />}
      <Clock x={44} y={52} r={34} m={m} />{!day && <E e="🦹" x={v.on ? 372 : 322} y={176} size={42} flip={!v.on} />}<Tag x={44} y={108}>{clock(m)}</Tag></> },
  },
  wire: ['Wire an LED to the ESP32 (D2)', 'D2 → resistor → LED → GND. The LED plays the lamp in the living room.', (s) => now(s.facts, 'ledWired')],
  code: { label: 'Code: on from 18 to 22', hint: 'int h = net.hour(); if (h >= 18 && h < 22) switch pin 2 on. Else off. >= means: bigger or equal.', words: ['Net.hour', 'if', 'digitalWrite'] },
  tests: [
    ['13:00: dark', 'Press ▶ Start. In 🔬 Experiment: it is 13:00. The lamp stays dark.', (s, v) => s.what === 0 && s.same > 0.8 && !now(v.facts, 'lit')],
    ['18:30 and 21:30: light', 'In 🔬 Experiment: choose 21:30. The lamp is still on.', (s, v) => s.what === 2 && s.same > 0.5 && now(v.facts, 'lit')],
    ['23:00: good night, dark', 'In 🔬 Experiment: choose 23:00.', (s, v) => s.what === 3 && s.same > 0.8 && !now(v.facts, 'lit')],
  ],
  learn: [
    ['A time window', 'Two questions, joined with &&: is it already 18? Is it still before 22? Only when both are true, the light is on.', { what: 1, was: 1 }],
    ['>= or > ?', 'With > 18 the lamp would go on at 19:00, because 18 is not bigger than 18. Such small signs make many mistakes in real programs.', { what: 2, was: 2 }],
    ['Street lights and farms', 'Street lights, water pumps and hen houses work with such time windows. And nobody has to walk to a switch.', { what: 3, was: 3 }],
  ],
  ask: [
    ['if (h >= 6 && h < 8). When is the lamp on?', ['From 6:00 to 7:59', 'From 6:00 to 8:59', 'All day'], 0, 'At 8 the second part is not true any more.'],
    ['What happens with h > 18 instead of h >= 18?', ['The lamp comes one hour later', 'The lamp never comes', 'Nothing changes'], 0, 'Then 19 is the first hour that fits.'],
    ['You want light from 22 to 5 in the morning. Which sign joins the two parts?', ['|| (or)', '&& (and)', '+ (plus)'], 0, 'No hour is over 22 AND below 5. So you need or.'],
  ],
  explore: ['Let the lamp start at 18:30. You need net.minute() too.', 'Make it look more real: a second lamp from 21 to 23.', 'Use || for a night light from 22 to 5.'],
  rounds: [{ sketch: `${WIFI}#include "KidsInternet.h"
KidsInternet net;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  net.begin();
  pinMode(2, OUTPUT);
}

void loop() {
  int h = net.hour();
  if (h >= 18 && h < 22) {
    digitalWrite(2, HIGH);
  } else {
    digitalWrite(2, LOW);
  }
  delay(500);
}
`, play: [{ secs: 2 }, { what: 1, secs: 1.5 }, { what: 2, secs: 1.5 }, { what: 3, secs: 2 }] }],
})

export const TALK = secret({
  id: 'esp-talk',
  title: 'Two boards talk without Wi-Fi',
  parts: ['esp32', 'touch', 'led', 'resistor'],
  plans: [esp, module3('t', 'touch', 'D4'), ledOn('D2')],
  lab: {
    part: { name: 'Two hills', emoji: '⛰️', help: '' }, cell: false, noPart: true, lit: (s) => s.friend > 0,
    problem: 'Two friends live on two hills. There is no internet and no phone signal. If one of them needs help, the other one should see a light.',
    guess: { question: 'can two ESP32 boards talk without any Wi-Fi router?', options: ['Yes, they can send radio to each other directly', 'No, they always need the internet', 'Only with a long cable'], answer: 0, why: 'Each ESP32 has a small radio inside. A router is only a helper. Two boards can also call each other directly.' },
    start: { me: 0, friend: 0, sent: 0, heard: 0, off: 0 },
    controls: [{ kind: 'hold', key: 'me', label: '☝️ You: press your touch pad', on: '☝️ You are pressing it' }, { kind: 'toggle', key: 'friend', label: '🧒 Your friend needs help', on: '🧒 Your friend is calling. Stop it' }],
    step: (s, dt, p) => ({ sent: p.sent ?? 0, heard: s.me && p.sent === 1 ? 1 : s.heard, off: !s.me && p.sent === 0 && !p.on ? s.off + dt : 0 }),
    wire: () => GAP, room: (s) => ({ touch: !!s.me, friendNumber: s.friend, friendSignal: -62 }),
    say: (s, v) => s.friend ? (v.on ? 'Your lamp is on: your friend needs help!' : 'Your friend is calling, but your lamp is dark!') : s.sent === 1 ? 'Your 1 flies over the valley, and the lamp of your friend goes on.' : s.me ? 'You are pressing, but no 1 is sent.' : 'All is well on both hills.',
    draw: (s, v) => <><Place is="night" floor={240} /><path d="M0 240V150Q60 90 130 170L180 240Z M400 240V140Q340 84 262 176L220 240Z" fill="#166534" /><E e="🏡" x={54} y={118} size={46} /><E e="🏠" x={340} y={112} size={46} /><Lamp x={102} y={106} on={v.on} color="#ef4444" r={12} /><Lamp x={292} y={104} on={s.sent === 1} color="#ef4444" r={12} /><T x={54} y={168} color="#fff">you</T><T x={342} y={164} color="#fff">your friend</T>
      {(s.sent === 1 || s.friend > 0) && [0, 1, 2].map((i) => { const k = (s.t * 0.7 + i / 3) % 1; const x = s.sent === 1 && !s.friend ? 120 + k * 150 : 274 - k * 150; return <g key={i}><circle cx={x} cy={84 - Math.sin(k * Math.PI) * 30} r={11} fill="#fde047" stroke="#1e293b" strokeWidth={2} /><T x={x} y={88 - Math.sin(k * Math.PI) * 30} size={12}>1</T></g> })}<T x={200} y={222} color="#fca5a5">no internet here</T></>,
    model: 'KidsFriend is a Circuit Kids helper. In real code it is called ESP-NOW. It reaches about 200 metres in the open.',
  },
  wire: ['Wire the touch pad (D4) and an LED (D2)', 'Touch pad: VCC → 3V3, GND → GND, OUT → D4. LED: D2 → resistor → LED → GND.', (s) => now(s.facts, 'powered:touch', 'ledWired')],
  code: { label: 'Code: send your touch, show the friend’s', hint: 'two jobs in loop(): send what you feel: other.send(digitalRead(4)); And show what came: if other.got() == 1, switch pin 2 on. Else off.', words: ['Friend.send', 'Friend.got', 'digitalRead', 'digitalWrite'] },
  tests: [
    ['Call your friend', 'Press ▶ Start. In 🔬 Experiment: press your touch pad. The lamp on the other hill goes on.', (s) => !!s.heard],
    ['Let go: the call ends', 'In 🔬 Experiment: let go. After a second both lamps are dark.', (s) => s.off > 1 && !s.friend],
    ['Your friend calls you', 'In 🔬 Experiment: your friend needs help. Your LED goes on.', (s, v) => !!s.friend && now(v.facts, 'lit')],
  ],
  learn: [
    ['Radio from hand to hand', 'No router, no internet, no money. Your board calls, and the other one listens. Both can do both at the same time.', { sent: 1, me: 1 }],
    ['One number can mean anything', 'You sent 1 for “help”. 2 could mean “come and play”, and 3 “dinner is ready”. Both sides only have to agree. Engineers call this a protocol.', { friend: 1 }],
    ['When everything else is broken', 'After an earthquake or a cyclone the phone network is often gone. Then people use radios that talk directly.', { sent: 1, me: 1 }],
  ],
  ask: [
    ['What do the two boards need?', ['The same language for their numbers', 'A cable', 'The internet'], 0, 'Both must know what 1 means.'],
    ['Only your board has the code. The other one is empty. What happens?', ['Nobody hears you', 'It works anyway', 'The empty board learns it'], 0, 'The other side needs a program that listens.'],
    ['How far does such a radio reach in the open?', ['About 200 metres', 'Around the whole Earth', '2 centimetres'], 0, 'Walls make it shorter. Special long antennas make it longer.'],
  ],
  explore: ['Send 2 when you touch for a long time: “come and play”.', 'Use a buzzer instead of the lamp.', 'How could a message reach a third hill that is too far away?'],
  rounds: [{ sketch: `#include "KidsFriend.h"
KidsFriend other;

void setup() {
  other.begin();
  pinMode(4, INPUT);
  pinMode(2, OUTPUT);
}

void loop() {
  other.send(digitalRead(4));
  if (other.got() == 1) {
    digitalWrite(2, HIGH);
  } else {
    digitalWrite(2, LOW);
  }
  delay(100);
}
`, play: [{ secs: 1 }, { me: 1, secs: 1 }, { me: 0, secs: 2 }, { friend: 1, secs: 1 }] }],
})

const SPOTS = [['Bed', '🛏️'], ['Cupboard', '🗄️'], ['Sofa', '🛋️'], ['Shoes', '👟'], ['Picture', '🖼️']] as const
const KEY_AT = [2, 4, 1, 3, 0]
const away = (s: LabState) => Math.abs(s.spot - KEY_AT[s.lose % KEY_AT.length])
export const FINDER = secret({
  id: 'esp-finder',
  title: 'Hot and cold: find the lost key',
  parts: ['esp32', 'buzzer'],
  plans: [esp, buzzerOn('D4')],
  lab: {
    part: { name: 'Lost key', emoji: '🔑', help: '' }, cell: false, noPart: true,
    problem: 'Grandmother loses her key every day. A tiny ESP32 hangs on the key and calls all the time. Your board listens: how strong is the call? The nearer, the faster it shall beep.',
    guess: { question: 'how does your board know that the key is near?', options: ['Its radio sounds stronger', 'It smells the metal', 'It sees the key'], answer: 0, why: 'A radio is like a voice: near it is strong, far away it is weak.' },
    lit: (s) => s.found > 0,
    start: { spot: 0, lose: 0, was: 0, look: 0, looked: 0, found: 0, on: 0, gap: 9, last: 0, slow: 0, fast: 0 },
    controls: [{ kind: 'pick', key: 'spot', label: '🚶 Where do you stand?', options: SPOTS.map(([n]) => n) }, { kind: 'tap', key: 'look', label: '👀 Look here!' }, { kind: 'tap', key: 'lose', label: '🙈 Lose the key again' }],
    step: (s, dt, p) => {
      if (s.lose !== s.was) return { was: s.lose, found: 0, gap: 9, last: 0, slow: 0, fast: 0 }
      if (s.look !== s.looked) return { looked: s.look, found: away(s) === 0 ? s.found + 1 : 0 }
      const beep = p.on && !s.on
      const gap = beep ? s.last : s.gap
      return { on: p.on ? 1 : 0, last: beep ? 0 : s.last + dt, gap, ...(beep && gap > 0.5 && away(s) >= 2 && { slow: 1 }), ...(beep && gap < 0.35 && away(s) === 0 && { fast: 1 }) }
    },
    wire: () => GAP, room: (s) => ({ friendSignal: -35 - away(s) * 14 }),
    say: (s, v) => s.found ? 'Here is the key! Grandmother laughs.' : !v.running ? 'Press ▶ Start.' : s.looked > 0 && !s.found && away(s) ? `The signal is ${-35 - away(s) * 14}. Listen: is it beeping faster or slower than before?` : `The signal is ${-35 - away(s) * 14}. Walk through the room and listen.`,
    draw: (s, v) => <><Place is="room" floor={200} />{SPOTS.map(([n, e], i) => <g key={n}><E e={e} x={44 + i * 78} y={128} size={50} /><T x={44 + i * 78} y={222} size={12}>{n}</T></g>)}<E e="🚶" x={44 + s.spot * 78} y={178} size={42} />{v.on && [16, 26].map((r) => <circle key={r} cx={60 + s.spot * 78} cy={166} r={r} fill="none" stroke="#7c3aed" strokeWidth={3} />)}{s.found > 0 && <E e="🔑" x={44 + s.spot * 78} y={82} size={40} />}<Bar x={140} y={36} w={120} value={(65 - away(s) * 14) / 65} label="signal of the key" color="#7c3aed" /><E e="👵" x={360} y={44} size={44} /></>,
    model: 'In a real room the signal jumps, because walls and people reflect it. So real finders take the average of many calls.',
  },
  wire: ['Wire the buzzer to the ESP32 (D4)', 'Buzzer: + → D4, − → GND.', (s) => now(s.facts, 'buzzerWired')],
  code: { label: 'Code: the nearer, the faster it beeps', hint: 'int s = other.signal(); near is about -35, far is about -90. Beep for 60 milliseconds. Then wait: delay(map(s, -90, -35, 1500, 100)); map turns the signal into a pause.', words: ['Friend.signal', 'digitalWrite', 'delay'] },
  tests: [
    ['Far away it beeps slowly', 'Press ▶ Start. In 🔬 Experiment: stand at the bed. The key is not near, so the beeps are slow.', (s) => !!s.slow],
    ['At the right place it beeps fast', 'In 🔬 Experiment: walk from place to place, until the beeps are fastest.', (s) => !!s.slow && !!s.fast],
    ['Find the key', 'In 🔬 Experiment: stand where it beeps fastest and tap “Look here!”.', (s) => !!s.fast && s.found > 0],
  ],
  learn: [
    ['Hot and cold, with radio', 'You know the game: cold, warm, hot! Your board plays it with the strength of a radio. Nobody has to see the key.', { spot: 2 }],
    ['map turns one scale into another', 'The signal goes from -90 to -35. The pause goes from 1500 down to 100. map calculates everything in between. You will need it very often.', { spot: 3 }],
    ['In the real world', 'Small tags for keys and bags do this. Rescue teams find people under snow in the same way: they carry a small radio that calls.', { spot: 2, found: 1 }],
  ],
  ask: [
    ['Which signal is the strongest?', ['-40', '-60', '-90'], 0, 'Nearer to 0 is stronger.'],
    ['map(x, 0, 10, 0, 100). What comes out for x = 5?', ['50', '5', '105'], 0, '5 is the middle of 0 to 10, and 50 is the middle of 0 to 100.'],
    ['You stand beside the key, but the beeps are slow. What can be the reason?', ['Something made of metal is in between', 'The key sleeps', 'You are too near'], 0, 'A metal cupboard holds radio back.'],
  ],
  explore: ['Use an LED whose brightness shows how near you are.', 'Hide the key again and count how many places you need.', 'Why is it a bad idea to hang such a tag secretly on another person?'],
  rounds: [{ sketch: `#include "KidsFriend.h"
KidsFriend other;

void setup() {
  other.begin();
  pinMode(4, OUTPUT);
}

void loop() {
  int s = other.signal();
  digitalWrite(4, HIGH);
  delay(60);
  digitalWrite(4, LOW);
  delay(map(s, -90, -35, 1500, 100));
}
`, play: [{ secs: 4 }, { spot: 1, secs: 2 }, { spot: 2, secs: 2 }, { look: 1, secs: 0.5 }] }],
})

const USE = [['Only the lamps', 300, '💡'], ['Lamps and TV', 600, '📺'], ['The geyser heats water', 1800, '🚿']] as const
export const METER = secret({
  id: 'esp-meter',
  title: 'Read the electricity meter from the sofa',
  parts: ['esp32', 'labmod'],
  plans: [esp, module3('x', 'labmod', 'D4')],
  lab: {
    part: { name: 'Blink eye', emoji: '👁️', help: 'A light sensor that is taped onto the electricity meter. OUT goes HIGH each time the small red lamp of the meter blinks.' }, cell: false, module: 1,
    problem: 'The electricity bill is high, and nobody knows why. The meter hangs outside in a locked box. But it has a small red lamp that blinks: the more electricity, the faster.',
    guess: { question: 'why is this way of measuring so safe?', options: ['You only look at a lamp and touch no wire', 'The electricity is switched off', 'The meter is made of wood'], answer: 0, why: 'Never open a meter! But everybody may look at its lamp.' },
    start: { what: 0, was: 0, x: 0, same: 0 },
    controls: [{ kind: 'pick', key: 'what', label: '🏠 What is switched on?', options: USE.map(([n]) => n) }],
    step: (s, dt) => ({ was: s.what, same: s.what !== s.was ? 0 : s.same + dt, x: s.x + (dt * USE[s.what][1]) / 3600 }),
    wire: (s) => ({ ...GAP, outs: [s.x % 1 > 1 - USE[s.what][1] / 3600 / 5 ? 1 : 0] }),
    say: (s) => `One blink = 1 watt-hour. The lamp blinks every ${3600 / USE[s.what][1]} seconds now. Your code needs two blinks.`,
    draw: (s) => { const on = s.x % 1 > 1 - USE[s.what][1] / 3600 / 5; return <><Place is="lab" floor={206} /><rect x={40} y={32} width={140} height={164} rx={12} fill="#e2e8f0" stroke="#1e293b" strokeWidth={4} /><rect x={58} y={52} width={104} height={38} rx={4} fill="#14532d" /><T x={110} y={78} size={20} color="#bbf7d0">{`0412${Math.floor(s.x) % 10}`}</T><Lamp x={110} y={130} on={on} color="#ef4444" r={12} /><T x={110} y={178} size={12}>1000 blinks = 1 unit</T><Line path={[[122, 130], [214, 130], [214, 206]]} color="#0e7490" w={4} />
      <E e={USE[s.what][2]} x={296} y={92} size={84} /><T x={300} y={160} size={12}>{USE[s.what][0]}</T><E e="💸" x={s.what === 2 ? 356 : 400} y={60} size={34} fade={s.what === 2 ? 1 : 0} /></> },
    model: 'Real meters in India often have 3200 or 1600 blinks for one unit. It is printed beside the lamp. Then your formula needs that number.',
  },
  wire: ['Wire the blink eye to the ESP32 (OUT → D4)', 'Blink eye 👁️: VCC → 3V3, GND → GND, OUT → D4.', (s) => now(s.facts, 'powered:labmod')],
  code: { label: 'Code: from the time between blinks to watts', hint: 'a blink begins when pin 4 changes from LOW to HIGH. Then watts = 3600000 / (millis() - last); send it: phone.show("Watts", watts); and last = millis();', words: ['digitalRead', 'millis', 'if', 'Phone.show'] },
  tests: [
    ['Lamps and TV: 600 watts', 'Press ▶ Start. In 🔬 Experiment: choose lamps and TV. Wait about 13 seconds for two blinks, and look at the 📱 phone.', (s, v) => s.what === 1 && phoneNear(v, 'watts', 600, 30)],
    ['The geyser: 1800 watts', 'In 🔬 Experiment: let the geyser heat the water.', (s, v) => s.what === 2 && phoneNear(v, 'watts', 1800, 90)],
    ['Switch it off again: 300 watts', 'In 🔬 Experiment: only the lamps. Now the blinks are 12 seconds apart. Be patient!', (s, v) => s.what === 0 && s.was === 0 && phoneNear(v, 'watts', 300, 20)],
  ],
  learn: [
    ['The lamp tells everything', 'Your code measures the time between two blinks. Short time, much electricity. Now the whole family sees it on the phone.', { what: 1, was: 1 }],
    ['Watts and units', 'Watts say how fast electricity is used right now. The bill counts units: 1000 watts for one hour. Your geyser needs a unit in 33 minutes.', { what: 2, was: 2 }],
    ['Who sees it, saves it', 'Families that see their electricity live often use less. They find the geyser that somebody forgot to switch off.', { what: 0 }],
  ],
  ask: [
    ['The lamp blinks twice as fast. What does it mean?', ['Twice as much electricity is used', 'The meter is broken', 'Half as much is used'], 0, 'Each blink is the same small amount.'],
    ['What costs the most in one hour?', ['A geyser', 'An LED lamp', 'A phone charger'], 0, 'Everything that makes heat needs much electricity.'],
    ['A lamp of 10 watts is on for 100 hours. How many units?', ['1', '10', '1000'], 0, '10 × 100 = 1000 watt-hours = 1 unit.'],
  ],
  explore: ['Send a message when it is over 1500 watts.', 'Show the price: one unit costs about 7 rupees.', 'Look at the meter at home, without touching it. How many blinks for one unit are printed there?'],
  rounds: [{ sketch: `${WIFI}#include "KidsPhone.h"
KidsPhone phone;
long last = 0;
int before = LOW;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  phone.begin("my-meter");
  pinMode(4, INPUT);
}

void loop() {
  int now = digitalRead(4);
  if (now == HIGH && before == LOW) {
    long watts = 3600000 / (millis() - last);
    phone.show("Watts", watts);
    last = millis();
  }
  before = now;
  delay(10);
}
`, play: [{ what: 1, secs: 20 }, { what: 2, secs: 7 }, { what: 0, secs: 27 }] }],
  extra: { phone: 'wifi' },
})

export const TANK = secret({
  id: 'esp-tank',
  title: 'The water tank on your phone',
  parts: ['esp32', 'distance'],
  plans: [esp, { roles: { d: { type: 'distance' } }, nets: [['d.vcc', 'B.PWR'], ['d.gnd', 'B.GND'], ['d.trig', 'B.D5'], ['d.echo', 'B.D18']] }],
  lab: {
    part: { name: 'Water tank', emoji: '🛢️', help: '' }, cell: false, noPart: true,
    problem: 'Water comes only for one hour in the morning. The tank stands on the roof. Nobody sees if it is full. So it runs over, or it is empty when everybody wants to wash.',
    guess: { question: 'the sensor sits in the lid and looks down. The tank gets fuller. What does the distance do?', options: ['It gets smaller', 'It gets bigger', 'It stays the same'], answer: 0, why: 'The water comes nearer to the lid.' },
    start: { level: 30, pump: 0, use: 0, over: 0, quiet: 0 },
    controls: [{ kind: 'toggle', key: 'pump', label: '▶ Switch the pump on', on: '⏹ The pump runs. Switch it off' }, { kind: 'hold', key: 'use', label: '🚿 Use water', on: '🚿 Water runs out' }],
    step: (s, dt) => { const level = Math.max(0, Math.min(100, s.level + (s.pump ? 9 : 0) * dt - (s.use ? 15 : 0) * dt)); return { level, over: s.pump && s.level >= 100 ? s.over + dt : 0, quiet: s.pump || s.use ? 0 : s.quiet + dt } },
    wire: () => GAP, room: (s) => ({ distance: 120 - s.level }),
    say: (s, v) => s.over > 2 ? 'The tank runs over! Switch the pump off.' : !v.running ? 'Press ▶ Start.' : `The tank is ${Math.round(s.level)}% full, and ${Math.round(120 - s.level)} cm are free below the lid. What does your phone say?`,
    draw: (s) => { const h = s.level * 1.1; return <><Place is="day" floor={204} /><rect x={30} y={150} width={180} height={54} fill="#fcd34d" stroke="#1e293b" strokeWidth={3} /><g transform="translate(0 10)"><rect x={66} y={6} width={108} height={134} rx={10} fill="#f8fafc" stroke="#1e293b" strokeWidth={4} /><rect x={70} y={136 - h} width={100} height={h} fill="#38bdf8" /><Line path={[[120, 20], [120, Math.max(24, 134 - h)]]} color="#7c3aed" w={3} dash="5 5" /><rect x={100} y={4} width={40} height={14} rx={4} fill="#1e293b" /></g>{s.over > 0 && <Flow path={[[66, 20], [56, 40], [56, 200]]} t={s.t} n={10} speed={0.8} color="#38bdf8" />}
      <rect x={256} y={176} width={44} height={28} rx={5} fill="#64748b" stroke="#1e293b" strokeWidth={3} /><Line path={[[278, 176], [278, 34], [170, 34]]} color="#64748b" w={8} />{s.pump > 0 && <Flow path={[[278, 176], [278, 34], [176, 34]]} t={s.t} n={8} speed={0.5} color="#38bdf8" />}{s.use > 0 && <E e="🚿" x={232} y={150} size={36} />}<E e="👨‍👩‍👧" x={348} y={176} size={48} /><Tag x={120} y={222}>{`really ${Math.round(s.level)}%`}</Tag></> },
  },
  wire: ['Wire the distance sensor to the ESP32 (D5, D18)', 'Distance sensor: VCC → 3V3, GND → GND, TRIG → D5, ECHO → D18. (A real HC-SR04 needs 5 V. For 3.3 V buy an HC-SR04P.)', (s) => now(s.facts, 'powered:distance')],
  code: { label: 'Code: percent on the phone, message when full', hint: 'measure cm. An empty tank is 120 cm, a full one 20 cm. So percent = 120 - cm; phone.show("Tank", percent); If percent > 95, send phone.notify("Tank full!"); but only once: remember it in a box.', words: ['pulseIn', 'Phone.show', 'Phone.notify', 'if'] },
  tests: [
    ['The phone knows how full it is', 'Press ▶ Start. The tank is 30% full. The 📱 phone shows about 30.', (s, v) => s.quiet > 1 && s.level < 90 && s.level > 5 && phoneNear(v, 'tank', s.level, 3)],
    ['The tank is full: a message comes', 'In 🔬 Experiment: switch the pump on and wait for the message “Tank full!”.', (s, v) => s.level > 94 && noted(v, 'tank') && phoneNear(v, 'tank', s.level, 4)],
    ['Switch the pump off. Only one message?', 'In 🔬 Experiment: switch the pump off in time and wait 2 seconds. Exactly one message may be on the phone.', (s, v) => s.level > 90 && s.quiet >= 2 && messages(v.facts) === 1],
  ],
  learn: [
    ['From distance to percent', 'The sensor measures the free space, not the water. 120 minus the distance gives the height of the water. Our tank is 100 cm deep, so that is also the percent.', { level: 60 }],
    ['Why in the lid?', 'The sensor never touches the water. So it does not rust and cannot make the water dirty.', { level: 30, pump: 1 }],
    ['Cities do it too', 'Water towers, rivers and dams have such sensors. When a river rises too fast, people are warned before the flood.', { level: 98 }],
  ],
  ask: [
    ['The sensor says 70 cm. How full is this tank?', ['50%', '70%', '30%'], 0, '120 − 70 = 50.'],
    ['Why remember that the message was sent?', ['Or a new one comes in every loop', 'Or the tank gets empty', 'Or the sensor gets wet'], 0, 'One message is enough.'],
    ['When should the code be ready for the next message?', ['When the tank is no longer full', 'Never', 'After one second'], 0, 'For example when it is below 80% again.'],
  ],
  explore: ['Send “Tank nearly empty!” below 15%.', 'Let a relay switch the pump off at 95%.', 'Measure a real tank or bucket. What is 0% and what is 100%?'],
  rounds: [{ sketch: `${WIFI}#include "KidsPhone.h"
KidsPhone phone;
int told = 0;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  phone.begin("my-tank");
  pinMode(5, OUTPUT);
  pinMode(18, INPUT);
}

void loop() {
  digitalWrite(5, HIGH);
  delayMicroseconds(10);
  digitalWrite(5, LOW);
  int cm = pulseIn(18, HIGH) / 58;
  int percent = 120 - cm;
  phone.show("Tank", percent);
  if (percent > 95 && told == 0) {
    phone.notify("Tank full!");
    told = 1;
  }
  if (percent < 80) {
    told = 0;
  }
  delay(500);
}
`, play: [{ secs: 2 }, { pump: 1, secs: 7.9 }, { pump: 0, secs: 3 }] }],
  extra: { phone: 'wifi' },
})

const BELL = [539, 540, 615, 750]
export const SCHOOLBELL = secret({
  id: 'esp-bell',
  title: 'The school bell that is always on time',
  parts: ['esp32', 'buzzer'],
  plans: [esp, buzzerOn('D4')],
  lab: {
    part: { name: 'School', emoji: '🏫', help: '' }, cell: false, noPart: true,
    problem: 'The bell of the school is rung by hand. Sometimes the break is 3 minutes too short, and the children complain. Your bell rings at 9:00, at 12:30 and at 15:30, exactly.',
    guess: { question: 'how do you turn 12:30 into one single number?', options: ['12 × 60 + 30 = 750 minutes', '12 + 30 = 42', '1230 kilometres'], answer: 0, why: 'Count the minutes since midnight. Then every time of the day is one number, and your code can compare it easily.' },
    lit: (s) => s.what === 1 || s.what === 3,
    start: { what: 0, was: 0, same: 0, ring: 0, calm: 0 },
    controls: [{ kind: 'pick', key: 'what', label: '🕰️ What time is it?', options: BELL.map(clock) }],
    step: (s, dt, p) => (s.what !== s.was ? { was: s.what, same: 0, ring: 0, calm: 0 } : { same: s.same + dt, ring: p.on ? s.ring + dt : 0, calm: p.on ? 0 : s.calm + dt }),
    wire: () => GAP, room: (s) => ({ netMinutes: BELL[s.what] }),
    say: (s, v) => { const want = s.what === 1 || s.what === 3; return want ? (v.on ? (s.what === 1 ? 'RING! School begins.' : 'RING! Lunch break!') : 'It is time, but the bell is silent!') : v.on ? 'The bell rings at the wrong time. What a mess!' : s.what ? 'Lesson time. Quiet.' : 'One minute to go …' },
    draw: (s, v) => <><Place is="day" floor={200} /><rect x={120} y={80} width={260} height={120} fill="#fca5a5" stroke="#1e293b" strokeWidth={4} /><polygon points="106,82 250,22 394,82" fill="#b91c1c" stroke="#1e293b" strokeWidth={3} />{[140, 196, 290, 342].map((x) => <rect key={x} x={x} y={108} width={28} height={34} fill="#bae6fd" stroke="#1e293b" strokeWidth={2} />)}<rect x={234} y={146} width={34} height={54} fill="#7c2d12" stroke="#1e293b" strokeWidth={3} /><E e="🔔" x={250} y={62} size={34} turn={v.on ? Math.sin(s.t * 30) * 24 : 0} />
      <Clock x={56} y={66} r={42} m={BELL[s.what]} /><Tag x={56} y={130}>{clock(BELL[s.what])}</Tag>{[0, 1, 2].map((i) => <E key={i} e={['👧', '🧒', '👦'][i]} x={(v.on ? 60 + ((s.t * 50 + i * 40) % 170) : 30 + i * 34)} y={200} size={34} />)}</>,
  },
  wire: ['Wire the buzzer to the ESP32 (D4)', 'Buzzer: + → D4, − → GND.', (s) => now(s.facts, 'buzzerWired')],
  code: { label: 'Code: one number for the time, three bells', hint: 'int t = net.hour() * 60 + net.minute(); 9:00 is 540, 12:30 is 750, 15:30 is 930. if (t == 540 || t == 750 || t == 930) switch pin 4 on. Else off.', words: ['Net.hour', 'Net.minute', 'if', 'digitalWrite'] },
  tests: [
    ['8:59: still quiet', 'Press ▶ Start. In 🔬 Experiment: it is 8:59.', (s) => s.what === 0 && s.calm > 1],
    ['9:00: the bell rings', 'In 🔬 Experiment: choose 9:00.', (s) => s.what === 1 && s.ring > 0.5],
    ['10:15: quiet', 'In 🔬 Experiment: choose 10:15. Nobody wants a bell in a lesson.', (s) => s.what === 2 && s.calm > 1],
    ['12:30: lunch!', 'In 🔬 Experiment: choose 12:30.', (s) => s.what === 3 && s.ring > 0.5],
  ],
  learn: [
    ['Minutes since midnight', 'Two numbers are hard to compare, one is easy. So your code makes one number of hour and minute. Train computers do the same.', { what: 1, was: 1 }],
    ['One minute of ringing', 'The time is 9:00 for a whole minute, so the bell rings for a minute. That is long! In explore you can make it shorter.', { what: 3, was: 3 }],
    ['Everybody hears the same bell', 'If each school in India used this code, all of them would ring in the same second.', { what: 0 }],
  ],
  ask: [
    ['How many minutes since midnight is 10:20?', ['620', '1020', '30'], 0, '10 × 60 + 20 = 620.'],
    ['Why == and not =?', ['== asks, = puts something into a box', '= is too short', 'Both are the same'], 0, 'With a single = the code would change the time box.'],
    ['How do you add a fourth bell at 16:00?', ['|| t == 960', '&& t == 960', 't = 16'], 0, '16 × 60 = 960, joined with or.'],
  ],
  explore: ['Ring only for 5 seconds: remember in a box that it has already rung.', 'Play two different tones: one for lessons, one for breaks.', 'Write down the real times of your school and change the numbers.'],
  rounds: [{ sketch: `${WIFI}#include "KidsInternet.h"
KidsInternet net;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  net.begin();
  pinMode(4, OUTPUT);
}

void loop() {
  int t = net.hour() * 60 + net.minute();
  if (t == 540 || t == 750 || t == 930) {
    digitalWrite(4, HIGH);
  } else {
    digitalWrite(4, LOW);
  }
  delay(200);
}
`, play: [{ secs: 2 }, { what: 1, secs: 1.5 }, { what: 2, secs: 2 }, { what: 3, secs: 1.5 }] }],
})

const HOME = { lat: 17.385, lng: 78.4867 }
const PER_LAT = 6371000 * (Math.PI / 180) // metres for one degree to the north
export const BUS = secret({
  id: 'esp-bus',
  title: 'Where is the school bus?',
  parts: ['esp32', 'gps'],
  plans: [esp, module3('g', 'gps', 'D4')],
  lab: {
    part: { name: 'School bus', emoji: '🚌', help: '' }, cell: false, noPart: true,
    problem: 'In the rain, 12 children wait at the bus stop. The bus is late. Is it just around the corner, or still far away? The stop is at 17.3850 north, 78.4867 east.',
    guess: { question: 'what must be inside the bus?', options: ['A GPS and an ESP32 that sends the place', 'Only a loud horn', 'A camera on the roof'], answer: 0, why: 'GPS only listens: it tells the bus where it is. The ESP32 must send it to the phones of the families.' },
    start: { go: 0, left: 2000, stand: 0 },
    controls: [{ kind: 'toggle', key: 'go', label: '▶ The bus drives', on: '⏸ The bus drives. Red traffic light' }],
    fresh: () => ({ go: 0, left: 2000, stand: 0 }),
    step: (s, dt) => { const left = s.go ? Math.max(0, s.left - 150 * dt) : s.left; return { left, go: left > 0 ? s.go : 0, stand: s.go ? 0 : s.stand + dt } },
    wire: () => GAP, room: (s) => ({ gpsFix: true, gpsLat: HOME.lat + s.left / PER_LAT, gpsLng: HOME.lng, gpsSpeed: s.go ? 35 : 0 }),
    say: (s, v) => !v.running ? 'Press ▶ Start, then let the bus drive.' : s.left === 0 ? 'The bus is here. Nobody got wet!' : `The bus is ${Math.round(s.left)} metres away. What does the 📱 phone say?`,
    draw: (s) => { const y = 24 + (1 - s.left / 2000) * 160; return <><Place is="storm" floor={240} /><rect x={176} y={0} width={50} height={240} fill="#475569" /><Line path={[[201, 0], [201, 240]]} color="#fff" w={2} dash="14 12" />{[30, 90, 150].map((t, i) => <g key={t}><E e="🏠" x={110 - i * 16} y={t} size={36} /><E e="🌳" x={286} y={t + 10} size={34} /></g>)}<E e="🚌" x={201} y={y} size={42} /><E e="🛰️" x={350} y={30} size={32} /><Line path={[[340, 42], [220, y]]} color="#818cf8" w={1.5} dash="4 6" />
      <E e="🚏" x={146} y={200} size={36} />{['🧒', '👧', '👦'].map((e, i) => <E key={e} e={e} x={40 + i * 32} y={206} size={30} />)}<E e="☂️" x={72} y={176} size={34} />{Array.from({ length: 14 }, (_, i) => <Line key={i} path={[[(i * 61) % 400, (i * 47 + s.t * 200) % 240], [((i * 61) % 400) - 4, ((i * 47 + s.t * 200) % 240) + 12]]} color="#bae6fd" w={1.5} />)}<Tag x={338} y={212}>{`${Math.round(s.left)} m`}</Tag></> },
    model: 'A real bus has no home Wi-Fi. It needs a board with a SIM card, like a phone. The code stays nearly the same.',
  },
  wire: ['Wire the GPS to the ESP32 (TX → D4)', 'GPS 🛰️: VCC → 3V3, GND → GND, TX → D4.', (s) => now(s.facts, 'powered:gps')],
  code: { label: 'Code: metres on the phone, a message when it is near', hint: 'float m = gps.metresTo(17.3850, 78.4867); if gps.ready(): phone.show("Metres", m); And if m < 500 and you have not told it yet: phone.notify("Bus is near!"); told = 1;', words: ['GPS.metresTo', 'GPS.ready', 'Phone.show', 'Phone.notify'] },
  tests: [
    ['The phone shows 2000 metres', 'Press ▶ Start. The bus still waits at the school.', (s, v) => s.left > 1900 && s.stand > 1 && phoneNear(v, 'metres', s.left, 20)],
    ['The bus drives: the number gets smaller', 'In 🔬 Experiment: let the bus drive.', (s, v) => s.left < 1500 && s.left > 600 && phoneNear(v, 'metres', s.left, 120) && messages(v.facts) === 0],
    ['500 metres: one message for everybody', 'Let the bus drive on. Exactly one message may come.', (s, v) => s.left < 300 && noted(v, 'bus') && messages(v.facts) === 1],
  ],
  learn: [
    ['GPS listens, the ESP32 speaks', 'Satellites do not know where the bus is. The GPS in the bus listens to them and works it out. Then the ESP32 sends the place to the phones.', { left: 1400, go: 1 }],
    ['All your tools together', 'A sensor, a calculation, a phone, and a box that remembers. Food delivery and taxis are built from the same pieces.', { left: 400, go: 1 }],
    ['Who may see it?', 'The place of a bus is useful. The place of a person is private. Share yours only with people whom you trust, and ask others first.', { left: 1000 }],
  ],
  ask: [
    ['What does the GPS in the bus do?', ['It listens to satellites', 'It calls the satellites', 'It asks the driver'], 0, 'It never sends anything.'],
    ['Why is the message sent only once?', ['The box told remembers it', 'The phone is full', 'The bus is too fast'], 0, 'told is 1 after the first message.'],
    ['Who should be able to see where the school bus is?', ['The families and the school', 'Everybody in the world', 'Nobody'], 0, 'Children are in it. So only people who need it.'],
  ],
  explore: ['Show the speed of the bus on the phone too: gps.speed().', 'Calculate the minutes until the bus is here: metres ÷ speed.', 'Send a message when the bus stands still for a long time.'],
  rounds: [{ sketch: `${WIFI}#include "KidsPhone.h"
#include "KidsGPS.h"
KidsPhone phone;
KidsGPS gps(4);
int told = 0;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  phone.begin("school-bus");
  gps.begin();
}

void loop() {
  float m = gps.metresTo(17.3850, 78.4867);
  if (gps.ready()) {
    phone.show("Metres", m);
    if (m < 500 && told == 0) {
      phone.notify("Bus is near!");
      told = 1;
    }
  }
  delay(500);
}
`, play: [{ secs: 2 }, { go: 1, secs: 13 }] }],
  extra: { phone: 'wifi' },
})
