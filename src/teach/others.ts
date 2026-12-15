import type { Experiment, SessionText } from './types'

// ======================================================================
// Teaching sessions for every chapter except 3 (that one is in coding.ts).
// From Chapter 4 on, the player adds a live-coding page by itself: the mission's program as real code.
// ======================================================================

type Short = [
  title: string,
  steps: string[],
  hook: string,
  ideas: [title: string, text: string][],
  high: [emoji: string, title: string, text: string],
  asks: [q: string, a: string][],
  experiment?: Experiment,
]

const make = ([title, steps, hook, ideas, high, asks, experiment]: Short): SessionText => ({
  title,
  steps,
  hook,
  ideas: ideas.map(([t, text]) => ({ title: t, text })),
  high: { emoji: high[0], title: high[1], text: high[2] },
  asks: asks.map(([q, a]) => ({ q, a })),
  experiment,
})

// ---------- Chapter 1: Electricity basics ----------

const CHAPTER1: Short[] = [
  [
    'The electric loop',
    ['glow', 'learn-voltage-current'],
    'Why does a torch stop when you take out just one battery? Every other part is still there!',
    [
      ['Voltage is the push', 'Voltage pushes the electric charge, like pressure pushes water in a pipe. A small battery gives 1.5 volts. A wall socket gives 230 volts in many countries: dangerous!'],
      ['Conductors and insulators', 'Copper and other metals let current pass. Plastic, glass and dry wood do not. That is why wires are copper inside and plastic outside.'],
    ],
    ['🛰️', 'A power station in space', 'The International Space Station makes its own electricity. Its huge solar wings turn sunlight into power, and batteries take over when the station flies through Earth’s shadow, about 16 times a day. Every light and every laptop on board is part of a closed loop, just like your bulb.'],
    [
      ['What happens to the current if the loop is open?', 'It stops everywhere in the loop at once.'],
      ['Why is wire covered in plastic?', 'Plastic is an insulator. It keeps the current inside and protects us.'],
    ],
  ],
  [
    'Resistors protect',
    ['protect', 'learn-resistors'],
    'A garden hose can fill a bucket, but a fire hose would knock the bucket over. How do we give an LED just enough current?',
    [
      ['Ohm: the unit of resistance', 'Resistance is measured in ohms. More ohms let less current through. It is named after Georg Ohm, a school teacher!'],
      ['The colour rings', 'The rings on a resistor are a code for its value. Orange, orange, brown means 330 ohms.'],
      ['Electricity becomes heat', 'A resistor turns some electric energy into heat. A toaster and a hair dryer use this on purpose.'],
    ],
    ['🔭', 'Keeping a Mars rover warm', 'Nights on Mars can be colder than minus 70 degrees. Rovers use electric heaters, which are resistors made to get warm, so the motors can move in the morning. Too little current and the parts freeze. Too much and energy is wasted. The engineers calculate it with the same formula you use.'],
    [
      ['What does a bigger resistor do to the LED?', 'Less current flows, so the LED is dimmer.'],
      ['Name a machine that uses resistance to make heat.', 'A toaster, a kettle, an iron or a hair dryer.'],
    ],
  ],
  [
    'Series and parallel',
    ['learn-series-parallel', 'series', 'parallel'],
    'One light in an old Christmas chain breaks, and the whole chain goes dark. But when your kitchen lamp breaks, the bathroom lamp still works. Why?',
    [
      ['Series: one path', 'In series all parts share one path. The same current goes through each one, and they share the voltage.'],
      ['Parallel: many paths', 'In parallel every part has its own path and gets the full voltage. Houses are wired like this.'],
      ['Fuses', 'More parts in parallel need more current. A fuse or circuit breaker opens the loop before the wires get too hot.'],
    ],
    ['✈️', 'Nothing may stop a plane', 'A passenger jet has several generators that feed separate electrical networks. If one fails, the others keep the important instruments working. Spacecraft do this too. Engineers call it redundancy: there is always a second path.'],
    [
      ['Are the sockets in your home in series or parallel?', 'In parallel, so every device gets the full voltage and works alone.'],
      ['Why do planes have more than one generator?', 'If one stops, another takes over. That is redundancy.'],
    ],
  ],
  [
    'Ohm’s law',
    ['ohm'],
    'Can you know how bright a light will be before you build it? Engineers can. They use one short formula.',
    [
      ['The formula', 'Voltage equals current times resistance: V = I × R. If you know two of them, you can calculate the third.'],
      ['Power', 'Power is voltage times current, measured in watts. It tells how much energy is used each second. An LED lamp of 9 watts can replace an old 60-watt bulb.'],
    ],
    ['🚄', 'Power across a country', 'Electricity travels hundreds of kilometres at 400,000 volts or more. Why so high? For the same power, a higher voltage needs less current, and less current means less energy lost as heat in the wires. Ohm’s law decides how whole countries build their power lines.'],
    [
      ['9 volts and 450 ohms: how much current flows?', '9 ÷ 450 = 0.02 amps, which is 20 milliamps.'],
      ['Why do long power lines use a very high voltage?', 'Less current is needed, so less energy is lost as heat.'],
    ],
  ],
  [
    'Switches and logic',
    ['learn-switches', 'switch', 'lock'],
    'A bank safe opens only if two people turn their keys together. Can you build that rule with nothing but switches?',
    [
      ['Switches in series: AND', 'Two switches in series: the light is on only if A and B are closed. That is an AND.'],
      ['Switches in parallel: OR', 'Two switches in parallel: the light is on if A or B is closed. That is an OR.'],
      ['Transistors are switches', 'Inside a chip, tiny transistors work as switches, with no moving parts. A modern phone chip has billions.'],
    ],
    ['🌕', 'The computer that flew to the Moon', 'The Apollo Guidance Computer helped astronauts land on the Moon in 1969. It was built from about 5,600 simple logic gates. They did the same thing as your switches, only faster: combine yes and no. With these small decisions it guided a spacecraft over 380,000 kilometres.'],
    [
      ['Two switches in series: is that AND or OR?', 'AND. Both must be closed.'],
      ['A car’s inside light comes on if any door is open. AND or OR?', 'OR.'],
    ],
  ],
  [
    'Finding faults with a meter',
    ['learn-meter', 'detective'],
    'A doctor uses a thermometer. What does an engineer use when a circuit is sick?',
    [
      ['Measure, do not guess', 'A voltmeter compares two points. If there is voltage before a part but none after it, the fault is close.'],
      ['Divide and search', 'Test in the middle first. Then you know which half has the fault. Programmers use the same trick to find bugs.'],
    ],
    ['🛠️', 'Repairing Apollo 13', 'In 1970 an oxygen tank exploded on the way to the Moon. The astronauts read voltages and currents from their instruments and told the team on Earth. The engineers calculated how to switch the spacecraft off and on again with the little battery power that was left. All three astronauts came home safely.'],
    [
      ['Where do you put the two probes to measure a battery?', 'One on + and one on −.'],
      ['Why should you test in the middle first?', 'One test removes half of the circuit from the search.'],
    ],
  ],
  [
    'Knobs and voltage dividers',
    ['learn-pots', 'dimmer'],
    'Turn a volume knob. What is moving inside, and how does that change the sound?',
    [
      ['Variable resistor', 'A contact slides along a track. A longer track means more resistance.'],
      ['Dividing the voltage', 'Two resistors in a line share the voltage. The bigger one takes the bigger share. The middle point gives a voltage we can choose.'],
    ],
    ['🦾', 'How a robot knows where its arm is', 'Many robot joints have a position sensor, and the simplest one is a potentiometer. When the arm turns, the voltage changes, and the computer calculates the angle. The same idea is used in joysticks and in many car pedals. Safety pedals have two sensors, and the computer compares them.'],
    [
      ['Two equal resistors on 9 volts: what is the voltage in the middle?', '4.5 volts, half of it.'],
      ['Why does a car’s pedal have two sensors?', 'If one is wrong, the computer notices, because the two do not agree.'],
    ],
  ],
  [
    'Sensors that feel light',
    ['learn-sensors', 'lightmeter'],
    'Your phone screen gets brighter in the sun without asking you. How does it know?',
    [
      ['Light changes resistance', 'A light sensor has high resistance in the dark and low resistance in bright light.'],
      ['Light we cannot see', 'Infrared and ultraviolet are light too. Our eyes cannot see them, but sensors can.'],
    ],
    ['🔭', 'Seeing the first galaxies', 'The James Webb Space Telescope collects infrared light, which is also heat. Its sensors are so sensitive that they work at about minus 230 degrees or colder, otherwise their own warmth would blind them. Some of the light it catches travelled for more than 13 billion years.'],
    [
      ['What happens to the resistance when it gets dark?', 'It goes up.'],
      ['Why must Webb’s sensors be so cold?', 'Warm things shine in infrared, so the telescope would see its own heat.'],
    ],
  ],
  [
    'Grand challenge: plan a big circuit',
    ['rainbow'],
    'Many lights, one battery, and every light with its own protection. Where do you start?',
    [
      ['Draw first', 'Engineers draw a circuit diagram before they build. Each part has a symbol that people understand all over the world.'],
      ['Add up the current', 'In parallel the currents add up. Five LEDs with 20 milliamps each need 100 milliamps from the battery.'],
    ],
    ['🏟️', 'Screens as big as a building', 'A giant stadium screen is made of millions of small red, green and blue LEDs. Engineers calculate the current for each row and spread the power over many supplies. You do the same today, only with fewer lights.'],
    [
      ['Four LEDs in parallel take 15 milliamps each. What is the total?', '60 milliamps.'],
      ['Why does every LED get its own resistor?', 'So each one has the right current, even if another LED changes.'],
    ],
  ],
]

