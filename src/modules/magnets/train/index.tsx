import GameMission from '../../GameMission'
import type { Game } from '../../GameMission'
import type { MissionProps } from '../../types'
import Before from './Before'
import Clear from './Clear'
import Drive from './Drive'
import Float from './Float'
import Fog from './Fog'
import Poles from './Poles'
import Ride from './Ride'

// 🚄 The game of Class 6, Chapter 4: build a train that touches nothing and ride it to Grandma. One idea for each level.

const TRAIN: Game = {
  emoji: '🚄',
  title: 'Build a train that floats',
  intro: 'The old train is slow and loud. In Japan there is a train that floats and touches nothing. Help engineer Anita to build one, and ride it to Grandma!',
  Before,
  levels: [
    { emoji: '🧲', title: 'Make it float', idea: 'push and pull', story: 'Anita has a small train with a magnet under it, and one magnet on her table.', Play: Float,
      sum: { concept: 'Attract and repel', short: 'Same poles repel (push). Different poles attract (pull).', did: 'You turned magnets until a small train, and then the big train, floated.', learnt: ['N and N repel. S and S repel.', 'N and S attract.', 'Only repelling proves that both things are magnets: plain iron is always pulled.'], real: 'Try it with two fridge magnets: turn one round and feel the push.' } },
    { emoji: '🧹', title: 'Clear the track', idea: 'what a magnet pulls', story: 'The train floats! But workers left many things on the track. A magnet crane can help.', Play: Clear,
      sum: { concept: 'Magnetic materials', short: 'Magnets pull iron, nickel and cobalt. These are magnetic materials.', did: 'You lifted iron and steel from the track, and guessed which new things would jump up.', learnt: ['Magnetic: iron, nickel, cobalt, and most steel.', 'Non-magnetic: wood, plastic, rubber, glass.', 'Copper, aluminium and gold are metals, but not magnetic.'], real: 'Scrap yards lift iron out of rubbish with a big magnet like this.' } },
    { emoji: '✂️', title: 'Four from one', idea: 'the poles of a magnet', story: 'The track needs four more magnets. Anita has only one, a very long one.', Play: Poles,
      sum: { concept: 'Poles of a magnet', short: 'A magnet is strongest at its two poles. Poles always come in pairs.', did: 'You hung clips on a magnet, and cut it into four magnets.', learnt: ['The poles are at the ends of a bar magnet.', 'Every piece of a magnet has an N and an S.', 'Magnets get weak when they fall or get hot. Keep them in pairs with a piece of iron.'], real: 'Drop a magnet into a box of pins: they hang on the two ends.' } },
    { emoji: '🚄', title: 'Make it go', idea: 'pull in front, push behind', story: 'The train floats, but it stands still. It has no wheels and no engine!', Play: Drive,
      sum: { concept: 'Magnets move things', short: 'A pull in front and a push behind move the train without touching it.', did: 'You turned the magnets round and switched them until the train went 500 km/h.', learnt: ['A magnet works without touching.', 'Electric magnets can switch N and S very fast.', 'Without rubbing, a train is fast and quiet.'], real: `The record of a floating train is 603 km/h, in Japan, in 2015.` } },
    { emoji: '🧭', title: 'Lost in the fog', idea: 'the compass', story: 'On the way to Grandma, thick fog comes. The phone has no signal.', Play: Fog,
      sum: { concept: 'The compass', short: 'A magnet that can turn freely stops in the north–south direction.', did: 'You made a compass from a needle and found the way at three forks.', learnt: ['The red end of the needle shows north.', 'Looking to the north: east is right, west is left.', 'Keep magnets and iron away from a compass.'], real: 'Sailors found their way with a magnet more than 800 years ago.' } },
  ],
  finale: {
    emoji: '👵',
    title: 'The ride to Grandma',
    note: 'start the train',
    Play: Ride,
    sum: {
      concept: 'Magnets',
      short: 'Poles, push and pull, magnetic materials, and the compass.',
      did: 'You built a train that touches nothing and rode it to Grandma.',
      learnt: ['Same poles repel, different poles attract.', 'Iron and steel are magnetic. Copper and aluminium are not.', 'A magnet is strongest at its poles, and poles come in pairs.', 'A compass needle shows north.'],
      real: 'Floating trains carry people in China today, and Japan is building a long line.',
    },
  },
  life: {
    places: [
      ['🧲', 'Fridge doors and bag clasps close with a magnet inside.'],
      ['🔊', 'Every speaker and earphone has a magnet that makes the sound.'],
      ['🏗️', 'Scrap yards pull iron and steel out of rubbish with big magnets.'],
      ['🧭', 'The compass in a phone or a ship finds north. Keep magnets away from it!'],
    ],
    spot: ['A fridge magnet', 'A magnet in a bag or box clasp', 'A speaker or earphones', 'Something a magnet pulls (a steel spoon, a pin)', 'Something a magnet does not pull (a copper wire, foil)', 'A compass app or a real compass'],
  },
}

export default function TrainMission(props: MissionProps) {
  return <GameMission game={TRAIN} {...props} />
}
TrainMission.game = TRAIN // (the teacher's guide reads it)
