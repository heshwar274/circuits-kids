import { MAGNET_MOMENTS } from './lessonsMagnets'
import type { LessonData } from './missions'

// Lessons for chapters 2 to 6: transistors, microcontrollers, code, sensors, relays, projects and the ESP32.

export const LIGHT_DIVIDER: LessonData = {
  title: 'The light divider',
  slides: [
    {
      title: 'Remember the divider?',
      text: 'Two resistors in a row share the battery voltage, just like the knob did. The point in the middle gets a part of the voltage. The bigger resistor gets the bigger share.',
      scene: 'divider',
      action: {
        prompt: 'Slide the wiper to get half the voltage again.',
        hint: 'Drag the slider to the middle.',
        done: 'Half way, half the voltage. Two halves share it!',
      },
    },
    {
      title: 'Swap in the light sensor',
      text: 'Now make the bottom resistor a light sensor. In the sun it is tiny (a few hundred ohms), so it gets almost no voltage: the middle is LOW. In the dark it is huge (about 100 kΩ), so it takes most of the voltage: the middle is HIGH.',
      scene: 'lightDivider',
      action: {
        prompt: 'Drag the slider towards the moon 🌑 until the lamp comes on.',
        hint: 'Slide left, towards the moon. Watch the middle voltage climb!',
        done: 'Dark → sensor big → middle high → the transistor switches the lamp ON!',
      },
    },
    {
      title: 'The transistor decides',
      text: 'The middle point goes to the transistor\'s B leg. Above about 0.7 V, a tiny current flows into B and the transistor switches the lamp on. The 47 kΩ resistor on top also keeps that base current tiny, so it is the base resistor too!',
      scene: 'lightDivider',
      deeper:
        'Why 47 kΩ? It sets when the light switches: with 47 kΩ on top, the middle passes 0.7 V around dusk. A smaller resistor on top lifts the middle sooner, so the lamp comes on while it is still quite bright. A bigger one waits until it is darker.',
    },
    {
      title: 'Top or bottom?',
      text: 'Where you put the sensor decides which way it works. Sensor at the bottom: the middle goes HIGH in the dark, like a street light needs. Swap the sensor and the resistor, and the middle goes HIGH in the sun instead.',
      scene: 'lightDivider',
    },
  ],
  quiz: [
    {
      question: 'It gets dark. What happens to the light sensor?',
      options: ['Its resistance goes down', 'Its resistance goes up', 'Nothing'],
      answer: 1,
      explain: 'In the dark a light sensor has a big resistance (about 100 kΩ).',
    },
    {
      question: 'The light sensor is the bottom part of the divider. It is dark. How high is the middle voltage?',
      options: ['HIGH, so the transistor turns ON', 'LOW, so the transistor turns OFF', 'Always 0 V'],
      answer: 0,
      explain: 'The big sensor resistance takes most of the voltage, so the middle is high and switches the transistor on.',
    },
  ],
}

export const TRANSISTORS: LessonData = {
  title: 'The transistor: a tiny switch',
  slides: [
    {
      title: 'A switch with no finger',
      text: 'A switch needs a finger to press it. But what if a computer wants to turn on a big motor? It has no fingers! It needs an electronic switch: the transistor.',
      scene: 'transistor',
    },
    {
      title: 'Small controls big',
      text: 'A transistor has three legs: E, B and C. A tiny current into the B leg lets a big current flow from C to E. The tiny current is the finger!',
      scene: 'transistor',
      deeper:
        'In a common NPN transistor, the collector current can be about 100 times bigger than the base current. That is called the gain. Here we use it as a simple ON/OFF switch.',
    },
    {
      title: 'Your turn: switch it on',
      text: 'The small red button only sends a tiny current to the transistor.',
      scene: 'transistorTap',
      action: {
        prompt: 'Tap the small red button.',
        hint: 'The button is on the little purple wire. Tap it!',
        done: 'A tiny current into B, and the transistor let the big current flow. The fan spins!',
      },
    },
    {
      title: 'Always use a base resistor',
      text: 'Never connect the B leg straight to the battery. Put a resistor of about 1 kΩ to 10 kΩ before B, to keep the tiny current tiny.',
      scene: 'transistor',
    },
    {
      title: 'Why it matters',
      text: 'Computers are made of billions of tiny transistors switching on and off. And soon your Arduino will use a transistor to run motors!',
      scene: 'transistorTap',
      action: {
        prompt: 'Switch the fan on once more.',
        hint: 'Tap the small red button.',
        done: 'You are now a transistor expert!',
      },
    },
  ],
  quiz: [
    {
      question: 'Which leg of the transistor gets the tiny controlling current?',
      options: ['E', 'B', 'C'],
      answer: 1,
      explain: 'B (the base) gets the tiny current. Then the big current flows from C to E.',
    },
    {
      question: 'What should go between the battery and the B leg?',
      options: ['Nothing', 'A resistor', 'A motor'],
      answer: 1,
      explain: 'A resistor (1 kΩ to 10 kΩ) keeps the base current small and safe.',
    },
  ],
}