// ---------- Chapter 2: More parts ----------

const CHAPTER2: Short[] = [
  [
    'Buttons and buzzers',
    ['learn-buttons', 'doorbell'],
    'A light switch stays where you put it. A doorbell does not. What if it did?',
    [
      ['Momentary contact', 'A push button works only while you press. Keyboards, lifts and game controllers use them.'],
      ['Sound is vibration', 'A buzzer moves back and forth very fast and pushes the air. 440 times a second is the note A.'],
    ],
    ['👩‍🚀', 'Alarms for astronauts', 'On the International Space Station different alarm sounds mean different dangers, such as fire, losing air, or poisonous gas. The crew knows what to do from the sound alone, even half asleep. The important buttons have covers, so that a floating elbow cannot press them.'],
    [
      ['Why does a keyboard use push buttons and not switches?', 'A letter should stop when we let go.'],
      ['Why do different dangers have different sounds?', 'So people can react at once, without reading anything.'],
    ],
  ],
  [
    'Magnets and their fields',
    ['learn-magnets'],
    'Hold a magnet under a table and a paper clip moves on top of it. Nothing touches the clip. What is reaching through the wood?',
    [
      ['A field is a map', 'A weather map shows the wind at every place. A field does the same for a push or a pull. At every point around a magnet it has a strength and a direction. Gravity is a field too.'],
      ['Tiny magnets inside', 'Iron is full of tiny magnetic areas called domains. Normally they point in all directions and cancel out. When a magnet comes near, they line up, and the iron becomes a magnet too.'],
      ['Losing the magnetism', 'Heat or hard knocks can mix up the domains again. Iron loses its magnetism above about 770 degrees.'],
    ],
    ['🌍', 'A shield around our planet', 'The Sun blows a stream of charged particles into space. The Earth’s magnetic field turns most of them away and protects our air and our satellites. Some particles follow the field lines down near the poles and make the sky glow green and red. These are the northern and southern lights.'],
    [
      ['Where on a bar magnet do most paper clips stick, and why?', 'At the two ends, because the field is strongest at the poles.'],
      ['Field lines come out of one pole and go into the other. Which is which?', 'Out of the north pole, into the south pole.'],
      ['You have two iron bars. They look the same, but only one is a magnet. How do you find out with a third bar that is a magnet?', 'Try both ends. Only a real magnet is pushed away. Plain iron is always pulled.'],
    ],
    {
      title: '🧪 Try it: see the field',
      need: ['a bar magnet', 'a sheet of white paper', 'iron filings in a closed clear box or bag', 'a small compass'],
      steps: [
        'Put the magnet on the table and lay the paper on top of it.',
        'Put the closed box of iron filings on the paper, over the magnet. Tap it gently.',
        'Look at the pattern. Where are the filings closest together?',
        'Take the filings away. Move the compass slowly around the magnet and draw an arrow for the needle at ten places.',
      ],
      see: 'The filings make curved lines from one end to the other, and they crowd together at the poles. The compass arrows follow the same curves.',
      safe: 'Keep the filings closed in their box: they must not get into eyes or mouths. Never swallow magnets. If someone does, go to a doctor at once. Keep magnets away from bank cards and from people with a pacemaker.',
    },
  ],
  [
    'Electromagnets',
    ['learn-electromagnets'],
    'A crane in a scrapyard lifts a whole car with a magnet. But how does it let go?',
    [
      ['A discovery in a lecture', 'In 1820 the teacher Hans Christian Ørsted noticed a compass needle move when he switched on a current. Until then, people thought that electricity and magnetism had nothing to do with each other.'],
      ['Strong, but hungry', 'More current makes a stronger magnet, but the wire gets hot. Engineers must choose: more turns, thicker wire, or cooling.'],
      ['Magnets that listen', 'A loudspeaker turns a changing current into movement and sound. A microphone can do it backwards: sound moves a coil near a magnet, and the coil makes a small voltage.'],
    ],
    ['🏥', 'Looking inside the body', 'An MRI scanner takes pictures inside the body without cutting and without X-rays. Its electromagnet is often 1.5 tesla strong, about 30,000 times stronger than the Earth’s field. The coils are cooled with liquid helium to about minus 269 degrees. At this temperature the wire has no resistance at all, so a huge current flows without making heat.'],
    [
      ['Name two ways to make an electromagnet stronger.', 'More turns of wire and more current. An iron core helps a lot too.'],
      ['Why does a scrapyard use an electromagnet and not a normal magnet?', 'It can be switched off, so the crane can drop the car.'],
      ['Why must nobody bring a metal chair near an MRI scanner?', 'The magnet is so strong that steel things fly towards it.'],
    ],
    {
      title: '🧪 Try it: build an electromagnet',
      need: ['a big iron nail or bolt', 'about 1.5 metres of thin insulated copper wire', 'one AA battery (alkaline)', 'steel paper clips', 'tape'],
      steps: [
        'Leave 10 centimetres of wire free. Wind 20 turns tightly round the nail, all in the same direction.',
        'Hold the two bare wire ends on the battery and touch the paper clips with the nail. Count how many it lifts. Then let go of the battery.',
        'Wind 20 more turns in the same direction. Test again and count.',
        'Make a table on the board: 20 turns, 40 turns, number of clips.',
      ],
      see: 'More turns usually lift more clips. Without the battery most of them fall. One or two may stay, because the nail has kept a little magnetism.',
      safe: 'The wire and battery get hot! Connect them for 5 seconds at most, then take the wire off. Use only one AA alkaline battery: never a rechargeable or lithium battery, and never a wall socket.',
    },
  ],
  [
    'Motors',
    ['learn-sensor-motor', 'fan'],
    'Electricity cannot be seen, yet it moves trains of many hundred tonnes. How?',
    [
      ['Magnets that switch on and off', 'A wire with current becomes a magnet. In a motor, magnets pull and push each other, and the shaft turns.'],
      ['Backwards too', 'Swap the plus and minus wires and a DC motor turns the other way. Turn a motor by hand and it makes electricity: it is now a generator.'],
    ],
    ['🚁', 'Flying on another planet', 'In 2021 the small helicopter Ingenuity made the first powered flight on Mars. The air there is about 100 times thinner than ours, so its electric motors had to spin the blades at about 2,500 turns a minute, several times faster than a helicopter on Earth. It was planned for 5 flights and made 72.'],
    [
      ['How do you make a DC motor turn the other way?', 'Swap the plus and minus wires.'],
      ['Why did the blades on Mars have to spin so fast?', 'The air is very thin, so slow blades would not lift the helicopter.'],
    ],
  ],
  [
    'Motor and generator',
    ['learn-generators'],
    'Your bicycle lamp shines without a battery, but only while you ride. Who makes the electricity?',
    [
      ['Energy is changed, never made', 'A generator does not create energy. It changes movement into electricity. The movement comes from wind, water, steam or your legs.'],
      ['Change is the secret', 'A magnet lying still in a coil makes no voltage. Move it faster, use a stronger magnet or more turns, and the voltage grows.'],
      ['AC and DC', 'A battery always pushes in the same direction: that is direct current, DC. A spinning magnet makes a push that changes direction: alternating current, AC. In wall sockets it changes direction and back 50 or 60 times a second.'],
    ],
    ['🚄', 'The train that flies on magnets', 'Unroll a motor and lay it flat, and it pushes things along a line. That is how a maglev train moves. Magnets in the train and coils in the track lift it and pull it forward, so no wheels touch the ground at high speed. In 2015 a Japanese test train reached 603 kilometres an hour.'],
    [
      ['What is the difference between a motor and a generator?', 'A motor turns electricity into movement. A generator turns movement into electricity. The parts are the same.'],
      ['Why is a bicycle lamp with a dynamo brighter when you ride faster?', 'The magnet turns faster, so the coil makes more voltage.'],
      ['Which power source needs no magnets and nothing that turns?', 'Solar panels: they make electricity directly from light.'],
    ],
    {
      title: '🧪 Try it: a motor makes electricity',
      need: ['a small DC toy motor', 'a multimeter', 'two wires with clips', 'a piece of string or tape'],
      steps: [
        'Connect the two motor wires to the multimeter. Set it to DC volts, the 2 volt range.',
        'Turn the motor shaft slowly with your fingers. Read the number.',
        'Wind the string round the shaft and pull it, so the motor spins fast. Read the number again.',
        'Spin it the other way round. What changes?',
      ],
      see: 'Slow gives a small voltage and fast gives a bigger one. The other way round, the number gets a minus sign. Your motor is a generator!',
      safe: 'Nothing is connected to a battery or a wall socket in this experiment. Keep long hair and sleeves away from the spinning shaft.',
    },
  ],
  [
    'The transistor',
    ['learn-transistor', 'superswitch'],
    'You open a water tap with two fingers and control a strong stream. Can a tiny current control a big one?',
    [
      ['A small current controls a big one', 'A little current into the base opens the path from collector to emitter.'],
      ['Switch or amplifier', 'Fully on or off, a transistor is a switch. In between, it makes weak signals stronger, for example in a hearing aid.'],
    ],
    ['💻', 'The most-built thing in history', 'The transistor was invented in 1947. Today’s chips hold billions on an area the size of a fingernail. Chips for artificial intelligence have tens of billions. Every photo, every game and every space mission works with them.'],
    [
      ['What does the base of a transistor do?', 'A small current there switches the large current on.'],
      ['Name two jobs of a transistor.', 'Switching and amplifying.'],
    ],
  ],
  [
    'A light that thinks without a computer',
    ['learn-light-divider', 'streetlight'],
    'Street lights come on every evening. Does someone press a switch for the whole city?',
    [
      ['Sensor plus switch', 'The divider turns light into a voltage. The transistor reacts to this voltage. Together they decide without any code.'],
      ['Analog electronics', 'Before small computers existed, radios, televisions and even flight controls worked with analog circuits like this one.'],
    ],
    ['🛰️', 'Finding the Sun by itself', 'A satellite needs its solar panels to face the Sun. Simple sun sensors compare the light on two sides. If one side is brighter, the satellite turns. If the battery is low and the main computer has a problem, many satellites go into a safe mode: find the Sun first, then wait for help.'],
    [
      ['Which two parts make the voltage divider?', 'The light sensor and the resistor.'],
      ['Why is finding the Sun the first rule in safe mode?', 'Without sunlight the batteries run empty and the satellite is lost.'],
    ],
  ],
]

