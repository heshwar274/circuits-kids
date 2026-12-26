import type { ReactNode } from 'react'
import { Circuit, Coding, Explore, Finish, Launch, MeetEsp32, PhoneLight, PhoneRobot, RealBoard, RobotCar, Sensors, Silence, Volt, Voyage, WakeIt } from './components/FilmScenes'

// 🎬 The two films of the front page: which scenes, how long, and the words below them.
export type Scene = { secs: number; say: string; Draw: (p: { t: number }) => ReactNode }
export type Film = { id: string; name: string; scenes: Scene[] }
export const FILMS: Film[] = [
  {
    id: 'mars',
    name: '🚀 Mars mission',
    scenes: [
      { secs: 3.6, say: 'A robot car takes off. It is going to Mars!', Draw: Launch },
      { secs: 3.6, say: 'The trip takes about seven months.', Draw: Voyage },
      { secs: 4.4, say: 'It drives around and sends photos to Earth.', Draw: Explore },
      { secs: 4.2, say: 'Then, one day, it goes silent. What happened?', Draw: Silence },
      { secs: 4.4, say: 'Be the scientist. Find out why, and wake it up!', Draw: WakeIt },
    ],
  },
  {
    id: 'best',
    name: '⚡ Best missions',
    scenes: [
      { secs: 3.8, say: 'Build circuits that really work. No parts to buy!', Draw: Circuit },
      { secs: 4.4, say: 'Type real Arduino code and see it run.', Draw: Coding },
      { secs: 4, say: 'Make a robot car that turns away from walls.', Draw: RobotCar },
      { secs: 4, say: 'Use sensors, just like in real life.', Draw: Sensors },
      { secs: 3.8, say: 'Meet the ESP32. It has Wi-Fi and Bluetooth inside!', Draw: MeetEsp32 },
      { secs: 4.4, say: 'Switch a light on from a phone, over Wi-Fi.', Draw: PhoneLight },
      { secs: 5, say: 'Drive a robot car from a phone, with Bluetooth.', Draw: PhoneRobot },
      { secs: 4, say: 'Moving lessons show you why it works. Volt helps you.', Draw: Volt },
      { secs: 4, say: 'Do you have an Arduino Uno? Send your code to it!', Draw: RealBoard },
      { secs: 5.6, say: 'Teachers see how everyone is doing. Ready to start?', Draw: Finish },
    ],
  },
]
