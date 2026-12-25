import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import FairTest from './FairTest'
import Graph from './Graph'
import Guess from './Guess'
import Look from './Look'
import Report from './Report'
import WakeUp from './WakeUp'

// 🤖 The game of Class 6, Chapter 1: wake up the Mars rover, the way scientists work.
// The story (Before) and all levels are one: the same control room, the same rover. The student does the finding on the
// real picture; what the four engineers did comes afterwards, to compare.

const ROVER: Game = {
  emoji: '🤖',
  title: 'Wake up the Mars rover',
  intro: 'Our rover worked on Mars for many weeks. Now it is silent, and nobody can fly there to look. Join the crew on Earth and find out why, the way scientists do!',
  Before,
  levels: [
    { emoji: '👀', title: 'Look first', idea: 'observation', story: 'This is the last photo of the rover. Something is wrong. You find it!', Play: Look,
      sum: { concept: 'Observation', short: 'An observation is what you see, hear or measure. A guess is what you think.', did: 'You found three defects in the last photo, said what you think, watched how the rover gets its power, and sorted what you saw from what you guessed.', learnt: ['Scientists look carefully before they decide.', 'What you see is an observation. What you think is a guess.'], real: 'Doctors look at a patient first, and mechanics look at a car first, before they guess.' } },
    { emoji: '💭', title: 'A guess you can test', idea: 'hypothesis', story: 'In the control room everybody has a guess. Which ones can we test?', Play: Guess,
      sum: { concept: 'Hypothesis', short: 'A hypothesis is a guess that you can test. It comes from your clues.', did: 'You stamped the crew\'s guesses, tapped the part you suspect in a torch, and found the place where the power chain of the rover breaks.', learnt: ['Only a guess that can be tested is useful in science.', 'Good guesses come from observations.'], real: 'When your phone does not charge, "the cable is broken" is a hypothesis: try another cable!' } },
    { emoji: '🧪', title: 'The fair test', idea: 'fair test', story: 'You sit at the computer and send commands to Mars. Then you listen for a beep.', Play: FairTest,
      sum: { concept: 'Fair test', short: 'Change only one thing at a time. Keep everything else the same.', did: 'You woke Rover 1 by cleaning only the panel, and found the real cause of Rover 2 by sending one command per test.', learnt: ['If two things change together, you cannot tell which one worked.', 'A fair test can show the real cause.'], real: 'Farmers test one new seed at a time; doctors test one medicine at a time.' } },
    { emoji: '📊', title: 'Read the evidence', idea: 'data and graphs', story: 'The rover is awake, but its battery is weak: power for one drive only. When should it go?', Play: Graph,
      sum: { concept: 'Evidence', short: 'Measurements and graphs are evidence. Decide with evidence, not with feelings.', did: 'You pulled the Sun over the sky, the graph drew itself, and you chose the best time to drive. Then you compared a clean and a dusty panel.', learnt: ['A graph shows when something is highest or lowest.', 'Comparing two results shows how big a difference is.'], real: 'Weather reports, cricket score graphs and your report card are all data.' } },
    { emoji: '📨', title: 'Tell the world', idea: 'the scientific method', story: 'The rover works again! Scientists want to know how you found out. They only accept evidence.', Play: Report,
      sum: { concept: 'The scientific method', short: 'Observe → question → hypothesis → test → result → conclusion.', did: 'You saw which reports the scientists turned down, put yours in order, and made a plan for a problem at home.', learnt: ['Scientists all over the world work in these steps.', 'They share their results so others can check them.'], real: 'You can use these steps for any problem: a dead torch, a plant that dies, a slow bicycle.' } },
  ],
  finale: {
    emoji: '🌅',
    title: 'Back to work!',
    note: 'a photo from Mars',
    Play: WakeUp,
    sum: {
      concept: 'Thinking like a scientist',
      short: 'Look, ask, guess, test fairly, use evidence, and share.',
      did: 'You woke up a rover on another planet, without touching it.',
      learnt: ['Observation and hypothesis', 'Fair test', 'Evidence and conclusion'],
      real: 'Real teams on Earth fix rovers on Mars exactly like this, from millions of kilometres away.',
    },
  },
  life: {
    places: [
      ['🔦', 'A torch does not work: observe, guess (battery? bulb?), and test one part at a time.'],
      ['🌱', 'Your plant is dying: too little water or too little light? Change one thing and watch.'],
      ['🩺', 'Doctors ask questions, guess the illness, and test it before they give medicine.'],
      ['📱', 'A phone does not charge: try another cable OR another plug, not both at once.'],
    ],
    spot: ['Something at home that needs fixing', 'A question you want to test', 'A fair test you could do (change one thing)', 'A graph in a newspaper or on TV'],
  },
}

export default function RoverMission(props: MissionProps) {
  return <GameMission game={ROVER} {...props} />
}
RoverMission.game = ROVER // (the teacher's guide reads it)