// ---------- Chapter 4: Arduino projects ----------

const CHAPTER4: Short[] = [
  [
    'From blocks to real code',
    ['learn-code', 'blink'],
    'Blocks and typed code can say the same thing. Which one do you think professional programmers use, and why?',
    [
      ['Two views of one program', 'Every block becomes one or more lines of code. Building with blocks shows you the structure. Typing gives you full control.'],
      ['Sequence, choice, repetition', 'All programs in the world are built from these three: do in order, decide, and repeat.'],
    ],
    ['👩‍🚀', 'Code from students on the Space Station', 'Two small computers called Astro Pi live on the International Space Station. Every year thousands of school students send them programs, and astronauts and teams on the ground run the code in space. They measure things like temperature, or calculate how fast the station flies.'],
    [
      ['Which three building blocks make every program?', 'Sequence, choice and repetition.'],
      ['Which code lines make one blink?', 'HIGH, delay, LOW, delay.'],
    ],
  ],
  [
    'Sequences: traffic lights and signals',
    ['traffic', 'sos'],
    'What would happen if all the traffic lights in a city went green at the same moment?',
    [
      ['State machine', 'A traffic light is always in one state: green, yellow or red. Rules say which state comes next. Engineers draw this as circles and arrows.'],
      ['Safe states', 'If a traffic light finds a fault, it goes to blinking yellow or all red. It never shows green in every direction.'],
    ],
    ['🚀', 'From launch to orbit, state by state', 'A rocket flight is a state machine too: engines start, lift-off, first stage separates, second stage burns, satellite released. The computer moves to the next state only when the rules are met. A wrong order would be a disaster, so engineers test every change of state thousands of times in simulations.'],
    [
      ['Name the states of a traffic light.', 'Red, yellow and green, plus a fault state such as blinking yellow.'],
      ['Why does a faulty light blink yellow and not green?', 'Yellow means be careful. That is the safe choice.'],
    ],
  ],
  [
    'Reacting to people',
    ['buttonlamp'],
    'How fast can you press a button after you see a light? Guess your time in milliseconds!',
    [
      ['Reaction time', 'People need about 200 to 300 milliseconds. The Arduino checks its button many thousand times in that time.'],
      ['Human and machine', 'A good machine answers at once, with a light, a sound or a movement. Then people know that their press was noticed.'],
    ],
    ['🏎️', 'Hundreds of decisions in one lap', 'A Formula 1 steering wheel has more than 20 buttons and knobs. The driver changes brakes and energy while driving at over 300 kilometres an hour. Every press is read by a computer, checked, and confirmed with a light or a beep, because there is no time to look twice.'],
    [
      ['Who is faster, you or the Arduino?', 'The Arduino, by many thousands of times.'],
      ['Why should a machine confirm a button press?', 'So the person knows it worked and does not press again.'],
    ],
  ],
  [
    'Analog and digital worlds',
    ['learn-analog', 'knob'],
    'Is a ramp digital or analog? And stairs?',
    [
      ['Steps and slopes', 'Digital is like stairs: fixed steps. Analog is like a ramp: every height is possible. The converter turns the ramp into very small stairs.'],
      ['More bits, smaller steps', '10 bits make 1,024 steps. 12 bits make 4,096. More steps mean finer measurements.'],
    ],
    ['🌊', 'Feeling a ripple in space', 'The LIGO detectors measure gravitational waves: tiny ripples in space made when black holes crash together. The change in length is thousands of times smaller than the centre of an atom. Very fine converters turn the light signals into numbers, and computers search the numbers for the wave.'],
    [
      ['How many steps does a 10-bit converter have?', '1,024, from 0 to 1023.'],
      ['Is a photo on your phone analog or digital?', 'Digital. It is made of numbers for each point.'],
    ],
  ],
  [
    'Brightness and automatic light',
    ['smoothdim', 'nightlight'],
    'How can a pin that knows only ON and OFF make a light half bright?',
    [
      ['Duty cycle', 'The part of the time a pin is on is called the duty cycle. 50 percent looks like half power.'],
      ['Closed loop', 'Measure, compare, correct, measure again. This closed loop is called feedback. Your body uses it to stay at about 37 degrees.'],
    ],
    ['🌱', 'Growing food without the Sun', 'Astronauts have grown lettuce, chillies and flowers on the International Space Station. There is no normal day: the Sun rises about 16 times in 24 hours. So computers control red, blue and green LEDs and make a perfect day for the plants. Indoor farms on Earth use the same technology.'],
    [
      ['What is a duty cycle of 25 percent?', 'The pin is on for a quarter of the time.'],
      ['Give an example of feedback at home.', 'A fridge or a heater that measures the temperature and switches itself.'],
    ],
  ],
]

