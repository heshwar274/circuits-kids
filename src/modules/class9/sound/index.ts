import { chapter } from '../../game/build'

// 🔊 Class 9, Chapter 10: Sound Waves: Characteristics and Applications.
export const SOUND_9 = chapter(9, 10, '🔊', 'Sound Waves: Characteristics and Applications', ['🎶', 'The silent concert'], () => import('./game'), [
  [0, 'Sound is made by', 'vibrating objects', 'cold objects', 'resting objects', 'only by strings', 'Touch a speaker: you feel it.'],
  [0, 'In space astronauts need radio because', 'sound needs a medium', 'it is too cold', 'they are shy', 'sound is too slow', 'Empty space has no particles to pass it on.'],
  [0, 'When sound travels, the air particles', 'vibrate about their places', 'fly from the mouth to the ear', 'stand still', 'disappear', 'Only the disturbance travels.'],
  [1, 'Regions where particles are close together are', 'compressions', 'rarefactions', 'echoes', 'troughs', 'Between them are the rarefactions.'],
  [1, 'Sound in air is a', 'longitudinal wave', 'transverse wave', 'light wave', 'water wave', 'The particles vibrate along the direction of travel.'],
  [1, 'The distance between two neighbouring compressions is the', 'wavelength', 'amplitude', 'frequency', 'speed', 'Its symbol is λ.'],
  [2, 'A higher frequency means a', 'higher pitch', 'louder sound', 'faster sound', 'longer wave', 'More vibrations in one second.'],
  [2, 'A larger amplitude means a', 'louder sound', 'higher pitch', 'lower pitch', 'slower sound', 'More energy in the wave.'],
  [2, 'The unit of frequency is', 'hertz (Hz)', 'metre', 'newton', 'watt', '1 Hz = one vibration per second.'],
  [3, 'Speed of a wave =', 'frequency × wavelength', 'frequency ÷ wavelength', 'amplitude × time', 'wavelength ÷ frequency', 'v = f × λ.'],
  [3, 'Sound travels fastest in', 'steel', 'air', 'water', 'empty space', 'About 5000 m/s or more in steel.'],
  [3, 'Thunder comes 6 s after the lightning (340 m/s). The storm is about', '2 km away', '6 km away', '340 m away', '20 km away', '340 × 6 = 2040 m.'],
  [4, 'An echo is', 'reflected sound', 'absorbed sound', 'a new sound', 'ultrasound', 'It needs a wall far enough away.'],
  [4, 'Curtains and soft chairs in a cinema', 'absorb sound and reduce reverberation', 'make it louder', 'make echoes', 'keep you warm', 'Otherwise the words would blur.'],
  [4, 'Ultrasound has a frequency', 'above 20,000 Hz', 'below 20 Hz', 'of 340 Hz', 'of 1000 Hz', 'Bats and doctors use it.'],
], [
  'Sound comes from vibrations and needs a medium (solid, liquid or gas).',
  'It is a longitudinal wave of compressions and rarefactions. The particles only vibrate.',
  'Wavelength λ, frequency f (Hz), time period T = 1/f, amplitude A.',
  'Frequency → pitch. Amplitude → loudness.',
  'v = f × λ. In air about 340 m/s, in water about 1500, in steel about 5000 m/s.',
  'Echo: reflected sound, distance = v × t ÷ 2. We hear it separately after at least 0.1 s (about 17 m).',
  'Reverberation: many reflections. Soft materials reduce it.',
  'Humans: 20 to 20,000 Hz. Below: infrasound. Above: ultrasound (sonar, medicine).',
])
