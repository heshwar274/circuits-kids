import type { LessonData, Mission } from './missions'

// ======================================================================
// 🔳 The breadboard: a lesson and a practice mission, before the first Arduino mission.
// ======================================================================

export const BREADBOARD: LessonData = {
  title: 'The breadboard',
  slides: [
    {
      title: 'Parts need a home',
      text: 'In real life, parts are small and wires slip off. A breadboard holds them. You push the legs of a part into the holes. No glue and no tape!',
      scene: 'bbLook',
    },
    {
      title: 'Look inside',
      text: 'Under the holes there are metal strips. The 5 holes above one number are joined. The gap in the middle cuts them, so the 5 holes below are another group. The two long lines, red and blue, are joined all the way.',
      scene: 'bbInside',
      action: {
        prompt: 'Tap a hole above the gap, a hole below the gap, and a hole in a long line.',
        hint: 'Tap any black hole. The holes that light up are joined.',
        done: 'All the holes that light up together are one spot, as if a wire joins them.',
      },
      formula: '5 holes in a group = 1 wire',
    },
    {
      title: 'Push in an LED',
      text: 'Each leg gets its own number. So the electricity must go through the LED.',
      scene: 'bbPush',
      action: {
        prompt: 'Drag the LED until its legs sit in the holes. Follow the hand.',
        hint: 'Press on the red LED, keep holding, move it down to the green rings, and let go.',
        done: 'Click! The long leg is on number 7 and the short leg is on number 8.',
      },
    },
    {
      title: 'The big mistake',
      text: 'If both legs sit in the same group of 5, the strip joins them. The electricity takes the strip and skips the part!',
      scene: 'bbMistake',
      action: {
        prompt: 'Which resistor does its job? Tap it.',
        hint: 'Look for the one whose legs have two different numbers.',
        done: 'Right! Two different numbers, so the electricity must go through the resistor.',
      },
    },
    {
      title: 'Share a number to join',
      text: 'Do you want to join two parts? Put one leg of each in the same group of 5. No wire needed!',
      scene: 'bbShare',
      action: {
        prompt: 'Drag the LED so its long leg shares number 7 with the resistor.',
        hint: 'Put the long leg in a hole above number 7, where the resistor ends.',
        done: 'They are joined! Now you can build anything on a breadboard.',
      },
    },
  ],
  quiz: [
    {
      question: 'Holes a5 and c5 are in the same group of 5. Are they joined?',
      options: ['Yes, by metal inside', 'No, they need a wire', 'Only when the board is on'],
      answer: 0,
      explain: 'A metal strip joins the 5 holes of a group.',
    },
    {
      question: 'Both legs of a resistor are in the same group of 5. What happens?',
      options: ['It works better', 'The electricity skips the resistor', 'The breadboard breaks'],
      answer: 1,
      explain: 'The strip is an easier way than the resistor. Put the legs on two different numbers.',
    },
    {
      question: 'How do you join an LED and a resistor without a wire?',
      options: ['Put them far apart', 'Put one leg of each in the same group of 5', 'It is not possible'],
      answer: 1,
      explain: 'Legs in the same group touch the same metal strip.',
    },
  ],
}

const now = (s: { facts: string[] }, ...names: string[]) => names.every((n) => s.facts.includes(n))

export const FIRST_BREADBOARD: Mission = {
  id: 'first-breadboard',
  title: 'Light on a breadboard',
  parts: ['breadboard', 'battery', 'resistor', 'led'],
  requireResistor: true,
  explore: [
    'Move one wire to another hole with the same number. Does it still glow? Why?',
    'Pull the LED out and drop it somewhere else on the breadboard. Can you make it glow there?',
    'Use the long red and blue lines: battery + to the red line, then a short wire from the red line to the resistor.',
  ],
  steps: [
    {
      label: 'Add the breadboard',
      hint: 'Tap the breadboard 🔳 on the shelf. Real inventors build on one of these!',
      check: (s) => now(s, 'has:breadboard'),
    },
    {
      label: 'Push in the resistor',
      hint: 'Add a resistor and drag it onto the breadboard, until its legs sit in the holes. The legs must have two different numbers.',
      check: (s) => now(s, 'plugged:resistor'),
    },
    {
      label: 'Push in the LED next to it',
      hint: 'Add an LED. Its long leg must share a number with the end of the resistor: then they are joined, without a wire!',
      check: (s) => now(s, 'plugged:resistor', 'plugged:led', 'ledMeetsResistor'),
    },
    {
      label: 'Join the battery with 2 wires',
      hint: 'Add the battery. Wire + to the free end of the resistor, and − to the short leg of the LED: use an empty hole with the same number.',
      check: (s) => s.wired && now(s, 'plugged:resistor', 'plugged:led'),
    },
    {
      label: 'Press Start',
      hint: 'Press ▶ Start. Will it glow?',
      check: (s) => s.lit && now(s, 'plugged:resistor', 'plugged:led'),
    },
  ],
  lesson: {
    title: 'You built on a breadboard!',
    slides: [
      {
        title: 'The same loop, a new home',
        text: 'Electricity left the battery, went through the resistor, jumped over in the metal strip, went through the LED, and came home. It is the same loop as before. The breadboard only holds it together.',
        scene: 'bbLook',
        formula: '+ → resistor → strip → LED → −',
      },
      {
        title: 'Engineers use them too',
        text: 'Before a company makes a phone or a robot, its engineers test the idea on a breadboard. If something is wrong, they just pull a part out and try again.',
        scene: 'bbLook',
        deeper: 'Why the funny name? Long ago, people really nailed their radio parts onto a wooden board for cutting bread!',
      },
    ],
  },
}
