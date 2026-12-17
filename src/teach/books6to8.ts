import type { Short } from './make'

// ======================================================================
// 📖 Teaching sessions for the school-book missions of Classes 6, 7 and 8: one for each chapter of the book.
// ======================================================================

export const BOOK_6: Short[] = [
  [
    'Change one thing at a time',
    ['b6-brighter', 'b6-deadtorch'],
    'A friend says: “My lamp is brighter because my wires are red!” How could we find out if that is true?',
    [
      ['A question you can test', 'Science starts with a question that a test can answer. “Does a bigger resistor make the light weaker?” is such a question. “Is red nicer than blue?” is not.'],
      ['Guess first, then look', 'Before the test, say what you think will happen. If you are wrong, you have learned something new.'],
    ],
    ['💡', 'Thousands of tries for one lamp', 'Thomas Edison and his team tested thousands of materials for the thread inside a light bulb. They wrote down what worked and what did not. A test that fails is not wasted: it tells you what not to try again.'],
    [
      ['Why should you change only one thing?', 'If you change two, you do not know which one made the difference.'],
      ['Is a wrong guess bad?', 'No. The test shows you something new.'],
    ],
  ],
  [
    'Watching and sorting living things',
    ['b6-spotter', 'b6-height', 'b6-trap'],
    'A tiger walks through the forest at night. Nobody is there. How can we still know that it was there?',
    [
      ['Sort by what you see', 'Animals with or without wings, plants that are tall or short: grouping makes many things easy to understand.'],
      ['Herbs, shrubs and trees', 'Herbs are small with soft green stems. Shrubs are of middle height and branch near the ground. Trees are tall with one thick, hard trunk.'],
      ['Warm bodies', 'Our motion sensor notices warm bodies that move. A snake, which is as cool as the ground, can be missed.'],
    ],
    ['🐅', 'Counting tigers with cameras', 'India counts its wild tigers with thousands of camera traps. A sensor notices the animal and the camera takes a picture. Each tiger has its own pattern of stripes, like a fingerprint, so computers can tell them apart.'],
    [
      ['How do people tell two tigers apart in a photo?', 'By their stripes. No two tigers have the same pattern.'],
      ['Is a rose a herb, a shrub or a tree?', 'A shrub: hard stems that branch near the ground.'],
    ],
  ],
  [
    'Food that keeps us healthy',
    ['b6-platequiz', 'b6-mealtime', 'b6-cricketer'],
    'Imagine you eat only rice for a whole year. You are never hungry. Are you healthy?',
    [
      ['Every group has a job', 'Carbohydrates and fats give energy. Proteins build the body. Vitamins and minerals protect it. Fibre and water keep everything moving.'],
      ['Food miles', 'Food that grows near you needs little transport, is fresher, and is better for the Earth.'],
    ],
    ['🧑‍🚀', 'Dinner in space', 'Astronauts lose bone and muscle because they float all day. So experts plan every meal and they train about two hours a day. They also eat at fixed times, because the Sun rises about 16 times a day up there!'],
    [
      ['Which foods build the body?', 'Foods with protein: dal, beans, eggs, milk, fish and nuts.'],
      ['Why is only rice not enough?', 'It has much energy, but too little protein, vitamins and minerals.'],
    ],
  ],
  [
    'Finding magnets',
    ['b6-magnet', 'b6-sleep', 'b6-float'],
    'Two grey metal bars look exactly the same. One is a magnet, the other is only iron. How do you find out, with nothing else in your hands?',
    [
      ['Two poles', 'Every magnet has a north and a south pole. Equal poles push each other away, different poles pull. Cut a magnet in two, and each half has both poles again.'],
      ['Only pushing is proof', 'A magnet pulls iron and also another magnet. But only two magnets can push each other away.'],
    ],
    ['🧭', 'The biggest magnet we know at home', 'The Earth itself is a weak magnet, so a compass needle points north and south. Some birds and sea turtles can feel this field and use it to find their way over thousands of kilometres.'],
    [
      ['How do you prove that something is a magnet?', 'Show that it can push another magnet away.'],
      ['What do you get if you cut a magnet in half?', 'Two smaller magnets, each with two poles.'],
    ],
    {
      title: 'Where is a magnet strongest?',
      need: ['a bar magnet', 'steel paper clips', 'a sheet of paper'],
      steps: ['Put the clips on the paper and lay the magnet in the middle of them.', 'Lift the magnet slowly.', 'Count the clips at both ends and in the middle.'],
      see: 'Most clips hang at the two ends. These are the poles.',
      safe: 'Keep magnets away from phones, bank cards and heart pacemakers, and never put small magnets in your mouth.',
    },
  ],
  [
    'Measuring length',
    ['b6-ruler', 'b6-pencil'],
    'Measure your desk with your hand, and let a friend do it too. Why do you get different numbers?',
    [
      ['Everybody needs the same unit', 'Hands and feet differ from person to person. So the whole world agreed on the metre: 100 centimetres, or 1000 millimetres.'],
      ['Measuring with sound', 'Our sensor sends a sound that we cannot hear and waits for the echo. Sound travels about 343 metres each second, so the time tells the distance.'],
    ],
    ['🦇', 'Bats see with their ears', 'A bat calls and listens to the echo, many times a second. In full darkness it can catch a flying moth. Ships use the same idea, called sonar, to measure how deep the sea is.'],
    [
      ['How many centimetres are 2 and a half metres?', '250 centimetres.'],
      ['Why does the program divide the time of the echo by two?', 'The sound goes there and back. We want only one way.'],
    ],
  ],
  [
    'What things are made of',
    ['b6-conductor', 'b6-seethrough', 'b6-phonepen'],
    'Why is a pan made of metal, but its handle of plastic? Why not the other way round?',
    [
      ['Choose by property', 'Hard or soft, shiny or dull, clear or not, lets electricity through or not: we choose a material for what it can do.'],
      ['Clear, cloudy, blocked', 'Transparent things let light straight through. Translucent things, like oiled paper, let some through. Opaque things stop it.'],
    ],
    ['🧑‍🚀', 'A gold window', 'The outer visor of an astronaut’s helmet has a layer of gold, so thin that you can see through it. It lets enough light in but sends back the dangerous strong rays of the Sun.'],
    [
      ['Is paper transparent, translucent or opaque?', 'Thin paper is translucent. A thick pile is opaque.'],
      ['Which materials let electricity through?', 'Metals, and also graphite, as in a pencil.'],
    ],
  ],
  [
    'Hot, cold, and how much',
    ['b6-thermometer', 'b6-hands'],
    'Put one hand in warm water and one in cold water. Then put both into the same bowl. Why do your hands disagree?',
    [
      ['Skin is not a thermometer', 'Your skin only feels warmer or colder than before. A thermometer gives the same number to everybody.'],
      ['The Celsius scale', 'Water freezes at 0 degrees and boils at 100 degrees Celsius, at sea level. A healthy body has about 37 degrees.'],
    ],
    ['🌡️', 'The coldest place on Earth', 'In Antarctica a station measured minus 89 degrees Celsius. At that temperature a normal thermometer with mercury is frozen solid. So scientists use electronic sensors, like ours but built for the cold.'],
    [
      ['What is the normal temperature of your body?', 'About 37 degrees Celsius.'],
      ['Why can we not trust our hands?', 'They only compare with what they felt before.'],
    ],
  ],
  [
    'Ice, water, steam',
    ['b6-states', 'b6-vaccine'],
    'A glass of ice water is wet on the outside, but it has no hole. Where does that water come from?',
    [
      ['Evaporation and condensation', 'Water turns into invisible vapour: evaporation. Vapour touches something cold and becomes water again: condensation.'],
      ['Cooling by drying', 'When water evaporates it takes heat away. That is why a clay pot keeps water cool, and why you shiver after a bath.'],
    ],
    ['🪐', 'Geysers on an icy moon', 'Enceladus, a small moon of Saturn, is covered with ice. A spacecraft flew past and saw jets of water vapour and ice shooting into space. So there must be liquid water under the ice. It is one of the places where scientists want to look for life.'],
    [
      ['Where do the drops on a cold glass come from?', 'From water vapour in the air. It cools at the glass and becomes liquid.'],
      ['Why do wet clothes dry faster on a windy day?', 'The wind takes the moist air away, so more water can evaporate.'],
    ],
  ],
  [
    'Separating with a spin',
    ['b6-spinner', 'b6-recycle'],
    'You have mixed rice and salt by mistake. Then somebody adds iron pins. How do you get all three back?',
    [
      ['Use a difference', 'Size: use a sieve. Weight: let it settle or use the wind. Magnetic: use a magnet. Dissolves: add water and filter.'],
      ['Spin it', 'Churning curd brings the light butter together. Spinning quickly pushes heavy things outwards, so light and heavy separate.'],
    ],
    ['🧺', 'Spinning 1000 times a minute', 'A washing machine spins the wet clothes about 1000 times each minute. The drum pushes the clothes around in a circle, but the water flies out through the holes. Farms use big spinning machines to take cream from thousands of litres of milk.'],
    [
      ['How do you separate salt from water?', 'Let the water evaporate. The salt stays.'],
      ['Why does the wind separate grain and husk?', 'The husk is much lighter, so the wind carries it away.'],
    ],
  ],
  [
    'How living things answer',
    ['b6-mimosa', 'b6-flytrap'],
    'Touch a touch-me-not plant, and its leaves fold up. It has no muscles and no brain. Is it alive like you?',
    [
      ['Signs of life', 'Living things grow, breathe, need food, get rid of waste, answer to touch or light, and can have young ones.'],
      ['Plants move too', 'Roots grow down and shoots grow towards the light. It is slow, so you only see it after days.'],
    ],
    ['🪴', 'A plant that counts', 'The Venus flytrap catches insects with its leaves. One touch of its fine hairs does nothing. Only a second touch within about 20 seconds closes the trap. So the plant does not waste energy on a drop of rain.'],
    [
      ['A car moves and needs fuel. Is it alive?', 'No. It does not grow, and it cannot have young ones.'],
      ['How does a plant answer to light?', 'Its shoot bends and grows towards it.'],
    ],
  ],
  [
    'Using nature with care',
    ['b6-tank', 'b6-sunpanel', 'b6-firki'],
    'Your tank is full but the pump keeps running for one hour. How many buckets of water are gone?',
    [
      ['Renewable or not', 'Sun, wind and flowing water come back every day. Coal and oil took millions of years to form and will run out.'],
      ['Water for everybody', 'Most water on Earth is salty. Only about 3 of 100 litres are fresh, and most of that is frozen. So every litre counts.'],
    ],
    ['🌞', 'A power station in the desert', 'In Bhadla, in Rajasthan, millions of solar panels cover an area as big as a town. Many solar parks turn their panels slowly with the Sun, and robots brush off the dust without using water.'],
    [
      ['Name two renewable resources.', 'For example sunlight, wind, and water.'],
      ['Why do we turn a solar panel towards the Sun?', 'Then more light falls on it, and it makes more electricity.'],
    ],
  ],
  [
    'Looking at the stars',
    ['b6-stars', 'b6-twinkle', 'b6-starsky'],
    'You see a star tonight. It may not exist any more. How can that be?',
    [
      ['Pictures in the sky', 'People joined stars to pictures, called constellations. The Big Dipper, or Saptarishi, helps to find the Pole Star in the north.'],
      ['Why stars twinkle', 'Their light passes through moving air and bends a little each moment. Planets are nearer and look like tiny discs, so they twinkle much less.'],
    ],
    ['🔭', 'Light from long ago', 'Light from the Sun needs about 8 minutes to reach us. From the next star it needs more than 4 years. From some stars that you can see with your own eyes, it needs hundreds of years. Looking far away means looking into the past.'],
    [
      ['How can you tell a planet from a star?', 'A planet shines steadily, a star twinkles.'],
      ['Why can we not see the stars in the day?', 'The bright blue sky is much brighter than they are.'],
    ],
  ],
]

