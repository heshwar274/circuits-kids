// ======================================================================
// 📖 My school book: chapters of real school books, linked to our own missions and lessons.
// Chapter names come from the book; the words about them are our own (never copy text from a book).
// A mission that is not built yet is `soon(name, …)`: it shows as "Coming soon".
// When it is built, change it to `ready(id, …)` with the mission's id from path.ts.
// ======================================================================

export type ReadyItem = { id: string; why: string } // id from path.ts
export type SoonItem = { soon: string; why: string }
export type BookItem = ReadyItem | SoonItem

export type BookChapter = {
  no: number // chapter number in the book
  title: string
  emoji: string
  items: BookItem[] // in the order to do them: two missions, and a lesson when it helps
}
export type Book = { board: string; book: string; grade: number; chapters: BookChapter[] } // grade 7 = Class 7

const ready = (id: string, why: string): ReadyItem => ({ id, why })
const soon = (title: string, why: string): SoonItem => ({ soon: title, why })
const ch = (no: number, emoji: string, title: string, ...items: BookItem[]): BookChapter => ({ no, emoji, title, items })

export const BOOKS: Book[] = [
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 6,
    chapters: [
      ch(1, '🔍', 'The Wonderful World of Science', ready('glow', 'Try, look and find out: what makes a bulb light up?'), soon('What makes it brighter?', 'Change one thing at a time and watch the light.')),
      ch(2, '🦋', 'Diversity in the Living World', soon('Animal spotter', 'Sense when an animal walks past.'), soon('Tall or short sorter', 'Measure plants and sort them into groups.')),
      ch(3, '🥗', 'Mindful Eating: A Path to a Healthy Body', soon('Healthy plate quiz', 'Press a button to choose the food group.'), soon('Mealtime reminder', 'A light and a sound tell you it is time to eat.')),
      ch(4, '🧲', 'Exploring Magnets', soon('Magnet finder', 'A sensor lights up when a magnet is near.'), ready('dooralarm', 'A magnet on the door tells the alarm if it is open.')),
      ch(5, '📏', 'Measurement of Length and Motion', soon('Digital ruler', 'Measure how far away something is with sound.'), ready('stepcounter', 'Sense movement and count your steps.')),
      ch(6, '🧱', 'Materials Around Us', soon('Conductor tester', 'Which materials let electricity through?'), soon('See-through tester', 'Which materials let light through?')),
      ch(7, '🌡️', 'Temperature and its Measurement', soon('Digital thermometer', 'Show the temperature as a number.'), ready('hotalarm', 'Read the temperature and warn when it is too hot.')),
      ch(8, '💧', 'A Journey through States of Water', soon('Ice, water, steam lights', 'One light for each state of water.'), ready('autowindow', 'Sense the rain and close the window.')),
      ch(9, '🌀', 'Methods of Separation in Everyday Life', soon('Spinning separator', 'A motor shows how spinning separates a mixture.'), ready('sorter', 'Sort things by what a sensor sees.')),
      ch(10, '🌱', 'Living Creatures: Exploring their Characteristics', soon('Touch-me-not plant', 'A model plant that moves when you touch it.'), ready('plant', 'Living things need water: look after a plant.')),
      ch(11, '🌳', 'Nature’s Treasures', soon('Water tank saver', 'Stop the pump when the tank is full.'), soon('Sun-following panel', 'Turn a solar panel towards the light.')),
      ch(12, '🌌', 'Beyond Earth', soon('Star pattern lights', 'Make a star pattern with LEDs.'), soon('Twinkling stars', 'Make the stars fade and twinkle with code.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 7,
    chapters: [
      ch(1, '🔬', 'The Ever-Evolving World of Science', soon('Mystery circuit', 'Test a hidden circuit and work out what is inside.'), soon('Science data notebook', 'Let the board write down measurements for you.')),
      ch(2, '🍋', 'Exploring Substances: Acidic, Basic, and Neutral', soon('Indicator colour lamp', 'A lamp changes colour like an indicator does (a model).'), soon('Acid or base quiz', 'Press a button: acidic, basic or neutral?')),
      ch(
        3,
        '🔦',
        'Electricity: Circuits and their Components',
        ready('glow', 'Join a battery and an LED in a full loop.'),
        ready('learn-switches', 'See how a switch opens and closes the loop.'),
        ready('switch', 'Add a switch and control your lamp.'),
      ),
      ch(4, '🔩', 'The World of Metals and Non-metals', soon('Metal tester', 'Find out which things let electricity through.'), soon('Metal contact bell', 'Two pieces of metal touch and the bell rings.')),
      ch(5, '🔥', 'Changes Around Us: Physical and Chemical', soon('Melt and freeze lights', 'Lights show when something melts or freezes.'), ready('firealarm', 'Burning is a chemical change: sense a flame early.')),
      ch(6, '🧑', 'Adolescence: A Stage of Growth and Change', soon('Screen-time timer', 'A timer tells you when to take a break.'), ready('moodlamp', 'Mix colours to show how you feel.')),
      ch(7, '☀️', 'Heat Transfer in Nature', soon('Sun and shade logger', 'Compare the temperature in the sun and in the shade.'), soon('Automatic cooling fan', 'The fan starts when it gets hot.')),
      ch(8, '⏱️', 'Measurement of Time and Motion', soon('Stopwatch', 'Start, stop and read the time.'), soon('Toy car speed meter', 'Time a toy car and work out its speed.')),
      ch(9, '🐘', 'Life Processes in Animals', soon('Breathing guide light', 'Breathe in and out with a light that grows and fades.'), soon('Food’s journey lights', 'Lights follow food through the body (a model).')),
      ch(10, '🌿', 'Life Processes in Plants', soon('Sunlight meter', 'Measure how much light a plant gets.'), ready('plant', 'Sense dry soil and water the plant.')),
      ch(11, '🔦', 'Light: Shadows and Reflections', soon('Shadow detector', 'A sensor notices when a shadow falls on it.'), soon('Mirror beam alarm', 'Bounce a beam of light and guard a door.')),
      ch(12, '🌍', 'Earth, Moon, and the Sun', ready('nightlight', 'Day turns into night: the lamp switches itself on.'), soon('Moon phase lights', 'Lights show the shape of the Moon.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 8,
    chapters: [
      ch(1, '🧪', 'Exploring the Investigative World of Science', soon('Fair test', 'Change one thing and keep the rest the same.'), ready('ohm', 'Choose a resistor, predict the current, then test it.')),
      ch(2, '🦠', 'The Invisible Living World: Beyond Our Naked Eye', soon('Curd warmer', 'Keep the milk warm so the tiny helpers can work.'), soon('Handwash timer', 'Wash for 20 seconds to get rid of germs.')),
      ch(3, '❤️', 'Health: The Ultimate Treasure', soon('Fever alarm', 'Warn when a temperature is too high (a model, not a medical tool).'), soon('No-touch sanitiser', 'Sense a hand and open by itself.')),
      ch(4, '⚡', 'Electricity: Magnetic and Heating Effects', soon('Electromagnet crane', 'Pick things up with a magnet you can switch off.'), soon('Heater auto cut-off', 'Switch a heater off before it gets too hot.')),
      ch(5, '🤸', 'Exploring Forces', soon('Tilt and balance', 'Sense which way gravity pulls.'), soon('Magnetic force finder', 'See a magnet’s force get stronger as it comes near.')),
      ch(6, '🌪️', 'Pressure, Winds, Storms, and Cyclones', ready('weather', 'Measure the weather like a real station.'), soon('Cyclone siren', 'Warn people when the air pressure drops.')),
      ch(7, '🎈', 'Particulate Nature of Matter', soon('Hot particles move faster', 'Lights move faster as it gets hotter (a model).'), ready('gasalarm', 'Gas particles spread through a room: sense them.')),
      ch(8, '⚗️', 'Nature of Matter: Elements, Compounds, and Mixtures', soon('Mixture sorter', 'Sort the parts of a mixture.'), soon('Element quiz', 'Press a button: element, compound or mixture?')),
      ch(9, '🧂', 'The Amazing World of Solutes, Solvents, and Solutions', soon('Salt water tester', 'Does salt help water carry electricity?'), soon('Speed-control stirrer', 'Stir slowly or quickly with a motor.')),
      ch(10, '🔎', 'Light: Mirrors and Lenses', soon('Bounce the beam', 'Use a mirror to hit the light sensor.'), soon('Focus distance finder', 'Find where a lens makes the brightest spot.')),
      ch(11, '🌙', 'Keeping Time with the Skies', soon('Moon calendar', 'Show the Moon’s shape for each day.'), soon('Digital sundial', 'Tell the time from the direction of the light.')),
      ch(12, '🦉', 'How Nature Works in Harmony', soon('Forest fire watch', 'Guard a forest against fire.'), soon('Wildlife counter', 'Count the animals that pass by.')),
      ch(13, '🌎', 'Our Home: Earth, a Unique Life Sustaining Planet', ready('greenhouse', 'Keep the air right for plants to live.'), soon('Energy-saving light', 'A lamp that is on only when it is needed.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Exploration',
    grade: 9,
    chapters: [
      ch(1, '🧭', 'Exploration: Entering the World of Secondary Science', soon('Average of 3 readings', 'Measure three times and find the average.'), ready('dashboard', 'Collect measurements and watch them live.')),
      ch(2, '🧫', 'Cell: The Building Block of Life', soon('Cell gate', 'A gate lets some things in and keeps others out (a model).'), soon('Cell parts quiz', 'Press a button to name the part of the cell.')),
      ch(3, '💪', 'Tissues in Action', soon('Nerve signal lights', 'A signal runs along a line of lights (a model).'), soon('Muscle pull', 'A motor bends an arm like a muscle does (a model).')),
      ch(4, '🏃', 'Describing Motion Around Us', soon('Speed meter', 'Measure distance and time, then find the speed.'), soon('Distance-time graph', 'Draw a graph of something that moves.')),
      ch(5, '🥛', 'Exploring Mixtures and their Separation', soon('Centrifuge', 'Control a fast spinning separator.'), soon('Cloudy water tester', 'Shine light through water to see how clear it is.')),
      ch(6, '🚗', 'How Forces Affect Motion', soon('Crash alarm', 'Sense a sudden stop.'), ready('robotcar', 'Push, stop and turn: make a car move.')),
      ch(7, '⚙️', 'Work, Energy, and Simple Machines', soon('Lever gate', 'Lift a gate with a lever and a motor.'), soon('Energy meter', 'Work out how much energy a circuit uses.')),
      ch(8, '⚛️', 'Journey Inside the Atom', soon('Electron shell lights', 'Lights fill the shells of an atom (a model).'), soon('Atom builder', 'Add particles and see which atom you made.')),
      ch(9, '🔗', 'Atomic Foundations of Matter', soon('Molecule recipe', 'Pick the atoms that make a molecule.'), soon('Ratio checker', 'Check that the parts are in the right ratio.')),
      ch(10, '🔊', 'Sound Waves: Characteristics and Applications', ready('clap', 'Sense a loud sound and switch on a light.'), ready('parking', 'Use an echo to find how far away a wall is.')),
      ch(11, '🐣', 'Reproduction: How Life Continues', soon('Seed growing box', 'Give a seed the right water and warmth.'), soon('Egg incubator', 'Keep eggs at a steady temperature (a model).')),
      ch(12, '🗂️', 'Patterns in Life: Diversity and Classification', soon('Yes/no animal key', 'Answer yes or no to name the animal.'), soon('Species ID cards', 'Tap a card to see which group it belongs to.')),
      ch(13, '🌏', 'Earth as a System: Energy, Matter, and Life', soon('Air quality light', 'Green, yellow or red: how clean is the air?'), soon('Water cycle model', 'Lights follow water from sea to cloud to rain.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Science',
    grade: 10,
    chapters: [
      ch(1, '💥', 'Chemical Reactions and Equations', soon('Reaction heat alarm', 'Some reactions give out heat: sense it.'), soon('Gas detector', 'Some reactions make a gas: find it.')),
      ch(2, '🧪', 'Acids, Bases and Salts', soon('pH scale display', 'Turn a knob and see the pH scale light up (a model).'), soon('Auto neutraliser', 'Add drops until the pH is 7 (a model).')),
      ch(3, '🔩', 'Metals and Non-metals', soon('Conductivity tester', 'Test which materials carry electricity.'), soon('Reactivity light bar', 'Show how reactive a metal is with lights.')),
      ch(4, '⛽', 'Carbon and its Compounds', ready('gasalarm', 'Cooking gas is made of carbon compounds: sense a leak.'), soon('Flame checker', 'Sense if a flame is burning.')),
      ch(5, '❤️', 'Life Processes', soon('Heartbeat beeper', 'Beep in time with a heartbeat (a model).'), soon('Drip watering', 'Give a plant water drop by drop.')),
      ch(6, '🧠', 'Control and Coordination', soon('Reaction timer', 'How fast can you press the button?'), soon('Reflex arm', 'An arm pulls back from heat (a model).')),
      ch(7, '🌸', 'How do Organisms Reproduce?', soon('Cell doubling lights', 'One, two, four, eight: watch cells double (a model).'), soon('Pollination arm', 'A robot arm carries pollen (a model).')),
      ch(8, '🧬', 'Heredity', soon('Pea plant chance game', 'See how chance decides tall or short plants.'), soon('Gene combination board', 'Switches show what each pair of genes gives.')),
      ch(9, '🔦', 'Light: Reflection and Refraction', soon('Light vs distance', 'How does light fade as you move away?'), soon('Mirror beam alarm', 'Bounce a beam of light and guard a door.')),
      ch(10, '👁️', 'The Human Eye and the Colourful World', soon('Automatic pupil', 'Opens in the dark, closes in bright light (a model).'), soon('Sunset colours', 'Fade a lamp from blue to orange.')),
      ch(11, '💡', 'Electricity', ready('ohm', 'Use V = I × R to choose the right resistor.'), ready('series', 'Join resistors in a row and find the total.')),
      ch(12, '🧲', 'Magnetic Effects of Electric Current', soon('Electromagnet crane', 'Pick things up with a magnet you can switch off.'), ready('fan', 'A current and a magnet make a motor spin.')),
      ch(13, '♻️', 'Our Environment', ready('dustbin', 'A bin that opens without touching it.'), soon('Wet/dry waste sorter', 'Sense wet waste and send it to the right bin.')),
    ],
  },
]

// the missions and lessons of a book that are ready to play
export const bookSteps = (b: Book): string[] => b.chapters.flatMap((c) => c.items.flatMap((x) => ('id' in x ? [x.id] : [])))

// 'Class 7' → 7; null when there is no book for it yet
export const bookGradeOf = (grade: string | null | undefined): number | null => {
  const n = Number(/^Class (\d+)$/.exec(grade ?? '')?.[1])
  return BOOKS.some((b) => b.grade === n) ? n : null
}
