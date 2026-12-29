import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Curve from './Curve'
import Door from './Door'
import Landing from './Landing'
import Motion from './Motion'
import Scale from './Scale'
import Units from './Units'

// 🚀 The game of Class 6, Chapter 5: build a lander for the Moon. A true story first: a spacecraft was lost because of units.
// One idea for each level, two short steps, and the school word only at the end.

const MOON: Game = {
  emoji: '🚀',
  title: 'Land on the Moon',
  intro: 'In 1999 a spacecraft was lost. The engine was good, and all numbers were right! Find out why. Then build a lander for the Moon with Isha, Sam and little Golu, and land it yourself.',
  Before,
  levels: [
    { emoji: '🖐️', title: 'The door', idea: 'standard units', story: 'The lander needs a door. Nobody has a tape, so they use their hands.', Play: Door,
      sum: { concept: 'Standard units', short: 'Hands are different. A standard unit is the same for everyone.', did: 'Three children measured one door with their hands and got three numbers. With a tape all got 100 cm.', learnt: ['Body parts are not good units.', 'The SI unit of length is the metre (m).', '1 m = 100 cm.'], real: 'A tailor uses a tape and not his hand, so your clothes fit.' } },
    { emoji: '📏', title: 'The bolt', idea: 'reading a ruler', story: 'A bolt holds the leg of the lander. It must have the right length!', Play: Scale,
      sum: { concept: 'Measuring correctly', short: 'Look from straight above. Start at a clear mark. Say the unit.', did: 'You looked at a bolt from three places and measured with a broken ruler.', learnt: ['Keep your eye straight above the mark.', 'Lay the ruler along the thing.', 'Broken zero: last mark minus first mark.'], real: 'Look at your school ruler: is the zero right at the edge, or a bit inside?' } },
    { emoji: '🧵', title: 'The cable', idea: 'measuring a curve', story: 'A cable goes from the lander to the solar panel, round the holes of the Moon.', Play: Curve,
      sum: { concept: 'Measuring a curved line', short: 'Lay a thread along the curve, pull it straight and measure it.', did: 'You laid a thread from peg to peg and pulled it straight: 14 metres.', learnt: ['A straight ruler cannot follow a curve.', 'A thread or a soft tape can.'], real: 'Measure around your head with a thread: that is the size of your cap.' } },
    { emoji: '🔢', title: 'The secret of 1999', idea: 'units', story: 'The lander gets a computer. It understands only metres. Now be careful!', Play: Units,
      sum: { concept: 'Units of length', short: '1 km = 1000 m. 1 m = 100 cm. 1 cm = 10 mm.', did: 'You saw a test landing fail with a wrong number, and found the good unit for four things.', learnt: ['Big unit to small unit: multiply.', 'A number without a unit tells nothing.', 'Write km, m, cm and mm in small letters, without a full stop.'], real: 'The spacecraft of 1999 was the Mars Climate Orbiter. After it was lost, teams check their units twice.' } },
    { emoji: '🎢', title: 'We fly!', idea: 'moving or not', story: 'The lander is ready and flies to the Moon. Sam sits in his seat. Is he moving?', Play: Motion,
      sum: { concept: 'Motion', short: 'A thing moves when its place changes, compared with a reference point.', did: 'You compared Sam with his seat and with the Moon, and sorted five motions.', learnt: ['Moving or still depends on the reference point.', 'Linear: in a straight line. Circular: in a circle.', 'Oscillatory: to and fro. It repeats, so it is a periodic motion.'], real: 'In a bus your bag stays beside you. For the tree outside, it moves.' } },
  ],
  finale: {
    emoji: '🌕',
    title: 'Land it yourself',
    note: 'a soft landing',
    Play: Landing,
    sum: {
      concept: 'Measurement and motion',
      short: 'Measure in standard units, read them right, change them right.',
      did: 'You landed on the Moon by watching the height in metres and the speed.',
      learnt: ['Standard units and the metre', 'Measuring lines and curves correctly', 'Reference point and kinds of motion'],
      real: 'India landed softly on the Moon in August 2023. Every number had the right unit.',
    },
  },
  life: {
    places: [
      ['🧵', 'Measure a bangle or your wrist with a thread and a scale.'],
      ['📏', 'Check where the zero of your ruler is, and keep your eye straight above.'],
      ['🛣️', 'Look for km on a road sign; change it into metres in your head.'],
      ['🚌', 'Sit in a bus. What stays still beside you? What moves past you?'],
    ],
    spot: ['Something measured in cm', 'Something measured in km', 'A curvy thing to measure with a thread', 'Something in linear motion', 'Something in circular motion', 'Something that moves to and fro'],
  },
}

export default function MoonMission(props: MissionProps) {
  return <GameMission game={MOON} {...props} />
}
MoonMission.game = MOON // (the teacher's guide reads it)
