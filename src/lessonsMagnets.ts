import type { LessonData, Slide } from './missions'

// ======================================================================
// 🧲 Magnets: three lessons in Chapter 2, and a small "Magnet moment" slide in one lesson of every chapter.
// Scenes: components/MagnetScenes.tsx and components/MagnetMoments.tsx. Teaching sessions: teach/others.ts.
// ======================================================================

export const MAGNETS: LessonData = {
  title: 'What is a magnetic field?',
  slides: [
    {
      title: 'What sticks to a magnet?',
      text: 'A magnet pulls some things and ignores others. Let’s test five things and find out which ones it likes.',
      scene: 'magStick',
      action: {
        prompt: 'Find the two things that stick to the magnet.',
        hint: 'Look for things made of iron or steel. Tap the paper clip and the bolt.',
        done: 'Iron and steel stick! Gold is a metal too, but it does not stick. Plastic and wood don’t either.',
      },
      deeper: 'Iron, nickel and cobalt are the common magnetic metals. Steel is mostly iron. Copper, gold and aluminium are metals, but an ordinary magnet does not pull them.',
    },
    {
      title: 'The invisible field',
      text: 'Around every magnet is a space where it can push and pull. That is its magnetic field. We can’t see it, but small compasses can feel it! The lines show the way the needles point: out of the north pole, round, and into the south pole.',
      scene: 'magField',
      action: {
        prompt: 'Drag the magnet around and watch the compasses.',
        hint: 'Put your finger on the red and blue magnet and move it. Or tap "Turn the magnet".',
        done: 'Every needle turned to follow the field. The field moves along with its magnet!',
      },
      deeper: 'The lines are a drawing tool, not real threads. Where they are close together the field is strong, so it is strongest at the two ends. Inside the magnet the lines go on from south to north, so every line is a closed loop.',
    },
    {
      title: 'Pull or push?',
      text: 'Every magnet has a north pole, N, and a south pole, S. An N and an S pull each other. Look how the lines join the two magnets together!',
      scene: 'magPoles',
      action: {
        prompt: 'Turn the right magnet round. What happens?',
        hint: 'Tap the button under the picture.',
        done: 'Now two N poles meet, and they push apart! The lines bend away from each other. Same poles push, different poles pull.',
      },
      formula: 'N + S pull · N + N push · S + S push',
      deeper: 'Cut a magnet in half and you do not get one N and one S. You get two smaller magnets, each with both poles!',
    },
    {
      title: 'The field spreads out',
      text: 'Close to a magnet the field is strong. Further away it spreads out and gets weak very quickly.',
      scene: 'magDistance',
      action: {
        prompt: 'Bring the magnet closer until the paper clip jumps.',
        hint: 'Drag the slider slowly to the left.',
        done: 'Snap! Did you see the pull bar? It was tiny for a long time, then it grew very fast.',
      },
      deeper: 'A few magnet lengths away, going twice as far makes the field about 8 times weaker (2 × 2 × 2). That is why a fridge magnet does nothing from across the room.',
    },
    {
      title: 'We live on a magnet',
      text: 'The Earth is a giant magnet! Its field reaches far into space. A compass needle is a small magnet that turns to follow it, so it shows us north.',
      scene: 'magEarth',
      deeper: 'Electric currents in the liquid iron deep inside the Earth make the field. The needle’s N end is pulled towards an S pole, so the Earth’s magnetic S pole is up near the North Pole! It moves a little every year.',
    },
  ],
  quiz: [
    {
      question: 'What is a magnetic field?',
      options: ['The space around a magnet where it pushes and pulls', 'A field where magnets grow', 'The paint on a magnet'],
      answer: 0,
      explain: 'It is all around the magnet. We can’t see it, but a compass can feel it.',
    },
    {
      question: 'You bring two north poles together. What happens?',
      options: ['They pull together', 'They push apart', 'Nothing'],
      answer: 1,
      explain: 'Same poles push apart. Different poles pull together.',
    },
    {
      question: 'Where is the field of a magnet strongest?',
      options: ['Far away from it', 'Close to its two ends', 'It is the same everywhere'],
      answer: 1,
      explain: 'The lines are closest together at the poles, so the field is strongest there.',
    },
  ],
}

