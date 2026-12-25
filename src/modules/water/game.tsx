import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Cloud from './Cloud'
import Cycle from './Cycle'
import Faces from './Faces'
import Pot from './Pot'
import Shirt from './Shirt'
import Snow from './Snow'

// 💧 The game of Class 6, Chapter 8: a puddle on stone is gone the next day. You become a drop and go with the water.
// One idea for each level, two short steps, and the school word only at the end.

const DROP: Game = {
  emoji: '💧',
  title: 'You are a drop of water',
  intro: 'Yesterday there was a big puddle in the school yard. Today it is gone! Nobody drank it, and the ground is stone. Get small, become the drop Bindu, and find out where the water goes.',
  Before,
  levels: [
    { emoji: '🧊', title: 'Three faces', idea: 'ice, water, vapour', story: 'Bindu is water now. But Bindu can also look very different!', Play: Faces,
      sum: { concept: 'Three states of water', short: 'Ice is solid, water is liquid, vapour is a gas. It is always the same water.', did: 'You cooled Bindu to ice and heated Bindu to vapour, and looked at the bits inside.', learnt: ['Ice melts at 0 °C. Water boils at 100 °C.', 'Ice keeps its shape. Water flows. Vapour goes everywhere.', 'Heat makes the bits faster.'], real: 'The white cloud over a kettle is already tiny drops. The vapour is the clear part just at the opening.' } },
    { emoji: '👕', title: 'The dry shirt', idea: 'evaporation', story: 'The sun comes back to the yard. Something happens to the puddle!', Play: Shirt,
      sum: { concept: 'Evaporation', short: 'Water becomes vapour and goes into the air, even when it does not boil.', did: 'You saw the puddle go into the air, and dried a shirt in one hour.', learnt: ['Heat, wind and a wide surface make it faster.', 'On rainy days the air is already full of vapour (humid), so clothes dry slowly.', 'Sea water dries in the sun, and salt stays.'], real: 'Spread one wet cloth wide and fold another one. Look at both after an hour.' } },
    { emoji: '☁️', title: 'Into the cloud', idea: 'condensation', story: 'Bindu is in the air now, and nobody can see it. How does it come back?', Play: Cloud,
      sum: { concept: 'Condensation', short: 'Vapour gets cold and becomes water again.', did: 'You tested a cold juice glass with a white tissue and flew up until a cloud came.', learnt: ['Drops on a cold glass come from the air.', 'High up the air is cold, so clouds come.', 'Dew on the grass in the morning is condensation too.'], real: 'Take a cold bottle out of the fridge and wait five minutes. Touch the outside!' } },
    { emoji: '🏔️', title: 'Snow on the peak', idea: 'freezing and melting', story: 'The wind takes the cloud to the mountains. It is getting cold!', Play: Snow,
      sum: { concept: 'Freezing and melting', short: 'Below 0 °C water becomes ice or snow. Above it, ice melts.', did: 'You found the place where snow falls, saw the snow fill a river, and named four changes.', learnt: ['Melting: ice to water. Freezing: water to ice.', 'Evaporation: water to vapour. Condensation: vapour to water.', 'The snow of the Himalaya gives water to the Ganga.'], real: 'Put water into the freezer in a small box. How long does it take to become ice?' } },
    { emoji: '🏺', title: 'The cool pot', idea: 'cooling without a fridge', story: 'The river brings Bindu to the village. It is summer, and there is no fridge.', Play: Pot,
      sum: { concept: 'Cooling by evaporation', short: 'When water becomes vapour, it takes heat away. What stays gets cool.', did: 'You compared three pots after three hours and helped on a hot day.', learnt: ['A clay pot has tiny holes, so a little water comes out and evaporates.', 'Sweat cools the body in the same way.', 'Wind makes it stronger.'], real: 'Make the back of your hand wet and blow on it. It feels cool at once!' } },
  ],
  finale: {
    emoji: '🔄',
    title: 'The water cycle',
    note: 'ride it and choose each change',
    Play: Cycle,
    sum: {
      concept: 'The water cycle',
      short: 'Water keeps moving: evaporation, condensation, precipitation and flowing back to the sea.',
      did: 'You rode the whole water cycle as a drop of water.',
      learnt: ['States of water and changes of state', 'Evaporation and condensation', 'Cooling by evaporation and the water cycle'],
      real: 'The water you drink today may once have been in a cloud over the Himalayas, or in the sea near Chennai.',
    },
  },
  life: {
    places: [
      ['🏺', 'Use a matka in summer: cool water without electricity.'],
      ['👕', 'Dry clothes faster: spread them out in the sun and wind.'],
      ['🍲', 'Cook with a lid on: the steam condenses and drips back, saving water and fuel.'],
      ['🌧️', 'Save rainwater: it is the water cycle bringing water back to you.'],
    ],
    spot: ['Ice melting', 'Water evaporating', 'Drops from condensation', 'Something cooled by evaporation', 'A cloud', 'Dew in the morning'],
  },
}

export default function DropMission(props: MissionProps) {
  return <GameMission game={DROP} {...props} />
}
DropMission.game = DROP // (the teacher's guide reads it)