// ---------- Chapter 5: Sensors & outputs ----------

const CHAPTER5: Short[] = [
  [
    'Variables and music',
    ['learn-variables', 'tune'],
    'A song is only numbers: which note, and how long. Can you play a melody with nothing but numbers?',
    [
      ['Pitch is frequency', 'More vibrations a second make a higher note. Double the frequency and you get the same note one octave higher.'],
      ['Data and program', 'The notes are data. The program plays them. Change the data and the same program plays another song.'],
    ],
    ['🎶', 'Listening to space', 'There is no air in space, so there is no sound. But scientists turn the data of telescopes and space probes into sound: brightness becomes pitch. It is called sonification. It helps blind astronomers to do research, and ears sometimes notice patterns that eyes miss.'],
    [
      ['What does tone(8, 440) do?', 'It makes 440 vibrations a second on pin 8: the note A.'],
      ['How do you play a note one octave higher?', 'Double its frequency.'],
    ],
  ],
  [
    'Temperature alarm',
    ['learn-modules', 'learn-sensor-temp', 'hotalarm'],
    'A thermometer tells you the temperature. Who decides that it is too hot?',
    [
      ['From voltage to degrees', 'Our sensor changes its voltage by 10 millivolts for each degree. The program calculates the temperature from that.'],
      ['Calibration', 'Two sensors are never exactly the same. Engineers compare them with a very accurate thermometer and correct the difference.'],
    ],
    ['👩‍🚀', 'A suit that keeps you alive', 'Outside the Space Station it can be about 120 degrees in the sunlight and minus 150 in the shadow. Under the spacesuit, astronauts wear clothing with about 90 metres of thin tubes filled with water. Sensors watch the temperature, and the astronaut adjusts the cooling.'],
    [
      ['Our sensor gives 0.75 volts at 25 degrees. What does it give at 30 degrees?', '5 × 0.01 more: 0.80 volts.'],
      ['What is calibration?', 'Comparing a sensor with an accurate one and correcting the difference.'],
    ],
  ],
  [
    'Measuring distance with sound',
    ['learn-sensor-distance', 'parking'],
    'A bat flies in complete darkness and catches a mosquito. How does it find it?',
    [
      ['Time becomes distance', 'Sound travels about 343 metres a second. The sensor measures the time until the echo returns. Distance is speed times time, divided by two.'],
      ['Why divide by two?', 'The sound goes there and back. We want only one way.'],
    ],
    ['🌕', 'Measuring the Moon with light', 'Apollo astronauts left mirrors on the Moon. Scientists still shoot laser light at them and measure how long it takes to return: about 2.5 seconds. So we know the distance to within a few centimetres or better, and we know that the Moon moves away from us by about 3.8 centimetres a year. Self-driving cars use the same idea: it is called lidar.'],
    [
      ['An echo needs 2 milliseconds. How far away is the wall?', '343 × 0.002 ÷ 2 = about 0.34 metres.'],
      ['Why does ultrasound not work in space?', 'Sound needs air or another material. Space is almost empty.'],
    ],
  ],
  [
    'Motion alarm',
    ['learn-sensor-pir', 'burglar'],
    'A lamp in a corridor comes on when you walk in. It has no camera. What does it see?',
    [
      ['Warm things shine', 'Every warm body sends out infrared light. The sensor notices when the warmth in front of it moves.'],
      ['False alarms', 'A cat or a warm wind can trigger it. Good alarm systems combine two different sensors.'],
    ],
    ['🔥', 'Finding people and fires from above', 'Satellites with infrared cameras find forest fires in the middle of the night. Rescue drones use heat cameras to find lost people in the dark or under trees. The sensor sees the warmth, and the computer decides whether it is a person, an animal or a warm stone.'],
    [
      ['What does a PIR sensor notice?', 'Moving warmth: infrared light that changes.'],
      ['How do you reduce false alarms?', 'Combine two kinds of sensor, or check twice.'],
    ],
  ],
  [
    'Servo motors and robot arms',
    ['learn-sensor-servo', 'wave'],
    'A normal motor only spins. How does a robot stop its hand at exactly the right place?',
    [
      ['A motor that checks itself', 'A servo has a motor, gears, a position sensor and a small controller. It turns until the angle is right.'],
      ['Degrees of freedom', 'Each joint adds one way to move. Your arm has seven, and many factory robots have six.'],
    ],
    ['🦾', 'An arm 17 metres long', 'Canadarm2 is a robot arm on the International Space Station. It is 17 metres long and has seven joints. It catches arriving cargo ships, moves astronauts and can even walk along the station, hand over hand. On Earth it could not lift its own weight. In space it can move huge loads.'],
    [
      ['Which part of a servo knows the angle?', 'The position sensor inside it.'],
      ['Why can Canadarm2 move such heavy things?', 'In orbit everything floats, so the arm does not have to hold the weight.'],
    ],
  ],
  [
    'Mixing colours with light',
    ['learn-sensor-rgb', 'moodlamp'],
    'Look at a white screen through a magnifying glass. You will not see any white. What do you see?',
    [
      ['Red, green and blue', 'Our eyes have three kinds of colour cells. With red, green and blue light we can make almost every colour we see.'],
      ['16 million colours', 'With 256 steps for each of the three, there are 256 × 256 × 256: more than 16 million colours.'],
    ],
    ['🌌', 'Reading the colours of stars', 'Astronomers split starlight into its colours. Every element, such as hydrogen or iron, leaves its own pattern of lines, like a fingerprint. So we know what stars are made of without visiting them. The Webb telescope even studies the air of planets that circle other stars.'],
    [
      ['Red and green light together make which colour?', 'Yellow.'],
      ['How do we know what a star is made of?', 'From the pattern of colours in its light.'],
    ],
  ],
  [
    'Showing information on a screen',
    ['learn-sensor-display', 'message'],
    'You have only 32 letters to tell someone something important. What do you write?',
    [
      ['Two wires for many devices', 'The screen uses a connection called I²C. Many devices share two wires, and each has its own address, like houses on a street.'],
      ['Design for people', 'Good displays show only what matters now, with large text and a clear unit.'],
    ],
    ['✈️', 'A cockpit that does not shout', 'In an older jet, pilots watched over a hundred dials. Today a few screens show only what is needed in that moment. If something goes wrong, the most important message comes first, with the list of steps to follow. Spacecraft like Crew Dragon are flown with touch screens.'],
    [
      ['What is an I²C address for?', 'It tells which device on the shared wires is meant.'],
      ['Why should a screen not show everything at once?', 'People would miss the important thing.'],
    ],
  ],
  [
    'Listening to sound',
    ['learn-sensor-sound', 'clap'],
    'How could a machine know the difference between a clap and a song?',
    [
      ['Loudness over time', 'A clap is loud and very short. Music goes on. The time pattern helps the program decide.'],
      ['Speech recognition', 'A voice assistant splits sound into small pieces and compares the frequencies with patterns it learned from many recordings.'],
    ],
    ['🚀', 'The first microphones on Mars', 'The Perseverance rover carries microphones. In 2021 we heard wind on Mars and the sound of the rover’s laser hitting rock. From the sound, scientists learn how hard the rock is. They also found that sound is slower on Mars, about 240 metres a second, because its air is thin, cold carbon dioxide.'],
    [
      ['How is a clap different from music for a program?', 'It is loud but very short.'],
      ['Why is sound slower on Mars?', 'Its air is different: cold carbon dioxide.'],
    ],
  ],
  [
    'Relays and watering plants',
    ['learn-relay', 'learn-sensor-soil', 'plant'],
    'Your Arduino gives 5 volts. A water pump needs much more. How do they work together safely?',
    [
      ['A switch moved by a magnet', 'In a relay a small current makes a magnet, and the magnet closes a separate, strong switch. The two circuits never touch.'],
      ['Saving water', 'Farming uses about 70 percent of the fresh water people take. Watering only where the soil is dry saves a lot.'],
    ],
    ['🌾', 'Farming from space', 'Satellites measure how wet the soil is over whole countries. Farmers combine this with sensors in the ground, and computers open only the valves that are needed. The same knowledge will help to grow food in a closed greenhouse on the Moon, where every drop of water must be used again.'],
    [
      ['Why do the two sides of a relay never touch?', 'To keep the high voltage away from the Arduino and from us.'],
      ['How does a soil sensor save water?', 'The pump runs only when the soil is dry.'],
    ],
  ],
]

