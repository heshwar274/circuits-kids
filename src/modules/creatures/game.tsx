import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Alive from './Alive'
import Before from './Before'
import Breath from './Breath'
import Feels from './Feels'
import Mosquitoes from './Mosquitoes'
import Wake from './Wake'
import Year from './Year'

// 🌱 The game of Class 6, Chapter 10: seeds and beads in an old tin look the same, but only the seeds grow. Was the seed alive all the
// time? One idea for each level, two short steps, and the school word only at the end.

const GARDEN: Game = {
  emoji: '🌱',
  title: 'The time-machine garden',
  intro: 'In the old tin of Dadi are little brown balls. They look like stones, and they waited for 10 years. But some of them begin to grow! Find out with Maya and Jai what it means to be alive.',
  Before,
  levels: [
    { emoji: '🔍', title: 'Alive or not?', idea: 'signs of life', story: 'Dadi says: do not trust your eyes. Trust the time! Let one year go by.', Play: Alive,
      sum: { concept: 'Living things', short: 'Living things eat, grow, breathe, feel, and have babies. Things without life do not.', did: 'You let one year go by and found the living things, also the tricky ones.', learnt: ['Moving alone does not mean alive.', 'Living things also get rid of waste (excretion).', 'Living things die one day.'], real: 'A seed from an old palace in Israel was about 2000 years old. In 2005 it grew into a palm tree!' } },
    { emoji: '🌱', title: 'Wake the seeds', idea: 'what a seed needs', story: 'The seeds slept in the dry tin. What must happen so that they wake up?', Play: Wake,
      sum: { concept: 'Germination', short: 'A seed needs water, air and the right warmth to begin to grow.', did: 'You found the right water and place, and saw that a seed can start in the dark.', learnt: ['Water makes the seed soft.', 'First comes the root, then the shoot.', 'In too much water there is no air for the seed.', 'The seed has food inside for the first days.'], real: 'Put moong into a wet cloth in the evening. After one or two days you see the roots.' } },
    { emoji: '🌿', title: 'Can plants feel?', idea: 'answering to the world', story: 'The plants in the garden are up. Jai touches one, and it moves!', Play: Feels,
      sum: { concept: 'Stimulus and response', short: 'Living things feel a change (stimulus) and answer to it (response).', did: 'You closed the leaves of the touch-me-not and found where a plant in a dark box grows.', learnt: ['Touch, light, heat and sound can be a stimulus.', 'The stem grows to the light.', 'The root grows down, into the soil.'], real: 'Turn a pot at the window around. After some days the plant bends back to the light.' } },
    { emoji: '💨', title: 'Count your breath', idea: 'breathing', story: 'Jai ran after a butterfly. Now he cannot speak, he only breathes!', Play: Breath,
      sum: { concept: 'Breathing', short: 'All living things breathe, all the time. Hard work makes it faster.', did: 'You counted your own breaths for 15 seconds and found out how four living things breathe.', learnt: ['Lungs: people, birds, cows, whales.', 'Gills: fish and tadpoles. Skin: earthworms.', 'Leaves have tiny holes, called stomata.'], real: 'Count again after 20 jumps. How many more is it?' } },
    { emoji: '🦟', title: 'Stop the mosquitoes', idea: 'how animals grow up', story: 'In the evening Dadi cannot sit in her garden any more. Mosquitoes everywhere!', Play: Mosquitoes,
      sum: { concept: 'Life cycles', short: 'Many animals change their body when they grow up. The way from egg to egg is the life cycle.', did: 'You emptied all still water and put the four faces of the frog in order.', learnt: ['Mosquito: egg, larva, pupa, adult.', 'Frog: egg, tadpole, froglet, frog.', 'Silk moth: egg, caterpillar, pupa in a cocoon, moth.', 'From one egg to a mosquito it takes only about 10 days.'], real: 'Walk around your house: is there still water in a tray, a cooler or a tyre?' } },
  ],
  finale: {
    emoji: '🌻',
    title: 'One seed, one year',
    note: 'keep it alive',
    Play: Year,
    sum: {
      concept: 'Living creatures',
      short: 'Living things grow, breathe, need food and water, respond and reproduce.',
      did: 'You gave one seed what it needed for a whole year, and got hundreds of new seeds.',
      learnt: ['Signs of life', 'Germination', 'Response', 'Breathing', 'Life cycles'],
      real: 'Look after a plant at home and keep a diary of how it grows.',
    },
  },
  life: {
    places: [
      ['🥗', 'Soak moong overnight and watch it sprout.'],
      ['🌿', 'Find a touch-me-not and touch it gently.'],
      ['🌀', 'Empty the cooler and pot trays this week.'],
      ['🏃', 'Count your breaths before and after running.'],
    ],
    spot: ['Grows', 'Breathes', 'Responds', 'Reproduces', 'Germinates', 'Life cycle'],
  },
}

export default function GardenMission(props: MissionProps) {
  return <GameMission game={GARDEN} {...props} />
}
GardenMission.game = GARDEN // (the teacher's guide reads it)
