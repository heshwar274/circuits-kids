import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🚢 Class 8, Chapter 5: Exploring Forces.
export const FORCES_8: Module = {
  id: 'c8-ch5', grade: 8, no: 5, emoji: '🤸', title: 'Exploring Forces',
  mission: { emoji: '🚢', title: 'The runaway barrel', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'A force is', 'a push or a pull', 'a kind of heat', 'a colour', 'the weight of air', 'It comes from an interaction of two objects.'],
    [0, 'The SI unit of force is the', 'newton', 'kilogram', 'metre', 'second', 'Its symbol is N.'],
    [0, 'You squeeze a lump of dough. The force changes its', 'shape', 'mass', 'colour', 'name', 'Forces can change shape, speed or direction.'],
    [1, 'Friction acts', 'against the motion', 'with the motion', 'only upwards', 'only in water', 'It is opposite to the direction of motion.'],
    [1, 'On which floor does a box slide farthest?', 'Smooth ice', 'A rough carpet', 'Rubber', 'Sand', 'Smooth surfaces have less friction.'],
    [1, 'Without friction', 'we could not walk', 'cars would stop faster', 'nothing would slide', 'we would be heavier', 'Our feet would slip.'],
    [2, 'Which is a non-contact force?', 'Gravitational force', 'Friction', 'Muscular force', 'The push of a hand', 'It acts without touching.'],
    [2, 'A rubbed balloon attracts hair by', 'electrostatic force', 'magnetic force', 'friction', 'muscular force', 'Rubbing charges the balloon.'],
    [2, 'A magnet pulls a nail without touching it. This is a', 'non-contact force', 'contact force', 'muscular force', 'frictional force', 'Magnetic force acts from a distance.'],
    [3, 'Weight is', 'the force with which the Earth pulls an object', 'the same as volume', 'the amount of air', 'the size', 'It is measured in newtons.'],
    [3, 'An astronaut flies to the Moon. What changes?', 'The weight', 'The mass', 'Both', 'Nothing', 'The Moon pulls less. The amount of matter stays the same.'],
    [3, 'Weight is measured with', 'a spring balance', 'a clock', 'a thermometer', 'a ruler', 'The spring stretches with the pull.'],
    [4, 'The upward push of a liquid is called', 'upthrust or buoyant force', 'friction', 'weight', 'magnetic force', 'It makes you feel light in water.'],
    [4, 'A body floats when the upthrust', 'balances its weight', 'is zero', 'is smaller than its weight', 'is magnetic', 'Then it does not sink.'],
    [4, 'A steel ship floats because', 'its hollow shape pushes away a lot of water', 'steel is light', 'the sea is magnetic', 'it moves', 'More water pushed away means more upthrust.'],
  ]),
  sheet: [
    'A force is a push or pull from the interaction of two objects. Unit: newton (N).',
    'Forces change speed, direction of motion or shape.',
    'Contact forces: muscular force, friction. Friction acts against the motion; rough surfaces have more of it.',
    'Non-contact forces: magnetic, electrostatic (charged bodies), gravitational (always attracts).',
    'Weight is the pull of the Earth on an object, in newtons. Mass stays the same everywhere, weight does not.',
    'A liquid pushes up on an object: upthrust or buoyant force. It equals the weight of the liquid pushed away (Archimedes).',
  ],
}