// ---------- Chapter 6: Sensors in real life ----------

const CHAPTER6: Short[] = [
  [
    'Touch',
    ['learn-sensors-real', 'learn-sensor-touch', 'touchlamp'],
    'Your phone feels your finger, but not a pencil. What is special about a finger?',
    [
      ['Capacitance', 'Your body can hold a little electric charge. When your finger comes close, the sensor notices the change.'],
      ['No moving parts', 'A touch sensor never wears out and can sit behind glass, so it stays clean.'],
    ],
    ['🦾', 'Artificial skin', 'Researchers build electronic skin with many tiny touch sensors. A hand prosthesis can then feel how firmly it holds an egg. Some systems send the signal to the nerves, so the person feels the touch again.'],
    [
      ['Why does a pencil not work on a phone screen?', 'It does not change the electric field as a finger does.'],
      ['Why does a robot hand need touch?', 'To hold things firmly enough, but not break them.'],
    ],
  ],
  [
    'Fire',
    ['learn-sensor-flame', 'firealarm'],
    'You can smell smoke when you are awake. Who watches while you sleep?',
    [
      ['Light from a flame', 'A flame sends out infrared light. The sensor sees this light faster than heat can reach it.'],
      ['Three ways to find fire', 'Smoke, heat and light. Large buildings use more than one.'],
    ],
    ['👩‍🚀', 'A flame without gravity', 'In space, hot air does not rise, so a small flame becomes a blue ball. Smoke does not go up to the ceiling either. Because of that, the Space Station has fans that move the air past smoke detectors. Scientists also burn small samples in a safe box to learn how to protect spacecraft.'],
    [
      ['Which light does the flame sensor see?', 'Infrared light.'],
      ['Why does the Space Station need fans for its smoke detectors?', 'Smoke does not rise there, so the air must be moved.'],
    ],
  ],
  [
    'Rain',
    ['learn-sensor-rain', 'autowindow'],
    'Some cars switch on their wipers by themselves. How do they notice the first drop?',
    [
      ['Water conducts', 'Rain water with a little salt or dust in it conducts electricity. Drops connect the lines on the sensor.'],
      ['Car sensors use light', 'A car shines infrared light into the windscreen. Drops let some of it escape, and the sensor sees less.'],
    ],
    ['🌧️', 'Measuring rain from orbit', 'The Global Precipitation Measurement satellites send radar down into the clouds and measure rain and snow almost everywhere on Earth, even over the oceans. This helps to warn people about storms and floods.'],
    [
      ['Why do raindrops connect the sensor’s lines?', 'Rain water conducts a little.'],
      ['Why measure rain from space?', 'There are few rain gauges on oceans and mountains. Satellites see everything.'],
    ],
  ],
  [
    'Magnets and doors',
    ['learn-sensor-reed', 'dooralarm'],
    'A laptop goes to sleep when you close it. No button is pressed. What notices the lid?',
    [
      ['Reed switch', 'Two thin metal strips in a glass tube. A magnet pulls them together and closes the switch.'],
      ['Hall sensor', 'A chip can feel a magnet too, with no moving parts. Laptops, bicycles and electric motors use them.'],
    ],
    ['🧲', 'Reading magnetic fields in space', 'The Juno probe flies around Jupiter and measures its magnetic field, the strongest of all planets in our solar system. The sensor sits at the end of a long boom, far from the probe’s own electronics, because even small currents make a magnetic field that would disturb it.'],
    [
      ['What closes a reed switch?', 'A magnet close to it.'],
      ['Why is the sensor on a long boom?', 'So the probe’s own electronics do not disturb the measurement.'],
    ],
  ],
  [
    'Tilt',
    ['learn-sensor-tilt', 'treasure'],
    'How does a washing machine know that it is shaking too much?',
    [
      ['A rolling ball', 'In a simple tilt sensor a metal ball rolls onto two contacts and closes them.'],
      ['Which way is down?', 'Gravity always pulls down, so we can use it to measure tilt. Your ears do the same with fluid, and that is how you keep your balance.'],
    ],
    ['🪐', 'Which way is up in space?', 'In orbit there is no up or down, so a ball would just float. Spacecraft use star trackers: cameras that photograph the stars and compare them with a map. Together with spinning or laser gyroscopes, the craft knows its direction very precisely.'],
    [
      ['Why would our tilt sensor not work on the Space Station?', 'The ball floats there, so it does not roll to one side.'],
      ['What does a star tracker do?', 'It photographs the stars and finds the direction of the spacecraft.'],
    ],
  ],
  [
    'Obstacles and infrared light',
    ['learn-sensor-irsensor', 'dustbin'],
    'A tap gives water when you hold your hands under it. What does the tap see?',
    [
      ['Send and receive', 'The sensor sends out infrared light and looks for the reflection.'],
      ['Dark surfaces', 'Black things reflect less light. So the sensor may miss them. Every sensor has weak points!'],
    ],
    ['🚗', 'A rover that looks before it drives', 'Perseverance takes pictures while it drives, finds rocks and holes, and chooses its own way around them. It can drive more than 100 metres an hour like this. On Earth, robot vacuum cleaners and warehouse robots solve the same problem.'],
    [
      ['Why can the sensor miss a black object?', 'Black absorbs the light and reflects very little.'],
      ['Why does the rover choose its own way?', 'Commands from Earth take minutes to arrive.'],
    ],
  ],
  [
    'Gas and clean air',
    ['learn-sensor-gas', 'gasalarm'],
    'Some gases have no smell and no colour, but are dangerous. How can we know that they are there?',
    [
      ['A warm sensor', 'A small heater warms a special material. When gas touches it, its resistance changes. This is why it needs a moment to warm up.'],
      ['Parts per million', 'Gas is often measured in ppm: how many parts in one million. Normal air has more than 400 ppm of carbon dioxide. A closed classroom can reach 2,000, and people get tired.'],
    ],
    ['👩‍🚀', 'Making air in space', 'On the Space Station the air is made and cleaned by machines. Sensors measure oxygen and carbon dioxide all the time. Oxygen is made by splitting water with electricity. Even sweat and urine are cleaned, and become drinking water again.'],
    [
      ['Why does the gas sensor need time to warm up?', 'Its material works only when it is hot.'],
      ['Why should we open the classroom windows?', 'To lower the carbon dioxide, so we can think better.'],
    ],
  ],
  [
    'Temperature and humidity',
    ['learn-sensor-dht', 'greenhouse'],
    'Why does 30 degrees feel nice in a dry place and terrible in a wet one?',
    [
      ['Humidity', 'Humidity tells how much water is in the air compared with the most it could hold. At 100 percent, sweat cannot dry, so we cannot cool down.'],
      ['Digital sensors', 'The DHT11 measures, calculates, and sends finished numbers in one message. It has its own small chip inside.'],
    ],
    ['🪐', 'Weather on another planet', 'Mars rovers carry weather stations. They measure temperature, pressure, wind, dust and humidity every day. You can look up the weather on Mars! The data helps to plan safe landings, and one day it will protect people who live there.'],
    [
      ['What does 100 percent humidity mean?', 'The air holds all the water it can.'],
      ['Why do we measure weather on Mars?', 'To land safely and to prepare for people.'],
    ],
  ],
  [
    'Joysticks and control',
    ['learn-sensor-joystick', 'camera'],
    'What does a joystick really send when you push it to the left: a word, a picture, or a number?',
    [
      ['Two knobs in one', 'A joystick is two potentiometers: one for left and right, one for up and down.'],
      ['Dead zone', 'A joystick never rests at exactly 512. Programs ignore small movements around the middle. This is called a dead zone.'],
    ],
    ['🕹️', 'Flying by wire', 'In many modern planes, the stick is not connected to the wings by cables. It sends numbers to computers, and the computers move the wing surfaces. They also refuse dangerous commands. Apollo’s Moon lander was one of the first craft flown like this.'],
    [
      ['Which two sensors are in a joystick?', 'Two potentiometers, one for each direction.'],
      ['Why does a program need a dead zone?', 'Otherwise the machine moves a little when nobody touches the stick.'],
    ],
  ],
  [
    'Counting steps',
    ['learn-sensor-accel', 'stepcounter'],
    'Your watch counts your steps, but it cannot see your feet. How does it know?',
    [
      ['Acceleration', 'The sensor measures how quickly the movement changes. Each step makes a small peak, and the program counts the peaks.'],
      ['Tiny machines', 'Inside the chip there are parts thinner than a hair that bend when you move. They are called MEMS.'],
    ],
    ['🚀', 'Navigating without GPS', 'A rocket measures its acceleration hundreds of times a second and calculates its speed and position from it. This is called inertial navigation. It needs no signal from outside, so it works under water, in tunnels and on the way to Mars. Small errors add up, so it is corrected now and then, for example with the stars.'],
    [
      ['What does the program count to find steps?', 'The peaks in the acceleration.'],
      ['Why must inertial navigation be corrected?', 'Small errors add up over time.'],
    ],
  ],
  [
    'Sorting by black and white',
    ['learn-sensor-line', 'sorter'],
    'A factory sorts thousands of parcels an hour. Nobody reads the labels. How does it work?',
    [
      ['Reflection', 'White reflects infrared light, black absorbs it. This difference is enough to follow a line or to sort.'],
      ['Barcodes', 'A barcode is a pattern of black and white lines. A QR code uses squares, and can even be read when a part of it is damaged.'],
    ],
    ['📦', 'Robots in the warehouse', 'In large warehouses, thousands of robots carry shelves to people. Many find their way with codes on the floor. A central computer plans their routes so they do not crash. And Perseverance used patterns too: a code hidden in its parachute said "Dare mighty things".'],
    [
      ['What does the sensor receive from a black line?', 'Very little reflected light.'],
      ['Name three things with a pattern that machines read.', 'Barcodes, QR codes, marks on the floor, bank notes.'],
    ],
  ],
  [
    'Remote control',
    ['learn-sensor-irrecv', 'tvremote'],
    'Point your TV remote at a phone camera and press a button. What do you see?',
    [
      ['A message made of light', 'The remote flashes infrared light very quickly. Each button has its own pattern of 0s and 1s.'],
      ['38,000 flashes a second', 'The light flickers 38,000 times a second. The receiver listens only to this rhythm, so sunlight does not disturb it.'],
    ],
    ['📡', 'Internet by laser', 'In 2023 the Psyche spacecraft sent a video to Earth by laser from about 31 million kilometres away. Laser light can carry 10 to 100 times more data than radio. The idea is the same as your remote: light that switches in a pattern.'],
    [
      ['Why does sunlight not switch on your TV?', 'The receiver listens only to light that flickers at the right speed.'],
      ['What is the advantage of laser over radio?', 'It can carry much more data.'],
    ],
  ],
  [
    'Codes and passwords',
    ['learn-sensor-keypad', 'doorlock'],
    'How many different codes are there with four digits? How long would a robot need to try them all?',
    [
      ['Counting possibilities', 'Four digits give 10 × 10 × 10 × 10: 10,000 codes. Every extra digit makes it ten times harder.'],
      ['Wait after mistakes', 'Good locks stop for a while after a few wrong codes. Then trying all codes takes years and not minutes.'],
    ],
    ['🔐', 'Secret messages to satellites', 'Nobody should be able to take over a satellite. Commands are therefore encrypted: changed with a secret key, so that others see only nonsense. The satellite also checks a digital signature before it obeys. Your bank and your messages are protected in a similar way.'],
    [
      ['How many codes are there with five digits?', '100,000.'],
      ['Why does a lock wait after wrong codes?', 'So that nobody can try every code quickly.'],
    ],
  ],
  [
    'Cards without batteries',
    ['learn-sensor-rfid', 'schoolgate'],
    'A bus card has no battery. So where does it get the power to send its number?',
    [
      ['Power through the air', 'The reader makes a magnetic field. A coil in the card turns it into a little electricity, enough to wake the chip.'],
      ['RFID and NFC', 'Shops, libraries and passports use it. Your phone’s NFC works in the same way, but only from a few centimetres away.'],
    ],
    ['👩‍🚀', 'Where is my screwdriver?', 'On the Space Station things float away and get lost. NASA puts RFID labels on many tools and bags. Readers on the station listen for the labels and show roughly where each thing is. This saves the astronauts hours of searching.'],
    [
      ['Where does the card get its power?', 'From the magnetic field of the reader.'],
      ['Name three places where RFID is used.', 'Bus cards, libraries, shops, passports, pet chips.'],
    ],
  ],
]

