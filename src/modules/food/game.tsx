import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Doctor from './Doctor'
import Energy from './Energy'
import Final from './Final'
import Gut from './Gut'
import Muscle from './Muscle'
import Plate from './Plate'

// 🏏 The game of Class 6, Chapter 3: a winning school team that turns weak after eight weeks of bad food, and you.
// The story (Before), all levels and the final are one: you open their lunch boxes, help them, and win the cup again.

const CRICKET: Game = {
  emoji: '🏏',
  title: 'Power up a cricket team',
  intro: 'Our school team won every match. After the holidays the same players are tired and slow. Find out what changed, make them strong again, and win the cup!',
  Before,
  levels: [
    { emoji: '⚡', title: 'The empty box', idea: 'energy from food', story: 'Kabir gets tired first. What is in his lunch box?', Play: Energy,
      sum: { concept: 'Carbohydrates and fats', short: 'Carbohydrates and fats give the body energy. Starch is a carbohydrate.', did: 'You tested four foods with iodine and batted on your own breakfast.', learnt: ['Rice, roti and potato have starch.', 'Iodine turns blue-black on starch.', 'Fats (ghee, oil, nuts) also give energy. A food with fat leaves an oily spot on paper.'], real: 'Try the oily spot test at home: rub a peanut and a piece of roti on paper. Never eat food that was tested with iodine.' } },
    { emoji: '💪', title: 'Heal the arm', idea: 'proteins', story: 'Meera jumped for a catch and hurt a muscle. She has one week until the next match.', Play: Muscle,
      sum: { concept: 'Proteins', short: 'Proteins build the body and repair it.', did: 'You found the protein foods with a colour test and healed the arm in a week.', learnt: ['Dal, chana, egg, milk, paneer and peanuts have protein.', 'The protein test turns violet (copper sulphate and caustic soda, only with a teacher).', 'Growing children need protein every day.'], real: 'Players eat protein after a match. It helps their muscles to repair.' } },
    { emoji: '🩺', title: 'Team doctor', idea: 'vitamins and minerals', story: 'Weeks of chips and cola: four players feel unwell. You are the doctor today.', Play: Doctor,
      sum: { concept: 'Vitamins and minerals', short: 'Too little of one vitamin or mineral makes us ill. This is a deficiency disease.', did: 'You looked into four players, gave each one the right food, and checked your own week.', learnt: ['Vitamin A: eyes. Too little: night blindness.', 'Vitamin C: gums. Too little: scurvy.', 'Iron: blood. Too little: anaemia.', 'Calcium and vitamin D: bones. Too little: rickets. Iodine: neck. Too little: goitre.'], real: 'Look at the salt packet at home: it says "iodised". This stops goitre.' } },
    { emoji: '💧', title: 'The stuck stomach', idea: 'fibre and water', story: 'Today the team runs 100 metres. But Meera holds her stomach.', Play: Gut,
      sum: { concept: 'Fibre and water', short: 'Fibre (roughage) and water move food through the body.', did: 'You got the stuck food moving and found the foods with more fibre.', learnt: ['Fibre gives no energy, but we need it.', 'Whole fruit, vegetables, whole grains and pulses have fibre.', 'Water carries food and waste through the body.'], real: 'Eat the whole orange, not only the juice: the fibre is in the fruit.' } },
    { emoji: '🍱', title: 'Food coach', idea: 'a balanced plate', story: 'The team asks you: be our food coach! The final is in eight weeks. You have ₹60 for a plate.', Play: Plate,
      sum: { concept: 'Balanced diet', short: 'A balanced diet has a bit of everything, in the right amount.', did: 'You filled a plate for ₹60, fed the team for eight weeks, and took 8 spoons of sugar out of a cola.', learnt: ['Millets (ragi, bajra, jowar) are cheap, healthy and grow with little water.', 'Junk food has a lot of sugar, salt or fat.', 'Food from near your home travels less: fewer food miles.'], real: 'Take one packet out of your tiffin this week and put chana or a fruit in.' } },
  ],
  finale: {
    emoji: '🏟️',
    title: 'The final',
    note: 'bat last for the cup',
    Play: Final,
    sum: {
      concept: 'Food is fuel',
      short: 'What you eat becomes your energy, muscles and protection.',
      did: 'Your well-fed team played the final, and you batted last for the cup.',
      learnt: ['Nutrients and their jobs', 'Deficiency diseases', 'Fibre, water and mindful eating'],
      real: 'Every top athlete has a food plan. Yours starts with tomorrow\'s breakfast.',
    },
  },
  life: {
    places: [
      ['🍱', 'Check your lunch box: is there energy, protein and something green?'],
      ['🧂', 'Look for "iodised" on the salt packet at home.'],
      ['🌾', 'Ask at home for a millet dish: ragi, bajra or jowar.'],
      ['💧', 'Count your glasses of water today. Aim for 6 to 8.'],
    ],
    spot: ['An energy food', 'A body-building food', 'A protective food', 'A food with fibre', 'A millet', 'A junk food you could swap'],
  },
}

export default function CricketMission(props: MissionProps) {
  return <GameMission game={CRICKET} {...props} />
}
CricketMission.game = CRICKET // (the teacher's guide reads it)
