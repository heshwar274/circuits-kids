import type { QA } from './periods/types'

// ======================================================================
// 📝 One exam paper of 25 marks for each chapter, in the style of the school:
// A: 5 multiple choice (from the chapter's own test) · B: 2 assertion and reason · C: 3 short answers of 2 marks
// D: 1 answer of 3 marks · E: 1 case with 4 questions · F: 1 long answer of 5 marks.
// marks: what earns one mark each, so that every teacher marks in the same way.
// ======================================================================

export type Marked = { q: string; marks: string[] }
export type Exam = {
  reason: [assertion: string, reason: string, answer: 'a' | 'b' | 'c' | 'd'][] // two
  short: Marked[] // three, 2 marks each
  medium: Marked // 3 marks
  case: { text: string; asks: QA[] } // four, 1 mark each
  long: Marked // 5 marks
}
export const REASON_CHOICES = [
  'Both are true, and the reason explains the assertion.',
  'Both are true, but the reason does not explain the assertion.',
  'The assertion is true, the reason is false.',
  'The assertion is false, the reason is true.',
]
export const EXAM_MARKS = 25

export const EXAMS: Record<string, Exam> = {
  'c8-ch1': {
    reason: [
      ['In a fair test only one condition is changed.', 'If two conditions change, we cannot tell which one caused the result.', 'a'],
      ['A measurement should be repeated.', 'The average is always larger than each single value.', 'c'],
    ],
    short: [
      { q: 'What makes a question testable? Give one example.', marks: ['It names something to change and something to measure or observe.', 'A correct example, e.g. “Does thicker dough take longer to puff up?”'] },
      { q: 'Times for a puri: 6 s, 8 s and 7 s. Find the average. Show your work.', marks: ['Sum: 6 + 8 + 7 = 21 s', '21 s ÷ 3 = 7 s (with unit)'] },
      { q: 'Your result does not agree with your guess. What do you do, and why?', marks: ['Report the real result (and check or repeat the test).', 'A guess may be wrong; only the evidence counts.'] },
    ],
    medium: { q: 'You want to find out whether the oil temperature changes the time a puri needs to puff up. Name what you change, what you measure and two things you keep the same.', marks: ['Change: the oil temperature', 'Measure: the time to puff up', 'Keep, any two: thickness, size, flour, amount of oil'] },
    case: {
      text: 'Kavya grows two pots of beans. Pot 1 stands in the sun and gets 50 mL of water a day. Pot 2 stands in a dark cupboard and gets 20 mL of water a day. After ten days the beans in pot 1 are green, those in pot 2 are pale. Kavya writes: “Beans need light to be green.”',
      asks: [['Which two conditions are different?', 'The light and the amount of water.'], ['Is the test fair?', 'No.'], ['Change one thing to make it fair.', 'Give both pots the same amount of water.'], ['How could she make the result more trustworthy?', 'Use several pots for each condition, or repeat the test.']],
    },
    long: { q: 'Plan a complete investigation: does the temperature of water change how fast sugar dissolves? Write the question, the variables, the steps, a table for the results, and say how you would draw a conclusion.', marks: ['A testable question', 'Variables: change the temperature, measure the time, keep amount of sugar, amount of water and stirring the same', 'Steps in a sensible order, with at least three temperatures and three repeats', 'A table with units and an average', 'The conclusion follows only from the measured results'] },
  },
  'c8-ch2': {
    reason: [
      ['A plant cell keeps its shape better than an animal cell.', 'A plant cell has a cell wall outside its membrane.', 'a'],
      ['All microorganisms are harmful.', 'Some microorganisms cause diseases.', 'd'],
    ],
    short: [
      { q: 'Write two differences between a plant cell and an animal cell.', marks: ['A cell wall is present only in the plant cell.', 'One more: chloroplasts in green parts, or one large vacuole, only in the plant cell'] },
      { q: 'Why are viruses different from other microorganisms?', marks: ['They are not made of cells.', 'They reproduce only inside a living host.'] },
      { q: 'Why is a nerve cell long and branched?', marks: ['It carries messages.', 'The length and the branches connect distant parts of the body.'] },
    ],
    medium: { q: 'Name three useful microorganisms or groups and what each one does for us.', marks: ['Lactobacillus: milk to curd', 'Yeast: makes carbon dioxide, dough rises', 'Rhizobium: fixes nitrogen in the soil (or decomposers: waste to manure)'] },
    case: {
      text: 'Three friends set curd. Asha stirs a spoon of curd into lukewarm milk and keeps it warm. Bala uses boiling milk. Chitra uses lukewarm milk but puts it straight into the fridge. Next morning only one of them has firm curd.',
      asks: [['Who has curd?', 'Asha.'], ['Which microorganism makes the curd?', 'Lactobacillus (a bacterium).'], ['Why did it fail for Bala?', 'The boiling milk killed the bacteria.'], ['Why did it fail for Chitra?', 'In the cold the bacteria multiply only very slowly.']],
    },
    long: { q: 'Describe the cell as the basic unit of life. Name three parts with their jobs, and show with one example how cells build up an organism.', marks: ['All living things are made of cells; the cell is the basic unit of life', 'Cell membrane: lets things in and out', 'Nucleus: controls the cell', 'Cytoplasm: here most of the processes happen (or cell wall: gives shape and strength in plants)', 'Example: muscle cell → muscle tissue → heart → blood system → human'] },
  },
  'c8-ch3': {
    reason: [
      ['Antibiotics do not cure a common cold.', 'A common cold is caused by viruses.', 'a'],
      ['Diabetes spreads from person to person.', 'Diabetes is a non-communicable disease.', 'd'],
    ],
    short: [
      { q: 'What is the difference between a sign and a symptom? Give one example of each.', marks: ['Symptom: felt by the patient, e.g. headache', 'Sign: seen or measured by others, e.g. fever or rash'] },
      { q: 'Name two ways to stop the spread of malaria.', marks: ['Sleep under a net or use a repellent', 'Remove standing water, where mosquitoes breed'] },
      { q: 'Why is “health” more than the absence of disease?', marks: ['It includes physical and mental well-being', 'and social well-being'] },
    ],
    medium: { q: 'How does a vaccine protect us? Explain in three steps.', marks: ['It contains a harmless form or a part of the germ', 'The immune system makes defences against it and remembers', 'When the real germ comes, the body fights it quickly'] },
    case: {
      text: 'In a village many people suddenly have high fever and stomach pain. The doctor finds typhoid. All of the patients drink water from the same open well. A family that boils its water has no patient.',
      asks: [['Is typhoid communicable?', 'Yes.'], ['How did it probably spread?', 'Through the dirty water of the well.'], ['Why is the one family healthy?', 'Boiling kills the germs in the water.'], ['Name one more measure for the village.', 'For example cover and clean the well, wash hands with soap, use toilets away from the well, vaccination.']],
    },
    long: { q: 'What is antibiotic resistance? Explain how it comes about and write three rules for the right use of antibiotics.', marks: ['Resistance: bacteria are no longer killed by an antibiotic', 'Wrong or too frequent use: resistant bacteria survive and multiply', 'Rule: only when a doctor has prescribed it', 'Rule: take it exactly as prescribed', 'Rule: never share it or use old ones, and not against viruses'] },
  },
  'c8-ch4': {
    reason: [
      ['Scrapyards lift iron with electromagnets.', 'An electromagnet can be switched off to drop the load.', 'a'],
      ['Heating coils are made of nichrome.', 'Nichrome resists the current less than copper.', 'c'],
    ],
    short: [
      { q: 'A compass lies next to a wire. What do you see when the current is switched on, and when it is switched off?', marks: ['On: the needle turns', 'Off: the needle goes back to north-south'] },
      { q: 'Why does a lemon cell need two different metals?', marks: ['Only two different metals in an electrolyte react so that a current can flow', 'With two equal metals there is no voltage and no current'] },
      { q: 'Give two differences between a dry cell and a rechargeable battery.', marks: ['A dry cell is used once, a rechargeable battery many times', 'In the rechargeable battery the reaction can be turned back by a current from outside (or a correct pair of examples)'] },
    ],
    medium: { q: 'Name three ways to make an electromagnet stronger.', marks: ['More turns of wire', 'A larger current', 'An iron core'] },
    case: {
      text: 'In a hostel room a heater, an electric kettle and an iron are plugged into one thin extension cable. After ten minutes the cable is hot, and then everything goes off at once.',
      asks: [['Which effect of the current makes the cable hot?', 'The heating effect.'], ['Why is it hotter than with one device?', 'The currents of all three devices flow through it together.'], ['What probably switched everything off?', 'A fuse or an MCB.'], ['What should the students do?', 'Plug the devices into separate sockets, or use them one after the other.']],
    },
    long: { q: 'Describe an experiment that shows which change makes an electromagnet stronger. Include material, a fair test, a table, and the result you expect.', marks: ['Material: nail, insulated wire, cell, paper clips', 'Only the number of turns is changed; same cell, same nail', 'Count the paper clips, repeat three times, average', 'Table: number of turns and number of clips', 'Expected: more turns lift more clips; safety: connect it only for a short time'] },
  },
  'c8-ch5': {
    reason: [
      ['A steel ship floats.', 'Its hollow shape pushes away much water, so the upthrust can balance its weight.', 'a'],
      ['The mass of an astronaut is smaller on the Moon.', 'The gravitational pull of the Moon is weaker than that of the Earth.', 'd'],
    ],
    short: [
      { q: 'Name two contact and two non-contact forces.', marks: ['Contact: muscular force and friction', 'Non-contact, any two: magnetic, electrostatic, gravitational'] },
      { q: 'A stone weighs 40 N in air and 28 N in water. Find the upthrust.', marks: ['Upthrust = 40 N − 28 N', '= 12 N (with unit)'] },
      { q: 'Give one example where friction is useful and one where it is harmful.', marks: ['Useful, e.g. walking or brakes', 'Harmful, e.g. wear and heat in a machine'] },
    ],
    medium: { q: 'A bag has a mass of 12 kg. Find its weight on Earth and on the Moon (use 10 N for 1 kg; the Moon pulls with one sixth).', marks: ['Earth: 12 × 10 = 120 N', 'Moon: 120 ÷ 6 = 20 N', 'The mass stays 12 kg in both places (or correct units everywhere)'] },
    case: {
      text: 'Ravi pulls the same box with a spring balance over three floors. He reads 4 N on tiles, 9 N on a carpet and 14 N on gravel. Then he puts round pencils under the box on the tiles and reads only 1 N.',
      asks: [['On which floor is the friction largest?', 'On gravel.'], ['Why?', 'It has the roughest surface.'], ['Why does he read only 1 N with the pencils?', 'The box rolls and does not slide.'], ['In which direction does the friction act?', 'Against the motion of the box.']],
    },
    long: { q: 'Explain mass and weight. Compare them in four points and say with which device each one is measured.', marks: ['Mass: amount of matter; weight: pull of gravity', 'Units: kg and N', 'Mass is the same everywhere', 'Weight changes with the place', 'Mass: beam balance; weight: spring balance'] },
  },
  'c8-ch6': {
    reason: [
      ['A sharp knife cuts better than a blunt one.', 'A smaller area gives a higher pressure for the same force.', 'a'],
      ['Cyclones get weaker when they reach the land.', 'The eye is the calm centre of a cyclone.', 'b'],
    ],
    short: [
      { q: 'A force of 300 N acts on 0.5 m². Find the pressure.', marks: ['Pressure = force ÷ area = 300 ÷ 0.5', '= 600 Pa (or N/m²)'] },
      { q: 'Why is a dam thicker at the bottom?', marks: ['Water pressure grows with the depth', 'So the wall must be strongest at the bottom'] },
      { q: 'Name two safe and two dangerous places in a thunderstorm.', marks: ['Safe: a closed house, a closed car', 'Dangerous, any two: under a tree, in water, open field, roof'] },
    ],
    medium: { q: 'Explain how a sea breeze comes about by day.', marks: ['The land gets warmer than the sea', 'The warm air over the land rises, and the pressure there gets lower', 'Cooler air flows in from the sea, where the pressure is higher'] },
    case: {
      text: 'The IMD warns: a cyclone will reach the coast in 24 hours. In the night the storm is terrible. At 3 am it suddenly becomes quiet, and some people want to leave the shelter to look for their boats.',
      asks: [['What may the quiet mean?', 'The eye of the cyclone is just above them.'], ['What will happen next?', 'The strong wind comes back, from the other direction.'], ['What should the people do?', 'Stay in the shelter until the officials say that it is over.'], ['Why do cyclones form over warm seas?', 'Warm water gives water vapour and heat, which drive the cyclone.']],
    },
    long: { q: 'Describe how lightning arises and how a lightning conductor protects a building.', marks: ['Ice and water drops rub against each other in the cloud', 'The charges separate', 'When the charge is large enough it jumps: a giant spark in the cloud or to the ground', 'The conductor is a metal rod higher than the building, joined to the ground with a thick wire', 'It leads the current safely into the ground, not through the walls'] },
  },
  'c8-ch7': {
    reason: [
      ['Gases can be compressed easily.', 'There is a lot of empty space between the particles of a gas.', 'a'],
      ['When a metal is heated, its particles grow larger.', 'Heating makes the particles move faster.', 'd'],
    ],
    short: [
      { q: 'Why does sugar seem to disappear in water? How can you show that it is still there?', marks: ['Its particles spread between the water particles', 'Taste it, or let the water evaporate: the sugar is left'] },
      { q: 'What happens to the particles when ice melts?', marks: ['They move faster', 'They leave their fixed places and slide past each other'] },
      { q: 'Why does ink spread faster in hot water?', marks: ['Particles move faster at a higher temperature', 'So ink and water particles mix faster'] },
    ],
    medium: { q: 'Compare solid, liquid and gas: shape and volume.', marks: ['Solid: fixed shape and fixed volume', 'Liquid: no fixed shape, fixed volume', 'Gas: no fixed shape, no fixed volume'] },
    case: {
      text: 'Meera closes a syringe with 20 mL of air with her finger and presses. The piston goes down to 10 mL. When she lets go, it jumps back. She repeats it with 20 mL of water. The piston does not move.',
      asks: [['Why can the air be pressed?', 'There is much space between its particles.'], ['Did the number of air particles change?', 'No.'], ['Why does the water not give way?', 'Its particles are already close together.'], ['Name one use of compressed gas.', 'For example tyres, cooking gas, CNG, diving bottles.']],
    },
    long: { q: 'Use particles to explain what happens when ice of −10 °C is heated until it becomes steam. Name the melting and the boiling point.', marks: ['In the ice the particles vibrate at fixed places, faster when it gets warmer', 'At 0 °C (melting point) they leave their places: ice becomes water', 'While it melts, the temperature stays the same', 'In the water they slide past each other, faster and faster', 'At 100 °C (boiling point, at sea level) they overcome the attraction and move freely: steam'] },
  },
  'c8-ch8': {
    reason: [
      ['Water is a compound.', 'Electricity can split water into hydrogen and oxygen.', 'a'],
      ['Air is a compound.', 'Air contains nitrogen and oxygen.', 'd'],
    ],
    short: [
      { q: 'What is an element? Give two examples.', marks: ['A substance that cannot be broken down into simpler substances', 'Two correct examples, e.g. iron and oxygen'] },
      { q: 'Sort into uniform and non-uniform: brass, salad, salt water, soil.', marks: ['Uniform: brass, salt water', 'Non-uniform: salad, soil'] },
      { q: 'How can you show that our breath contains carbon dioxide?', marks: ['Blow through a straw into lime water', 'It turns milky'] },
    ],
    medium: { q: 'Give three differences between a mixture and a compound.', marks: ['Amounts: any in a mixture, a fixed ratio in a compound', 'Properties: kept in a mixture, new in a compound', 'Separating: simple means for a mixture, only chemical means for a compound'] },
    case: {
      text: 'A teacher mixes iron filings and yellow sulphur. A magnet pulls the iron out again. She mixes them once more and heats them strongly. The mass glows and becomes a black solid. The magnet now finds no free iron.',
      asks: [['What was it before the heating: a mixture or a compound?', 'A mixture.'], ['What is the black solid called?', 'Iron sulphide.'], ['Why does the magnet not pull out iron any more?', 'The iron is chemically joined to the sulphur: a new substance with new properties.'], ['Name one more way in which the black solid differs from the mixture.', 'For example: its colour is the same everywhere, or its ratio of iron and sulphur is fixed.']],
    },
    long: { q: 'You get a mixture of sand, salt and iron filings. Describe how to separate it so that you have all three dry at the end. Name the property that you use in each step.', marks: ['Magnet pulls out the iron (iron is magnetic)', 'Add water and stir: salt dissolves, sand does not (solubility)', 'Filter: the sand stays on the filter (size of the pieces)', 'Evaporate the water: the salt is left', 'Dry the sand; sensible order of all steps'] },
  },
  'c8-ch9': {
    reason: [
      ['Fish have less oxygen in a warm pond.', 'Less gas dissolves in warm water than in cold water.', 'a'],
      ['A big log sinks in water.', 'Things that are denser than water sink.', 'd'],
    ],
    short: [
      { q: 'Name solute and solvent in salt water. What is a saturated solution?', marks: ['Solute: salt; solvent: water', 'Saturated: no more solute dissolves at this temperature'] },
      { q: 'A body has a mass of 81 g and a volume of 30 cm³. Find its density.', marks: ['Density = mass ÷ volume = 81 ÷ 30', '= 2.7 g/cm³'] },
      { q: 'Why does ice float on water, and why is that good for fish in winter?', marks: ['Ice is less dense than water', 'Lakes freeze from the top, and below the ice the water stays liquid'] },
    ],
    medium: { q: 'How do you find the density of a stone? Describe three steps.', marks: ['Weigh the stone (mass)', 'Lower it into a measuring cylinder with water: the rise of the water is its volume', 'Divide the mass by the volume'] },
    case: {
      text: 'At 20 °C 100 g of water dissolve at most 36 g of common salt. Anu stirs 50 g of salt into 100 g of water at 20 °C. Then she puts a fresh egg into the solution. In tap water the egg had sunk; now it floats.',
      asks: [['How much salt stays at the bottom?', '50 − 36 = 14 g'], ['What is such a solution called?', 'Saturated.'], ['Why does the egg float now?', 'The salt water is denser than the egg.'], ['How can she make the egg sink again without taking out salt?', 'Add more tap water, so that the solution gets less dense.']],
    },
    long: { q: 'Compare how solids and gases dissolve in water when it gets warmer. Give one example of each, and explain why hot waste water harms a river.', marks: ['Most solids dissolve better in warmer water', 'Example, e.g. sugar in tea', 'Gases dissolve less in warmer water', 'Example, e.g. bubbles from a warm soda', 'Hot waste water lowers the dissolved oxygen, and fish cannot breathe well'] },
  },
  'c8-ch10': {
    reason: [
      ['Convex mirrors are used as side mirrors of cars.', 'They show a wide area with upright images.', 'a'],
      ['A concave lens is used as a magnifying glass.', 'A concave lens spreads light.', 'd'],
    ],
    short: [
      { q: 'A ray hits a flat mirror at 35° to the normal. How large is the angle of reflection, and which law do you use?', marks: ['35°', 'Law of reflection: angle of incidence = angle of reflection'] },
      { q: 'How do you tell a convex from a concave lens by its shape and by what it does with light?', marks: ['Convex: thicker in the middle, brings light together', 'Concave: thinner in the middle, spreads light'] },
      { q: 'Why must you never look at the Sun through a lens?', marks: ['The convex lens brings the light together in one point', 'The heat and light there can destroy the eye'] },
    ],
    medium: { q: 'Which mirror or lens would you choose, and why? (a) dangerous bend of a road (b) solar cooker (c) reading very small print', marks: ['(a) convex mirror: wide view', '(b) concave mirror: collects light at the focus', '(c) convex lens: larger image of near things'] },
    case: {
      text: 'Farhan holds a shiny steel spoon. In its inside he sees himself upside down. When he brings a fingertip very close to it, the fingertip looks upright and larger. On the back of the spoon he is always upright and small.',
      asks: [['Which kind of mirror is the inside?', 'Concave.'], ['Which kind is the back?', 'Convex.'], ['Which side would a dentist need?', 'The inside, the concave one.'], ['Why?', 'Near things look upright and larger in it.']],
    },
    long: { q: 'Describe an experiment that proves the law of reflection. Include a drawing with the names of rays and angles, and a table for the results.', marks: ['Material: flat mirror, narrow beam of light, paper, protractor', 'Drawing with mirror, normal, incident and reflected ray', '∠i and ∠r are marked and measured from the normal', 'At least three different angles in a table', 'Result: ∠i = ∠r each time (small differences come from measuring)'] },
  },
  'c8-ch11': {
    reason: [
      ['We see phases of the Moon.', 'The shadow of the Earth falls on the Moon every night.', 'c'],
      ['Every fourth year has 366 days, with a few exceptions.', 'The Earth needs about 365¼ days for one round around the Sun.', 'a'],
    ],
    short: [
      { q: 'What are Shukla Paksha and Krishna Paksha?', marks: ['Shukla Paksha: the bright part grows (waxing)', 'Krishna Paksha: the bright part shrinks (waning)'] },
      { q: 'The Moon rises at 7:00 pm today. When will it rise in three days, about?', marks: ['3 × 50 min = 150 min = 2 h 30 min later', 'at about 9:30 pm'] },
      { q: 'Name two uses of artificial satellites and one natural satellite.', marks: ['Any two: weather, communication, maps, research', 'The Moon'] },
    ],
    medium: { q: 'Compare a lunar and a solar year. How does a luni-solar calendar join the two?', marks: ['Lunar year: about 354 days (12 × 29.5)', 'Solar year: about 365¼ days, so about 11 days longer', 'An extra month is added every two to three years'] },
    case: {
      text: 'Tara watches the Moon. On 2 June it is a full Moon and rises just at sunset. She notes: “On 9 June only half of it is lit, on 16 June I cannot find it at all.”',
      asks: [['What is the phase on 16 June called?', 'New Moon (Amavasya).'], ['In which order do Sun, Earth and Moon stand on 2 June?', 'Sun, Earth, Moon: the Earth is in the middle.'], ['About when is the next full Moon?', 'About 29.5 days later: 1 or 2 July.'], ['Did half of the Moon lie in the shadow of the Earth on 9 June?', 'No. We only saw half of its lit side.']],
    },
    long: { q: 'Explain with a model (lamp and ball) why the Moon has phases. Name new Moon, half Moon and full Moon, and say how an eclipse of the Moon is different.', marks: ['Lamp = Sun, ball = Moon, my head = Earth; half of the ball is always lit', 'Ball towards the lamp: the lit side points away, new Moon', 'Ball at the side: half of the lit side is seen, half Moon', 'Ball opposite the lamp: the whole lit side is seen, full Moon', 'Lunar eclipse: the shadow of the Earth falls on the full Moon, for some hours only'] },
  },
  'c8-ch12': {
    reason: [
      ['Decomposers are important for plants.', 'They turn dead matter into nutrients.', 'a'],
      ['A food chain begins with a carnivore.', 'Green plants make their own food.', 'd'],
    ],
    short: [
      { q: 'What is the difference between a population and a community?', marks: ['Population: all living things of one kind in a place', 'Community: all kinds together in a place'] },
      { q: 'What is mutualism? Give one example.', marks: ['Both partners gain', 'Example, e.g. bee and flower'] },
      { q: 'What happens in a field when all the frogs are caught?', marks: ['The insects become more', 'They eat more of the crop, so the harvest is smaller'] },
    ],
    medium: { q: 'Write a food chain with four members and name the trophic level of each of the first three.', marks: ['A correct chain with arrows, e.g. grass → grasshopper → frog → snake', 'Producer and primary consumer are named', 'Secondary consumer is named'] },
    case: {
      text: 'In a pond there are algae, small water fleas, small fish and a heron. A factory lets warm, dirty water into the pond. Less light gets through the water, and the algae become fewer.',
      asks: [['Who is the producer?', 'The algae.'], ['Which abiotic parts have changed?', 'The temperature and the light.'], ['What happens to the water fleas, and why?', 'They become fewer: they find less food.'], ['Why is the heron affected too?', 'Fewer water fleas mean fewer small fish, its food.']],
    },
    long: { q: 'What is an ecosystem? Explain with a forest: living and non-living parts, two relationships, the work of the decomposers, and one way in which people harm it.', marks: ['Living and non-living parts that act on each other', 'Examples of both, e.g. trees, deer, fungi; light, water, soil', 'Two correct relationships, e.g. mutualism and predation', 'Decomposers turn dead matter into nutrients', 'Harm, e.g. cutting trees, fire, plastic, too much pesticide'] },
  },
  'c8-ch13': {
    reason: [
      ['Venus is hotter than Mercury.', 'Venus has a thick atmosphere of carbon dioxide that keeps the heat.', 'a'],
      ['The greenhouse effect is only harmful.', 'Too much carbon dioxide leads to global warming.', 'd'],
    ],
    short: [
      { q: 'What is the habitable zone?', marks: ['The distance from a star', 'where water can stay liquid'] },
      { q: 'What do the ozone layer and the magnetic field of the Earth protect us from?', marks: ['Ozone layer: harmful UV rays', 'Magnetic field: charged particles from the Sun'] },
      { q: 'Why does the Moon have no atmosphere?', marks: ['It has a small mass, so its gravity is weak', 'The gases fly off into space'] },
    ],
    medium: { q: 'Compare asexual and sexual reproduction in three points.', marks: ['Number of parents: one / two', 'Gametes: none / they join in fertilisation', 'Young: copies / new mixtures of traits'] },
    case: {
      text: 'Two glasses stand in the sun, each with a thermometer. One is covered with clear film. After 30 minutes the open one shows 34 °C, the covered one 41 °C. The students compare this with the Earth and its greenhouse gases.',
      asks: [['How many degrees warmer is the covered glass?', '7 °C'], ['Which gases have the role of the cover for the Earth? Name one.', 'Carbon dioxide (or methane, water vapour).'], ['What would the Earth be like without this effect?', 'Much too cold, about −18 °C on average.'], ['Why is more carbon dioxide a problem?', 'More heat is held back: global warming.']],
    },
    long: { q: 'Give five reasons why life is possible on the Earth, and explain each one in a sentence.', marks: ['Right distance from the Sun: liquid water', 'Right size: gravity holds the atmosphere', 'Air with oxygen, for breathing', 'Ozone layer and magnetic field protect from harmful rays and particles', 'Natural greenhouse effect: a suitable temperature'] },
  },
}