// ---------- Chapter 7: Big projects ----------

const CHAPTER7: Short[] = [
  [
    'Planning a big project: the smart room',
    ['learn-projects', 'smartroom'],
    'You have five sensors and one Arduino. Where do you begin, and how do you keep it simple?',
    [
      ['Build in small steps', 'Get one part working, test it, then add the next. If something breaks, you know where to look.'],
      ['Energy saving', 'Heating, cooling and lighting use a large part of a building’s energy. Switching them off in empty rooms really helps.'],
    ],
    ['🏠', 'A home in space', 'The Space Station is the smartest room ever built. Thousands of sensors watch air, temperature, pressure and power, and computers react day and night. It was built from many modules in more than 40 flights, and each module was tested on the ground before it was added. Small steps, even for the biggest projects!'],
    [
      ['Why do we test every part before we add the next?', 'A fault is then easy to find.'],
      ['Which two sensors does our smart room use?', 'A motion sensor and a temperature sensor.'],
    ],
  ],
  [
    'A robot car that sees',
    ['robotcar'],
    'If your eyes were closed for one second on a bicycle, how far would you travel? A robot needs to look often!',
    [
      ['Sense, think, act', 'Measure the distance, decide, move the wheels, and start again. Every robot runs this loop.'],
      ['Steering with two wheels', 'If one wheel turns faster than the other, the car turns. It needs no steering wheel.'],
    ],
    ['🤖', 'A car with no driver', 'Self-driving cars combine cameras, radar and often lidar. Each sensor has weak points: cameras do not like darkness, and lidar does not like heavy rain. Together they give a better picture. This is called sensor fusion. Mars rovers drive themselves too, but much more slowly, because no one can come to repair them.'],
    [
      ['How does the car turn right?', 'The left wheel turns faster than the right wheel.'],
      ['What is sensor fusion?', 'Combining several sensors to get a better picture.'],
    ],
  ],
  [
    'A weather station',
    ['weather'],
    'How do people know today that it will rain tomorrow?',
    [
      ['Many measurements', 'One measurement tells you about now. Many measurements over time show a trend.'],
      ['Models', 'Supercomputers divide the air into millions of boxes and calculate how each one changes. Your data could be a part of it.'],
    ],
    ['🌍', 'Eyes on the whole Earth', 'Weather satellites 36,000 kilometres above the equator circle once in 24 hours, exactly as fast as the Earth turns. So they always look at the same place and can watch a storm grow. Their warnings save many lives every year.'],
    [
      ['Why does a weather satellite seem to stand still?', 'It circles once a day, as fast as the Earth turns.'],
      ['Why do we need many weather stations?', 'Weather is different in every place. More data gives a better forecast.'],
    ],
  ],
]