export const BOOK_7: Short[] = [
  [
    'Finding out like a scientist',
    ['b7-mystery', 'b7-notebook', 'b7-xray'],
    'Here is a closed box with two wires. You may not open it. How can you find out what is inside?',
    [
      ['Test, do not guess', 'Connect a battery and a lamp, look what happens, and think: which parts would do exactly that?'],
      ['Write it down at once', 'A notebook remembers better than you do. Write the number, the unit and the time, also when the result looks strange.'],
    ],
    ['🧑‍🚀', 'A notebook on Mars', 'The rover Perseverance writes down the temperature, wind and dust of Mars day after day. No person has ever been there, but scientists on Earth read its notebook each morning and plan its next day.'],
    [
      ['Why must a measurement have a unit?', 'The number 20 alone could mean degrees, centimetres or seconds.'],
      ['What do you do with a result that looks wrong?', 'Write it down and measure again. It may be a mistake, or a discovery.'],
    ],
  ],
  [
    'Acids and bases',
    ['b7-indicator', 'b7-acidquiz', 'b7-spy'],
    'A bit of turmeric on a white shirt is yellow. Wash it with soap and it turns red! Is that magic?',
    [
      ['Natural indicators', 'Turmeric, red cabbage, and red hibiscus flowers change their colour with acids or bases. Soap is a base, so turmeric turns red.'],
      ['Neutralisation', 'An acid and a base can cancel each other. An ant’s sting has an acid in it, and a little baking soda paste can help.'],
    ],
    ['🌊', 'The sea is changing', 'The sea takes up part of the carbon dioxide that we put into the air. This makes the water a little less basic. Corals and shells then find it harder to build their hard parts. Scientists watch the sea with floating robots.'],
    [
      ['What colour does turmeric get with soap?', 'Red, because soap is a base.'],
      ['Why does a farmer put lime on sour soil?', 'Lime is a base. It neutralises the acid in the soil.'],
    ],
    {
      title: 'Red cabbage knows the answer',
      need: ['red cabbage water (let a grown-up cook it)', 'lemon juice', 'baking soda in water', '3 clear glasses'],
      steps: ['Pour a little cabbage water into each glass.', 'Add lemon juice to the first and baking soda water to the second. Leave the third as it is.', 'Compare the three colours.'],
      see: 'The acid turns it red or pink. The base turns it blue or green.',
      safe: 'Use only kitchen things. Do not taste the glasses, and never mix cleaning liquids.',
    },
  ],
  [
    'Build your own switch',
    ['b7-safetypin'],
    'The switch on the wall is broken, and the shop is closed. In the drawer there is a safety pin. Is that enough to switch a lamp on and off?',
    [
      ['A switch is only a gap', 'A switch opens and closes the path of the current. Open means a gap, and the lamp is off everywhere in the loop at once. Closed means no gap.'],
      ['Before or after the lamp?', 'It makes no difference to the lamp. One gap anywhere stops the whole loop.'],
    ],
    ['🖥️', 'Billions of tiny switches', 'The chip in a phone has billions of switches, so small that thousands fit across one hair. Nobody presses them: electricity itself switches them on and off. A whole computer is made of that one idea.'],
    [
      ['Why does the lamp go off when the switch is after the lamp?', 'The current needs a full loop. A gap anywhere stops it everywhere.'],
      ['Which parts of a switch must be metal, and which must not?', 'The parts that touch must be metal. The part you hold must be an insulator.'],
    ],
  ],
  [
    'Metals and non-metals',
    ['b7-metal', 'b7-bell', 'b7-rust'],
    'Gold can be hammered so thin that light shines through it. What would happen to a piece of coal?',
    [
      ['What metals can do', 'Most metals shine, ring when you hit them, can be hammered flat and pulled into wires, and carry heat and electricity.'],
      ['Rust', 'Iron rusts where air and water meet. Paint, oil or a layer of zinc keeps them away.'],
    ],
    ['🗼', 'A pillar that does not rust', 'The Iron Pillar of Delhi is about 1600 years old and stands in the open air, yet it has hardly rusted. A thin protective layer formed on it, because of the special way the iron was made. Scientists still study it.'],
    [
      ['Why are electric wires made of copper?', 'Copper carries electricity very well and can be pulled into thin wires.'],
      ['What does iron need to rust?', 'Air and water together.'],
    ],
  ],
  [
    'Melting, freezing, burning',
    ['b7-melt', 'b7-fire'],
    'A candle gets shorter when it burns. The wax that runs down becomes hard again. Two different things happen here. Which ones?',
    [
      ['Physical change', 'Melting, freezing, cutting and folding change how something looks. It is still the same substance, and often you can go back.'],
      ['Chemical change', 'Burning, rusting and cooking make new substances. Signs are heat, light, gas, a new colour or a new smell.'],
    ],
    ['🚀', 'A chemical change that flies', 'The main engines of the Space Shuttle burned hydrogen with oxygen. The new substance was water! Hot steam shot out below, and the rocket rose. A physical change could never give so much energy.'],
    [
      ['Is melting ice a physical or a chemical change?', 'Physical. It is still water.'],
      ['How do you know that burning paper is a chemical change?', 'New substances form: ash, smoke and gases. You cannot get the paper back.'],
    ],
  ],
  [
    'Growing up and good habits',
    ['b7-screentime', 'b7-kind'],
    'Who decides when you put the phone away: you, or the phone?',
    [
      ['A time of change', 'Between about 10 and 19 years the body grows fast, the voice and skin may change, and feelings can be strong. This happens to everybody, only not at the same time.'],
      ['Sleep is work', 'While you sleep, your body grows and your brain sorts the day. Teenagers need about 8 to 10 hours.'],
    ],
    ['🧠', 'A brain under construction', 'The part of the brain that plans and says “stop” is ready only at about 25 years. So good habits and small helpers, like your timer, are a smart idea. Pilots use checklists and timers for the same reason.'],
    [
      ['Why do 13-year-olds often differ so much in height?', 'The growth starts at different ages. All of that is normal.'],
      ['Name a good habit for the evening.', 'For example: no screen in the last hour before sleeping.'],
    ],
  ],
  [
    'How heat travels',
    ['b7-sunshade', 'b7-fan', 'b7-strip', 'b7-breeze'],
    'The sand is burning hot, but the sea beside it is cool. The same Sun shines on both. Why?',
    [
      ['Three ways', 'Conduction: heat moves through a solid, like a spoon. Convection: warm air or water rises and carries heat. Radiation: heat comes without any material, as from the Sun.'],
      ['Sea breeze', 'Land heats up faster than water. Warm air over the land rises, and cool air from the sea flows in.'],
    ],
    ['🛰️', 'Too hot and too cold at once', 'In space there is no air to carry heat away. The sunny side of a satellite can get hotter than boiling water, while the shady side is far below freezing. Shiny foil sends the sunlight back, and pipes carry heat from one side to the other.'],
    [
      ['How does the Sun’s heat reach us through empty space?', 'By radiation. It needs no material.'],
      ['Why do we feel cooler with a fan, though the air is not colder?', 'Moving air takes heat away from the skin and dries our sweat.'],
    ],
  ],
  [
    'Measuring time and speed',
    ['b7-stopwatch', 'b7-speed', 'b7-waterclock'],
    'Two runners cross the line together, as far as your eyes can tell. How can the judge still know who won?',
    [
      ['Something that repeats', 'To measure time we count something that repeats steadily: a pendulum, a quartz crystal, or the turning Earth.'],
      ['Speed', 'Speed is the distance divided by the time. 100 metres in 20 seconds is 5 metres each second.'],
    ],
    ['⏱️', 'Clocks that lose no second', 'The best atomic clocks would be wrong by less than one second in the whole age of the universe. Satellites for navigation carry atomic clocks, because an error of one millionth of a second would put you 300 metres away from your real place.'],
    [
      ['A cyclist rides 30 km in 2 hours. What is the average speed?', '15 kilometres per hour.'],
      ['What does a pendulum’s swing time depend on?', 'On its length, not on the weight of the bob.'],
    ],
  ],
  [
    'Breathing and eating',
    ['b7-breathe', 'b7-food', 'b7-ventilator'],
    'You can live many days without food, but only a few minutes without air. What does the body do with it?',
    [
      ['Breathing in and out', 'The diaphragm moves down, the chest gets bigger, and air flows in. Oxygen goes into the blood and carbon dioxide comes out.'],
      ['The long way of food', 'Mouth, food pipe, stomach, small intestine, large intestine. Most of the useful part goes into the blood in the small intestine, which is about 6 metres long.'],
    ],
    ['🐄', 'Eating the same grass twice', 'A cow swallows grass quickly and stores it in a big stomach room. Later it brings the grass back into the mouth and chews again. Tiny living helpers in the stomach break down the grass, which we could not digest at all.'],
    [
      ['Where does most of the food go into the blood?', 'In the small intestine.'],
      ['Why do we breathe faster after running?', 'The muscles need more oxygen and make more carbon dioxide.'],
    ],
  ],
  [
    'Light makes food',
    ['b7-sunmeter', 'b7-leaf'],
    'A tiny seed becomes a tree that weighs tons. Where does all that weight come from? Not from the soil!',
    [
      ['Photosynthesis', 'Leaves take carbon dioxide from the air and water from the roots. With sunlight they make sugar, and give off oxygen.'],
      ['Plants breathe too', 'Plants use oxygen day and night, just as we do. But in the light they make much more oxygen than they use.'],
    ],
    ['🥬', 'Salad in a building', 'In vertical farms plants grow on shelves in a closed hall, without soil and without sun. Pink light from red and blue LEDs gives them just the colours they use most. They need about a tenth of the water of a field.'],
    [
      ['What three things does a leaf need to make food?', 'Light, water and carbon dioxide.'],
      ['Why are most leaves green?', 'Chlorophyll uses red and blue light, and sends green light back.'],
    ],
  ],
  [
    'Light goes straight',
    ['b7-shadow', 'b7-beam', 'b7-laser'],
    'Why can you hear someone around a corner, but not see them?',
    [
      ['Shadows', 'Light travels in straight lines. Where an opaque thing stops it, a shadow forms. The nearer the thing is to the lamp, the bigger the shadow.'],
      ['Mirrors send it back', 'A flat mirror sends light back at the same angle. In the mirror, your left hand seems to be a right hand.'],
    ],
    ['🌕', 'Mirrors on the Moon', 'Astronauts left special mirrors on the Moon. Scientists shine a laser at them and measure how long the light needs, about 2.5 seconds there and back. So they know the distance within centimetres, and that the Moon moves away by about 4 centimetres each year.'],
    [
      ['What three things do you need for a shadow?', 'Light, an opaque thing, and a place for the shadow to fall on.'],
      ['Why is the word AMBULANCE written backwards on the car?', 'So that drivers can read it in their mirror.'],
    ],
  ],
  [
    'Sun, Earth and Moon',
    ['b7-moon', 'b7-eclipse'],
    'The Moon makes no light of its own. So why does it shine, and why does it change its shape?',
    [
      ['Half of it is always bright', 'The Sun always lights one half of the Moon. As the Moon goes around us, we see more or less of that bright half.'],
      ['Eclipses', 'Solar eclipse: the Moon stands between the Sun and us. Lunar eclipse: the Earth’s shadow falls on the Moon. Never look at the Sun without special eclipse glasses.'],
    ],
    ['🇮🇳', 'Near the south pole of the Moon', 'In August 2023 India’s Chandrayaan-3 was the first spacecraft to land near the Moon’s south pole. It landed when the Sun rose there, because its solar panels needed the light. One day on the Moon lasts about 14 of our days, and then comes a night just as long.'],
    [
      ['Why does the Moon change its shape?', 'It goes around us, so we see different parts of its bright half.'],
      ['What stands in the middle in a lunar eclipse?', 'The Earth, and its shadow falls on the Moon.'],
    ],
  ],
]

