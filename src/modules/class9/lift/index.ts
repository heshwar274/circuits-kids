import { chapter } from '../../game/build'

// 🏗️ Class 9, Chapter 7: Work, Energy, and Simple Machines.
export const LIFT_9 = chapter(9, 7, '🏗️', 'Work, Energy, and Simple Machines', ['🛕', 'The stone on the temple'], () => import('./game'), [
  [0, 'Work done by a constant force is', 'force × displacement in the direction of the force', 'force ÷ time', 'mass × height', 'force + distance', 'Unit: joule.'],
  [0, 'You push a wall for an hour, it does not move. The work done on the wall is', 'zero', 'very big', '60 J', '3600 J', 'No displacement, no work (in physics!).'],
  [0, 'A force of 20 N moves a box 3 m in its direction. The work is', '60 J', '23 J', '6.7 J', '17 J', '20 × 3.'],
  [1, 'Kinetic energy is', '½ m v²', 'm g h', 'm v', 'F × s ÷ t', 'The energy of motion.'],
  [1, 'A bike gets twice as fast. Its kinetic energy is', '4 times as big', '2 times as big', 'the same', '8 times as big', 'The velocity is squared.'],
  [1, 'A 2 kg stone is lifted by 5 m (g = 10 m/s²). It gains', '100 J of potential energy', '10 J', '7 J', '50 J', 'm g h = 2 × 10 × 5.'],
  [2, 'A roller coaster rolls down (no friction). Its energy', 'changes from potential to kinetic, the total stays', 'gets lost', 'gets more', 'becomes zero', 'Energy is conserved.'],
  [2, 'A swinging pendulum is fastest', 'at its lowest point', 'at its highest point', 'everywhere the same', 'at the start', 'There all the energy is kinetic.'],
  [2, 'With friction, a part of the energy becomes', 'heat', 'nothing', 'mass', 'light only', 'It is not lost, only changed.'],
  [3, 'Power is', 'work ÷ time', 'work × time', 'force × mass', 'energy + time', 'Unit: watt.'],
  [3, 'A motor does 6000 J in 60 s. Its power is', '100 W', '360000 W', '6060 W', '10 W', '6000 ÷ 60.'],
  [4, 'A single fixed pulley', 'changes the direction of the force', 'makes the load lighter by half', 'gives extra energy', 'needs no force', 'You pull down, the load goes up.'],
  [4, 'A longer ramp to the same height needs', 'less force but a longer way', 'more force', 'less total work without friction', 'no force', 'The work stays the same.'],
  [4, 'A lever balances if', 'load × load arm = effort × effort arm', 'both sides have the same mass always', 'it is made of steel', 'the fulcrum is in the middle', 'A longer arm needs less force.'],
  [4, 'Simple machines', 'make work easier but do not save work', 'make energy', 'need no force', 'double the work', 'Less force, but a longer way.'],
], [
  'Work W = F × s (in the direction of the force). Unit: joule (J).',
  'Kinetic energy = ½ m v². Potential energy = m g h.',
  'Work-energy theorem: work done on an object = change of its energy.',
  'Conservation: energy changes its form, the total stays the same.',
  'Power P = W ÷ t. Unit: watt (W). 1 W = 1 J/s.',
  'Simple machines: pulley, inclined plane, lever. Less force, longer way, same work.',
  'Lever: load × load arm = effort × effort arm.',
  'Mechanical advantage = load ÷ effort.',
])
