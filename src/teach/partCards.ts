import type { PartCard } from './types'

// ======================================================================
// 🎁 Mystery part and 🔍 Meet the part: one card for every part a class meets for the first time.
// clues: from hard to easy, and none of them says the name.
// ======================================================================

export const PART_CARDS = {
  arduino: {
    name: 'the Arduino board',
    clues: ['I am small and flat, and I have no screen and no keyboard.', 'I do exactly what you tell me, even when it is silly.', 'I am a little computer, and my edges are full of holes for wires.'],
    does: 'It reads your program and switches its pins on and off.',
    like: 'Like a very obedient helper: it never guesses, it never gets bored, and it does only what is on the list.',
    legs: [['Pins 0 to 13', 'switch things on and off, or listen to a button'], ['GND', 'the way back for the electricity'], ['5V', 'gives power to sensors and motors'], ['USB', 'brings the program and the power']],
    where: ['3D printers', 'robots built at school', 'art that moves', 'weather boxes on roofs'],
    care: 'Never join 5V and GND with a wire. Take out the USB cable before you change the wires.',
  },
  led: {
    name: 'the LED',
    clues: ['I have two legs, but I cannot walk.', 'One of my legs is longer, and that matters a lot.', 'I am tiny, I come in many colours, and I shine.'],
    does: 'It shines when electricity flows through it in the right direction.',
    like: 'Like a one-way street: the electricity may enter only at the long leg.',
    legs: [['Long leg', 'the plus side: it looks towards the pin'], ['Short leg', 'the minus side: it looks towards GND']],
    where: ['traffic lights', 'torches', 'the standby light of a TV', 'bike lights'],
    care: 'Always with a resistor, or it burns out. Do not look into a very bright LED.',
  },
  resistor: {
    name: 'the resistor',
    clues: ['I make no light, no sound and no movement.', 'I wear coloured rings, and they are my secret number.', 'Without me, your LED would burn out.'],
    does: 'It lets only a little electricity through, so the LED stays safe.',
    like: 'Like a narrow part of a water pipe: less water gets through.',
    legs: [['Two legs', 'both are the same: it works either way round']],
    where: ['nearly every machine with electronics', 'phones', 'toys', 'radios'],
    care: 'Look at the coloured rings or the packet. 220 or 330 ohms is right for our LEDs.',
  },
  buzzer: {
    name: 'the buzzer',
    clues: ['You cannot see what I make.', 'I shake very fast, hundreds of times in one second.', 'I can be high or low, and I often say beep.'],
    does: 'It shakes the air. Our ears hear that as a note.',
    like: 'Like a tiny drum that is beaten hundreds of times in a second.',
    legs: [['+ (long leg)', 'to the pin of the board'], ['−', 'to GND']],
    where: ['microwave ovens', 'alarm clocks', 'cars that park', 'games'],
    care: 'Never hold it to your ear. Plan some silence, too.',
  },
  button: {
    name: 'the push button',
    clues: ['I am asleep until somebody touches me.', 'Inside me there is a small spring.', 'You press me in a lift and on a game controller.'],
    does: 'It joins two wires as long as you press it.',
    like: 'Like a small bridge: pressed, the bridge is closed. Let go, and the spring opens it again.',
    legs: [['One side', 'to the pin that listens'], ['Other side', 'to GND']],
    where: ['lifts', 'doorbells', 'remote controls', 'keyboards'],
    care: 'It has four legs, and they are joined in pairs. If it seems pressed all the time, turn it by a quarter.',
  },
  ldr: {
    name: 'the light sensor',
    clues: ['I have no eyes, but I know when it is night.', 'A thin snake line is drawn on my round face.', 'Street lamps ask me when to switch on.'],
    does: 'It lets more electricity through when it is bright.',
    like: 'Like the curtain of a window: the more light there is, the wider it opens.',
    legs: [['One leg', 'to 5V'], ['Other leg', 'to pin A0, and through a 10 kΩ resistor to GND']],
    where: ['street lamps', 'night lights', 'garden lamps', 'toys that wake up'],
    care: 'Do not let your own LED shine into it, or it will measure its own lamp.',
  },
  touch: {
    name: 'the touch sensor',
    clues: ['You can use me, but you cannot push me in.', 'I have no moving parts at all.', 'I notice your finger, like the glass of a phone.'],
    does: 'It notices a finger and says HIGH to the board.',
    like: 'Like a friend who feels the softest tap on the shoulder.',
    legs: [['VCC', 'power, from 5V'], ['GND', 'the way back'], ['OUT', 'the answer: finger or no finger']],
    where: ['phones', 'lamps you tap', 'cookers with a glass top', 'lift panels'],
    care: 'Keep it dry: drops of water can feel like a finger.',
  },
  servo: {
    name: 'the servo motor',
    clues: ['I can move, but I do not turn round and round.', 'Tell me a number, and I go exactly there and stay.', 'I have three wires and a little white arm.'],
    does: 'It turns its arm to the angle you name, from 0° to 180°, and holds it there.',
    like: 'Like your own arm: you decide “straight up”, and it stays up until you decide again.',
    legs: [['Red wire', 'power, from 5V'], ['Brown wire', 'GND'], ['Orange wire', 'the angle, from a pin']],
    where: ['robot arms', 'model planes', 'toy cars that steer', 'animal puppets in films'],
    care: 'Never turn the arm by force: the small gears inside can break. Keep fingers and hair away while it moves.',
  },
  irsensor: {
    name: 'the infrared sensor',
    clues: ['I shine a lamp that nobody in this room can see.', 'I notice you before you touch me.', 'A tap that starts by itself uses a friend of mine.'],
    does: 'It sends out invisible light and notices when something near throws it back.',
    like: 'Like throwing a ball in the dark: if it comes back at once, there is a wall.',
    legs: [['VCC', 'power, from 5V'], ['GND', 'the way back'], ['OUT', 'the answer: something near, or nothing']],
    where: ['taps without a handle', 'robots that avoid walls', 'hand dryers', 'counting machines'],
    care: 'Black things swallow the invisible light, so it may not notice them. Strong sunshine can confuse it.',
  },
  display: {
    name: 'the LCD screen',
    clues: ['I have 32 little rooms, and in each one lives one letter.', 'My rooms stand in two rows.', 'I can say hello without a sound.'],
    does: 'It shows two lines with 16 letters or numbers each.',
    like: 'Like a notice board with exactly 32 boxes. Old letters stay until somebody wipes them.',
    legs: [['VCC', 'power, from 5V'], ['GND', 'the way back'], ['SDA', 'the letters, pin A4'], ['SCL', 'the beat, pin A5']],
    where: ['printers', 'vending machines', 'bread machines', 'old calculators'],
    care: 'If it shines but shows nothing, a grown-up turns the small blue screw on its back.',
  },
  hall: {
    name: 'the magnet sensor',
    clues: ['Wood and paper cannot hide anything from me.', 'I care about only one thing in the world.', 'Show me a magnet, and my number changes.'],
    does: 'It measures how strong a magnet is near it.',
    like: 'Like a nose that can smell only magnets: the closer, the stronger.',
    legs: [['VCC', 'power, from 5V'], ['GND', 'the way back'], ['AO', 'the number, to pin A0']],
    where: ['bike computers', 'laptops that sleep when you close them', 'flip covers of phones', 'car wheels'],
    care: 'Magnets belong away from bank cards and from small children. Never put a magnet in your mouth.',
  },
} satisfies Record<string, PartCard>

export type PartCardId = keyof typeof PART_CARDS
