import type { Module } from '../types'
import CompassLab from './Compass'
import PushPull from './PushPull'
import Ship from './Ship'
import Sticks from './Sticks'
import Strongest from './Strongest'
import Through from './Through'
import { lazy } from 'react'

// 🧲 Class 6, Chapter 4: Exploring Magnets. Own words and pictures; the topics follow the book.

export const MAGNETS_6: Module = {
  id: 'c6-ch4',
  grade: 6,
  no: 4,
  emoji: '🧲',
  title: 'Exploring Magnets',
  question: 'How did sailors find their way with no land in sight?',
  story: 'It is night, long before phones and maps on a screen. Your ship is in the middle of the ocean. Clouds hide the Moon and the stars, and there is water on every side. Yet old sailors knew which way was north. Now you are the captain. Build the thing that helped them, and bring your ship home!',
  guess: { question: 'What do you think they used?', options: ['The wind', 'A thin piece of magnetised iron', 'The colour of the water'], answer: 1 },
  answerIn: 2,
  Picture: Ship,
  mission: { emoji: '🚄', title: 'Build a train that floats', levels: 5, load: () => import('./train'), Play: lazy(() => import('./train')) }, // loaded only when played
  topics: [
    {
      id: 'sticks',
      emoji: '🧲',
      title: 'What does a magnet pull?',
      mission: 'You are lost in the fog. To get home you must build a compass, and for that you need something that a magnet pulls. Search the captain’s box!',
      guess: { question: 'Does a magnet pull every metal?', options: ['Yes, all metals', 'No, only some metals', 'It pulls everything that shines'], answer: 1, after: 'Copper, gold and aluminium are metals too, but the magnet left them alone.' },
      Lab: Sticks,
      goals: 2,
      rule: [
        { before: 'The things that stuck to the magnet were all made of', options: ['any metal', 'iron or steel', 'something shiny'], answer: 1, after: '.', hint: 'Read the list "Pulled" under the box.' },
        { before: 'So copper, gold and aluminium are metals that a magnet', options: ['pulls', 'does not pull'], answer: 1, after: '.', hint: 'Find the copper wire, the ring and the foil in the two lists.' },
      ],
      explain: [
        { title: 'Magnetic materials', text: 'Materials that a magnet pulls are called magnetic materials. Iron is the best known. Nickel and cobalt are magnetic too. Steel is mostly iron, so a magnet pulls most kinds of steel.' },
        { title: 'Non-magnetic materials', text: 'Materials that a magnet does not pull are called non-magnetic. Wood, rubber, plastic and glass are non-magnetic. So are many metals, such as copper, aluminium and gold.' },
      ],
      words: [['Magnetic material', 'a magnet pulls it: iron, nickel, cobalt'], ['Non-magnetic material', 'a magnet does not pull it: wood, plastic, copper …']],
      checks: [
        { question: 'A heap of rubbish has iron nails and aluminium cans. What will a big magnet lift out?', options: ['Only the cans', 'Both', 'Only the nails'], answer: 2, why: 'Iron is magnetic, aluminium is not. Scrap yards really sort metal this way.', hint: 'Look at what happened to the foil. It is aluminium too.' },
        { question: 'Which three metals are magnetic?', options: ['Iron, nickel, cobalt', 'Iron, copper, gold', 'Gold, silver, aluminium'], answer: 0, why: 'These are the three magnetic metals to remember.', hint: 'Copper and gold stayed on the table.' },
        { question: 'A "gold" ring jumps to a magnet. What can you say?', options: ['Gold is magnetic', 'The magnet is too strong', 'It is not pure gold: there is something like iron in it'], answer: 2, why: 'Gold is not pulled, so something magnetic must be inside.', hint: 'What did the gold ring do in your test?' },
      ],
    },
    {
      id: 'poles',
      emoji: '💪',
      title: 'Where is a magnet strongest?',
      mission: 'You found iron in the box. Soon you will rub an iron needle with a magnet. But which part of the magnet is the strongest?',
      guess: { question: 'Where is a bar magnet strongest?', options: ['In the middle', 'At its two ends', 'Everywhere the same'], answer: 1, after: 'The ends held 6 clips each, and the middle not even one.' },
      Lab: Strongest,
      goals: 4,
      rule: [
        { before: 'Most iron filings gather at the', options: ['middle', 'two poles', 'whole magnet evenly'], answer: 1, after: 'of a magnet.', hint: 'How many clips hung at A and E, and how many at C?' },
        { before: 'If you cut a magnet, every piece has', options: ['one pole', 'no pole', 'two poles'], answer: 2, after: '.', hint: 'Look at the letters on the four small pieces.' },
      ],
      explain: [
        { title: 'Poles', text: 'A magnet pulls most strongly at two places. We call them its poles: the North pole, N, and the South pole, S. In a bar magnet they are near the ends. In the ring you tested they are the two flat faces.' },
        { title: 'Poles always come in pairs', text: 'You can never get a single pole. Break a magnet into small pieces, and each piece still has an N and an S.' },
      ],
      words: [['Pole', 'a place where a magnet is strongest; poles always come in pairs']],
      checks: [
        { question: 'You roll a bar magnet in a box of steel pins. Where do most pins hang?', options: ['In the middle', 'At both ends', 'Only at the N end'], answer: 1, why: 'The poles are near the ends, and both poles pull.', hint: 'How many clips hung at A, C and E?' },
        { question: 'A bar magnet breaks into 3 pieces. How many poles are there now altogether?', options: ['2', '3', '6'], answer: 2, why: 'Every piece has two poles: 3 × 2 = 6.', hint: 'Count the letters on the pieces after your cuts.' },
        { question: 'Ravi says: "I will cut off the S end and keep a magnet with only N." What happens?', options: ['His piece has a new S pole', 'It works', 'The piece stops being a magnet'], answer: 0, why: 'A single pole cannot exist.', hint: 'Do the cutting experiment once more and look at the cut edges.' },
      ],
    },
    {
      id: 'compass',
      emoji: '🧭',
      title: 'Finding directions',
      mission: 'You have an iron needle and a magnet. Build your compass now, and steer the ship home through the fog.',
      guess: { question: 'A magnet hangs on a thread and can turn freely. Where does it stop?', options: ['Anywhere', 'Always along the same line', 'It never stops'], answer: 1, after: 'The magnet always came back to the north-south line. The iron bar did not.' },
      Lab: CompassLab,
      goals: 5,
      rule: [
        { before: 'A magnet that can turn freely stops in the', options: ['east-west', 'north-south'], answer: 1, after: 'direction.', hint: 'The red end always stopped at the mountain. Where is the mountain?' },
        { before: 'A plain iron bar', options: ['does the same', 'can stop in any direction'], answer: 1, after: '.', hint: 'Where did the iron bar stop, the first, second and third time?' },
      ],
      explain: [
        { title: 'Why does it turn?', text: 'The Earth itself behaves like a giant magnet. It turns every freely hanging magnet into the north-south line. The end that points north is called the North pole of the magnet. The other end is its South pole.' },
        { title: 'The compass', text: 'A compass is a small magnet, shaped like a needle, that turns on a pin. Wait until it is still. Then turn the box until N on the dial is under the north end of the needle. Now you can read all the directions.' },
        { title: 'Sailors of India', text: 'This is the answer to our big question. Long ago, Indian sailors used a matsya-yantra: a magnetised iron fish floating in oil. It worked just like your needle, even under clouds.' },
      ],
      words: [['North pole', 'the end that points north when a magnet turns freely'], ['Compass', 'a small magnet on a pin that shows directions'], ['Matsya-yantra', 'the old Indian compass: an iron fish in oil']],
      checks: [
        { question: 'You have two bars that look the same, and some thread. How do you find the magnet?', options: ['Hang both up: the magnet always stops north-south', 'Weigh both', 'See which one shines more'], answer: 0, why: 'Only a magnet always returns to the north-south line.', hint: 'What was different between the magnet and the iron bar on the thread?' },
        { question: 'You make a needle compass. What is the right way to stroke the needle?', options: ['Rub quickly to and fro', 'Stroke one way only, and lift the magnet after each stroke', 'Touch the needle once'], answer: 1, why: 'Many strokes in one direction turn the needle into a magnet.', hint: 'In the lab, what did the tiny magnets in the needle do with every stroke?' },
        { question: 'You face north. Where is east?', options: ['On your left', 'Behind you', 'On your right'], answer: 2, why: 'Facing north: east is right, west is left, south is behind you.', hint: 'In the field, the mountain is north. On which side does the Sun rise?' },
      ],
    },
    {
      id: 'pushpull',
      emoji: '↔️',
      title: 'Pull and push',
      mission: 'You are home! In the harbour, children play with a toy car. It has a magnet on it. Can you park the car without touching it?',
      guess: { question: 'You bring two N poles close together. What will they do?', options: ['Pull each other', 'Push each other away', 'Nothing'], answer: 1, after: 'The car ran away without being touched.' },
      Lab: PushPull,
      goals: 5,
      rule: [
        { before: 'Two like poles (N and N, or S and S)', options: ['attract', 'repel'], answer: 1, after: 'each other.', hint: 'Attract means pull, repel means push away. What did the car do when N looked at N?' },
        { before: 'Two unlike poles (N and S)', options: ['attract', 'repel'], answer: 0, after: 'each other.', hint: 'Attract means pull, repel means push away. What did the car do when S looked at N?' },
        { before: 'You can be sure that a bar is a magnet when it is', options: ['pulled by a magnet', 'pushed away by a magnet'], answer: 1, after: '.', hint: 'Bar A was plain iron, and it was pulled too. What did only bar C do?' },
      ],
      explain: [
        { title: 'Attraction and repulsion', text: 'Unlike poles attract: N and S pull each other. Like poles repel: N and N, or S and S, push each other away.' },
        { title: 'The sure test', text: 'Plain iron is pulled at both ends, so a pull proves nothing. Only another magnet can be pushed away. Repulsion is the sure test for a magnet.' },
        { title: 'A compass feels it too', text: 'A compass needle is a magnet. Bring the N pole of a bar magnet near, and the north end of the needle moves away. Bring the S pole, and it comes closer.' },
      ],
      words: [['Attraction', 'pulling each other: unlike poles'], ['Repulsion', 'pushing each other away: like poles']],
      checks: [
        { question: 'Two toy cars carry magnets. The S poles face each other. What happens when you bring them close?', options: ['They run away from each other', 'They rush together', 'Nothing'], answer: 0, why: 'S and S are like poles, and like poles repel.', hint: 'What did the toy car do when S looked at S?' },
        { question: 'Both ends of a bar are pulled by the N pole of a magnet. What is the bar?', options: ['A magnet', 'Plain iron', 'Copper'], answer: 1, why: 'A magnet would be pushed away at one end. Copper would not move.', hint: 'Which of the bars A, B and C did exactly this?' },
        { question: 'Ring magnets are put on a pencil, and one floats above the other. Which faces look at each other?', options: ['N and S', 'It does not matter', 'Like poles'], answer: 2, why: 'Like poles repel, and the push holds the upper ring in the air.', hint: 'Floating means something pushes up. When do magnets push?' },
      ],
    },
    {
      id: 'through',
      emoji: '🧱',
      title: 'Does it work through things?',
      mission: 'Oh no! The key of your ship fell into a deep glass of water. Get it out, and keep your hand dry.',
      guess: { question: 'A magnet pulls a paper clip. Now you put a sheet of wood in between. What happens?', options: ['The wood stops the pull', 'The magnet still pulls the clip', 'The wood sticks to the magnet'], answer: 1, after: 'Wood, cardboard, plastic and glass did not stop the pull.' },
      Lab: Through,
      goals: 4,
      rule: [
        { before: 'With wood, cardboard, plastic or glass in between, the magnet', options: ['stops pulling', 'still pulls'], answer: 1, after: '.', hint: 'Did the clip fall when you put a sheet in the gap?' },
        { before: 'When the magnet is further away, its effect is', options: ['weaker', 'stronger', 'the same'], answer: 0, after: '.', hint: 'What happened to the clip when you pulled the magnet up?' },
      ],
      explain: [
        { title: 'Through non-magnetic things', text: 'A magnet works through non-magnetic materials such as wood, cardboard, plastic and glass. A thick sheet of iron is different: it is magnetic itself, and it can weaken the pull behind it.' },
        { title: 'A fair test', text: 'The magnet stayed at the same height, and you changed only the sheet. If you change two things at once, you cannot know which one made the difference.' },
      ],
      words: [['Fair test', 'change only one thing at a time']],
      checks: [
        { question: 'A steel ball lies in a cardboard maze. Can you move it with a magnet under the cardboard?', options: ['No, cardboard stops magnets', 'Yes', 'Only if the cardboard is wet'], answer: 1, why: 'The magnetic effect goes through cardboard.', hint: 'What did the floating clip do when cardboard was in the gap?' },
        { question: 'Meena holds the magnet 2 cm above a clip with wood in between: the clip floats. With glass she holds it 8 cm above, and the clip falls. She says: "Glass stops magnets." What went wrong?', options: ['The glass is too thin', 'She changed the distance too', 'The clip was broken'], answer: 1, why: 'It was not a fair test. The bigger distance made the effect weaker.', hint: 'How many things did she change?' },
        { question: 'Why should you keep magnets away from a compass that you use to find your way?', options: ['The compass would get hot', 'The magnet would break', 'The needle would point in a wrong direction'], answer: 2, why: 'A magnet nearby turns the needle away from north.', hint: 'The compass needle is a magnet too. What do two magnets do when they come close?' },
      ],
    },
  ],
  real: {
    title: 'Make your own compass',
    need: ['An iron sewing needle', 'A bar magnet', 'A small piece of cork', 'A glass or plastic bowl with water'],
    steps: [
      'Lay the needle on a wooden table.',
      'Stroke it 30 to 40 times with one pole of the magnet, always in the same direction. Lift the magnet after every stroke.',
      'Test it: does the needle pull a steel pin?',
      'Push the needle through the cork and let it float in the bowl. Take the magnet far away.',
      'Wait until it is still, and mark where it points. Turn it gently and wait again. Do this three times.',
    ],
    think: 'Does it point to the same place each time? Check it with the side where the Sun rises (about east).',
    safe: 'Do this with an adult: needles are sharp. Never put small magnets in your mouth. Swallowing them is very dangerous.',
  },
  more: [
    { title: 'Take care of magnets', text: 'Do not heat, hammer or drop a magnet: it gets weaker. Keep it away from phones and remote controls.' },
    { title: 'Store them in pairs', text: 'Put two bar magnets side by side, with unlike poles next to each other and a piece of wood in between. Lay a piece of soft iron across each end.' },
  ],
  test: [
    { topic: 0, question: 'Which of these will a magnet pull?', options: ['Copper wire', 'Steel pin', 'Plastic comb', 'Gold chain'], answer: 1, why: 'Steel is mostly iron.' },
    { topic: 0, question: 'Which list has only non-magnetic materials?', options: ['Wood, glass, aluminium', 'Iron, rubber, wood', 'Nickel, plastic, glass', 'Cobalt, copper, gold'], answer: 0, why: 'Iron, nickel and cobalt are magnetic, so the other lists are wrong.' },
    { topic: 0, question: 'Iron nails have fallen into a box of sawdust. What is the quickest way to get them out?', options: ['Pour in water', 'Blow', 'Pick them out one by one', 'Move a magnet through it'], answer: 3, why: 'The magnet pulls the iron and leaves the wood.' },
    { topic: 1, question: 'Where does a bar magnet pull most strongly?', options: ['In the middle', 'Near its two ends', 'Only at the N end', 'Everywhere the same'], answer: 1, why: 'The poles are near the ends.' },
    { topic: 1, question: 'A bar magnet is cut into 4 pieces. How many N poles are there now?', options: ['1', '2', '4', '8'], answer: 2, why: 'Each of the 4 pieces has one N pole (and one S pole).' },
    { topic: 1, question: 'True or false: with a very fine saw you can make a magnet that has only a South pole.', options: ['True', 'False'], answer: 1, why: 'Poles always come in pairs.' },
    { topic: 2, question: 'A freely hanging magnet comes to rest', options: ['in the north-south direction', 'in the east-west direction', 'in any direction', 'pointing to the Sun'], answer: 0, why: 'The Earth behaves like a giant magnet and turns it.' },
    { topic: 2, question: 'What is the needle of a compass?', options: ['A piece of copper', 'A plastic pointer', 'A drop of oil', 'A small magnet'], answer: 3, why: 'It is a small magnet that can turn freely.' },
    { topic: 2, question: 'You walk east. The north end of your compass needle points', options: ['straight ahead', 'to your right', 'to your left', 'behind you'], answer: 2, why: 'Facing east, north is on your left.' },
    { topic: 2, question: 'After stroking, how can you check that a needle has become a magnet?', options: ['It looks darker', 'It picks up iron filings', 'It feels warm', 'It bends'], answer: 1, why: 'A magnet pulls iron.' },
    { topic: 3, question: 'Which two poles attract each other?', options: ['N and N', 'S and S', 'N and S', 'Any two poles'], answer: 2, why: 'Unlike poles attract.' },
    { topic: 3, question: 'Bar P pushes one end of a compass needle away. Bar P is', options: ['a magnet', 'plain iron', 'wood', 'copper'], answer: 0, why: 'Only a magnet can repel. Repulsion is the sure test.' },
    { topic: 3, question: 'One end of a grey bar is pulled by the N pole of a magnet. Can you be sure the bar is a magnet?', options: ['Yes, magnets pull', 'Yes, the end must be S', 'No, it cannot be a magnet', 'No, it could be plain iron'], answer: 3, why: 'Iron is pulled too. Test the other end: does it get pushed away?' },
    { topic: 4, question: 'A steel clip lies at the bottom of a glass of water. A magnet outside the glass can', options: ['not move it, because of the glass', 'not move it, because of the water', 'pull it up along the glass', 'only push it'], answer: 2, why: 'The magnetic effect goes through glass and water.' },
    { topic: 4, question: 'You test whether wood, plastic and glass stop a magnet from pulling a clip. What must stay the same?', options: ['The sheet', 'The distance of the magnet', 'The time of day', 'Nothing'], answer: 1, why: 'Change only one thing, the sheet. That is a fair test.' },
  ],
  sheet: [
    'Magnetic materials: iron, nickel, cobalt, and most kinds of steel. A magnet pulls them.',
    'Non-magnetic materials: wood, plastic, rubber, glass, copper, aluminium, gold.',
    'A magnet is strongest at its two poles, N and S.',
    'Poles always come in pairs. Every piece of a broken magnet has N and S.',
    'A freely hanging magnet rests in the north-south direction, because the Earth behaves like a giant magnet.',
    'The end that points north is the North pole. A compass needle is a small magnet.',
    'Unlike poles attract (N-S). Like poles repel (N-N, S-S).',
    'Repulsion is the sure test for a magnet, because plain iron is only attracted.',
    'A magnet works through wood, cardboard, plastic and glass. It gets weaker with distance.',
    'Do not heat, hammer or drop magnets. Store them in pairs, unlike poles side by side, with soft iron across the ends.',
  ],
}
