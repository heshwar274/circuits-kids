import { makeProgram } from './program'
import { BOOK_MISSIONS } from './book'
import { COURSE_MISSIONS } from './course'
import type { Cond, Program } from './program'

// ======================================================================
// A working block program for every board mission.
// The 💡 Code help shows it step by step (as blocks in words, or as Arduino code),
// and the automatic tests use it to check that each mission only passes with the right code.
// ======================================================================

const n = (v: number) => ({ k: 'num' as const, n: v })
const on = (pin: string) => ({ t: 'write' as const, pin, on: true })
const off = (pin: string) => ({ t: 'write' as const, pin, on: false })
const wait = (secs: number) => ({ t: 'wait' as const, secs: n(secs) })
const flash = (pin: string, secs: number) => ({ t: 'repeat' as const, times: n(3), body: [on(pin), wait(secs), off(pin), wait(secs)] })
// if <cond> → pin ON, else → pin OFF
const switchPin = (cond: Cond, pin: string) => ({
  t: 'if' as const,
  cond,
  body: [on(pin)],
  else: [off(pin)],
})

const high = (pin: string): Cond => ({ k: 'high', pin })
// if <cond> → servo on pin 9 to angle a, else → angle b
const servoIf = (cond: Cond, a: number, b: number) => ({
  t: 'if' as const,
  cond,
  body: [{ t: 'servo' as const, pin: 'D9', angle: n(a) }],
  else: [{ t: 'servo' as const, pin: 'D9', angle: n(b) }],
})