// ---------- Chapter 8: ESP32 & the internet ----------

const CHAPTER8: Short[] = [
  [
    'Connected to the internet',
    ['learn-esp32', 'phonelight'],
    'You switch on the light at home from another country. Which way does your command travel?',
    [
      ['Packets', 'The internet cuts messages into small packets. Each one finds its own way, and they are put together again at the end.'],
      ['Internet of Things', 'Lamps, watches, cars and farm machines that are online are called the Internet of Things. There are already billions.'],
    ],
    ['🛰️', 'Internet from the sky', 'Thousands of small satellites, about 550 kilometres up, bring the internet to ships, mountains and villages without cables. Each one flies around the Earth in about 95 minutes, so your antenna changes to a new satellite every few minutes, and you do not notice.'],
    [
      ['What is a packet?', 'A small piece of a message.'],
      ['Why do low satellites have to hand over the connection?', 'They move quickly and soon disappear behind the horizon.'],
    ],
  ],
  [
    'Live data on a dashboard',
    ['dashboard'],
    'A doctor, a pilot and a football trainer all look at live numbers. Why is a graph often better than a number?',
    [
      ['Graphs show change', 'A number says 38 degrees. A graph says whether the fever is rising or falling.'],
      ['Alarms', 'Nobody can watch a screen all day. Good dashboards send a message when a value leaves its safe range.'],
    ],
    ['🚀', 'Mission control', 'In mission control, each engineer watches one part of the spacecraft: power, engines, the health of the crew. They compare live numbers with the plan. Before launch, the flight director asks every one of them: go or no go? One "no go" is enough to stop the launch.'],
    [
      ['What does a graph show that a number cannot?', 'How the value changes over time.'],
      ['Why does one "no go" stop the launch?', 'Every system must work, so safety comes first.'],
    ],
  ],
  [
    'A plant that sends messages',
    ['smartplant'],
    'What would your plant write to you if it had a phone?',
    [
      ['Act at the place', 'The pump does not wait for the internet. The ESP32 decides by itself and only reports. This is called edge computing.'],
      ['Saving energy', 'A sensor in a field sleeps most of the time, wakes up, measures, sends, and sleeps again. One battery can last for years.'],
    ],
    ['🌱', 'A garden in Antarctica', 'In Antarctica, scientists grew vegetables in a closed greenhouse called EDEN ISS, with no soil and no sunlight. Sensors controlled the water, light and air, and experts in Germany watched the data. It was a test for future gardens on the Moon and Mars.'],
    [
      ['Why should the pump work without the internet?', 'If the connection fails, the plant must still get water.'],
      ['How can a small battery last for years?', 'The device sleeps most of the time.'],
    ],
  ],
  [
    'Controlling a robot by radio',
    ['btrobot'],
    'Your hands are here, and the robot is over there. What travels between you and it?',
    [
      ['Radio waves', 'Bluetooth, Wi-Fi and mobile phones use radio. It is a kind of light that we cannot see, and it moves just as fast.'],
      ['What if the signal stops?', 'A good robot stops by itself when it loses the connection. Always plan for that.'],
    ],
    ['🤿', 'Robots where people cannot go', 'Remote robots repair pipes deep in the sea, search damaged buildings after earthquakes, and work inside nuclear power stations. Over short distances people steer them directly. The further away they are, the more they must do alone. On the Moon the delay is about 2.5 seconds there and back. On Mars it is many minutes.'],
    [
      ['What should a robot do if it loses the signal?', 'Stop, or go to a safe place.'],
      ['Why can we steer a robot on the Moon, but not really on Mars?', 'The delay to the Moon is a few seconds. To Mars it is many minutes.'],
    ],
  ],
]

// by chapter (its place in CHAPTERS); Chapter 3 comes from coding.ts
export const OTHER_SESSIONS: Record<number, SessionText[]> = {
  0: CHAPTER1.map(make),
  1: CHAPTER2.map(make),
  3: CHAPTER4.map(make),
  4: CHAPTER5.map(make),
  5: CHAPTER6.map(make),
  6: CHAPTER7.map(make),
  7: CHAPTER8.map(make),
}
