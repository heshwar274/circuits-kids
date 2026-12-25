import { lazy } from 'react'
import type { Module } from '../types'

// 🔍 Class 6, Chapter 1: The Wonderful World of Science. The chapter is a game; its code loads only when played.

export const SCIENCE_6: Module = {
  id: 'c6-ch1',
  grade: 6,
  no: 1,
  emoji: '🔍',
  title: 'The Wonderful World of Science',
  mission: { emoji: '🤖', title: 'Wake up the Mars rover', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Which of these is an observation?', options: ['The sky looks cloudy', 'It will rain tomorrow', 'Clouds are sad', 'Rain is lucky'], answer: 0, why: 'You can see the clouds. The others are guesses or feelings.' },
    { topic: 0, question: 'Your torch does not light. What should you do first?', options: ['Throw it away', 'Look at it carefully', 'Buy a new one', 'Shake it hard'], answer: 1, why: 'Scientists start by observing.' },
    { topic: 0, question: '"The milk smells sour" is', options: ['a guess', 'an observation', 'a conclusion', 'a test'], answer: 1, why: 'Smelling is observing with your nose.' },
    { topic: 1, question: 'Which is a hypothesis (a guess you can test)?', options: ['Plants grow better with sunlight', 'Plants are happy', 'Plants are boring', 'Plants are lucky'], answer: 0, why: 'You can test it: grow one plant in light and one in the dark.' },
    { topic: 1, question: 'A good hypothesis comes from', options: ['your observations', 'a coin toss', 'what you wish', 'nothing'], answer: 0, why: 'Clues lead to a good guess.' },
    { topic: 1, question: 'Which idea can science NOT test?', options: ['Salt dissolves faster in hot water', 'Seeds need water to grow', 'Ghosts switched off the fan', 'Ice melts in the sun'], answer: 2, why: 'There is no way to test for ghosts.' },
    { topic: 2, question: 'In a fair test you change', options: ['everything', 'only one thing', 'nothing', 'two things'], answer: 1, why: 'Then you know what caused the result.' },
    { topic: 2, question: 'Ria gives plant A more water AND more light. It grows best. What can she say?', options: ['Water helped', 'Light helped', 'She cannot tell which one helped', 'Plants need nothing'], answer: 2, why: 'She changed two things, so the test was not fair.' },
    { topic: 2, question: 'You test which ball bounces highest. What must stay the same?', options: ['The ball', 'The height you drop it from', 'Nothing', 'The colour of your shirt'], answer: 1, why: 'Only the ball changes. The drop height stays the same.' },
    { topic: 3, question: 'A graph of temperature in a day is highest at 2 pm. When is it hottest?', options: ['At night', 'At about 2 pm', 'At 6 am', 'We cannot know'], answer: 1, why: 'The highest point of the graph shows it.' },
    { topic: 3, question: 'Why do scientists measure things?', options: ['To have evidence', 'To waste time', 'To guess', 'To make it look nice'], answer: 0, why: 'Measurements are evidence.' },
    { topic: 3, question: 'Clean panel: 100. Dusty panel: 25. The clean panel gives', options: ['the same', 'about 4 times more', 'half', 'less'], answer: 1, why: '100 is 4 times 25.' },
    { topic: 4, question: 'Which order is right?', options: ['Test, observe, guess', 'Observe, guess, test', 'Guess, conclude, observe', 'Conclude, test, observe'], answer: 1, why: 'First observe, then a hypothesis, then a test.' },
    { topic: 4, question: 'What comes right after the test?', options: ['The result', 'The question', 'The observation', 'Nothing'], answer: 0, why: 'A test gives a result; then you conclude.' },
    { topic: 4, question: 'Why do scientists share their results?', options: ['So others can check and use them', 'To show off', 'Because they must', 'To hide mistakes'], answer: 0, why: 'Science grows when results are checked by others.' },
  ],
  sheet: [
    'Science is a way of thinking: we observe, ask, guess, test and conclude.',
    'Observation: what you see, hear, smell, touch or measure.',
    'Hypothesis: a guess that can be tested. It comes from observations.',
    'Fair test: change only one thing at a time; keep everything else the same.',
    'Evidence: measurements, tables and graphs. Decide with evidence.',
    'The scientific method: observe → question → hypothesis → test → result → conclusion.',
    'Scientists share results so that others can check them.',
  ],
}