export const ELECTROMAGNETS: LessonData = {
  title: 'Make a magnet with electricity',
  slides: [
    {
      title: 'A wire can move a compass',
      text: 'In 1820 Hans Christian Ørsted switched on a current near a compass, and the needle moved! Electricity and magnetism belong together.',
      scene: 'magWire',
      action: {
        prompt: 'Switch on the current and watch the needle.',
        hint: 'Tap the button under the picture.',
        done: 'The needle turned! A wire with current has a magnetic field around it. No current, no field.',
      },
      deeper: 'The field goes round the wire in circles. Point your right thumb the way the current flows, from + to −: your curled fingers show the way the field goes round.',
    },
    {
      title: 'Wind it into a coil',
      text: 'One wire makes only a weak field. Wind the wire round and round, and the fields of all the turns add up. A coil has a north and a south pole, just like a bar magnet!',
      scene: 'magCoil',
      action: {
        prompt: 'Switch on the coil, then swap the battery round.',
        hint: 'First tap "Switch on". Then tap "Swap the battery round".',
        done: 'The current goes the other way, so N and S change places. You can’t do that with a fridge magnet!',
      },
    },
    {
      title: 'Build a strong one',
      text: 'Put an iron bolt inside the coil and it gets much stronger. This is an electromagnet. More turns and more current make it stronger still. And it has a secret power: you can switch it off!',
      scene: 'magCrane',
      action: {
        prompt: 'Lift 8 or more paper clips, then switch off to drop them.',
        hint: 'Switch on. Then drag both sliders to the right until you lift 8. Then switch off.',
        done: 'You built a crane! More turns and more batteries lift more, and with the current off everything falls.',
      },
      formula: 'more turns × more current = stronger magnet',
      deeper: 'The iron has millions of tiny magnetic areas that normally point in all directions. The coil’s field lines them up, and they add their own field. Soft iron forgets this again when the current stops.',
    },
    {
      title: 'Electromagnets around you',
      text: 'Scrapyard cranes, loudspeakers, door locks and headphones all use electromagnets. Here a coil jumps back and forth next to a magnet, pushes the air, and makes sound.',
      scene: 'magSpeaker',
    },
  ],
  quiz: [
    {
      question: 'What makes an electromagnet stronger?',
      options: ['Fewer turns of wire', 'More turns and more current', 'A longer battery'],
      answer: 1,
      explain: 'The field of every turn adds up, and more current makes each one stronger.',
    },
    {
      question: 'What can an electromagnet do that a fridge magnet can’t?',
      options: ['Pull iron', 'Switch off', 'Have a north pole'],
      answer: 1,
      explain: 'No current, no field. That is how a crane lets go of a car.',
    },
    {
      question: 'You swap the battery round. What happens to the coil’s poles?',
      options: ['N and S change places', 'They disappear', 'Nothing'],
      answer: 0,
      explain: 'The current goes the other way, so the field turns round too.',
    },
  ],
}

export const GENERATORS: LessonData = {
  title: 'Motor and generator',
  slides: [
    {
      title: 'Inside your motor',
      text: 'You built a fan with a motor. Now look inside: a coil between two magnets. With current, the coil becomes a magnet too. Its N is pulled to the S magnet and pushed by the N magnet, so it turns.',
      scene: 'magMotor',
      action: {
        prompt: 'Give the motor some volts, then swap the wires.',
        hint: 'Drag the battery slider to the right. Then tap "Swap the wires".',
        done: 'It spins the other way! And look closely: the coil’s N and S change places every half turn. That keeps it going.',
      },
      deeper: 'After half a turn the coil would stop, with N next to S. Just then, two sliding contacts (brushes) on a split ring swap the current round, so the push goes on. The split ring is called a commutator.',
    },
    {
      title: 'Now do it backwards',
      text: 'A motor turns electricity into movement. What if we do the moving ourselves? When a magnet moves near a coil, it pushes the electrons in the wire. Movement becomes electricity! This is a generator.',
      scene: 'magGenerator',
      action: {
        prompt: 'Push the handle again and again until the bulb is bright.',
        hint: 'Tap the button quickly, many times.',
        done: 'You made electricity! The faster the magnet turns, the brighter the bulb. When it stops, the light goes out.',
      },
      deeper: 'Michael Faraday discovered this in 1831. Only a changing field works: a magnet lying still in a coil makes nothing. The needle in the picture swings between + and −, because the push changes direction every half turn. That is alternating current, AC, like in a wall socket.',
    },
    {
      title: 'Power for a whole town',
      text: 'Wind turbines, water dams and most power stations do the same thing, only bigger. Wind, water or steam turns the magnets, and the coils send electricity to our homes.',
      scene: 'magWind',
      action: {
        prompt: 'Turn up the wind until all five houses have light.',
        hint: 'Drag the wind slider all the way to the right.',
        done: 'All the lights are on! Solar panels are different: they make electricity from light, with no magnets and nothing turning.',
      },
    },
    {
      title: 'One machine, two jobs',
      text: 'Motor and generator have the same parts: magnets and coils. Put electricity in and you get movement. Put movement in and you get electricity.',
      scene: 'magMotor',
      formula: 'motor: ⚡ → 🌀   generator: 🌀 → ⚡',
      deeper: 'A generator is not free energy. With a lamp connected, the handle is harder to turn, because your muscles pay for the light.',
    },
  ],
  quiz: [
    {
      question: 'What does a generator do?',
      options: ['Turns electricity into movement', 'Turns movement into electricity', 'Stores electricity'],
      answer: 1,
      explain: 'You move the magnet, and the coil gives electricity. A motor does the opposite.',
    },
    {
      question: 'A magnet lies still inside a coil. How much electricity does it make?',
      options: ['None', 'A little', 'A lot'],
      answer: 0,
      explain: 'The field must change. If nothing moves, the electrons get no push.',
    },
    {
      question: 'What is inside both a motor and a generator?',
      options: ['Magnets and coils', 'A battery', 'A light bulb'],
      answer: 0,
      explain: 'The same parts do both jobs.',
    },
  ],
}

