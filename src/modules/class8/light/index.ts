import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🏰 Class 8, Chapter 10: Light: Mirrors and Lenses.
export const LIGHT_8: Module = {
  id: 'c8-ch10', grade: 8, no: 10, emoji: '🔎', title: 'Light: Mirrors and Lenses',
  mission: { emoji: '✨', title: 'One beam in the dark hall', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'The law of reflection says', 'angle of incidence = angle of reflection', 'the angles add up to 45°', 'light bends in air', 'mirrors make light', 'Light leaves at the same angle as it came.'],
    [0, 'Light hits a mirror with an angle of incidence of 30°. The angle of reflection is', '30°', '60°', '90°', '0°', 'Both angles are equal.'],
    [0, 'Angles of light at a mirror are measured from', 'the normal', 'the mirror edge', 'the floor', 'the eye', 'The normal is the line at right angles to the mirror.'],
    [1, 'The inside of a shiny spoon is like a', 'concave mirror', 'convex mirror', 'plane mirror', 'concave lens', 'It curves inwards.'],
    [1, 'A convex mirror always shows an image that is', 'upright and smaller', 'upside down', 'larger', 'the same size', 'And it shows a wide area.'],
    [1, 'Side mirrors of cars are convex because they', 'show a wide area behind', 'make cars look bigger', 'are cheaper', 'burn paper', 'But things look farther away than they are.'],
    [2, 'A concave mirror in sunlight', 'collects the light at a point', 'spreads the light', 'stops the light', 'makes it blue', 'It converges the beam.'],
    [2, 'Solar cookers and solar furnaces use', 'concave mirrors', 'convex mirrors', 'concave lenses', 'plain glass', 'They concentrate sunlight.'],
    [2, 'Never look at the Sun through a lens because', 'it collects the light and burns the eye', 'it is too dark', 'the lens breaks', 'the Sun gets smaller', 'Your eye can be damaged for ever.'],
    [3, 'A lens that is thicker in the middle is a', 'convex lens', 'concave lens', 'plane mirror', 'convex mirror', 'It converges light.'],
    [3, 'A magnifying glass is a', 'convex lens', 'concave lens', 'concave mirror', 'plane glass', 'Close to an object it shows it enlarged.'],
    [3, 'Far from an object, a convex lens shows it', 'upside down', 'always larger', 'invisible', 'in black', 'Beyond the focus the image is inverted.'],
    [4, 'Which one spreads light?', 'Concave lens', 'Convex lens', 'Concave mirror', 'Magnifying glass', 'It is a diverging lens.'],
    [4, 'A dentist uses a', 'concave mirror', 'convex mirror', 'concave lens', 'plane mirror only', 'Close to the tooth it shows it larger.'],
    [4, 'Your eye has a', 'convex lens', 'concave mirror', 'convex mirror', 'flat glass', 'It makes a picture at the back of the eye.'],
  ]),
  sheet: [
    'Law of reflection: angle of incidence = angle of reflection, measured from the normal.',
    'Concave mirror (curved inwards): close objects look larger, far ones upside down. It converges light. Torch, dentist, solar cooker.',
    'Convex mirror (curved outwards): always upright and smaller, shows a wide area. Side mirrors, shop corners.',
    'Convex lens (thicker in the middle): converges light. Magnifier, eye, camera.',
    'Concave lens (thinner in the middle): diverges light, always upright and smaller. Some spectacles.',
    'Never look at the Sun through a lens or into a mirror that reflects it.',
  ],
}
