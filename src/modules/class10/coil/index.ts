import { chapter } from '../../game/build'

// 🧲 Class 10, Chapter 12: Magnetic Effects of Electric Current.
export const COIL_10 = chapter(10, 12, '🧲', 'Magnetic Effects of Electric Current', ['🧲', 'The needle that jumped'], () => import('./game'), [
  [0, 'Outside a magnet the field lines run', 'from north to south', 'from south to north', 'in all directions at random', 'only upwards', 'And inside from south to north: closed loops.'],
  [0, 'Where the field lines are close together, the field is', 'strong', 'weak', 'zero', 'electric', 'At the poles.'],
  [0, 'Two field lines never', 'cross', 'bend', 'come close', 'leave the north pole', 'A compass cannot show two directions at once.'],
  [1, 'A compass near a wire with current', 'turns', 'stays as it is', 'breaks', 'loses its colour', 'Oersted found this in 1820.'],
  [1, 'The field around a straight wire has the shape of', 'circles', 'straight lines', 'squares', 'a star', 'Around the wire, weaker further away.'],
  [1, 'Right-hand rule: the thumb shows the current, the fingers show', 'the field', 'the force', 'the voltage', 'the heat', 'Grip the wire.'],
  [2, 'The field inside a long coil (solenoid) is', 'uniform: straight parallel lines', 'zero', 'circular', 'random', 'Like a bar magnet.'],
  [2, 'An electromagnet has a core of', 'soft iron', 'wood', 'copper', 'plastic', 'It loses its magnetism when the current stops.'],
  [2, 'An electromagnet gets stronger with', 'more turns and more current', 'thinner paint', 'less current', 'a wooden core', 'Both help.'],
  [3, 'Fleming’s left-hand rule: the thumb shows the', 'force', 'current', 'field', 'voltage', 'First finger: field, middle finger: current.'],
  [3, 'The force on a wire is largest when current and field are', 'at right angles', 'parallel', 'opposite', 'zero', 'Parallel: no force.'],
  [3, 'Which device uses this force?', 'An electric motor', 'A candle', 'A lens', 'A fuse', 'Fans, mixers, trains.'],
  [4, 'In India the mains supply has', '220 V, 50 Hz', '12 V, 10 Hz', '1000 V, 5 Hz', '50 V, 220 Hz', 'Alternating current.'],
  [4, 'The earth wire is', 'green', 'red', 'black', 'white', 'It protects from shocks.'],
  [4, 'Live and neutral touch directly. This is', 'a short circuit', 'an overload only', 'earthing', 'normal', 'A huge current: the fuse must melt.'],
], [
  'Field lines: outside N → S, inside S → N, closed, never cross. Close together = strong.',
  'Straight wire: circles. Right-hand thumb rule: thumb = current, fingers = field.',
  'More current: stronger. Further away: weaker.',
  'Solenoid: field like a bar magnet, uniform inside. With soft iron: electromagnet.',
  'Force on a wire in a field: biggest at right angles. Fleming’s LEFT hand: thumb force, first finger field, middle finger current.',
  'Home: 220 V, 50 Hz, AC. Live red, neutral black, earth green.',
  'Fuse in the live wire. Short circuit: live touches neutral. Overload: too many devices.',
])
