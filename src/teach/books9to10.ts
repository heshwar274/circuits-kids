import type { Short } from './make'

// ======================================================================
// 📖 Teaching sessions for the school-book missions of Classes 9 and 10: one for each chapter of the book.
// ======================================================================

export const BOOK_9: Short[] = [
  [
    'How sure is a measurement?',
    ['b9-average', 'b9-modeltest'],
    'Five friends measure the same table and get five different numbers. Who is right?',
    [
      ['Errors are normal', 'Every measurement has an uncertainty. A good scientist says it: 120 centimetres, plus or minus half a centimetre.'],
      ['Accurate or precise', 'Precise means: the readings are close to each other. Accurate means: they are close to the true value. A wrong ruler can be very precise and still not accurate.'],
    ],
    ['🛰️', 'Lost because of a unit', 'In 1999 the Mars Climate Orbiter was lost. One team had worked in pounds, the other in newtons, and nobody noticed. The spacecraft came too close to Mars. Since then every number must carry its unit.'],
    [
      ['Why does an average help?', 'Readings that are too big and too small partly cancel.'],
      ['When does an average not help?', 'When every reading is wrong in the same way, for example with a bad ruler.'],
    ],
  ],
  [
    'Inside a cell',
    ['b9-cellgate', 'b9-cellquiz', 'b9-carrot'],
    'You have about 30 million million cells. Each one has its own power station, its own plan and its own door. Let us go in!',
    [
      ['Two kinds of cells', 'Bacteria have simple cells without a nucleus: prokaryotic. Plants, animals and fungi have cells with a nucleus: eukaryotic.'],
      ['Osmosis', 'Water moves through a membrane to the side with less water and more salt or sugar. So raisins swell in water, and cucumber with salt gets wet.'],
    ],
    ['🧬', 'Cells as medicine', 'Doctors can take defence cells from a sick person, teach them in a laboratory to find cancer cells, and give them back. This is called CAR-T therapy. For some kinds of blood cancer it has helped people when nothing else did.'],
    [
      ['What happens to a raisin in water?', 'Water goes in by osmosis, and it swells.'],
      ['Which cells have a cell wall?', 'Cells of plants, fungi and most bacteria. Animal cells have none.'],
    ],
    {
      title: 'A potato that pulls water',
      need: ['2 equal strips of raw potato', '2 glasses of water', '3 spoons of salt', 'a ruler'],
      steps: ['Stir the salt into one glass. Label the glasses.', 'Measure both strips and put one into each glass.', 'After 30 minutes measure and bend both.'],
      see: 'The strip in plain water is firm and maybe longer. The one in salt water is soft and shorter: water left its cells.',
      safe: 'Let a grown-up cut the potato. Do not eat the strips afterwards.',
    },
  ],
  [
    'Tissues work as teams',
    ['b9-nerve', 'b9-muscle', 'b9-finger'],
    'You step on a stone, and your foot lifts before you think. Which teams of cells worked together?',
    [
      ['Four animal tissues', 'Epithelial tissue covers. Connective tissue joins and carries: bone, blood, fat. Muscle tissue moves. Nervous tissue sends messages.'],
      ['Plant tissues', 'Meristem makes new cells at the tips. Xylem carries water up, and phloem carries sugar.'],
    ],
    ['🦾', 'A hand that listens to nerves', 'A modern artificial hand has small sensors on the skin of the arm. They feel the tiny electric signals of the muscles. The person thinks “close”, and the hand closes. Some hands even send a feeling of touch back.'],
    [
      ['Is blood a tissue?', 'Yes, a connective tissue: it joins all parts of the body.'],
      ['Why does a muscle need a partner?', 'It can only pull. The partner pulls the other way.'],
    ],
  ],
  [
    'Speed',
    ['b9-speed', 'b9-brake'],
    'A car’s speedometer says 60. A police officer, a passenger and a bird may all see a different speed. Is one of them wrong?',
    [
      ['Distance or displacement', 'Walk 3 metres forward and 3 metres back: the distance is 6 metres, the displacement is zero.'],
      ['Acceleration', 'Acceleration says how fast the speed changes. From 0 to 20 metres per second in 10 seconds is 2 metres per second, each second.'],
    ],
    ['🚓', 'A radar gun hears the speed', 'A radar gun sends radio waves at a car. Waves that come back from a car that moves towards you are pressed together a little. From this the gun works out the speed. With the same trick astronomers measure how galaxies fly away.'],
    [
      ['You run once around a 400 metre track. What is your displacement?', 'Zero. You are back at the start.'],
      ['A bus goes from 10 to 20 m/s in 5 seconds. What is its acceleration?', '2 metres per second squared.'],
    ],
  ],
  [
    'Motion in a graph',
    ['b9-graph', 'b9-race'],
    'Can you draw a walk? Look at this line on the board and tell me what the person did.',
    [
      ['Slope', 'In a distance-time graph the slope is the speed. Steep is fast, flat is standing still.'],
      ['Speed-time graphs', 'In a speed-time graph the slope is the acceleration, and the area under the line is the distance.'],
    ],
    ['🚀', 'Reading a launch', 'During a rocket launch the team watches two lines: height and speed over time. If a line leaves its planned band, the computer knows it within a moment. Every landing of a returning rocket is first a curve on a screen.'],
    [
      ['Can a distance-time line go straight up?', 'No. That would mean being in many places at the same moment.'],
      ['What does the area under a speed-time line tell?', 'The distance travelled.'],
    ],
  ],
  [
    'Separating mixtures',
    ['b9-centrifuge', 'b9-cloudy', 'b9-tyndall'],
    'A drop of blood has red cells, white cells, water, salt and more. How do doctors take it apart without hurting the cells?',
    [
      ['Solution, colloid, suspension', 'The size of the bits makes the difference: smallest in a solution, larger in a colloid, largest in a suspension, where they sink.'],
      ['Choose the method', 'Centrifuge by density, distillation by boiling point, chromatography by how fast something creeps along paper, and a magnet for iron.'],
    ],
    ['🩸', 'Blood from the sky', 'In Rwanda and in India drones carry blood and medicine to hospitals that are far away. In the laboratory a centrifuge first separates the blood into red cells, plasma and platelets, so one donation can help three people.'],
    [
      ['Is milk a solution?', 'No, it is a colloid. Tiny drops of fat scatter the light.'],
      ['How can you find out which colours are in a black ink?', 'With paper chromatography: water carries the colours to different heights.'],
    ],
  ],
  [
    'Forces change motion',
    ['b9-crash', 'b9-softfall'],
    'You pull a tablecloth away very quickly, and the plates stay. Would you dare to do it at home?',
    [
      ['Three laws of Newton', 'One: without a force nothing changes its motion. Two: force is mass times acceleration. Three: every force has an equal one back.'],
      ['Why seat belts work', 'The belt and the airbag make you stop more slowly. The same change in more time needs a smaller force.'],
    ],
    ['🛰️', 'Still flying after nearly 50 years', 'Voyager 1 was started in 1977. Its big engines have been off for ages, but it still flies at about 17 kilometres each second. There is hardly anything in space to slow it down. That is the first law, seen over billions of kilometres.'],
    [
      ['Why does a rocket fly in empty space, with no air to push on?', 'It pushes hot gas backwards, and the gas pushes the rocket forwards.'],
      ['Force on 2 kilograms with an acceleration of 3 metres per second squared?', '6 newtons.'],
    ],
  ],
  [
    'Work, energy and machines',
    ['b9-gate', 'b9-energy', 'b9-pulleys'],
    'You hold a heavy bag for ten minutes and sweat. In physics you did no work at all. Is that fair?',
    [
      ['Work', 'Work is force times the distance moved in the direction of the force. Its unit is the joule. No movement, no work.'],
      ['Energy changes its form', 'Height becomes speed, speed becomes heat. The total stays the same.'],
      ['Simple machines', 'Levers, pulleys and ramps let you use less force over a longer way. They do not save work.'],
    ],
    ['🏗️', 'Water as a battery', 'Pumped storage plants pump water up a mountain when there is too much electricity. When it is needed, the water runs down again through turbines. About three quarters of the energy comes back. It is still the biggest kind of battery in the world.'],
    [
      ['How much work is it to lift 10 newtons by 2 metres?', '20 joules.'],
      ['Does a ramp save work?', 'No. It needs less force, but over a longer way.'],
    ],
  ],
  [
    'Inside the atom',
    ['b9-shells', 'b9-atom', 'b9-goldfoil'],
    'If an atom were as big as a cricket stadium, how big would its nucleus be? As a football? As a pea?',
    [
      ['Rutherford’s surprise', 'In 1911 he reported how tiny particles were shot at a gold foil. Most went straight through, a few bounced back. So atoms are nearly empty with a tiny heavy nucleus. In a stadium it would be like a pea.'],
      ['Valence electrons', 'The electrons in the outer shell decide how an atom joins with others. A full outer shell makes it quiet, like helium or neon.'],
    ],
    ['🧪', 'Elements made by people', 'Elements with very many protons are not found in nature. Scientists shoot light atoms at heavy ones and count what forms. Element 118, oganesson, lives for less than a thousandth of a second. Only a few atoms of it have ever been made.'],
    [
      ['What decides which element an atom is?', 'Its number of protons.'],
      ['How many electrons can the K, L and M shells hold?', 'Up to 2, 8 and 18.'],
    ],
  ],
  [
    'Atoms join in fixed amounts',
    ['b9-molecule', 'b9-ratio', 'b9-ions'],
    'Burn a piece of wood and only a little ash is left. Where is the rest? Did it disappear?',
    [
      ['Nothing is lost', 'In a chemical reaction the total mass stays the same. The missing part of the wood went into the air as gases.'],
      ['Molecules and ions', 'Water is made of molecules. Salt is made of charged atoms, called ions: sodium plus and chloride minus hold each other.'],
    ],
    ['⚖️', 'Counting atoms by weighing', 'Nobody can count atoms one by one. Chemists weigh them instead: 12 grams of carbon have about 602 thousand million million million atoms. This huge number is called the Avogadro number, and it makes exact recipes for medicines possible.'],
    [
      ['What is the formula of carbon dioxide?', 'C O 2: one carbon and two oxygen atoms.'],
      ['3 grams of carbon burn with 8 grams of oxygen. What is the mass of the carbon dioxide?', '11 grams. Nothing is lost.'],
    ],
  ],
  [
    'Sound needs a carrier',
    ['b9-belljar'],
    'In films a space ship explodes with a giant boom. Astronauts say: out there it is completely silent. Who is right?',
    [
      ['Pushed from particle to particle', 'Something trembles and pushes the air beside it. The push travels on, but the air itself stays where it is. Where the air is pressed together we speak of a compression, where it is thin of a rarefaction.'],
      ['High and loud', 'Faster trembling makes a higher sound: this is the frequency, measured in hertz. Wider trembling makes it louder: this is the amplitude.'],
      ['Faster in solids', 'Sound travels about 340 metres per second in air, about 1500 in water and about 5000 in steel.'],
    ],
    ['🐋', 'Songs across the ocean', 'Sound travels far in water. Some whales can be heard by other whales hundreds of kilometres away. Ships send out sound too, and listen to the echo to draw maps of the sea floor. This is called sonar.'],
    [
      ['You see lightning and hear the thunder 6 seconds later. How far away is it?', 'About 2 kilometres: 6 × 340 metres.'],
      ['Why can two astronauts hear each other if their helmets touch?', 'The sound goes through the solid helmets. It does not need air.'],
    ],
  ],
  [
    'How life goes on',
    ['b9-seedbox', 'b9-incubator', 'b9-seedwake'],
    'A seed of a date palm lay in the ground for about 2000 years. Then somebody watered it. What do you think happened?',
    [
      ['With one parent or two', 'A potato or a yeast cell needs only one parent: the young ones are copies. With two parents each child is a new mixture.'],
      ['Outside or inside', 'A chick grows in an egg, a human baby in the womb for about nine months, where it gets food and oxygen from its mother.'],
    ],
    ['🌴', 'A tree from the past', 'It grew! In Israel scientists planted date seeds that were about 2000 years old. The first tree was named Methuselah. Seed banks now keep millions of seeds dry and cold, one of them deep in a mountain in the Arctic, for a time when we may need them.'],
    [
      ['What does a seed need to sprout?', 'Water, air and the right warmth.'],
      ['Why do young ones with two parents differ from each other?', 'Each gets a different mixture of genes.'],
    ],
  ],
  [
    'Putting life in order',
    ['b9-key', 'b9-cards', 'b9-detective'],
    'A whale lives in the sea and looks like a fish. Why do scientists put it next to you and not next to a shark?',
    [
      ['What counts', 'Not where it lives or how big it is, but how the body is built. A whale breathes air, and feeds its young with milk.'],
      ['The five kingdoms', 'Monera (bacteria), Protista, Fungi, Plants and Animals. Viruses do not fit in: they cannot live alone.'],
    ],
    ['🧬', 'A bar code for life', 'Today a small piece of DNA is enough to name a species, like a bar code in a shop. With a glass of river water scientists can find out which fish live there, without seeing one. About 2 million species have a name, but there may be many millions more.'],
    [
      ['Is a mushroom a plant?', 'No, it is a fungus. It cannot make its own food from light.'],
      ['Why do we use scientific names?', 'They are the same in every language, so there is no confusion.'],
    ],
  ],
  [
    'Earth is one system',
    ['b9-air', 'b9-watercycle', 'b9-coolroof'],
    'The water you drank today was once in a cloud, in a river, and maybe in a dinosaur. How did it get to you?',
    [
      ['Four spheres', 'Air, water, rock and life. They exchange matter and energy all the time. Dust from the Sahara feeds the rain forest of the Amazon.'],
      ['Cycles', 'Water, carbon, nitrogen and oxygen go round and round. Nothing is thrown away, because there is no “away”.'],
    ],
    ['🛰️', 'Watching the Earth breathe', 'Satellites measure the carbon dioxide in the air from space. In the summer of the north the forests take it up, and the number falls a bit. In winter it rises again. You can really see the Earth breathe once a year, but the line as a whole goes up.'],
    [
      ['Where does the energy of the water cycle come from?', 'From the Sun.'],
      ['Name one way in which carbon gets back into the air.', 'Breathing, rotting or burning.'],
    ],
  ],
]

