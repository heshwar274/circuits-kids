// ======================================================================
// 📖 My school book: chapters of real school books, linked to our own missions and lessons.
// Chapter names come from the book; the words about them are our own (never copy text from a book).
// A mission that is not built yet is `soon(name, …)`: it shows as "Coming soon".
// When it is built, change it to `ready(id, …)` with the mission's id from path.ts.
// ======================================================================

import { PATH } from './path'

export type ReadyItem = { id: string; why: string } // id from path.ts
export type SoonItem = { soon: string; why: string }
export type BookItem = ReadyItem | SoonItem

export type BookChapter = {
  no: number // chapter number in the book
  title: string
  emoji: string
  items: BookItem[] // in the order to do them: 2 to 5 missions (at least one without an Arduino and one with it), and a lesson when it helps
}
export type Book = { board: string; book: string; grade: number; chapters: BookChapter[] } // grade 7 = Class 7

const ready = (id: string, why: string): ReadyItem => ({ id, why })
// for a new book, while its missions are being built: ch(1, '🔍', 'Name', soon('Mission name', 'What it does.'))
export const soon = (title: string, why: string): SoonItem => ({ soon: title, why })
const ch = (no: number, emoji: string, title: string, ...items: BookItem[]): BookChapter => ({ no, emoji, title, items })

