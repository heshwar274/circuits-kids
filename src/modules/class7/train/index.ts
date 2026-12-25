import { chapter } from '../../game/build'

// 🚂 Class 7, Chapter 8: Measurement of Time and Motion.
export const TRAIN_7 = chapter(7, 8, '⏱️', 'Measurement of Time and Motion', ['🚂', 'All clocks have stopped'], () => import('./game'), [
  [0, 'A sundial tells the time by', 'the shadow of the Sun', 'dripping water', 'a battery', 'sand', 'The shadow moves during the day.'],
  [0, 'Which clock works at night?', 'A water clock', 'A sundial', 'A shadow stick', 'None', 'It does not need the Sun.'],
  [0, 'In ancient India a bowl with a small hole that sank in water was the', 'Ghatika-yantra', 'sundial', 'pendulum', 'stopwatch', 'It sank after about 24 minutes.'],
  [1, 'One oscillation of a pendulum is', 'from one side to the other and back', 'from the middle to one side', 'one second always', 'ten swings', 'It must come back to where it started.'],
  [1, 'The time for one oscillation is the', 'time period', 'speed', 'distance', 'length', 'It stays the same for the same pendulum.'],
  [1, 'You make the string of a pendulum longer. The time period', 'gets longer', 'gets shorter', 'stays the same', 'becomes zero', 'A long pendulum swings slowly.'],
  [2, 'The SI unit of time is the', 'second (s)', 'minute', 'hour', 'day', 'Its symbol is a small s.'],
  [2, 'Which is written correctly?', '5 s', '5 Sec', '5 secs.', '5 S', 'Symbols are never in the plural and have no full stop.'],
  [2, '2 minutes and 30 seconds are', '150 s', '230 s', '120 s', '32 s', '2 × 60 + 30.'],
  [3, 'Speed is', 'distance ÷ time', 'time ÷ distance', 'distance × time', 'distance + time', 'How far in one unit of time.'],
  [3, 'A bus drives 120 km in 3 hours. Its average speed is', '40 km/h', '360 km/h', '123 km/h', '30 km/h', '120 ÷ 3.'],
  [3, 'The SI unit of speed is', 'm/s', 'km', 's/m', 'kg', 'Metres per second.'],
  [4, 'An object covers equal distances in equal times on a straight line. This is', 'uniform motion', 'non-uniform motion', 'no motion', 'circular motion', 'Its speed is constant.'],
  [4, 'A train starts from a station and gets faster. This motion is', 'non-uniform', 'uniform', 'at rest', 'impossible', 'The speed changes.'],
  [4, 'A cyclist rides at 5 m/s for 20 s. The distance is', '100 m', '25 m', '4 m', '15 m', 'Distance = speed × time.'],
], [
  'Old clocks: sundial (shadow), water clock (Ghatika-yantra), hourglass, candle clock.',
  'A simple pendulum: a bob on a string. One oscillation: there and back.',
  'Time period: the time for one oscillation. It depends on the length, not on the mass of the bob.',
  'SI unit of time: second (s). 60 s = 1 min, 60 min = 1 h.',
  'Speed = distance ÷ time. Units: m/s, km/h.',
  'Distance = speed × time. Time = distance ÷ speed.',
  'Uniform motion: equal distances in equal times on a straight line. Otherwise non-uniform.',
])