export const ARDUINO: LessonData = {
  title: 'Meet the Arduino',
  slides: [
    {
      title: 'A tiny computer',
      text: 'An Arduino is a little computer on a board, called a microcontroller. It cannot play videos, but it is brilliant at one thing: controlling circuits!',
      scene: 'arduino',
    },
    {
      title: 'Born in a school in Italy',
      text: 'In 2005, at a design school in the town of Ivrea in Italy, teacher Massimo Banzi and his friends wanted a cheap, easy board so students (not just engineers) could build electronic projects. The boards in shops were too expensive and hard to use, so they made their own!',
      scene: 'arduino',
      deeper:
        'The team was Massimo Banzi, David Cuartielles, Tom Igoe, Gianluca Martino and David Mellis. The name comes from a café in Ivrea, the "Bar di Re Arduino", named after Arduin, a king of Italy about 1000 years ago.',
    },
    {
      title: 'Open for everyone',
      text: 'Arduino is open source: its drawings and code are free for anyone to see, copy and improve. That is why you can find many boards that work just like an Arduino, made all over the world.',
      scene: 'arduino',
    },
    {
      title: 'Arduino today',
      text: 'Millions of Arduino boards are used in schools, homes, art museums, science labs and factories. Today there are many kinds: the small Nano, the big Mega, and newer boards with WiFi built in, just like the ESP32 you will meet later.',
      scene: 'arduino',
    },
    {
      title: 'What people build',
      text: 'Robots, 3D printers, weather stations, plant waterers, smart lights, burglar alarms, musical instruments, drones and science experiments: inventors of every age use Arduino to turn ideas into real machines. Soon you will build many of these!',
      scene: 'arduino',
      deeper: 'Many of the first home 3D printers were run by an Arduino board. Scientists have even used them in experiments sent up into the sky on weather balloons.',
    },
    {
      title: 'Pins: its hands and ears',
      text: 'Along the edges are pins. An OUTPUT pin can turn ON (5 volts) or OFF (0 volts), like a battery you control with code. An INPUT pin can feel if something is ON or OFF.',
      scene: 'arduino',
      deeper:
        'Pins marked with ~ can also dim things, by flicking on and off very fast. The A0 to A5 pins can measure a voltage and turn it into a number.',
    },
    {
      title: 'Power pins',
      text: 'The 5V pin always gives 5 volts and GND is the minus side. Sensors get their power from 5V and GND.',
      scene: 'arduino',
    },
    {
      title: 'Pins are not batteries',
      text: 'A pin can only give a little current, about 20 milliamps. That is enough for an LED with a resistor, but not for a motor. Motors need a transistor or a relay.',
      scene: 'transistor',
    },
    {
      title: 'Ready to code',
      text: 'The Arduino does whatever your code says. Next, you will learn to talk to it by typing real Arduino code, just like engineers do!',
      scene: 'codeUpload',
    },
  ],
  quiz: [
    {
      question: 'An Arduino output pin turned ON gives how many volts?',
      options: ['1.5 V', '5 V', '230 V'],
      answer: 1,
      explain: 'An Arduino Uno pin gives 5 volts when it is ON (HIGH).',
    },
    {
      question: 'Where was Arduino first made?',
      options: ['In a design school in Italy', 'In a toy shop in Japan', 'On the Moon'],
      answer: 0,
      explain: 'Arduino was born in 2005 at a design school in Ivrea, Italy, so students could build electronics easily.',
    },
    {
      question: 'Arduino is "open source". What does that mean?',
      options: ['Its designs are free for anyone to see and improve', 'You must open the board with a screwdriver', 'It only works outside'],
      answer: 0,
      explain: 'Open source means the drawings and code are shared freely, so anyone can learn from them and make their own.',
    },
    {
      question: 'Can a pin run a motor directly?',
      options: ['Yes, easily', 'No, it needs a transistor or relay'],
      answer: 1,
      explain: 'A pin only gives about 20 mA. A motor needs much more, so use a transistor or relay.',
    },
  ],
}