export const BOOKS: Book[] = [
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 6,
    chapters: [
      ch(1, '🔍', 'The Wonderful World of Science', ready('b6-deadtorch', 'A torch is dead. Find the fault step by step.'), ready('glow', 'Try, look and find out: what makes a bulb light up?'), ready('b6-brighter', 'Change one thing at a time and watch the light.'), ready('blink', 'Tell a board to blink a light, then change one number.')),
      ch(2, '🦋', 'Diversity in the Living World', ready('b6-trap', 'Let an animal take its own photo.'), ready('b6-spotter', 'Sense when an animal walks past.'), ready('b6-height', 'Measure plants and sort them into groups.')),
      ch(3, '🥗', 'Mindful Eating: A Path to a Healthy Body', ready('b6-cricketer', 'Feed a cricketer and see who runs the longest.'), ready('b6-platequiz', 'Press a button to choose the food group.'), ready('b6-mealtime', 'A light and a sound tell you it is time to eat.')),
      ch(4, '🧲', 'Exploring Magnets', ready('b6-sleep', 'Why does a tablet sleep when its cover closes?'), ready('b6-float', 'Make a magnet float in the air.'), ready('b6-magnet', 'A sensor lights up when a magnet is near.'), ready('dooralarm', 'A magnet on the door tells the alarm if it is open.')),
      ch(5, '📏', 'Measurement of Length and Motion', ready('b6-pencil', 'A longer pencil line gives less light.'), ready('b6-ruler', 'Measure how far away something is with sound.'), ready('stepcounter', 'Sense movement and count your steps.')),
      ch(6, '🧱', 'Materials Around Us', ready('b6-phonepen', 'Which material can touch a phone screen?'), ready('b6-conductor', 'Which materials let electricity through?'), ready('b6-seethrough', 'Which materials let light through?')),
      ch(7, '🌡️', 'Temperature and its Measurement', ready('b6-hands', 'Your hands lie about temperature. A thermometer does not.'), ready('b6-thermometer', 'Show the temperature as a number.'), ready('hotalarm', 'Read the temperature and warn when it is too hot.')),
      ch(8, '💧', 'A Journey through States of Water', ready('b6-vaccine', 'Keep a vaccine cold on a hot journey.'), ready('b6-states', 'One light for each state of water.'), ready('autowindow', 'Sense the rain and close the window.')),
      ch(9, '🌀', 'Methods of Separation in Everyday Life', ready('b6-recycle', 'Separate a heap of mixed rubbish.'), ready('b6-spinner', 'A motor shows how spinning separates a mixture.'), ready('sorter', 'Sort things by what a sensor sees.')),
      ch(10, '🌱', 'Living Creatures: Exploring their Characteristics', ready('b6-flytrap', 'A plant that counts before it snaps shut.'), ready('b6-mimosa', 'A model plant that moves when you touch it.'), ready('plant', 'Living things need water: look after a plant.')),
      ch(11, '🌳', 'Nature’s Treasures', ready('b6-firki', 'Make electricity from wind.'), ready('b6-tank', 'Stop the pump when the tank is full.'), ready('b6-sunpanel', 'Turn a solar panel towards the light.')),
      ch(12, '🌌', 'Beyond Earth', ready('b6-starsky', 'Why can you not see the stars in a city?'), ready('b6-stars', 'Make a star pattern with LEDs.'), ready('b6-twinkle', 'Make the stars fade and twinkle with code.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 7,
    chapters: [
      ch(1, '🔬', 'The Ever-Evolving World of Science', ready('b7-xray', 'Find out what is inside without opening the box.'), ready('b7-mystery', 'Test a hidden circuit and work out what is inside.'), ready('b7-notebook', 'Let the board write down measurements for you.')),
      ch(2, '🍋', 'Exploring Substances: Acidic, Basic, and Neutral', ready('b7-spy', 'Make a secret message appear.'), ready('b7-indicator', 'A lamp changes colour like an indicator does (a model).'), ready('b7-acidquiz', 'Press a button: acidic, basic or neutral?')),
      ch(
        3,
        '🔦',
        'Electricity: Circuits and their Components',
        ready('glow', 'Join a battery and an LED in a full loop.'),
        ready('learn-switches', 'See how a switch opens and closes the loop.'),
        ready('switch', 'Add a switch and control your lamp.'),
        ready('b7-safetypin', 'Build a switch from a safety pin.'),
        ready('buttonlamp', 'Let a board read your switch.'),
      ),
      ch(4, '🔩', 'The World of Metals and Non-metals', ready('b7-rust', 'What makes iron rust? Find the two culprits.'), ready('b7-metal', 'Find out which things let electricity through.'), ready('b7-bell', 'Two pieces of metal touch and the bell rings.')),
      ch(5, '🔥', 'Changes Around Us: Physical and Chemical', ready('b7-fire', 'Take one thing away, and the fire goes out.'), ready('b7-melt', 'Lights show when something melts or freezes.'), ready('firealarm', 'Burning is a chemical change: sense a flame early.')),
      ch(6, '🧑', 'Adolescence: A Stage of Growth and Change', ready('b7-kind', 'See what one unkind message does, and stop it.'), ready('b7-screentime', 'A timer tells you when to take a break.'), ready('moodlamp', 'Mix colours to show how you feel.')),
      ch(7, '☀️', 'Heat Transfer in Nature', ready('b7-strip', 'Which metal carries heat the fastest?'), ready('b7-breeze', 'Find out why the wind turns at night.'), ready('b7-sunshade', 'Compare the temperature in the sun and in the shade.'), ready('b7-fan', 'The fan starts when it gets hot.')),
      ch(8, '⏱️', 'Measurement of Time and Motion', ready('b7-waterclock', 'Build an alarm clock from dripping water.'), ready('b7-stopwatch', 'Start, stop and read the time.'), ready('b7-speed', 'Time a toy car and work out its speed.')),
      ch(9, '🐘', 'Life Processes in Animals', ready('b7-ventilator', 'Find the muscle that makes you breathe.'), ready('b7-breathe', 'Breathe in and out with a light that grows and fades.'), ready('b7-food', 'Lights follow food through the body (a model).')),
      ch(10, '🌿', 'Life Processes in Plants', ready('b7-leaf', 'Run a leaf like a factory.'), ready('b7-sunmeter', 'Measure how much light a plant gets.'), ready('plant', 'Sense dry soil and water the plant.')),
      ch(11, '🔦', 'Light: Shadows and Reflections', ready('b7-laser', 'Guide a laser beam with mirrors.'), ready('b7-shadow', 'A sensor notices when a shadow falls on it.'), ready('b7-beam', 'Bounce a beam of light and guard a door.')),
      ch(12, '🌍', 'Earth, Moon, and the Sun', ready('b7-eclipse', 'Make a solar eclipse at noon.'), ready('nightlight', 'Day turns into night: the lamp switches itself on.'), ready('b7-moon', 'Lights show the shape of the Moon.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 8,
    chapters: [
      ch(1, '🧪', 'Exploring the Investigative World of Science', ready('b8-fairtest', 'Change one thing and keep the rest the same.'), ready('ohm', 'Choose a resistor, predict the current, then test it.'), ready('b9-average', 'Measure three times: how sure is a measurement?')),
      ch(2, '🦠', 'The Invisible Living World: Beyond Our Naked Eye', ready('b8-yeastgas', 'Tiny living beings blow up a balloon.'), ready('b8-curd', 'Keep the milk warm so the tiny helpers can work.'), ready('b8-handwash', 'Wash for 20 seconds to get rid of germs.')),
      ch(3, '❤️', 'Health: The Ultimate Treasure', ready('b8-outbreak', 'Protect a village with vaccines.'), ready('b8-fever', 'Warn when a temperature is too high (a model, not a medical tool).'), ready('b8-sanitiser', 'Sense a hand and open by itself.')),
      ch(4, '⚡', 'Electricity: Magnetic and Heating Effects', ready('b8-lemon', 'How many lemons light a lamp?'), ready('b8-crane', 'Pick things up with a magnet you can switch off.'), ready('b8-cutoff', 'Switch a heater off before it gets too hot.')),
      ch(5, '🤸', 'Exploring Forces', ready('b8-quake', 'An alarm that tells an earthquake from a truck.'), ready('b8-tilt', 'Sense which way gravity pulls.'), ready('b8-force', 'See a magnet’s force get stronger as it comes near.')),
      ch(6, '🌪️', 'Pressure, Winds, Storms, and Cyclones', ready('b8-lightning', 'Tree, car or house: where are you safe?'), ready('weather', 'Measure the weather like a real station.'), ready('b8-cyclone', 'Warn people when the air pressure drops.')),
      ch(7, '🎈', 'Particulate Nature of Matter', ready('b8-syringe', 'You can squeeze air, but not water. Why?'), ready('b8-particles', 'Lights move faster as it gets hotter (a model).'), ready('gasalarm', 'Gas particles spread through a room: sense them.')),
      ch(8, '⚗️', 'Nature of Matter: Elements, Compounds, and Mixtures', ready('b8-split', 'Split water into two gases.'), ready('b8-sulphide', 'Heat iron and sulphur, and the magnet fails.'), ready('b8-mixture', 'Sort the parts of a mixture.'), ready('b8-elementquiz', 'Press a button: element, compound or mixture?')),
      ch(9, '🧂', 'The Amazing World of Solutes, Solvents, and Solutions', ready('b8-egg', 'Make an egg float and ring a bell.'), ready('b8-saltwater', 'Does salt help water carry electricity?'), ready('b8-stirrer', 'Stir slowly or quickly with a motor.')),
      ch(10, '🔎', 'Light: Mirrors and Lenses', ready('b8-suncatcher', 'Catch the sun with a curved mirror.'), ready('b8-bounce', 'Use a mirror to hit the light sensor.'), ready('b8-focus', 'Find where a lens makes the brightest spot.')),
      ch(11, '🌙', 'Keeping Time with the Skies', ready('b8-holdmoon', 'Make every shape of the Moon yourself.'), ready('b8-mooncal', 'Show the Moon’s shape for each day.'), ready('b8-sundial', 'Tell the time from the direction of the light.')),
      ch(12, '🦉', 'How Nature Works in Harmony', ready('b8-frogs', 'What happens to a field without frogs?'), ready('b8-forest', 'Guard a forest against fire.'), ready('b8-counter', 'Count the animals that pass by.')),
      ch(13, '🌎', 'Our Home: Earth, a Unique Life Sustaining Planet', ready('b8-planet', 'Find the right place and the right air for life.'), ready('greenhouse', 'Keep the air right for plants to live.'), ready('b8-savelight', 'A lamp that is on only when it is needed.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Exploration',
    grade: 9,
    chapters: [
      ch(1, '🧭', 'Exploration: Entering the World of Secondary Science', ready('b9-modeltest', 'Guess with a simple model, then measure.'), ready('b9-average', 'Measure three times and find the average.'), ready('dashboard', 'Collect measurements and watch them live.')),
      ch(2, '🧫', 'Cell: The Building Block of Life', ready('b9-carrot', 'Salt makes a carrot soft. Make it crunchy again.'), ready('b9-cellgate', 'A gate lets some things in and keeps others out (a model).'), ready('b9-cellquiz', 'Press a button to name the part of the cell.')),
      ch(3, '💪', 'Tissues in Action', ready('b9-finger', 'Muscles can only pull. Move a robot finger.'), ready('b9-nerve', 'A signal runs along a line of lights (a model).'), ready('b9-muscle', 'A motor bends an arm like a muscle does (a model).')),
      ch(4, '🏃', 'Describing Motion Around Us', ready('b9-race', 'Win a race and read it in the graph.'), ready('b9-speed', 'Measure distance and time, then find the speed.'), ready('b9-graph', 'Draw a graph of something that moves.'), ready('b9-brake', 'Warn the driver before the gap is gone.')),
      ch(5, '🥛', 'Exploring Mixtures and their Separation', ready('b9-tyndall', 'Bring a hidden laser beam to light.'), ready('b9-centrifuge', 'Control a fast spinning separator.'), ready('b9-cloudy', 'Shine light through water to see how clear it is.')),
      ch(6, '🚗', 'How Forces Affect Motion', ready('b9-softfall', 'Save a falling phone with more time.'), ready('b9-crash', 'Sense a sudden stop.'), ready('robotcar', 'Push, stop and turn: make a car move.')),
      ch(7, '⚙️', 'Work, Energy, and Simple Machines', ready('b9-pulleys', 'Lift a piano with a tiny motor.'), ready('b9-gate', 'Lift a gate with a lever and a motor.'), ready('b9-energy', 'Work out how much energy a circuit uses.')),
      ch(8, '⚛️', 'Journey Inside the Atom', ready('b9-goldfoil', 'Shoot at an atom and find its core.'), ready('b9-shells', 'Lights fill the shells of an atom (a model).'), ready('b9-atom', 'Add particles and see which atom you made.')),
      ch(9, '🔗', 'Atomic Foundations of Matter', ready('b9-ions', 'Why does dry salt not conduct, but salt water does?'), ready('b9-molecule', 'Pick the atoms that make a molecule.'), ready('b9-ratio', 'Check that the parts are in the right ratio.')),
      ch(10, '🔊', 'Sound Waves: Characteristics and Applications', ready('b9-belljar', 'A bell rings, and nobody can hear it.'), ready('clap', 'Sense a loud sound and switch on a light.'), ready('parking', 'Use an echo to find how far away a wall is.')),
      ch(11, '🐣', 'Reproduction: How Life Continues', ready('b9-seedwake', 'What does a sleeping seed wait for?'), ready('b9-seedbox', 'Give a seed the right water and warmth.'), ready('b9-incubator', 'Keep eggs at a steady temperature (a model).')),
      ch(12, '🗂️', 'Patterns in Life: Diversity and Classification', ready('b9-detective', 'Find the animal with the fewest clues.'), ready('b9-key', 'Answer yes or no to name the animal.'), ready('b9-cards', 'Tap a card to see which group it belongs to.')),
      ch(13, '🌏', 'Earth as a System: Energy, Matter, and Life', ready('b9-coolroof', 'Cool a room with a bucket of paint.'), ready('b9-air', 'Green, yellow or red: how clean is the air?'), ready('b9-watercycle', 'Lights follow water from sea to cloud to rain.')),
    ],
  },
  {
    board: 'NCERT',
    book: 'Science',
    grade: 10,
    chapters: [
      ch(1, '💥', 'Chemical Reactions and Equations', ready('b10-balance', 'Repair a recipe: no atom may get lost.'), ready('b10-heat', 'Some reactions give out heat: sense it.'), ready('b10-gas', 'Some reactions make a gas: find it.')),
      ch(2, '🧪', 'Acids, Bases and Salts', ready('b10-strongweak', 'Count the ions and find the strong acid.'), ready('b10-ph', 'Turn a knob and see the pH scale light up (a model).'), ready('b10-neutral', 'Add drops until the pH is 7 (a model).')),
      ch(3, '🔩', 'Metals and Non-metals', ready('b10-plating', 'Cover a key with copper, atom by atom.'), ready('b10-conduct', 'Test which materials carry electricity.'), ready('b10-react', 'Show how reactive a metal is with lights.')),
      ch(4, '⛽', 'Carbon and its Compounds', ready('b10-carbon', 'The same atoms, but only one conducts.'), ready('gasalarm', 'Cooking gas is made of carbon compounds: sense a leak.'), ready('b10-flame', 'Sense if a flame is burning.')),
      ch(5, '❤️', 'Life Processes', ready('b10-pulse', 'See how a watch reads your pulse with light.'), ready('b10-heart', 'Beep in time with a heartbeat (a model).'), ready('b10-drip', 'Give a plant water drop by drop.')),
      ch(6, '🧠', 'Control and Coordination', ready('b10-hotpan', 'Who pulls your hand away from a hot pan?'), ready('b10-reaction', 'How fast can you press the button?'), ready('b10-reflex', 'An arm pulls back from heat (a model).')),
      ch(7, '🌸', 'How do Organisms Reproduce?', ready('b10-pollenlock', 'How does a flower choose the right pollen?'), ready('b10-cells', 'One, two, four, eight: watch cells double (a model).'), ready('b10-pollen', 'A robot arm carries pollen (a model).')),
      ch(8, '🧬', 'Heredity', ready('b10-shortpea', 'Get short peas from two tall parents.'), ready('b10-pea', 'See how chance decides tall or short plants.'), ready('b10-genes', 'Switches show what each pair of genes gives.')),
      ch(9, '🔦', 'Light: Reflection and Refraction', ready('b10-fibre', 'Trap light in a glass thread and send a message.'), ready('b10-lightdist', 'How does light fade as you move away?'), ready('b7-beam', 'Bounce a beam of light and guard a door.')),
      ch(10, '👁️', 'The Human Eye and the Colourful World', ready('b10-eyeclinic', 'Find the right glasses for three people.'), ready('b10-pupil', 'Opens in the dark, closes in bright light (a model).'), ready('b10-sunset', 'Fade a lamp from blue to orange.')),
      ch(11, '💡', 'Electricity', ready('b10-fuse', 'Find the fuse that saves the house.'), ready('ohm', 'Use V = I × R to choose the right resistor.'), ready('series', 'Join resistors in a row and find the total.'), ready('smoothdim', 'Turn a knob: change the voltage and watch the lamp.')),
      ch(12, '🧲', 'Magnetic Effects of Electric Current', ready('b10-bell', 'A bell that switches itself on and off.'), ready('b8-crane', 'Pick things up with a magnet you can switch off.'), ready('fan', 'A current and a magnet make a motor spin.'), ready('b8-force', 'Measure how strong a magnetic field is.')),
      ch(13, '♻️', 'Our Environment', ready('b10-tenpercent', 'Where does the energy go, and where the poison?'), ready('dustbin', 'A bin that opens without touching it.'), ready('b10-waste', 'Sense wet waste and send it to the right bin.')),
    ],
  },
]

// does this mission use a board (an Arduino or ESP32)?
export const needsBoard = (id: string) => {
  const step = PATH.find((p) => p.id === id)
  return step?.kind === 'mission' && step.mission.parts.some((x) => x === 'arduino' || x === 'esp32')
}
// the first mission with and the first one without a board are the ones to do. The others are extra
export const isExtra = (c: BookChapter, id: string) => c.items.find((x) => 'id' in x && needsBoard(x.id) === needsBoard(id) && isMission(x.id)) !== c.items.find((x) => 'id' in x && x.id === id)
const isMission = (id: string) => PATH.find((p) => p.id === id)?.kind === 'mission'

// the missions and lessons of a book that are ready to play
export const bookSteps = (b: Book): string[] => b.chapters.flatMap((c) => c.items.flatMap((x) => ('id' in x ? [x.id] : [])))

// 'Class 7' → 7; null when there is no book for it yet
export const bookGradeOf = (grade: string | null | undefined): number | null => {
  const n = Number(/^Class (\d+)$/.exec(grade ?? '')?.[1])
  return BOOKS.some((b) => b.grade === n) ? n : null
}
