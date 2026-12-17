import type { LessonData } from './missions'

// ======================================================================
// 👆 The two wiring lessons. First only hands: how to connect, and why (before Mission 1).
// Then the names: +, − and GND (after Mission 1).
// ======================================================================

export const WIRES: LessonData = {
  title: 'Let’s connect wires!',
  slides: [
    {
      title: 'Why do we need wires?',
      text: 'A wire is a road for electricity. With no road, the bulb stays dark. With half a road, it still stays dark. Electricity must go to the bulb and come back home. So we need two wires!',
      scene: 'wireWhy',
    },
    {
      title: 'Your first wire',
      text: 'Look at the hand. Press on a dot, keep holding, drag to the other dot, and let go.',
      scene: 'wireOne',
      action: {
        prompt: 'Now you! Copy the hand and make a wire.',
        hint: 'Press on the yellow ring at the battery. Do not let go. Move to the yellow ring at the bulb, then let go. You can also tap one dot and then the other.',
        done: 'You made a wire! But the bulb is still dark. Do you know why? The electricity can go out, but it cannot come back.',
      },
    },
    {
      title: 'The way back home',
      text: 'One road goes out from the battery. Now the electricity needs a second road to come back.',
      scene: 'wireTwo',
      action: {
        prompt: 'Make the second wire. Follow the hand.',
        hint: 'Join the two empty dots at the bottom.',
        done: 'It glows! The electricity runs round and round. This full road is called a loop.',
      },
    },
    {
      title: 'Break it and fix it',
      text: 'What happens if one wire is missing? Let’s find out!',
      scene: 'wireBreak',
      action: {
        prompt: 'Tap a wire to take it away. Then put it back.',
        hint: 'Tap in the middle of a wire. After that, drag from one empty dot to the other.',
        done: 'Off and on again! Now you know why every wire matters: one missing wire stops everything.',
      },
    },
  ],
  quiz: [
    {
      question: 'How do you make a wire?',
      options: ['Press a dot, drag to another dot, let go', 'Shake the battery', 'Press Start'],
      answer: 0,
      explain: 'Press, drag, let go. You can also tap one dot and then the other.',
    },
    {
      question: 'Only one wire joins the battery and the bulb. What happens?',
      options: ['It glows', 'It stays dark', 'It glows a little'],
      answer: 1,
      explain: 'The electricity cannot come back. It needs a full loop.',
    },
  ],
}

export const PLUS_MINUS: LessonData = {
  title: 'Plus, minus and GND',
  slides: [
    {
      title: 'The two sides of a battery',
      text: 'You made a bulb glow! Now look at the signs. Plus is the way out. Minus is the way back home. We use red wires for plus and black wires for minus.',
      scene: 'plusMinus',
      action: {
        prompt: 'Tap the plus side. Then tap the minus side.',
        hint: 'Plus looks like a small cross. Minus is a small line.',
        done: 'Right! Out from plus, home to minus.',
      },
    },
    {
      title: 'An LED has two sides too',
      text: 'Look at its legs. One is longer. The long leg goes to plus. The short leg goes to minus. The wrong way round, an LED stays dark.',
      scene: 'ledLegs',
      action: {
        prompt: 'Tap the long leg first. Then the short leg.',
        hint: 'The long leg reaches further down.',
        done: 'Great! Long leg to plus, short leg to minus.',
      },
    },
    {
      title: 'What is GND?',
      text: 'An Arduino has no plus and minus signs. It uses other names. 5V is its plus side. GND is its minus side: the way back home. GND is short for ground.',
      scene: 'findGnd',
      action: {
        prompt: 'Tap 5V, the plus side. Then tap a GND, the minus side.',
        hint: 'Read the names above the dots.',
        done: 'Yes! There is more than one GND. They are joined inside the board, so you can use any of them.',
      },
      formula: '5V and VCC are plus · GND is minus',
    },
    {
      title: 'A sensor has three legs',
      text: 'VCC is plus, so it goes to 5V. GND is minus, so it goes to GND. OUT sends the message, so it goes to a pin.',
      scene: 'wireSensor',
      action: {
        prompt: 'Make the three wires. Follow the hand.',
        hint: 'VCC to 5V, GND to GND, OUT to pin 2.',
        done: 'Perfect! Plus to plus, minus to minus, and the message to a pin.',
      },
    },
    {
      title: 'Some parts don’t care',
      text: 'Some parts have a plus and a minus side. Others work both ways round.',
      scene: 'whichSides',
      action: {
        prompt: 'Find the three parts that have a plus and a minus side.',
        hint: 'Think of the battery, the part with a long leg, and the one that beeps.',
        done: 'Battery, LED and buzzer: look at their signs. Resistor, switch and button: any way is fine.',
      },
    },
    {
      title: 'Never plus straight to minus!',
      text: 'A wire from plus straight to minus skips the bulb. Far too much electricity rushes through, and the wire and the battery get very hot. This is called a short circuit.',
      scene: 'shortWire',
      action: {
        prompt: 'Find the dangerous wire and tap it.',
        hint: 'Which wire does not go through the bulb?',
        done: 'You saved the battery! The electricity must always go through a part, like a bulb or an LED with its resistor.',
      },
    },
  ],
  quiz: [
    {
      question: 'What is GND on an Arduino?',
      options: ['The plus side', 'The minus side, the way back home', 'A button'],
      answer: 1,
      explain: 'GND is the minus side. 5V is the plus side.',
    },
    {
      question: 'Where does the long leg of an LED go?',
      options: ['To the plus side', 'To GND', 'Nowhere'],
      answer: 0,
      explain: 'Long leg to plus. The short leg goes to minus or GND.',
    },
    {
      question: 'A sensor says VCC. Where does it go?',
      options: ['To GND', 'To 5V', 'To pin 2'],
      answer: 1,
      explain: 'VCC is the plus side of the sensor, so it goes to 5V.',
    },
  ],
}