export const BOOK_10: Short[] = [
  [
    'Signs of a reaction',
    ['b10-heat', 'b10-gas', 'b10-balance'],
    'You put a tablet into water: it fizzes and the glass gets cooler. How many clues for a reaction can you find?',
    [
      ['Types of reactions', 'Combination: two become one. Decomposition: one splits up. Displacement: one pushes the other out. Double displacement: two change partners.'],
      ['Balance it', 'Atoms are never lost. So write numbers in front of the formulas until both sides have the same atoms. Never change the formula itself.'],
      ['Redox', 'Gaining oxygen is oxidation, losing it is reduction. They always happen together. Rusting and burning are oxidations.'],
    ],
    ['🚗', 'An airbag is a fast reaction', 'In a crash a small charge in the airbag reacts and makes a lot of gas, all within about 30 thousandths of a second. That is faster than you can blink. Then the bag lets the gas out again and catches you softly.'],
    [
      ['Is burning exothermic or endothermic?', 'Exothermic: it gives out heat.'],
      ['Balance this: hydrogen plus oxygen gives water.', 'Two H 2 plus one O 2 gives two H 2 O.'],
    ],
  ],
  [
    'Acids, bases and the pH',
    ['b10-ph', 'b10-neutral', 'b10-strongweak'],
    'Your stomach holds an acid that could dissolve an iron nail. Why does it not dissolve you?',
    [
      ['Ions make the difference', 'Acids give H plus ions in water, bases give OH minus ions. Together they make water.'],
      ['pH in daily life', 'Teeth start to suffer below pH 5.5. So rinse your mouth after sweets. Toothpaste is a little basic.'],
    ],
    ['🩺', 'Your blood keeps its pH', 'The pH of your blood stays between 7.35 and 7.45. Even 0.3 more or less would be dangerous. Special substances in the blood, called buffers, catch acids and bases, and your lungs breathe out carbon dioxide to help.'],
    [
      ['How much more acidic is pH 3 than pH 5?', '100 times: each step is ten times.'],
      ['Why does the stomach not digest itself?', 'A layer of slime protects its wall and is renewed all the time.'],
    ],
  ],
  [
    'How metals react',
    ['b10-conduct', 'b10-react', 'b10-plating'],
    'Gold from a king’s grave still shines after 3000 years. The iron sword next to it is dust. Why?',
    [
      ['The reactivity series', 'Potassium, sodium, calcium, magnesium, aluminium, zinc, iron, lead, copper, silver, gold: from wild to quiet.'],
      ['From ore to metal', 'Very reactive metals need electricity to free them from their ore. Iron needs carbon and heat. Gold is simply found.'],
      ['Protecting iron', 'Paint, oil, chrome, or zinc. Zinc is more reactive, so it is attacked first and saves the iron.'],
    ],
    ['🚢', 'A block that gives itself up', 'Big blocks of zinc or aluminium are fixed to the steel of ships. Sea water eats the blocks and not the ship. They are called sacrificial anodes, and divers replace them every few years.'],
    [
      ['Can silver push copper out of copper sulphate?', 'No. Silver is less reactive than copper.'],
      ['Why does aluminium not rust away though it is reactive?', 'It gets a thin, hard layer of oxide that protects it.'],
    ],
  ],
  [
    'Carbon and its flames',
    ['b10-flame', 'b10-carbon'],
    'A diamond, the tip of your pencil and a piece of toast that is burnt black: what do they share?',
    [
      ['Four hands', 'Carbon can make four bonds, also with other carbon atoms, in chains, branches and rings. So there are millions of carbon compounds.'],
      ['Blue or yellow flame', 'Enough oxygen gives a hot blue flame. Too little gives a yellow one with soot, and poisonous carbon monoxide.'],
    ],
    ['🧵', 'A layer one atom thick', 'Graphene is a single layer of the graphite in your pencil. It is the thinnest material we know, stronger than steel of the same thickness, and it conducts very well. It was first found with sticky tape, and that won a Nobel Prize in 2010.'],
    [
      ['Why is carbon monoxide so dangerous?', 'You cannot see or smell it, and it blocks the transport of oxygen in the blood.'],
      ['How many bonds can a carbon atom make?', 'Four.'],
    ],
  ],
  [
    'Keeping the body running',
    ['b10-heart', 'b10-drip', 'b10-pulse'],
    'Your heart beats about 100,000 times today, and it never had a holiday. A tree has no heart at all. How does its water get up 50 metres?',
    [
      ['Double circulation', 'Blood passes the heart twice in one round: once to the lungs and once to the body. So fresh and used blood do not mix.'],
      ['Transport in plants', 'Water evaporates from the leaves and pulls more water up in the xylem, like a drink in a very long straw.'],
    ],
    ['🫀', 'A heart that needs no beat', 'There are pumps for people with a weak heart that push the blood in a steady stream. Some of these people have hardly any pulse! The pump is as small as a battery, and it runs day and night for years.'],
    [
      ['Which room of the heart has the thickest wall, and why?', 'The lower left one: it pumps the blood through the whole body.'],
      ['When does a plant lose most water?', 'On a warm, dry and windy day.'],
    ],
  ],
  [
    'Nerves and reflexes',
    ['b10-reaction', 'b10-reflex', 'b10-hotpan'],
    'Catch a falling ruler! Why does it always fall a few centimetres before your fingers close?',
    [
      ['The way of a signal', 'Sense organ, sensory nerve, spinal cord or brain, motor nerve, muscle. Each step needs a little time.'],
      ['Hormones are slower', 'Glands send messengers with the blood. Adrenaline makes you ready to run in seconds. Growth hormone works for years.'],
      ['Plants without nerves', 'Plants use hormones too. Auxin gathers on the shady side, so that side grows faster and the plant bends to the light.'],
    ],
    ['🏏', 'Faster than you can think', 'A fast cricket ball needs about half a second to reach the batter. Seeing and starting a movement already takes 0.2 seconds. So good batters read the arm of the bowler and begin before the ball is in the air.'],
    [
      ['Why is a reflex faster than a decision?', 'The spinal cord answers. The signal does not wait for the brain.'],
      ['How does a plant bend to the light?', 'Auxin makes the cells on the shady side grow longer.'],
    ],
    {
      title: 'The falling ruler',
      need: ['a 30 centimetre ruler', 'a friend'],
      steps: ['Your friend holds the ruler at the top. Your open fingers wait at the 0, without touching it.', 'Your friend lets go without a warning. Catch it!', 'Read the number at your fingers. Take the average of 5 tries.'],
      see: 'About 20 centimetres means 0.2 seconds. Distracted by a question, you will be slower.',
      safe: 'Use a light plastic ruler and keep it away from the face.',
    },
  ],
  [
    'How living things make more',
    ['b10-cells', 'b10-pollen', 'b10-pollenlock'],
    'One bacterium in the evening, millions in the morning. And why do they not cover the whole Earth?',
    [
      ['One parent', 'Splitting, budding, pieces that grow, spores, and cuttings. It is fast, and all are nearly the same. One illness can hit them all.'],
      ['Two parents', 'Pollen and egg cell, or sperm and egg. The mixture is new each time, and some will do better if the world changes.'],
    ],
    ['🐝', 'A third of our food', 'About three quarters of our most important food plants do better with insects that carry pollen. Where bees are missing, farmers in some places put pollen on flowers by hand with a little brush, and engineers test small robots for it.'],
    [
      ['Why is a banana from a cutting the same as its mother plant?', 'It has only one parent, so the genes are copied.'],
      ['What is the difference between pollination and fertilisation?', 'Pollination: the pollen lands on the stigma. Fertilisation: the two cells join.'],
    ],
  ],
  [
    'Genes and chance',
    ['b10-pea', 'b10-genes', 'b10-shortpea'],
    'Two brown-eyed parents have a child with blue eyes. Did somebody make a mistake in the hospital?',
    [
      ['Hidden genes', 'A recessive gene can hide for many generations. It shows only if a child gets it from both sides. (Eye colour depends on several genes, so it is more complicated than peas.)'],
      ['Boy or girl', 'A mother gives an X. The father gives X or Y. So the chance is about half and half, and it comes from the father’s cell.'],
    ],
    ['✂️', 'Repairing a gene', 'A tool called CRISPR can cut DNA at an exact place. With it, doctors have treated people with sickle cell disease, a painful illness of the blood that comes from one changed letter in a gene. The method was found by studying how bacteria fight viruses.'],
    [
      ['Both parents are Tt. What are the chances for a tt child?', 'One in four.'],
      ['Four girls in a row. What is the chance that the next child is a boy?', 'Still about one half. Chance has no memory.'],
    ],
  ],
  [
    'Light fades with distance',
    ['b10-lightdist', 'b10-fibre'],
    'You read with a lamp at 1 metre. Now you move it to 2 metres. How many lamps do you need to make it as bright as before?',
    [
      ['The inverse square', 'Twice as far: four times the area, a quarter of the light. Three times as far: a ninth. So you need four lamps.'],
      ['Refraction', 'Light is slower in glass and water, so it bends when it goes in at an angle. That is why a straw in a glass looks broken.'],
    ],
    ['🪐', 'Solar panels near Jupiter', 'Jupiter is about five times as far from the Sun as we are, so it gets only one twenty-fifth of the light. The spacecraft Juno carries three solar panels, each 9 metres long, to make just enough electricity for a few lamps.'],
    [
      ['How much light do you get at three times the distance?', 'One ninth.'],
      ['Why does a pool look less deep than it is?', 'Light bends when it leaves the water, so the floor seems higher.'],
    ],
  ],
  [
    'The eye and the colours of the sky',
    ['b10-pupil', 'b10-sunset', 'b10-eyeclinic'],
    'The sky is blue, the sunset is red, and on the Moon the sky is black in the middle of the day. One idea explains all three. Which one?',
    [
      ['How the eye works', 'Cornea and lens make a small picture on the retina, upside down. The brain turns it the right way up.'],
      ['Glasses', 'Short-sighted eyes need a concave lens, long-sighted eyes a convex lens.'],
      ['Scattering', 'Air scatters blue light most. Without air, as on the Moon, the sky stays black.'],
    ],
    ['🔴', 'A blue sunset', 'On Mars it is the other way round: the sky by day is reddish, and the sunset is blue! Fine dust in the thin air lets blue light through best near the Sun. The rovers have sent photos of it.'],
    [
      ['Which lens helps a short-sighted person?', 'A concave lens.'],
      ['Why are danger signs red?', 'Red light is scattered least, so it can be seen from far away, also in fog.'],
    ],
  ],
  [
    'Heat from a current',
    ['b10-fuse'],
    'A toaster and a lamp hang on the same line. The same wires lead to both. Why does the toaster glow, while the wire in the wall stays cool?',
    [
      ['The heat grows with the square', 'Heat = current × current × resistance × time. Twice the current makes four times the heat. That is why too many machines on one line are dangerous.'],
      ['In a house everything is parallel', 'Every machine gets the full 230 volts and can be switched alone. The currents add up in the main line, and there sits the fuse.'],
      ['Watts and units', 'Power = voltage × current. One unit on the electricity bill is 1 kilowatt for one hour.'],
    ],
    ['🚄', 'Why power lines carry 400 000 volts', 'With a very high voltage, the same power needs only a small current. And a small current makes little heat in the long wires. So less energy is lost on the way from the power station to your town.'],
    [
      ['Why is a nail instead of a fuse so dangerous?', 'It does not melt. The wires in the wall get hot instead, and that can start a fire.'],
      ['A kettle takes 8 amperes at 230 volts. What is its power?', '230 × 8 = 1840 watts.'],
    ],
  ],
  [
    'Magnets made by a current',
    ['b10-bell'],
    'In 1820 a teacher switched on a current in front of his class, and a compass on the table moved. Nobody had touched it. What had pushed the needle?',
    [
      ['Every current has a field', 'Around a straight wire the field lines are circles. Point your right thumb along the current: your bent fingers show the direction of the field.'],
      ['A coil is a magnet', 'In a solenoid the fields of all turns add up. It has a north and a south pole like a bar magnet. An iron core makes it much stronger, and it goes off with the current.'],
      ['A force on a wire', 'A wire with a current is pushed by a magnet. This push turns every motor, from the fan to the electric car.'],
    ],
    ['🏥', 'Looking into the body with a magnet', 'An MRI machine has a giant coil, cooled to about minus 269 degrees. Its field is tens of thousands of times stronger than the Earth’s. It shows the brain and the muscles in fine detail, without harmful rays.'],
    [
      ['How can you make an electromagnet stronger?', 'More turns, more current, and a core of soft iron.'],
      ['Why does the hammer of an electric bell go back by itself?', 'It breaks the contact. The magnet goes off, and the spring pulls it back.'],
    ],
  ],
  [
    'Waste and our environment',
    ['b10-waste', 'b10-tenpercent'],
    'Think of the last thing you threw away. Where is it now, and how long will it stay there?',
    [
      ['What nature can break down', 'Peels, paper and cotton are gone in weeks or months. Plastic stays for hundreds of years and only breaks into smaller bits.'],
      ['Ten percent', 'In a food chain only about a tenth of the energy reaches the next step. So there are many plants and few tigers. But poisons that cannot be broken down get more at each step.'],
    ],
    ['♻️', 'A robot that sorts rubbish', 'In big recycling plants cameras see each piece on a fast belt, and a computer decides what it is. Jets of air and robot arms throw bottles, paper and metal into different boxes, many pieces each second.'],
    [
      ['1000 joules are in the grass. How much reaches a deer, and then a tiger?', 'About 100 joules, and then about 10.'],
      ['Why should wet and dry waste be kept apart?', 'Wet waste becomes compost, dry waste can be recycled. Mixed, both are spoiled.'],
    ],
  ],
]