export const BOOK_8: Short[] = [
  [
    'A fair test',
    ['b8-fairtest'],
    'Company A says: “9 of 10 people got well in a week with our syrup!” What question should you ask at once?',
    [
      ['Variables', 'You change one thing (the cause), measure one thing (the effect), and keep all the rest the same.'],
      ['The control group', 'Most colds are gone in a week anyway. Only a second group without the syrup shows if the syrup did anything.'],
    ],
    ['💉', 'How a medicine is tested', 'New medicines are tested with thousands of people. Half get the real one and half get an empty one, and neither they nor the doctors know who got which. Only then are hopes and wishes kept out of the result.'],
    [
      ['What is a control?', 'A test without the change, to compare with.'],
      ['Why do the doctors not know who got the real medicine?', 'So that their hopes do not change what they see and write.'],
    ],
  ],
  [
    'The world we cannot see',
    ['b8-curd', 'b8-handwash', 'b8-yeastgas'],
    'There are more bacteria living on and in you than there are people on Earth. Should you be worried?',
    [
      ['Friends and enemies', 'Bacteria make curd, yeast lifts bread, fungi make compost. Only a small part of all microbes makes us ill.'],
      ['Keeping food fresh', 'Cold slows microbes down. Drying, salt and sugar take away their water. Boiling kills most of them.'],
    ],
    ['🧫', 'A mouldy dish that saved millions', 'In 1928 Alexander Fleming saw that a mould in a forgotten dish had killed the bacteria around it. From it came penicillin, the first well-known antibiotic. Antibiotics help against bacteria, but not against viruses like those of a cold.'],
    [
      ['Why does milk last longer in the fridge?', 'The cold slows down the bacteria.'],
      ['Do antibiotics help against a cold?', 'No. Colds come from viruses.'],
    ],
  ],
  [
    'Staying healthy',
    ['b8-fever', 'b8-sanitiser', 'b8-outbreak'],
    'One sick person sits in a full classroom. What can everybody do so that tomorrow there are not ten?',
    [
      ['Two kinds of illness', 'A cold, flu or TB can pass from one person to another. Diabetes or asthma cannot. Good food, sleep and movement help to prevent many illnesses.'],
      ['Vaccines', 'A vaccine shows the body a harmless part of a germ. The body learns, and answers fast when the real one comes.'],
    ],
    ['🌍', 'An illness that is gone', 'Smallpox killed hundreds of millions of people. Thanks to vaccines all over the world it was declared gone in 1980. It is the only human illness we have removed completely. The first vaccine came from a doctor who noticed that people who milked cows did not get smallpox.'],
    [
      ['Is diabetes contagious?', 'No. It does not spread from person to person.'],
      ['What does a vaccine teach the body?', 'To know a germ before the real one comes.'],
    ],
  ],
  [
    'What a current can do',
    ['b8-crane', 'b8-cutoff', 'b8-lemon'],
    'The same current can lift a car, toast your bread and burn a house down. How does one thing do all that?',
    [
      ['The magnetic effect', 'In 1820 Hans Christian Ørsted saw a compass needle move beside a wire with a current. Nobody had known before that electricity and magnetism belong together.'],
      ['The heating effect', 'A current warms every wire. More current, more resistance and more time give more heat. Thin nichrome wire is made to get hot.'],
      ['Cells and batteries', 'Two different metals in a liquid that conducts make a small cell. Even a lemon with a copper and a zinc piece works.'],
    ],
    ['🚄', 'A train that floats', 'Maglev trains have strong electromagnets and float a few centimetres above or around their track. With no wheels on rails there is very little friction. A test train in Japan has reached 603 kilometres per hour.'],
    [
      ['What happens to an electromagnet when you switch off the current?', 'It is no longer a magnet.'],
      ['Why do we need fuses?', 'They open the loop when the current gets too big, before a wire can start a fire.'],
    ],
  ],
  [
    'Pushes, pulls and gravity',
    ['b8-tilt', 'b8-force', 'b8-quake'],
    'You jump up, and you always come down. Nobody touches you. What pulls?',
    [
      ['Contact or not', 'Pushing, muscles and friction need touch. Gravity, magnets and electric charges act from a distance.'],
      ['Mass and weight', 'Your mass is how much matter you are, in kilograms. Your weight is the pull of gravity on you, in newtons. On the Moon your weight is about one sixth, but your mass is the same.'],
    ],
    ['🧑‍🚀', 'Why astronauts float', 'At the height of the space station gravity is still almost as strong as here. The station and the astronauts fall around the Earth together, all the time, so they float inside it. It is an endless fall that never hits the ground.'],
    [
      ['What is the unit of force?', 'The newton.'],
      ['Does your mass change on the Moon?', 'No. Only your weight changes.'],
    ],
    {
      title: 'A fork that balances',
      need: ['2 forks', 'a cork or a potato piece', 'a wooden toothpick', 'a glass'],
      steps: ['Push both forks into the cork, left and right, pointing down like two arms.', 'Push the toothpick into the middle below the cork.', 'Put the tip of the toothpick on the rim of the glass and let go slowly.'],
      see: 'It stays there! The heavy forks hang below the tip, so the centre of gravity is under the support.',
      safe: 'Forks and toothpicks are pointed: keep them away from faces, and put the glass in the middle of the table.',
    },
  ],
  [
    'Air pressure and storms',
    ['b8-cyclone', 'b8-lightning'],
    'The air on your open hand weighs about as much as a grown-up. Why does your hand not go down?',
    [
      ['Pressure is force on an area', 'The same force on a small area gives a high pressure. So a nail goes in with its tip, and a school bag has wide straps.'],
      ['How a cyclone grows', 'Warm, wet air rises over a warm sea. The pressure below falls, more air rushes in, and the turning Earth makes it spin.'],
    ],
    ['🛰️', 'Warned five days before', 'Satellites watch every cyclone, and computers calculate its way. In 1999 a super cyclone killed about ten thousand people in Odisha. In 2019 a very strong one came again, but over a million people had been brought to safe places in time, and very few died.'],
    [
      ['Why does the air not crush us?', 'The air and the liquids inside us push outwards just as strongly.'],
      ['What should you do in a thunderstorm in an open field?', 'Never stand under a tree. Go into a house or a car.'],
    ],
  ],
  [
    'The world is made of particles',
    ['b8-particles', 'b8-syringe'],
    'Open a perfume bottle in one corner. After a minute you smell it in the other. Who carried it?',
    [
      ['Solid, liquid, gas', 'In solids particles are close and hold tight. In liquids they slide. In gases they fly with lots of empty space between them. So you can press a gas together, but hardly a stone.'],
      ['Spreading by itself', 'Moving particles mix by themselves. This is diffusion. It is faster when it is warmer.'],
    ],
    ['🔬', 'A film with atoms', 'In 2013 scientists moved single molecules on a copper plate, took pictures, and made a tiny film of a boy with a ball. They had to cool it to minus 268 degrees, because at room temperature the particles would not stand still.'],
    [
      ['Why can you press the air in a syringe together, but not water?', 'In a gas there is much empty space between the particles, in a liquid hardly any.'],
      ['Does the perfume spread faster on a hot or a cold day?', 'On a hot day. The particles move faster.'],
    ],
  ],
  [
    'Elements, compounds, mixtures',
    ['b8-mixture', 'b8-elementquiz', 'b8-split', 'b8-sulphide'],
    'Sodium explodes in water. Chlorine is a poisonous gas. Together they are on your chips. How can that be?',
    [
      ['A compound is something new', 'Sodium and chlorine join to make table salt. A compound has quite different properties from its elements.'],
      ['Mixtures keep what they had', 'In a mixture nothing new forms, and you can separate the parts with simple means: a sieve, a magnet, water, or heat.'],
    ],
    ['📱', 'Dozens of elements in your pocket', 'A phone holds dozens of different elements: gold and copper for the contacts, lithium in the battery, indium in the screen. One ton of old phones has much more gold than one ton of rock from a gold mine. So recycling is like mining in a city.'],
    [
      ['Is water an element?', 'No. It is a compound of hydrogen and oxygen.'],
      ['Is brass an element?', 'No. It is a mixture of copper and zinc, called an alloy.'],
    ],
  ],
  [
    'Solutions',
    ['b8-saltwater', 'b8-stirrer', 'b8-egg'],
    'You stir sugar into water until it is gone. Is it really gone? How could you prove it?',
    [
      ['How much fits?', 'At a given temperature only a certain amount dissolves. Then the solution is saturated, and the rest stays at the bottom.'],
      ['Density', 'Salt water is denser than fresh water. So an egg sinks in fresh water and floats in very salty water.'],
      ['Gases dissolve too', 'Fish breathe oxygen that is dissolved in water. Cold water holds more gas than warm water.'],
    ],
    ['🌊', 'A sea in which you cannot sink', 'The Dead Sea has about ten times as much salt as the ocean. People lie on it like on a bed and read a newspaper. But almost nothing can live in it, and that gave it its name.'],
    [
      ['How do you prove that the sugar is still there?', 'Weigh it, or let the water evaporate. The sugar stays.'],
      ['Why do fish gasp at the surface in hot weather?', 'Warm water holds less oxygen.'],
    ],
  ],
  [
    'Mirrors and lenses',
    ['b8-bounce', 'b8-focus', 'b8-suncatcher'],
    'Look at yourself in a spoon: on one side you stand on your head, on the other you do not. Why?',
    [
      ['Curved mirrors', 'A concave mirror collects light, and shows far things upside down. A convex mirror spreads light and shows a small, wide picture.'],
      ['Lenses bend light', 'A convex lens is thick in the middle and brings light together. A concave lens is thin in the middle and spreads it.'],
    ],
    ['🔭', 'A mirror made of 18 pieces', 'The main mirror of the James Webb telescope is 6.5 metres wide, too big for any rocket. So it was made of 18 gold-covered pieces that were folded, and opened in space. Tiny motors move each one until all light meets in one point.'],
    [
      ['Which mirror does a dentist use, and why?', 'A concave one: close up it shows the tooth bigger.'],
      ['Which lens is in a magnifying glass?', 'A convex lens.'],
    ],
  ],
  [
    'Calendars from the sky',
    ['b8-mooncal', 'b8-sundial', 'b8-holdmoon'],
    'Why does Diwali come on a different date each year, but your birthday does not?',
    [
      ['Day, month, year', 'The Earth turns: a day. The Moon goes through its phases: a month of about 29 and a half days. The Earth goes around the Sun: a year of about 365 and a quarter days.'],
      ['Leap years', 'Four quarters of a day make one extra day. So every fourth year has a 29th of February, with a few exceptions.'],
    ],
    ['🕰️', 'A sundial of 27 metres', 'In Jaipur stands a sundial as high as a house, built about 300 years ago. Its shadow moves about one millimetre each second, so you can watch time pass. It can tell the time to about two seconds.'],
    [
      ['Why do we need leap years?', 'A year is about a quarter of a day longer than 365 days.'],
      ['Which is longer: a year of 12 moon months, or a Sun year?', 'The Sun year, by about 11 days.'],
    ],
  ],
  [
    'Living together in nature',
    ['b8-forest', 'b8-counter', 'b8-frogs'],
    'In one national park the wolves came back. Soon more trees grew at the rivers. What do wolves have to do with trees?',
    [
      ['Food chains and webs', 'Plants make food, plant-eaters eat them, meat-eaters eat those. Many chains together make a web. Pull one thread, and all the others move.'],
      ['The cleaners', 'Fungi and bacteria break down dead plants and animals. Without them, all the useful minerals would stay locked in old leaves.'],
    ],
    ['🐺', 'The wolves of Yellowstone', 'Wolves returned to Yellowstone park in 1995. There were fewer deer then, and they ate fewer young trees in some valleys. Trees grew, beavers and birds came back. Scientists still discuss how much of it was due to the wolves: nature is complicated.'],
    [
      ['What would happen without fungi and bacteria?', 'Dead things would pile up, and the soil would run out of minerals.'],
      ['What does a deer depend on?', 'On plants, water, and also on hunters that keep the herd healthy.'],
    ],
  ],
  [
    'Our only home',
    ['b8-savelight', 'b8-planet'],
    'Venus is nearly as big as the Earth, but it is hot enough there to melt lead. What went wrong?',
    [
      ['Why life fits here', 'Earth has the right distance from the Sun, liquid water, air with oxygen, and a layer of ozone that stops harmful rays.'],
      ['The greenhouse effect', 'Some gases let sunlight in but hold heat back. A little of this keeps us alive. Too much heats the whole Earth.'],
    ],
    ['🛰️', 'Looking for another Earth', 'Astronomers know more than 5000 planets around other stars. A few of them may be warm enough for liquid water. But the nearest is so far away that our fastest spacecraft would need thousands of years. So let us take care of this one.'],
    [
      ['Would Earth be better without any greenhouse gases?', 'No. It would be about minus 18 degrees, too cold for us.'],
      ['Name three ways to use less electricity at home.', 'LED lamps, switching off what nobody needs, and setting the cooling a few degrees higher.'],
    ],
  ],
]
