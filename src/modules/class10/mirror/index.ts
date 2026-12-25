import { chapter } from '../../game/build'

// 🔦 Class 10, Chapter 9: Light: Reflection and Refraction.
export const MIRROR_10 = chapter(10, 9, '🔦', 'Light: Reflection and Refraction', ['🗼', 'The lighthouse is dark'], () => import('./game'), [
  [0, 'A ray hits a mirror at 30° to the normal. It leaves at', '30°', '60°', '90°', '15°', 'Angle of incidence = angle of reflection.'],
  [0, 'The image in a plane mirror is', 'virtual, upright, equally big', 'real and upside down', 'smaller', 'bigger', 'And left and right are swapped.'],
  [0, 'Cars use convex mirrors because they', 'show a wide view', 'make things bigger', 'burn less', 'are cheap', 'But things look further away.'],
  [1, 'Parallel light meets after a concave mirror at the', 'focus', 'pole', 'centre of curvature', 'object', 'f = R ÷ 2.'],
  [1, 'A concave mirror has R = 40 cm. Its focal length is', '20 cm', '40 cm', '80 cm', '10 cm', 'Half of R.'],
  [1, 'You see your face upright and bigger in a concave mirror when you are', 'closer than the focus', 'at the focus', 'beyond the centre', 'behind it', 'Virtual and enlarged: dentist, shaving.'],
  [2, 'Light goes from air into water at an angle. It bends', 'towards the normal', 'away from the normal', 'not at all', 'back', 'It gets slower in water.'],
  [2, 'Refractive index =', 'speed in vacuum ÷ speed in the material', 'speed × time', 'angle × 2', 'density ÷ mass', 'Diamond: 2.42.'],
  [2, 'A coin in water seems', 'higher than it is', 'deeper than it is', 'at the same place', 'smaller only', 'The light bends when it leaves the water.'],
  [3, 'A convex lens makes a real image of the same size when the object is at', '2F', 'F', 'between F and the lens', 'very far', 'Then the image is at 2F, too.'],
  [3, 'A concave lens always gives an image that is', 'virtual, upright, smaller', 'real, bigger', 'upside down', 'on a screen', 'It spreads the light.'],
  [3, 'The lens formula is', '1/v − 1/u = 1/f', '1/v + 1/u = 1/f', 'v + u = f', 'v × u = f', 'With + it is the mirror formula.'],
  [4, 'The power of a lens is', '1 ÷ focal length in metres', 'focal length × 2', 'its weight', 'its width', 'Unit: dioptre (D).'],
  [4, 'A lens of +2 D has the focal length', '0.5 m', '2 m', '0.2 m', '5 m', '1 ÷ 2.'],
  [4, 'Two lenses of +3 D and −1 D together have', '+2 D', '+4 D', '−3 D', '+3 D', 'Powers are simply added.'],
], [
  'Reflection: angle in = angle out, measured from the normal.',
  'Concave: collects light. Convex: spreads light. f = R/2.',
  'Mirror formula: 1/v + 1/u = 1/f. Magnification m = −v/u.',
  'Concave: closer than F → virtual, upright, bigger. Further than F → real, upside down.',
  'Refraction: into a denser medium towards the normal, out of it away. n = c/v. Snell: sin i / sin r = constant.',
  'Convex lens: collects. Concave lens: spreads. Lens formula: 1/v − 1/u = 1/f. m = v/u.',
  'Signs: distances against the light direction are negative, so u is negative.',
  'Power P = 1/f (f in m), unit dioptre. Convex +, concave −. P = P₁ + P₂.',
])