export const CODE: LessonData = {
  title: 'Code blocks: a quick way to build',
  slides: [
    {
      title: 'Every block is a line of code',
      text: 'You can type code, or snap blocks together. Each block is one line of real Arduino code: the turn-pin-ON block is digitalWrite, the wait block is delay. In the next missions, use whichever you like: tap ✍️ Code in the code panel to type, or 🧩 Blocks to snap blocks.',
      scene: 'blocks',
    },
    {
      title: 'Setup and loop',
      text: 'Every Arduino program has two parts. Setup runs once when the board starts. Loop runs again and again, forever, until you switch it off.',
      scene: 'loopFlow',
    },
    {
      title: 'Blocks and real code',
      text: 'In the code panel you snap blocks together. Press the Code tab to see the real Arduino code your blocks make. It is the same code engineers write!',
      scene: 'blocks',
      formula: 'digitalWrite(13, HIGH);',
      deeper:
        'Arduino code is written in a language called C++. The semicolon at the end of each line is like a full stop in a sentence.',
    },
    {
      title: 'Computers are fast',
      text: 'Without a wait block, the loop runs thousands of times a second. A blink would be too fast to see. That is why we wait!',
      scene: 'loopFlow',
    },
    MAGNET_MOMENTS.crane,
  ],
  quiz: [
    {
      question: 'Which part of a program runs only once?',
      options: ['setup', 'loop'],
      answer: 0,
      explain: 'Setup runs once at the start; loop repeats forever.',
    },
    {
      question: 'Why do we need a wait block to blink an LED?',
      options: ['To save batteries', 'Otherwise it blinks too fast to see', 'The LED needs a rest'],
      answer: 1,
      explain: 'The board is so fast that without waiting, the blinking is far too quick for our eyes.',
    },
  ],
}

export const ANALOG: LessonData = {
  title: 'Analog vs digital',
  slides: [
    {
      title: 'Digital: just two answers',
      text: 'Digital means only two choices: ON or OFF, 1 or 0, HIGH or LOW. A button is digital: pressed or not pressed.',
      scene: 'analogDigital',
    },
    {
      title: 'Analog: any amount',
      text: 'Analog means any amount in between, like how far you turn a knob, or how bright the room is. The A0 to A5 pins measure a voltage and give a number from 0 to 1023.',
      scene: 'analogDigital',
      formula: '0 V → 0 · 5 V → 1023',
    },
    {
      title: 'Seeing the numbers',
      text: 'The print block sends numbers to the Serial Monitor, so you can see what the board measures.',
      scene: 'serial',
    },
    {
      title: 'Faking analog: PWM',
      text: 'A pin can only be ON or OFF. To dim an LED, it flicks on and off super fast. More time ON means brighter. This is called PWM.',
      scene: 'pwm',
      deeper: 'PWM stands for Pulse Width Modulation. The Uno flicks about 490 times a second, much too fast for our eyes to see.',
    },
    {
      title: 'Your turn: dim it',
      text: 'Drag the slider to change how much of the time the pin is ON.',
      scene: 'pwmSlider',
      action: {
        prompt: 'Make the bulb dim: slide it below 30%.',
        hint: 'Drag the slider to the left.',
        done: 'On only a little of the time, so the bulb looks dim. In code: set brightness from 0 to 255.',
      },
    },
  ],
  quiz: [
    {
      question: 'What number does analogRead give for 5 volts on an Uno?',
      options: ['5', '255', '1023'],
      answer: 2,
      explain: 'The Uno turns 0 to 5 volts into 0 to 1023.',
    },
    {
      question: 'What does an Arduino pin do to make an LED dim?',
      options: ['gives half the volts', 'flicks ON and OFF very fast', 'turns itself backwards'],
      answer: 1,
      explain: 'That is PWM: more time ON = brighter.',
    },
  ],
}

export const VARIABLES: LessonData = {
  title: 'Variables: boxes for numbers',
  slides: [
    {
      title: 'A box with a name',
      text: 'A variable is like a box with a name on it. You can put a number in it, look at it later, and change it.',
      scene: 'variable',
    },
    {
      title: 'Set and change',
      text: 'The set block puts a number in the box. The change block adds to it: change score by 1 makes 3 become 4.',
      scene: 'variable',
      formula: 'score = score + 1',
    },
    {
      title: 'Remembering sensor readings',
      text: 'Variables are great for remembering a sensor reading, then using it again and again, like: set level to analog pin A0 ÷ 4.',
      scene: 'sensorNumber',
    },
  ],
  quiz: [
    {
      question: 'score is 7. You change score by 1. What is score now?',
      options: ['1', '7', '8'],
      answer: 2,
      explain: 'Change adds to what is already in the box: 7 + 1 = 8.',
    },
  ],
}

