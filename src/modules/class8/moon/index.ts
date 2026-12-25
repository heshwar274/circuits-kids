import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🌙 Class 8, Chapter 11: Keeping Time with the Skies.
export const MOON_8: Module = {
  id: 'c8-ch11', grade: 8, no: 11, emoji: '🌙', title: 'Keeping Time with the Skies',
  mission: { emoji: '🌙', title: 'The village without a calendar', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'From new Moon to full Moon the bright part grows. This is the', 'waxing period (Shukla Paksha)', 'waning period (Krishna Paksha)', 'eclipse', 'leap year', 'After the full Moon it shrinks.'],
    [0, 'The full Moon day is called', 'Purnima', 'Amavasya', 'Sankranti', 'Ekadashi', 'Amavasya is the new Moon.'],
    [0, 'From one full Moon to the next it takes about', '29.5 days', '7 days', '365 days', '1 day', 'This is the origin of the month.'],
    [1, 'The phases of the Moon happen because', 'we see different parts of its bright half', 'the Earth’s shadow covers it', 'clouds cover it', 'the Moon changes its shape', 'One half is always lit by the Sun.'],
    [1, 'At full Moon, the Earth is', 'between the Sun and the Moon', 'behind the Moon', 'far away', 'inside the Moon’s shadow', 'We look at the whole bright half.'],
    [1, 'At new Moon the bright side', 'points away from us', 'points to us', 'has gone out', 'is on the Earth', 'The Moon is between the Earth and the Sun.'],
    [2, 'Each day the Moon rises about', '50 minutes later', '50 minutes earlier', 'at the same time', '6 hours later', 'It moves on along its orbit.'],
    [2, 'The full Moon rises about', 'at sunset', 'at noon', 'at sunrise', 'at midnight', 'It is opposite to the Sun.'],
    [2, 'Can we see the Moon by day?', 'Yes, on many days', 'Never', 'Only during an eclipse', 'Only from a plane', 'A half Moon is often seen in the daytime sky.'],
    [3, 'Twelve lunar months have about', '354 days', '365 days', '300 days', '400 days', 'About 11 days less than a solar year.'],
    [3, 'A luni-solar calendar', 'adds an extra month every few years', 'has no months', 'ignores the Moon', 'has only 300 days', 'This keeps festivals in their seasons.'],
    [3, 'A solar year is the time', 'the Earth takes to go around the Sun', 'the Moon takes to go around the Earth', 'of one rotation of the Earth', 'of one season', 'About 365 and a quarter days.'],
    [4, 'Why do we need leap years?', 'A year is about a quarter day longer than 365 days', 'The Moon is slow', 'February is too cold', 'The Earth stops', 'After four years this makes one day.'],
    [4, 'In a leap year, February has', '29 days', '28 days', '30 days', '31 days', 'The extra day.'],
    [4, 'Artificial satellites are used for', 'weather, maps and communication', 'making moonlight', 'moving the Earth', 'stopping rain', 'ISRO has launched many of them.'],
  ]),
  sheet: [
    'Phases: new Moon (Amavasya) → waxing → full Moon (Purnima) → waning. One round: about 29.5 days.',
    'Half of the Moon is always lit by the Sun. We see different parts of it as it goes around the Earth. It is NOT the shadow of the Earth.',
    'The Moon rises about 50 minutes later each day. The full Moon rises at sunset.',
    'Day: rotation of the Earth. Month: phases of the Moon. Year: Earth around the Sun, about 365¼ days.',
    'Lunar year: 354 days. Solar: 365. Luni-solar calendars add a month every 2 to 3 years. Leap year: one extra day every 4 years.',
    'The Moon is a natural satellite. Artificial satellites help with weather, maps, communication and research.',
  ],
}
