import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Chart from './Chart'
import Hands from './Hands'
import Kinds from './Kinds'
import Measure from './Measure'
import Night from './Night'
import Read from './Read'

// 🌙 The game of Class 6, Chapter 7: Mini is ill at night. Mum feels hot, Dad feels cool; the doctor on the phone needs a number.
// One idea for each level, two short steps, and the school word only at the end.

const CLINIC: Game = {
  emoji: '🩺',
  title: 'Night doctor',
  intro: 'Little Mini is ill, and it is late at night. Mum says she is hot, Dad says she is cool. The doctor is far away and needs the exact number. Help Arif to measure, all night long!',
  Before,
  levels: [
    { emoji: '✋', title: 'Test your hands', idea: 'why hands can be wrong', story: 'Mum and Dad touched the same Mini, but they felt something different. How can that be?', Play: Hands,
      sum: { concept: 'Hot, cold and temperature', short: 'Touch can be wrong. A thermometer measures the temperature.', did: 'You put two hands into one bowl and got two answers. Then a thermometer gave one number.', learnt: ['Heat goes from the hotter thing to the colder thing.', 'Temperature says how hot or cold a thing is.', 'Its unit is the degree Celsius, °C. The SI unit is the kelvin, K.'], real: 'When you come out of the pool, the air feels cold. Your friend outside does not feel it.' } },
    { emoji: '🌡️', title: 'Read the red line', idea: 'how to read it', story: 'Arif finds a glass thermometer. Inside is a thin red line. What does it tell us?', Play: Read,
      sum: { concept: 'Reading a thermometer', short: 'Read the big number first. Then count the small marks.', did: 'You saw the red line move in ice and warm water, and read three patients.', learnt: ['A warm liquid needs more room, so it climbs.', 'On a clinical thermometer each small mark is 0.1 °C.', 'A healthy body: about 37 °C.', 'Your eye must be level with the end of the line.'], real: 'Many schools have a thermometer on the wall. Read it in the morning and at noon.' } },
    { emoji: '⏱️', title: 'Measure Mini', idea: 'measuring in the right way', story: 'Now it is Mini\'s turn. Another patient had this thermometer in the mouth before!', Play: Measure,
      sum: { concept: 'Measuring correctly', short: 'Wash it, switch it on, put it under the tongue and wait for the beep.', did: 'You did the steps in the right order and took it out at the beep: 38 °C.', learnt: ['Wash the tip before and after.', 'Wait: heat needs time to go in.', 'A glass one: shake it below 35 °C first, keep it 1 minute, hold it at the far end.', 'Never put it into the mouth of a small child who may bite.'], real: 'Under the arm is easier for babies. It shows a little less.' } },
    { emoji: '🍲', title: 'Soup, ice and Dad', idea: 'two thermometers', story: 'Mum cooks soup for Mini. Is it too hot? Arif takes the thermometer from the mouth. Wait!', Play: Kinds,
      sum: { concept: 'Clinical and laboratory thermometer', short: 'Clinical: 35 to 42 °C, for the body. Laboratory: −10 to 110 °C, for other things.', did: 'You chose for four jobs and held the thermometer right in the water.', learnt: ['The bulb must not touch the bottom or the wall.', 'Read the laboratory one while it is still in the water.', 'A glass clinical one has a thin bend, the kink. It keeps the reading after you take it out.', 'Old ones have mercury, which is poisonous. Digital ones are safer.'], real: 'The bakery, the milk van and the fridge have thermometers too.' } },
    { emoji: '📈', title: 'The fever chart', idea: 'does it get better or worse?', story: 'Doctor Sara asks: is it getting better or worse? One number cannot tell.', Play: Chart,
      sum: { concept: 'Many readings, two scales', short: 'A chart shows if the fever goes up or down. 37 °C is the same as 98.6 °F.', did: 'You drew the fever of three hours and read a Fahrenheit thermometer.', learnt: ['Measure again and again, and write it down with the time.', 'Water freezes at 0 °C and boils at 100 °C.', '37 °C = 98.6 °F.'], real: 'The weather app does the same: it draws the temperature of each hour.' } },
  ],
  finale: {
    emoji: '🌙',
    title: 'Midnight',
    note: 'tell the doctor exactly',
    Play: Night,
    sum: {
      concept: 'Temperature and its measurement',
      short: 'Measure, do not guess. Read the thermometer right, and use the right one.',
      did: 'You measured Mini at midnight, told the doctor the number and the unit, and saw the fever go down.',
      learnt: ['Touch is not reliable', 'Reading and using a clinical thermometer', 'Clinical vs lab thermometers, °C and °F'],
      real: 'If somebody at home has fever, measure it, write it down, and tell a grown-up or a doctor.',
    },
  },
  life: {
    places: [
      ['🥣', 'Try the three bowls at home: hot (not too hot!), lukewarm and cold water.'],
      ['🌡️', 'Find the thermometer at home. What is its range?'],
      ['📺', 'Look at tonight\'s weather report: what is the temperature in °C?'],
      ['🤒', 'If someone has fever, measure it every few hours and write it down.'],
    ],
    spot: ['A thermometer at home', 'A temperature in °C on a screen or paper', 'Something hotter than 42 °C', 'Something colder than 10 °C'],
  },
}

export default function ClinicMission(props: MissionProps) {
  return <GameMission game={CLINIC} {...props} />
}
ClinicMission.game = CLINIC // (the teacher's guide reads it)