export const MODULES: LessonData = {
  title: 'Sensors are just numbers',
  slides: [
    {
      title: 'Sensors feel the world',
      text: 'A sensor turns something in the world, like heat, distance or movement, into a voltage. The board measures the voltage and gets a number.',
      scene: 'sensorNumber',
    },
    {
      title: 'Three pins: VCC, GND, OUT',
      text: 'Most sensor modules have three pins. VCC and GND give it power (5V and GND on an Uno). OUT sends the reading to a board pin.',
      scene: 'sensorNumber',
    },
    {
      title: 'Analog or digital sensors',
      text: 'Some sensors give any amount (temperature, distance): read them on an analog pin. Others just say yes or no (motion, a loud clap): read them as HIGH or LOW.',
      scene: 'analogDigital',
    },
    {
      title: 'Then you decide',
      text: 'Once you have a number, your code decides: if it is hotter than 30 degrees, sound the alarm! That is how every smart gadget works.',
      scene: 'smartHome',
    },
  ],
  quiz: [
    {
      question: 'Which pins give a sensor module its power?',
      options: ['OUT and A0', 'VCC and GND', 'SDA and SCL'],
      answer: 1,
      explain: 'VCC goes to 5V (or 3.3V) and GND to GND.',
    },
    {
      question: 'A motion sensor says only yes or no. Which kind of sensor is it?',
      options: ['digital', 'analog'],
      answer: 0,
      explain: 'Only two answers (HIGH or LOW) means digital.',
    },
  ],
}

export const RELAYS: LessonData = {
  title: 'Relays: big things, safely',
  slides: [
    {
      title: 'A switch moved by a magnet',
      text: 'A relay has a tiny electromagnet inside. When the board sends a signal, the magnet pulls a metal switch closed. Click!',
      scene: 'relay',
    },
    {
      title: 'Two separate circuits',
      text: 'The board controls the magnet side. The switch side is a different circuit with its own battery, for a pump, a motor or a lamp.',
      scene: 'relay',
      deeper:
        'The two sides are not connected by wires at all, only by magnetism. That keeps the small board safe from the big circuit. In real houses, relays switch mains electricity: only grown-up electricians should ever touch that!',
    },
    {
      title: 'COM and NO',
      text: 'The switch side has two screws: COM (common) and NO (normally open). They only connect when the relay is ON.',
      scene: 'relay',
    },
  ],
  quiz: [
    {
      question: 'What closes the switch inside a relay?',
      options: ['A tiny magnet', 'A spring only', 'Water'],
      answer: 0,
      explain: 'An electromagnet pulls the switch closed when the relay is switched ON.',
    },
  ],
}

export const PROJECTS: LessonData = {
  title: 'How inventors build projects',
  slides: [
    {
      title: 'Sense, think, act',
      text: 'Every smart machine does three things: it senses the world, thinks with code, and acts with outputs like lights, motors and sounds.',
      scene: 'robot',
    },
    {
      title: 'One piece at a time',
      text: 'Big projects are just small circuits joined together. Build one part, test it, then add the next. If something breaks, you know where to look!',
      scene: 'smartHome',
    },
    {
      title: 'Share the ground',
      text: 'When a battery and a board work together, join the battery minus to the board GND. Then they share the same "zero", and signals make sense to both.',
      scene: 'transistor',
    },
    MAGNET_MOMENTS.regen,
  ],
  quiz: [
    {
      question: 'What are the three things every smart machine does?',
      options: ['Sense, think, act', 'Eat, sleep, play', 'Red, green, blue'],
      answer: 0,
      explain: 'Sensors sense, code thinks, outputs act.',
    },
  ],
}

export const ESP32: LessonData = {
  title: 'Meet the ESP32',
  slides: [
    {
      title: 'An Arduino with radio',
      text: 'The ESP32 is a microcontroller like the Arduino, but it has WiFi and Bluetooth built in. It can talk to phones and the internet!',
      scene: 'esp32',
    },
    {
      title: '3.3 volts, not 5',
      text: 'The ESP32 pins give 3.3 volts. Power sensors from its 3V3 pin. Its analog pins (32 to 35) give numbers from 0 to 4095.',
      scene: 'esp32',
      deeper: 'Never put 5 volts into an ESP32 pin: it can damage it. Many sensors happily work at 3.3 V.',
    },
    {
      title: 'WiFi and Bluetooth',
      text: 'WiFi reaches across the house and to the internet. Bluetooth talks directly to a phone close by, which is great for controlling robots.',
      scene: 'wifi',
    },
    {
      title: 'The Internet of Things',
      text: 'When everyday things like plants, lights and doorbells talk to the internet, we call it the Internet of Things, or IoT. You are about to build some!',
      scene: 'cloud',
    },
    MAGNET_MOMENTS.wave,
  ],
  quiz: [
    {
      question: 'What can an ESP32 do that an Arduino Uno cannot?',
      options: ['Blink an LED', 'Use WiFi and Bluetooth', 'Read a button'],
      answer: 1,
      explain: 'The ESP32 has WiFi and Bluetooth radios built in.',
    },
    {
      question: 'How many volts does an ESP32 pin give?',
      options: ['3.3 V', '5 V', '9 V'],
      answer: 0,
      explain: 'ESP32 pins work at 3.3 volts.',
    },
  ],
}