export const SOLUTIONS: Record<string, Program> = {
  // ---------- Chapter 4: Arduino projects ----------
  blink: makeProgram([], [on('D13'), wait(1), off('D13'), wait(1)]),
  traffic: makeProgram([], [on('D12'), wait(3), off('D12'), on('D10'), wait(3), off('D10'), on('D11'), wait(1), off('D11')]),
  sos: makeProgram([], [flash('D13', 0.2), flash('D13', 0.6), flash('D13', 0.2), wait(1)]),
  buttonlamp: makeProgram([], [switchPin({ k: 'pressed', pin: 'D2' }, 'D13')]),
  knob: makeProgram([], [{ t: 'print', text: 'Knob', value: { k: 'analog', pin: 'A0' } }, wait(0.2)]),
  smoothdim: makeProgram([], [{ t: 'pwm', pin: 'D9', value: n(40) }, wait(1), { t: 'pwm', pin: 'D9', value: n(255) }, wait(1)]),
  nightlight: makeProgram([], [switchPin({ k: 'cmp', a: { k: 'analog', pin: 'A0' }, op: '<', b: n(300) }, 'D13')]),
  tune: makeProgram(
    [],
    [
      { t: 'tone', pin: 'D8', freq: n(262) },
      wait(0.5),
      { t: 'tone', pin: 'D8', freq: n(330) },
      wait(0.5),
      { t: 'tone', pin: 'D8', freq: n(392) },
      wait(0.5),
      { t: 'noTone', pin: 'D8' },
      wait(1),
    ],
  ),

  // ---------- Chapter 5: sensors & outputs ----------
  hotalarm: makeProgram([], [switchPin({ k: 'cmp', a: { k: 'temp', pin: 'A0' }, op: '>', b: n(30) }, 'D8')]),
  parking: makeProgram([], [switchPin({ k: 'cmp', a: { k: 'dist', trig: 'D9', echo: 'D10' }, op: '<', b: n(20) }, 'D8')]),
  burglar: makeProgram([], [switchPin({ k: 'high', pin: 'D7' }, 'D8')]),
  wave: makeProgram([], [{ t: 'servo', pin: 'D9', angle: n(0) }, wait(1), { t: 'servo', pin: 'D9', angle: n(180) }, wait(1)]),
  moodlamp: makeProgram([], [on('D9'), wait(1), on('D10'), wait(1), off('D9'), wait(1), on('D11'), wait(1), off('D10'), wait(1), on('D9'), wait(1), off('D9'), off('D11')]),
  message: makeProgram(
    [
      { t: 'lcd', line: 1, text: 'Hello!', value: null },
      { t: 'lcd', line: 2, text: 'Circuit Kids', value: null },
    ],
    [],
  ),
  clap: makeProgram([], [{ t: 'if', cond: { k: 'high', pin: 'D7' }, body: [on('D13'), wait(3), off('D13')], else: null }]),
  plant: makeProgram([], [switchPin({ k: 'cmp', a: { k: 'analog', pin: 'A0' }, op: '<', b: n(300) }, 'D7')]),

  // ---------- Sensors in real life ----------
  touchlamp: makeProgram([], [switchPin(high('D2'), 'D13')]),
  firealarm: makeProgram([], [switchPin(high('D2'), 'D8')]),
  autowindow: makeProgram([], [servoIf(high('D2'), 0, 90)]),
  dooralarm: makeProgram([], [switchPin(high('D2'), 'D8')]),
  treasure: makeProgram([], [switchPin(high('D2'), 'D8')]),
  dustbin: makeProgram([], [servoIf(high('D2'), 90, 0)]),
  gasalarm: makeProgram([], [switchPin({ k: 'cmp', a: { k: 'analog', pin: 'A0' }, op: '>', b: n(500) }, 'D8')]),
  greenhouse: makeProgram(
    [],
    [
      { t: 'lcd', line: 1, text: 'Humidity %', value: { k: 'humidity', pin: 'D2' } },
      { t: 'lcd', line: 2, text: 'Temp C', value: { k: 'dhtTemp', pin: 'D2' } },
      switchPin({ k: 'cmp', a: { k: 'humidity', pin: 'D2' }, op: '>', b: n(70) }, 'D13'),
      wait(0.5),
    ],
  ),
  camera: makeProgram(
    [],
    [
      { t: 'set', name: 'angle', a: { k: 'analog', pin: 'A0' }, op: '÷', b: n(6) },
      { t: 'servo', pin: 'D9', angle: { k: 'var', name: 'angle' } },
      wait(0.05),
    ],
  ),
  stepcounter: makeProgram([], [{ t: 'lcd', line: 1, text: 'Steps', value: { k: 'steps' } }, wait(0.2)]),
  sorter: makeProgram([], [servoIf(high('D2'), 0, 180)]),
  tvremote: makeProgram(
    [],
    [
      { t: 'if', cond: { k: 'cmp', a: { k: 'irButton', pin: 'D11' }, op: '=', b: n(1) }, body: [on('D13')], else: null },
      { t: 'if', cond: { k: 'cmp', a: { k: 'irButton', pin: 'D11' }, op: '=', b: n(2) }, body: [off('D13')], else: null },
    ],
  ),
  doorlock: makeProgram([], [servoIf({ k: 'cmp', a: { k: 'keypad' }, op: '=', b: n(1234) }, 90, 0)]),
  schoolgate: makeProgram(
    [],
    [
      {
        t: 'if',
        cond: { k: 'cmp', a: { k: 'card' }, op: '=', b: n(101) },
        body: [{ t: 'servo', pin: 'D9', angle: n(90) }, { t: 'lcd', line: 1, text: 'Hello Riya!', value: null }],
        else: [{ t: 'servo', pin: 'D9', angle: n(0) }, { t: 'lcd', line: 1, text: 'Show your card', value: null }],
      },
      wait(0.2),
    ],
  ),

  // ---------- Chapter 6: big projects ----------
  smartroom: makeProgram(
    [],
    [switchPin({ k: 'high', pin: 'D7' }, 'D13'), switchPin({ k: 'cmp', a: { k: 'temp', pin: 'A0' }, op: '>', b: n(28) }, 'D9')],
  ),
  robotcar: makeProgram(
    [],
    [
      {
        t: 'if',
        cond: { k: 'cmp', a: { k: 'dist', trig: 'D9', echo: 'D10' }, op: '<', b: n(30) },
        body: [
          { t: 'pwm', pin: 'D5', value: n(200) },
          { t: 'pwm', pin: 'D6', value: n(0) },
        ],
        else: [
          { t: 'pwm', pin: 'D5', value: n(200) },
          { t: 'pwm', pin: 'D6', value: n(200) },
        ],
      },
    ],
  ),
  weather: makeProgram(
    [],
    [
      { t: 'lcd', line: 1, text: 'Temp', value: { k: 'temp', pin: 'A0' } },
      { t: 'lcd', line: 2, text: 'Light', value: { k: 'analog', pin: 'A1' } },
      wait(1),
    ],
  ),

  // ---------- Chapter 7: ESP32 & the internet ----------
  phonelight: makeProgram([], [switchPin({ k: 'phoneSwitch', name: 'Light' }, 'D2')]),
  dashboard: makeProgram([], [{ t: 'phoneShow', label: 'Temperature', value: { k: 'temp', pin: 'D34' } }, wait(1)]),
  smartplant: makeProgram(
    [],
    [{ t: 'if', cond: { k: 'cmp', a: { k: 'analog', pin: 'D34' }, op: '<', b: n(1200) }, body: [{ t: 'phoneNotify', text: 'Water me! 🌱' }], else: null }, wait(1)],
  ),
  btrobot: makeProgram(
    [],
    [
      {
        t: 'if',
        cond: { k: 'phoneHold', name: 'Forward' },
        body: [
          { t: 'pwm', pin: 'D25', value: n(200) },
          { t: 'pwm', pin: 'D26', value: n(200) },
        ],
        else: [
          { t: 'pwm', pin: 'D25', value: n(0) },
          { t: 'pwm', pin: 'D26', value: n(0) },
        ],
      },
      {
        t: 'if',
        cond: { k: 'phoneHold', name: 'Left' },
        body: [
          { t: 'pwm', pin: 'D25', value: n(0) },
          { t: 'pwm', pin: 'D26', value: n(200) },
        ],
        else: null,
      },
      {
        t: 'if',
        cond: { k: 'phoneHold', name: 'Right' },
        body: [
          { t: 'pwm', pin: 'D25', value: n(200) },
          { t: 'pwm', pin: 'D26', value: n(0) },
        ],
        else: null,
      },
    ],
  ),

  // ---------- My school book ----------
  ...Object.fromEntries([...BOOK_MISSIONS, ...COURSE_MISSIONS].flatMap((b) => (b.program ? [[b.mission.id, b.program]] : []))),
}
