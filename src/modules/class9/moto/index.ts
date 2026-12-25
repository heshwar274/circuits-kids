import { chapter } from '../../game/build'

// 🏍️ Class 9, Chapter 4: Describing Motion Around Us.
export const MOTO_9 = chapter(9, 4, '🏍️', 'Describing Motion Around Us', ['🚁', 'The medicine drone'], () => import('./game'), [
  [0, 'To describe the position of an object you need', 'a reference point, distance and direction', 'only a clock', 'only the distance', 'its mass', '“5 m east of the gate.”'],
  [0, 'You walk 4 m east and 3 m back west. Your displacement is', '1 m east', '7 m', '7 m east', '0 m', 'Displacement is the net change of position.'],
  [0, 'You walk once around the field, back to the start. The displacement is', 'zero', 'the whole way', 'half the way', 'one metre', 'The distance is not zero, but the displacement is.'],
  [1, 'Average velocity is', 'displacement ÷ time', 'distance × time', 'time ÷ distance', 'speed × mass', 'It has a direction.'],
  [1, 'A drone flies 60 m north in 12 s. Its average velocity is', '5 m/s north', '720 m/s', '5 m/s', '48 m/s north', '60 ÷ 12, and the direction.'],
  [1, '36 km/h are', '10 m/s', '36 m/s', '3.6 m/s', '100 m/s', 'Divide by 3.6.'],
  [2, 'Acceleration is', 'change in velocity ÷ time', 'distance ÷ time', 'velocity × time', 'the highest speed', 'Unit: m/s².'],
  [2, 'A scooter goes from 0 to 12 m/s in 4 s. Its acceleration is', '3 m/s²', '48 m/s²', '8 m/s²', '16 m/s²', '12 ÷ 4.'],
  [2, 'A bus brakes while driving forwards. Its acceleration points', 'backwards', 'forwards', 'upwards', 'nowhere', 'The velocity gets smaller.'],
  [3, 'In a position-time graph, a steeper line means', 'a higher velocity', 'a longer road', 'more time', 'rest', 'More metres in each second.'],
  [3, 'A flat line in a position-time graph means', 'the object is at rest', 'constant speed', 'braking', 'flying', 'The position does not change.'],
  [3, 'The area under a velocity-time graph gives the', 'displacement', 'acceleration', 'mass', 'time', 'Velocity × time.'],
  [4, 'v = u + at. With u = 5 m/s, a = 2 m/s², t = 3 s, v is', '11 m/s', '10 m/s', '30 m/s', '6 m/s', '5 + 2 × 3.'],
  [4, 'You drive twice as fast. The braking distance is about', '4 times longer', 'the same', '2 times longer', 'half', 'From v² = u² + 2as.'],
  [4, 'In uniform circular motion', 'the speed is constant but the direction changes', 'nothing changes', 'the speed grows', 'the object rests', 'So the velocity changes all the time.'],
], [
  'Position: distance and direction from a reference point.',
  'Distance: length of the whole way. Displacement: net change of position, with direction.',
  'Average speed = distance ÷ time. Average velocity = displacement ÷ time.',
  'Acceleration a = (v − u) ÷ t, unit m/s². Braking: it points against the motion.',
  'Position-time graph: slope = velocity. Velocity-time graph: slope = acceleration, area = displacement.',
  'v = u + at,  s = ut + ½at²,  v² = u² + 2as (only for constant acceleration in a straight line).',
  'Uniform circular motion: constant speed, but the direction of the velocity changes.',
  'km/h ÷ 3.6 = m/s.',
])
