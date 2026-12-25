import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🔵 Class 8, Chapter 7: Particulate Nature of Matter.
export const PARTICLES_8: Module = {
  id: 'c8-ch7', grade: 8, no: 7, emoji: '🎈', title: 'Particulate Nature of Matter',
  mission: { emoji: '🍋', title: 'The sugar that vanished', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Matter is made of', 'extremely small particles', 'one solid piece', 'only air', 'only water', 'They are far too small to see.'],
    [0, 'Sugar disappears in water because', 'its particles spread between the water particles', 'it is destroyed', 'it turns into air', 'it becomes light', 'You can still taste it.'],
    [0, 'Grinding chalk into powder', 'makes smaller pieces of the same chalk', 'makes a new substance', 'makes it vanish', 'melts it', 'Every grain still has a huge number of particles.'],
    [1, 'In which state is the attraction between particles strongest?', 'Solid', 'Liquid', 'Gas', 'It is always the same', 'So solids keep their shape.'],
    [1, 'Which state has a fixed volume but no fixed shape?', 'Liquid', 'Solid', 'Gas', 'None', 'It takes the shape of its container.'],
    [1, 'Particles of a gas', 'move freely in all directions', 'only shake on their places', 'do not move', 'stick together', 'The attraction is negligible.'],
    [2, 'When a solid is heated, its particles', 'vibrate more strongly', 'stop moving', 'become fewer', 'become bigger', 'At the melting point they leave their places.'],
    [2, 'Ice melts at', '0 °C', '100 °C', '37 °C', '−50 °C', 'At normal air pressure.'],
    [2, 'The melting point of iron is much higher than that of ice because', 'its particles attract each other more strongly', 'iron is grey', 'iron is wet', 'ice is heavier', 'More heat is needed to loosen them.'],
    [3, 'Which can be compressed a lot?', 'Air in a syringe', 'Water in a syringe', 'A stone', 'A steel ball', 'Gas particles have much space between them.'],
    [3, 'The space between particles is largest in', 'gases', 'liquids', 'solids', 'all the same', 'So gases can be squeezed.'],
    [3, 'Cooking gas fits into a small cylinder because gases can be', 'compressed', 'painted', 'frozen by colour', 'cut', 'The particles are pushed closer together.'],
    [4, 'The smell of an incense stick fills the room because', 'gas particles move and spread', 'the walls smell', 'the air stands still', 'smell has no particles', 'Particles move all the time.'],
    [4, 'Ink spreads faster in hot water because', 'particles move faster when hot', 'hot water is heavier', 'the ink is bigger', 'the glass helps', 'Heat gives more motion.'],
    [4, 'Which spreads fastest?', 'Perfume in air', 'Ink in water', 'Sugar in a stone', 'They are all equal', 'Particles are most free in gases.'],
  ]),
  sheet: [
    'All matter is made of extremely small particles. They always move and attract each other.',
    'Solid: strong attraction, tiny spaces, particles vibrate in place. Fixed shape and volume.',
    'Liquid: a little weaker attraction, particles slide past each other. Fixed volume, no fixed shape.',
    'Gas: negligible attraction, very large spaces, free motion. No fixed shape or volume.',
    'Heating makes particles move faster: melting point and boiling point. Stronger attraction means a higher melting point.',
    'Gases can be compressed. Particles spread by themselves, faster when it is hot.',
  ],
}
