import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Air from './Air'
import Before from './Before'
import Floor from './Floor'
import Monsoon from './Monsoon'
import Roof from './Roof'
import Walls from './Walls'
import Windows from './Windows'

// 🏫 The game of Class 6, Chapter 6: the old school did not hold the monsoon. The student tests every material and builds a new one.
// One idea for each level, two short steps, and the school word only at the end.

const SCHOOL: Game = {
  emoji: '🏫',
  title: 'Build the monsoon school',
  intro: 'Rain came through the roof, the books got wet, and the school had to close. Now the village builds a new school. You are the builder: test each material, then let the monsoon come!',
  Before,
  levels: [
    { emoji: '✨', title: 'The roof', idea: 'which things shine', story: 'Metal is good for a roof. But in the yard all sheets are dirty and look the same.', Play: Roof,
      sum: { concept: 'Lustre', short: 'Most metals shine when they are clean. This shine is called lustre.', did: 'You rubbed four sheets, found the metals, and saw that metal keeps water out.', learnt: ['Iron, copper, gold and aluminium have lustre.', 'Wood, card and rubber have no lustre.', 'Metals get dull from dirt, air and water. Rubbing brings the shine back.'], real: 'Rub an old brass lamp or a coin: the shine comes back.' } },
    { emoji: '🔨', title: 'The floor', idea: 'hard and soft', story: 'Now the floor. In the old school it had holes everywhere.', Play: Floor,
      sum: { concept: 'Hard and soft', short: 'Hard things are not easy to press or scratch. Soft things are.', did: 'You scratched four blocks with a nail and compared three pairs.', learnt: ['Stone, iron and glass are hard.', 'Foam, chalk and wax are soft.', 'A harder thing scratches a softer one.'], real: 'Your pencil writes because its tip is soft: it leaves a line on the paper.' } },
    { emoji: '🧱', title: 'The walls', idea: 'what dissolves in water', story: 'The old walls got soft in the rain. The new walls must stay!', Play: Walls,
      sum: { concept: 'Soluble and insoluble', short: 'Soluble things dissolve in water. Insoluble things do not.', did: 'You stirred four glasses and let rain fall on three walls.', learnt: ['Salt and sugar are soluble.', 'Sand, chalk and brick are insoluble.', 'Dissolved salt is still there: the water tastes salty.', 'Oil does not mix with water. Fish breathe the air that is dissolved in water.'], real: 'Salt in dal, sugar in tea: you do not see them, but you taste them.' } },
    { emoji: '🔦', title: 'The windows', idea: 'what lets light through', story: 'The walls stand. But it is dark inside! We need windows.', Play: Windows,
      sum: { concept: 'Transparent, translucent, opaque', short: 'Transparent: you see clearly. Translucent: you see unclearly. Opaque: you see nothing.', did: 'You looked at Miss Rosy through three materials and chose for three places.', learnt: ['Transparent: glass, clean water, air.', 'Translucent: butter paper, milky glass.', 'Opaque: wood, metal, card.'], real: 'Hold your hand before a torch: a bit of red light comes through your fingers.' } },
    { emoji: '🎈', title: 'The empty room', idea: 'what matter is', story: 'The school is nearly ready. Neel says: “The room is empty. Nothing is in it!” Is he right?', Play: Air,
      sum: { concept: 'Matter', short: 'Matter takes up space and has weight (mass).', did: 'You kept paper dry under water and saw that air has weight.', learnt: ['Stone, water and air are matter.', 'Light, sound and heat are not matter.', 'How much matter is in a thing is its mass, in gram and kilogram. The space it takes is its volume, in litre.'], real: 'Pump air into a football: it gets hard, because air fills it.' } },
  ],
  finale: {
    emoji: '🌧️',
    title: 'The monsoon comes back',
    note: 'will your school hold?',
    Play: Monsoon,
    sum: {
      concept: 'Materials and their properties',
      short: 'Choose a material by its properties: shine, hardness, solubility and how it lets light through.',
      did: 'You built a school from the right materials and it survived the rain, the wind and the sun.',
      learnt: ['Lustre and hardness', 'Soluble and insoluble', 'Transparent, translucent, opaque', 'Matter has mass and takes up space'],
      real: 'Engineers choose every material in a building, a bus or a phone by its properties.',
    },
  },
  life: {
    places: [
      ['🍽️', 'Find three shiny metal things in your kitchen.'],
      ['🔩', 'Scratch test (with an adult): which things at home are hard?'],
      ['🥤', 'Stir salt, sugar and sand into three glasses of water.'],
      ['🔦', 'Shine a torch through paper, oiled paper and a book.'],
    ],
    spot: ['Something with lustre', 'Something hard', 'Something soft', 'Something soluble', 'Something translucent', 'Something opaque'],
  },
}

export default function SchoolMission(props: MissionProps) {
  return <GameMission game={SCHOOL} {...props} />
}
SchoolMission.game = SCHOOL // (the teacher's guide reads it)
