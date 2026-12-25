import { chapter } from '../../game/build'

// 🛷 Class 9, Chapter 6: How Forces Affect Motion.
export const PUSH_9 = chapter(9, 6, '🛷', 'How Forces Affect Motion', ['⛸️', 'Who pushed Kabir?'], () => import('./game'), [
  [0, 'Two teams pull a rope with 500 N each in opposite directions. The net force is', '0 N', '1000 N', '500 N', '250 N', 'The forces are balanced.'],
  [0, '30 N to the right and 10 N to the left. The net force is', '20 N to the right', '40 N to the right', '20 N to the left', '0 N', 'Subtract, and take the direction of the bigger one.'],
  [0, 'Friction acts', 'against the motion', 'with the motion', 'always upwards', 'only on ice', 'It slows things down.'],
  [1, 'An object in motion, without any net force,', 'keeps its velocity', 'stops soon', 'gets faster', 'turns left', 'This is Newton’s first law.'],
  [1, 'The bus stops suddenly and you fall forward because of', 'inertia', 'friction', 'magnetism', 'weight only', 'Your body keeps its motion.'],
  [1, 'Which one has the greatest inertia?', 'A loaded truck', 'A bicycle', 'A cricket ball', 'A feather', 'The more mass, the more inertia.'],
  [2, 'Newton’s second law is', 'F = m × a', 'F = m ÷ a', 'F = a ÷ m', 'F = m + a', 'Force = mass × acceleration.'],
  [2, 'A net force of 20 N acts on 4 kg. The acceleration is', '5 m/s²', '80 m/s²', '16 m/s²', '24 m/s²', '20 ÷ 4.'],
  [2, 'Same force, double the mass. The acceleration is', 'half', 'double', 'the same', 'four times', 'a = F ÷ m.'],
  [2, 'A cricketer pulls the hands back while catching, to', 'make the time longer and the force smaller', 'look good', 'throw faster', 'make the ball heavier', 'The same change of velocity in more time needs less force.'],
  [3, 'Newton’s third law: the two forces are', 'equal, opposite, and on different objects', 'equal and on the same object', 'different in size', 'one after the other', 'That is why they do not cancel.'],
  [3, 'A rocket rises because', 'it pushes gas down, and the gas pushes it up', 'it pushes against the air only', 'it is light', 'the ground pushes it all the way', 'It works even in empty space.'],
  [3, 'A gun jerks back when it is fired. This is', 'recoil, from the third law', 'friction', 'weight', 'the first law', 'The bullet pushes the gun back.'],
  [4, 'A 10 kg and a 20 kg cart are tied together and pulled with 60 N. The acceleration is', '2 m/s²', '6 m/s²', '3 m/s²', '30 m/s²', '60 ÷ 30: take both masses together.'],
  [4, 'A table is pushed with 40 N at constant velocity. The friction is', '40 N', '0 N', '80 N', '20 N', 'Constant velocity means: net force zero.'],
], [
  'Net force: the sum of all forces, with their directions. Balanced: net force zero.',
  'Friction acts against the motion.',
  'First law: without a net force the velocity does not change (rest stays rest).',
  'Inertia: objects resist a change of motion. More mass, more inertia.',
  'Second law: F = m × a. Unit: 1 N = 1 kg·m/s².',
  'Longer time → smaller force: airbag, helmet, soft catch.',
  'Third law: forces come in pairs, equal and opposite, on two different objects.',
  'Objects tied together: use the total mass.',
])