// ---------- 🧲 Magnet moments: one slide in every chapter ----------

export const MAGNET_MOMENTS = {
  // Chapter 1, in "Voltage & current"
  wire: {
    title: '🧲 Magnet moment: the hidden helper',
    text: 'Here is a secret: a wire with current acts like a weak magnet! A compass under the wire can feel it.',
    scene: 'magWire',
    action: {
      prompt: 'Switch on the current and watch the compass.',
      hint: 'Tap the button under the picture.',
      done: 'The needle moved! Electricity makes magnetism. Motors and speakers work because of this, and you will learn how in Chapter 2.',
    },
  },
  // Chapter 2, in "Buttons vs switches"
  speaker: {
    title: '🧲 Magnet moment: how to make a beep',
    text: 'Look inside a small speaker: a coil of wire sits next to a magnet. Electricity goes back and forth in the coil, so the magnet pulls and pushes it. The cone shakes the air, and we hear a sound.',
    scene: 'magSpeaker',
    deeper: 'Many small buzzers work this way. Others have a thin crystal disc that bends when it gets a voltage. Those are called piezo buzzers, and they have no magnet.',
  },
  // Chapter 3, in "Serial: the board talks back"
  bike: {
    title: '🧲 Magnet moment: how fast is my bike?',
    text: 'A magnet on the wheel passes a magnet switch once every turn. The code counts the turns. If one turn is 2 metres, then distance is turns times 2. The time between two turns gives the speed!',
    scene: 'magBike',
    formula: 'distance = turns * 2;',
    deeper: 'One turn in 0.8 seconds is 2 ÷ 0.8 = 2.5 metres a second. Times 3.6 gives 9 kilometres an hour.',
  },
  // Chapter 4, in "Code blocks"
  crane: {
    title: '🧲 Magnet moment: a crane run by code',
    text: 'An electromagnet can be switched, so code can control it. Pin 8 tells a transistor when to let the strong current through. HIGH picks up, LOW lets go.',
    scene: 'magCodeCrane',
    action: {
      prompt: 'Pick up the car with HIGH, then put it down with LOW.',
      hint: 'Tap digitalWrite(8, HIGH); first, then digitalWrite(8, LOW);',
      done: 'Two lines of code moved a car! Real scrapyard cranes switch their magnets in the same way.',
    },
  },
  // Chapter 5, in "The servo motor"
  servo: {
    title: '🧲 Magnet moment: inside the servo',
    text: 'The small motor in a servo turns because of magnets and a coil. It is fast but weak. The gears make it slow and strong, so it can lift an arm.',
    scene: 'magServo',
  },
  // Chapter 6, in "The magnet switch"
  reed: {
    title: '🧲 Magnet moment: look in the glass tube',
    text: 'The two strips are made of iron and nickel. In a magnetic field each strip becomes a small magnet, and the two ends pull each other.',
    scene: 'magReed',
    action: {
      prompt: 'Move the magnet near the glass tube until the strips touch.',
      hint: 'Drag the slider to the left.',
      done: 'Click! The strips touched and the circuit closed. The magnet never touched them.',
    },
  },
  // Chapter 7, in "How inventors build projects"
  regen: {
    title: '🧲 Magnet moment: charge while you brake',
    text: 'An electric car uses one machine for two jobs. Driving: it is a motor and uses the battery. Braking: the wheels turn it, so it is a generator and charges the battery. Engineers love parts that do two jobs!',
    scene: 'magRegen',
    action: {
      prompt: 'Drive until you are fast, then brake. Watch the battery.',
      hint: 'Tap Drive, wait a moment, then tap Brake.',
      done: 'The battery went up while you braked! Only a part of the energy comes back, so the car still needs charging.',
    },
  },
  // Chapter 8, in "Meet the ESP32"
  wave: {
    title: '🧲 Magnet moment: what is a radio wave?',
    text: 'WiFi has no wire, so what travels? A changing electric field makes a magnetic field, and a changing magnetic field makes an electric field. Together they fly through the air as a radio wave.',
    scene: 'magWave',
    deeper: 'Light is the same kind of wave, only much faster vibrations. Both travel 300,000 kilometres in one second. WiFi waves vibrate 2.4 billion times a second, and one wave is about 12 centimetres long.',
  },
} satisfies Record<string, Slide>
