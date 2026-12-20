import { add, buttons, buzzer, dist, distance, eq, gt, high, hush, knob, lcd, leds, lightSensor, lt, motor, off, on, pressed, print, random, read, repeat, runs, screen, sensor, servo, set, shown, temp, tone, turn, wait, when } from '../book/kit'
import { angles, doorSensor, rainSensor, tones } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 7, "Type": months 5 to 8. Distance, servo machines, reaction games, a smart home.
// ======================================================================

const note = (hz: number, s = 0.2) => [tone('D8', hz), wait(s)]

export const MONTHS_B: CourseMonth[] = [
  {
    title: 'Distance and motion',
    emoji: '📏',
    weeks: [
      [
        'Measure with sound',
        {
          title: 'Electronic ruler',
          pieces: [distance()],
          code: 'print the distance, three times a second',
          how: 'The function readDistanceCm is already there. In loop: int d = readDistanceCm(9, 10);  Serial.println(d);  delay(300);',
          needs: ['var'],
          loop: [set('d', dist()), print('cm', 'd'), wait(0.3)],
          play: [{ room: { distance: 20 } }, { room: { distance: 150 } }],
          tests: [['Near and far', 'Press Start, open the Serial Monitor and move the distance slider.', ['close+serialPrinted', 'far+serialPrinted']]],
          explore: ['Print “near” in place of the number below 20 cm.', 'Measure the height of a chair, a friend, the room.', 'Work it out: sound travels 340 metres in a second. How long is its way to a wall 1.7 metres away and back?'],
          learn: [
            ['Shout and listen', 'The sensor sends a sound that is too high for our ears, and waits for the echo. The longer it waits, the further away the wall is.', 'game:distance'],
            ['A function', 'readDistanceCm does a difficult job and gives you one number back. You may use it without knowing every detail, like a calculator.', 'sensorNumber'],
          ],
          ask: ['The echo takes longer. What does that mean?', ['The wall is further away', 'The wall is nearer', 'The sensor is tired'], 0, 'The sound has a longer way to go and come back.'],
        },
        {
          title: 'Do not sit so near!',
          pieces: [distance(), leds([['D13', 'green', 'good distance'], ['D12', 'red', 'too near']]), buzzer('D8')],
          code: 'nearer than 40 cm to the screen: red and a soft beep',
          how: 'int d = readDistanceCm(9, 10); if (d < 40) → red on, green off, tone(8, 500), delay(200), noTone(8), delay(800). else → green on, red off.',
          needs: ['var'],
          loop: [set('d', dist()), when(lt('d', 40), [on('D12'), off('D13'), tone('D8', 500), wait(0.2), hush('D8'), wait(0.8)], [on('D13'), off('D12'), wait(0.1)])],
          play: [{ room: { distance: 80 } }, { room: { distance: 15 }, secs: 2 }],
          tests: [['Far enough: green', 'Press Start at 80 cm.', ['far+litOnly:green+!sound']], ['Too near: red', 'Come closer.', ['close+litOnly:red', 'close+tone:500']]],
          explore: ['Warn only after 5 seconds of sitting too near.', 'Show the distance on a screen.', 'Every 20 minutes say: look at something far away!'],
          learn: [
            ['Your eyes get tired', 'When you look at something near, a small muscle in the eye is tense all the time. Looking far away lets it rest.', 'codeIf'],
            ['A kind machine', 'It does not switch your screen off. It reminds you. You decide.', 'smartHome'],
          ],
          ask: ['What helps tired eyes most?', ['Looking far away for a while', 'A brighter screen', 'Sitting nearer'], 0, 'Then the small eye muscles can relax.'],
        },
        {
          hook: 'Close your eyes and clap in an empty hall. Can you hear how big the room is? A bat can do this much better.',
          ideas: [['Echo', 'Sound needs about 3 milliseconds for one metre. The board is fast enough to measure this.'], ['Functions', 'A function is a small program with a name. You call it, it does its job, and it may give an answer back.']],
          high: ['🦇', 'Catching insects in the dark', 'Bats call up to about 200 times a second when they are near an insect. From the echo they know where it is, how big it is and how fast it flies.'],
          asks: [['Why is the sound so high?', 'We should not hear it, and high sound goes more straight ahead.'], ['Which things give a bad echo?', 'Soft ones, like curtains and wool: they swallow the sound.']],
          mistakes: ['TRIG and ECHO are swapped.', 'No delay between two measurements: an old echo disturbs the next one.'],
          home: 'Stand far from a big wall and clap. Can you hear the echo? How far away must you be?',
        },
      ],
      [
        'Distance becomes sound and light',
        {
          title: 'Music without touching',
          pieces: [distance(), buzzer('D8')],
          code: 'the nearer your hand, the lower the note',
          how: 'int d = readDistanceCm(9, 10); if (d < 60) tone(8, 200 + d * 15); else noTone(8); delay(50);',
          needs: ['var'],
          loop: [set('d', dist()), when(lt('d', 60), [set('hz', 'd', '×', 15), add('hz', 200), tone('D8', 'hz')], [hush('D8')]), wait(0.05)],
          play: [{ room: { distance: 100 } }, { room: { distance: 10 } }, { room: { distance: 25 } }, { room: { distance: 50 } }],
          tests: [['Three different notes', 'Press Start and move your hand.', (s) => tones(3)(s) && s.flags.includes('close')], ['No hand: silence', 'Take your hand away.', ['far+!sound']]],
          explore: ['Turn it round: near = high.', 'Only real notes: use a chain of ifs with 262, 294, 330, 349, 392.', 'Play a song with your class: one plays, the others guess.'],
          learn: [
            ['A formula makes music', 'With d = 10 you get 200 + 150 = 350 Hz. With d = 50 it is 950 Hz. One line, hundreds of notes.', 'codeVariable'],
            ['Order of sums', 'The board multiplies before it adds, as you do in maths. 200 + d * 15 needs no brackets.', 'buzzer'],
          ],
          ask: ['What is 200 + 20 * 15?', ['500', '3300', '235'], 0, 'First 20 × 15 = 300, then + 200.'],
        },
        {
          title: 'Help the driver park',
          pieces: [distance(), leds([['D13', 'green', 'come'], ['D12', 'yellow', 'slowly'], ['D11', 'red', 'stop!']]), buzzer('D8')],
          code: 'green, yellow, red as the wall comes nearer',
          how: 'd > 60 → only green. Else if d > 20 → only yellow, short beep, delay(300). Else → only red and a steady tone(8, 1000).',
          needs: ['var'],
          loop: [set('d', dist()), when(gt('d', 60), [on('D13'), off('D12'), off('D11'), hush('D8')], [when(gt('d', 20), [off('D13'), on('D12'), off('D11'), tone('D8', 800), wait(0.1), hush('D8'), wait(0.3)], [off('D13'), off('D12'), on('D11'), tone('D8', 1000)])]), wait(0.05)],
          world: { kind: 'garage' },
          play: [{ room: { distance: 120 } }, { room: { distance: 40 } }, { room: { distance: 10 } }],
          tests: [['Far: green and quiet', 'Press Start.', ['far+litOnly:green+!sound']], ['Nearer: yellow with beeps', 'Drive slowly.', ['litOnly:yellow', 'tone:800']], ['Stop: red', 'Nearly at the wall.', ['close+litOnly:red+tone:1000']]],
          explore: ['Let the gap between the beeps depend on d: delay(d * 10).', 'Where do you put the limits for a truck?', 'Show the centimetres on a screen.'],
          learn: [
            ['Three zones', 'if, else if, else: with these three you divide a line of numbers into three parts.', 'codeIf'],
            ['Eyes on the road', 'The driver hears how near it is and can look into the mirrors.', 'game:distance'],
          ],
          ask: ['d is 35. Which light is on?', ['Yellow', 'Green', 'Red'], 0, 'Not more than 60, but more than 20.'],
        },
        {
          hook: 'In 1920 a man played music by only moving his hands in the air. People thought it was magic. What do you think it was?',
          ideas: [['The theremin', 'Leon Theremin invented it: two antennas feel the electric field of the hands. It is still played today.'], ['Zones', 'Many decisions are zones: child, teenager, adult; cold, warm, hot.']],
          high: ['🛸', 'Cars that see with light', 'Self-driving cars also use lidar: laser light in place of sound. It measures hundreds of thousands of points each second and draws the street in 3D.'],
          asks: [['Why must you ask for “more than 60” before “more than 20”?', '80 is also more than 20. The wrong answer would win.'], ['When would sound be better than light for measuring?', 'With glass and clear water: light goes through, sound bounces back.']],
          mistakes: ['The questions are in the wrong order.', 'The tone is not stopped in the green zone.'],
          home: 'Draw a line from 0 to 200 cm and colour the zones for: shaking hands, talking, throwing a ball.',
        },
      ],
      [
        'Who goes there?',
        {
          title: 'Corridor light that saves energy',
          pieces: [sensor('pir', 'D7', 'motion sensor'), leds([['D13', 'white', 'corridor lamp']])],
          code: 'motion: light on, and 2 seconds longer',
          how: 'pinMode(7, INPUT); if (digitalRead(7) == HIGH) { digitalWrite(13, HIGH); delay(2000); } else { digitalWrite(13, LOW); }',
          loop: [when(high('D7'), [on('D13'), wait(2)], [off('D13')])],
          play: [{}, { room: { motion: true }, secs: 1 }, { room: { motion: false }, secs: 3 }],
          tests: [['Nobody: dark', 'Press Start.', ['!motion+!lit']], ['Somebody: light', 'Walk past.', ['motion+lit']], ['The light stays a little', 'Walk away and watch.', ['!motion+lit', '!motion+!lit+@lit']]],
          explore: ['Make 2 seconds into 10. What is right for your school?', 'Only in the dark: add a light sensor and use &&.', 'Count how often somebody walked past.'],
          learn: [
            ['Seeing warmth', 'The motion sensor notices warm things that move. A chair, even if it falls, hardly disturbs it.', 'game:pir'],
            ['Why a little longer?', 'You stand still for a moment, and the sensor sees nothing. The light should not go off at once.', 'codeDelay'],
          ],
          ask: ['What does a PIR sensor notice?', ['Warm bodies that move', 'Every sound', 'Colours'], 0, 'Infrared, the heat that bodies send out.'],
        },
        {
          title: 'Who was in my room?',
          pieces: [sensor('pir', 'D7', 'motion sensor'), screen],
          code: 'count the visits and show them',
          how: 'The screen lines are ready in your code. If digitalRead(7) == HIGH: visits = visits + 1; delay(1000); Show it: lcd.setCursor(0, 0); lcd.print("Visits "); lcd.print(visits);',
          needs: ['var'],
          loop: [when(high('D7'), [add('visits', 1), wait(1)]), lcd(1, 'Visits', 'visits'), wait(0.1)],
          play: [{}, { room: { motion: true }, secs: 0.4 }, { room: { motion: false } }, { room: { motion: true }, secs: 0.4 }, { room: { motion: false } }],
          tests: [['0, 1, 2', 'Press Start and walk past twice, with a pause.', ['lcdNum:0', 'lcdNum:1', 'lcdNum:2']]],
          explore: ['A secret alarm: after the third visit it beeps.', 'A button to start again at 0.', 'Count the birds at a feeding place in one day.'],
          learn: [
            ['The LiquidCrystal library', 'A library is ready-made code by other people. lcd.print does the hard work. Install it once in 📚 Libraries.', 'lcd'],
            ['Private or public?', 'A counter only says “somebody”. A camera says who. Think about which one is right before you build it.', 'codeVariable'],
          ],
          ask: ['What does lcd.setCursor(0, 1) do?', ['Go to the start of the second line', 'Delete the screen', 'Write a 1'], 0, 'First the place in the line, then the line. Both count from 0.'],
        },
        {
          hook: 'Your biscuits are gone. Nobody admits it. Could a 100-rupee sensor help to find out how often someone was in the kitchen?',
          ideas: [['Libraries', 'Millions of people share code. It is fair to say whose work you use.'], ['Privacy', 'Just because we can watch people does not mean that we should. Ask first.']],
          high: ['🐆', 'Counting shy animals', 'Snow leopards live so high and so hidden that people hardly ever see them. Cameras with motion sensors found and counted them by the pattern of their spots.'],
          asks: [['How could one person count as two visits?', 'If they walk in and also out again. How would you solve this?'], ['Is it all right to count people in a corridor?', 'Yes, if nobody is recognised and everybody knows about it.']],
          mistakes: ['No delay after counting: one visit gives 50 points.', 'The screen library is not installed: open 📚 Libraries.'],
          home: 'Count for 10 minutes by hand how many people pass one place. Draw a bar for each minute.',
        },
      ],
      [
        'Bug hunt and a museum',
        {
          title: '🐞 The yellow light nobody sees',
          pieces: [distance(), leds([['D13', 'green'], ['D12', 'yellow'], ['D11', 'red']])],
          code: 'green above 60, yellow above 20, else red',
          how: 'The question d > 20 comes first, so 100 already gives yellow and green is never reached. Ask d > 60 first.',
          needs: ['var'],
          loop: [set('d', dist()), off('D13'), off('D12'), off('D11'), when(gt('d', 60), [on('D13')], [when(gt('d', 20), [on('D12')], [on('D11')])]), wait(0.1)],
          bug: { loop: [set('d', dist()), off('D13'), off('D12'), off('D11'), when(gt('d', 20), [on('D12')], [when(gt('d', 60), [on('D13')], [on('D11')])]), wait(0.1)] },
          play: [{ room: { distance: 120 } }, { room: { distance: 40 } }, { room: { distance: 10 } }],
          tests: [['Far: green', 'Press Start at 120 cm.', ['far+litOnly:green']], ['Middle: yellow', 'Come to about 40 cm.', ['litOnly:yellow']], ['Near: red', 'Come below 20 cm.', ['close+litOnly:red']]],
          explore: ['Which of the three lights did the bug hide?', 'Write it with smaller-than signs: start with d < 20.', 'Make a table with test numbers: 10, 20, 21, 60, 61, 100.'],
          learn: [
            ['The order of questions', 'In else if the first yes wins and the rest is skipped. So start with the strictest question.', 'codeIf'],
            ['Test the borders', 'Bugs love the edges. Always test the numbers directly at a limit: 20 and 21, 60 and 61.', 'codeCompare'],
          ],
          ask: ['Why was green never on?', ['Everything above 60 is also above 20', 'The green LED was broken', 'The sensor was too slow'], 0, 'The first question already said yes.'],
        },
        {
          title: 'Guard the golden mask',
          pieces: [sensor('pir', 'D7', 'motion sensor'), sensor('tilt', 'D2', 'mask'), leds([['D13', 'green', 'all safe'], ['D12', 'red', 'alarm']]), buzzer('D8')],
          code: 'visitor near: polite beep. Mask lifted: loud alarm',
          how: 'If digitalRead(2) == HIGH (lifted): red, notes 2000 and 1200, 100 ms each. Else if digitalRead(7) == HIGH: one soft note 400 for 100 ms, noTone, delay(400), green on, red off. Else: green on, red off, noTone.',
          loop: [when(high('D2'), [on('D12'), off('D13'), ...note(2000, 0.1), ...note(1200, 0.1)], [on('D13'), off('D12'), when(high('D7'), [tone('D8', 400), wait(0.1), hush('D8'), wait(0.4)], [hush('D8')])])],
          world: { kind: 'museum' },
          play: [{}, { room: { motion: true } }, { room: { tilted: true } }, { room: { motion: false, tilted: false } }],
          tests: [['Quiet museum', 'Press Start: green.', ['!motion+!tilted+litOnly:green+!sound']], ['A visitor', 'Somebody comes near.', ['motion+tone:400+lit:green']], ['The thief', 'Lift the mask!', ['tilted+litOnly:red', 'tone:2000+@tilted']]],
          explore: ['Keep the alarm on even when the mask is put back, until a button is pressed.', 'A light beam as a third guard.', 'Write the story of the thief from the sensor’s point of view.'],
          learn: [
            ['Layers of safety', 'One sensor can fail or be tricked. Two different ones are much harder to fool.', 'game:tilt'],
            ['Polite first', 'Most visitors are not thieves. A soft beep reminds them to step back. Only real danger gets the loud alarm.', 'codeIf'],
          ],
          ask: ['Why use two different sensors?', ['If one is tricked, the other still works', 'Two look better', 'One is for day, one for night'], 0, 'This idea is called defence in depth.'],
        },
        {
          hook: 'A golden mask stands in the museum. Visitors may come near, but nobody may touch it. Plan the alarm with your neighbour.',
          ideas: [['Test tables', 'Before you type, write: input, what should happen. Then tick each line.'], ['Alarm levels', 'Green, yellow, red: people react better if an alarm has steps.']],
          high: ['🖼️', 'Paintings that call for help', 'In big museums, sensors behind pictures feel the smallest push. Some rooms have floors that count every step at night.'],
          asks: [['Which test numbers would you use for a limit at 20?', '19, 20 and 21.'], ['What is more important in our program: the visitor or the thief?', 'The thief, so it is asked first.']],
          mistakes: ['The visitor question comes first: the thief only hears a polite beep.', 'A test only in the middle of each zone.'],
          home: 'Choose one thing at home worth guarding. Plan two sensors and three alarm levels.',
        },
      ],
    ],
  },
  {
    title: 'Servo machines',
    emoji: '🦾',
    weeks: [
      [
        'for moves an arm',
        {
          title: 'Windscreen wiper',
          pieces: [servo('D9', 'the wiper')],
          code: 'sweep to 160 and back in small steps',
          how: 'The servo lines are ready. Use for (int a = 20; a <= 160; a += 10) { servo9.write(a); delay(40); } Then a second loop that counts down.',
          sketch: `#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);
}

void loop() {
  for (int a = 20; a <= 160; a += 10) {
    servo9.write(a);
    delay(40);
  }
  for (int a = 160; a >= 20; a -= 10) {
    servo9.write(a);
    delay(40);
  }
}
`,
          start: `#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);

}

void loop() {

}
`,
          typed: ['for', 'Servo.write'],
          tests: [['It sweeps smoothly', 'Press Start. The arm stops at many places on its way.', angles(8)], ['All the way and back', 'Watch both ends.', ['servo:160', 'servo:20+@servo:160']]],
          explore: ['Change the step from 10 to 2. What looks better?', 'Slow rain: wait 2 seconds between two sweeps.', 'Heavy rain: how fast can it go before it only trembles?'],
          learn: [
            ['A counter you can use', 'In this loop the counter is not just a number: it is the angle. for can count in any step, up or down.', 'codeFor'],
            ['Servo objects', 'Servo servo9; makes a thing called servo9. With a dot you tell it what to do: servo9.write(90).', 'servo'],
          ],
          ask: ['for (int a = 0; a <= 30; a += 10): which angles come?', ['0, 10, 20, 30', '10, 20, 30', '0, 10, 20'], 0, '<= allows the 30 as well.'],
        },
        {
          title: 'The wiper feels the rain',
          pieces: [rainSensor('D2'), servo('D9', 'the wiper')],
          code: 'rain: wipe. Dry: rest at 0',
          how: 'If digitalRead(2) == HIGH: servo9.write(160); delay(400); servo9.write(20); delay(400); else servo9.write(0);',
          loop: [when(high('D2'), [turn('D9', 160), wait(0.4), turn('D9', 20), wait(0.4)], [turn('D9', 0), wait(0.1)])],
          play: [{}, { room: { rain: 0.8 }, secs: 3 }, { room: { rain: 0 }, secs: 2 }],
          tests: [['Dry: it rests', 'Press Start.', ['!raining+servo:0']], ['Rain: it wipes', 'Let it rain.', ['raining+servo:160', 'raining+servo:20']], ['Dry again: rest', 'Stop the rain.', ['!raining+servo:0+@raining']]],
          explore: ['One last wipe after the rain has stopped.', 'Two wipers that move together (pins 9 and 10).', 'Where else could a rain sensor save work? Washing on the line, windows, fields …'],
          learn: [
            ['Water carries electricity', 'Drops join the thin metal lines of the sensor, and it notices. (Very clean water hardly conducts, but rain picks up a little dust and salt.)', 'game:rain'],
            ['One thing less to think about', 'In many cars the driver never touches the wiper switch: a sensor behind the glass decides.', 'servo'],
          ],
          ask: ['How does this sensor notice rain?', ['Drops join its metal lines', 'It hears the thunder', 'It feels cold'], 0, 'The drops make a path for electricity.'],
        },
        {
          hook: 'You drive through heavy rain. How often must the wiper move? And who tells it?',
          ideas: [['Step size', 'Small steps are smooth but slow. Big steps are quick but jerky. An engineer looks for the best one.'], ['<= or <', 'One small sign decides whether the last angle is reached.']],
          high: ['🚘', 'An inventor who watched the rain', 'Mary Anderson saw a tram driver who kept opening the window to clean the glass. In 1903 she received a patent for a wiper moved from inside.'],
          asks: [['How many steps from 20 to 160 by 10?', '15 positions: 20, 30, … 160.'], ['Why are two for loops needed?', 'One counts up and one counts down.']],
          mistakes: ['a -= 10 with a <= 160: the loop never ends, because it counts the wrong way.', 'No delay inside the loop.'],
          home: 'Watch something that swings: a fan, a swing, a wiper. Time ten swings. How long is one?',
        },
      ],
      [
        'Turn a knob, move an arm',
        {
          title: 'Steer the arm with a knob',
          pieces: [knob('A0', 'steering'), servo('D9', 'the arm')],
          code: 'the arm follows the knob',
          how: 'int k = analogRead(A0);  int a = map(k, 0, 1023, 0, 180);  servo9.write(a);  delay(20);',
          sketch: `#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);
}

void loop() {
  int k = analogRead(A0);
  int a = map(k, 0, 1023, 0, 180);
  servo9.write(a);
  delay(20);
}
`,
          start: `#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);

}

void loop() {

}
`,
          typed: ['analogRead', 'map', 'Servo.write'],
          play: [{ knob: 0 }, { knob: 0.5 }, { knob: 1 }],
          tests: [['Left, middle, right', 'Press Start and turn the knob from one end to the other.', ['servo:0', 'servo:90', 'servo:180']]],
          explore: ['Turn it round: map(k, 0, 1023, 180, 0).', 'Only from 45 to 135: which numbers do you change?', 'Print k and a next to each other.'],
          learn: [
            ['map: from one ruler to another', '0 to 1023 is the ruler of the knob, 0 to 180 is the ruler of the servo. map finds the matching place.', 'knobTurn'],
            ['In the middle stays in the middle', 'Half of 1023 becomes half of 180. The proportion stays the same.', 'servo'],
          ],
          ask: ['map(512, 0, 1023, 0, 180) gives about …', ['90', '512', '180'], 0, '512 is half of 1023, so you get half of 180.'],
        },
        {
          title: 'A crane with a hook',
          pieces: [knob('A0', 'arm'), servo('D9', 'the crane arm'), buttons([['D2', 'hook']]), leds([['D13', 'yellow', 'hook closed']])],
          code: 'knob: turn the crane. Button: hold the load',
          how: 'The arm follows the knob with k / 6 (or map). If the button is held → pin 13 HIGH, else LOW.',
          needs: ['var'],
          loop: [set('a', read('A0'), '÷', 6), turn('D9', 'a'), when(pressed('D2'), [on('D13')], [off('D13')]), wait(0.02)],
          play: [{ knob: 0 }, { press: 'D2' }, { knob: 0.95, press: 'D2' }, { press: null }],
          tests: [['Take the load on one side', 'Press Start. Turn to the left end and hold the button.', ['servo:0+lit+press:D2']], ['Carry it to the other side', 'Keep holding and turn the knob.', ['servo:160+lit+press:D2']], ['Let it go', 'Let go of the button there.', ['servo:160+!lit+@lit']]],
          explore: ['One press closes the hook, the next one opens it.', 'Allow the turn only when the load is held.', 'Load three “boxes” in the shortest time.'],
          learn: [
            ['Two controls, one loop', 'In every round the board reads the knob and the button. It is so fast that both seem to work at the same time.', 'loopFlow'],
            ['Integer division', '1023 / 6 is 170 for whole numbers: the part behind the point is cut off.', 'codeTypes'],
          ],
          ask: ['What is 100 / 6 with int numbers?', ['16', '16.67', '17'], 0, 'The board cuts, it does not round.'],
        },
        {
          hook: 'A crane driver sits 50 metres up and puts a huge box exactly in its place. With what? Two small levers.',
          ideas: [['Scaling', 'Maps, models, zoom: everywhere we change from one ruler to another.'], ['Remote control', 'The human decides, the machine has the strength.']],
          high: ['🏗️', 'Cranes without a driver', 'In some large harbours cranes unload ships by themselves. One person in an office looks after several of them on screens.'],
          asks: [['How do you make the crane slower and more exact?', 'Use a smaller range: the whole knob then moves only a small angle.'], ['What does map not do?', 'It does not stop at the ends. For that there is constrain.']],
          mistakes: ['The outer legs of the knob are not connected to 5V and GND.', 'The four numbers in map are in the wrong order.'],
          home: 'Draw your room on paper: 1 metre becomes 2 cm. You have just used map!',
        },
      ],
      [
        'Machines that react',
        {
          title: 'Automatic door of a shop',
          pieces: [distance(), servo('D6', 'the door'), leds([['D13', 'green', 'welcome']])],
          code: 'nearer than 50 cm: open for 2 seconds',
          how: 'int d = readDistanceCm(9, 10); if (d < 50) { servo6.write(90); digitalWrite(13, HIGH); delay(2000); } else { servo6.write(0); digitalWrite(13, LOW); }',
          needs: ['var'],
          loop: [set('d', dist()), when(lt('d', 50), [turn('D6', 90), on('D13'), wait(2)], [turn('D6', 0), off('D13'), wait(0.1)])],
          play: [{ room: { distance: 120 } }, { room: { distance: 15 } }, { room: { distance: 120 }, secs: 3 }],
          tests: [['Nobody: closed', 'Press Start.', ['far+servo:0+!lit']], ['A customer: open', 'Come near.', ['close+servo:90+lit:green']], ['It closes again', 'Walk on.', ['far+servo:0+@servo:90']]],
          explore: ['What happens if somebody stands in the door? Make it safe.', 'Say hello with a sound, but only once for each customer.', 'In the night the door must stay closed: add a switch.'],
          learn: [
            ['Open for everybody', 'An automatic door helps people with a wheelchair, a pram or full hands. Good ideas for some are often good for all.', 'servo'],
            ['The right distance', 'Too near: people bump into the door. Too far: it opens for everyone who walks past.', 'game:distance'],
          ],
          ask: ['The door opens for everyone who walks past. What do you change?', ['A smaller limit than 50', 'A longer delay', 'Another servo'], 0, 'Then only people who really come near open it.'],
        },
        {
          title: 'Feed the cat',
          pieces: [sensor('pir', 'D7', 'cat sensor'), servo('D9', 'the food flap'), screen],
          code: 'the cat comes: a small meal, but only 3 a day',
          how: 'If digitalRead(7) == HIGH and meals < 3: servo9.write(100); delay(500); servo9.write(0); meals = meals + 1; delay(1500). Show “Meals” and the number.',
          needs: ['var'],
          loop: [when(high('D7'), [when(lt('meals', 3), [turn('D9', 100), wait(0.5), turn('D9', 0), add('meals', 1), wait(0.7)])], [turn('D9', 0)]), lcd(1, 'Meals', 'meals'), wait(0.1)],
          play: [{}, { room: { motion: true }, secs: 6 }, { room: { motion: false }, secs: 1 }],
          tests: [['Waiting for the cat', 'Press Start.', ['!motion+servo:0+lcdNum:0']], ['The first meal', 'Here she comes!', ['motion+servo:100', 'lcdNum:1']], ['After 3 meals it stays shut', 'She comes again and again.', ['motion+servo:0+lcdNum:3']]],
          explore: ['Start a new day with a button.', 'Make a sound so the cat learns: food!', 'Two cats, but one is on a diet. Which sensor could tell them apart?'],
          learn: [
            ['An if inside an if', 'First: is the cat there? Then: has she had enough? Only two times yes opens the flap.', 'codeIf'],
            ['Machines for animals', 'Farms use this too: each cow wears a tag, and the machine gives her just the right amount of food.', 'servo'],
          ],
          ask: ['meals is 3. Is meals < 3 true?', ['No, so the flap stays shut', 'Yes, she gets one more', 'Only at night'], 0, '3 is not less than 3.'],
        },
        {
          hook: 'Your family is away for the weekend and the cat stays at home. How does she get three meals and not thirty?',
          ideas: [['Limits protect', 'Machines never get tired of giving. So we must tell them when it is enough.'], ['Design for all', 'Think of small, old and blind people, and of animals. Many more can use your machine then.']],
          high: ['🐄', 'Cows that choose their own milking time', 'On some farms cows walk to a milking robot when they like. It knows each cow by its tag and checks the milk of each one.'],
          asks: [['What would you add so the food cannot run out unnoticed?', 'A counter for all meals, a warning light, or a scale.'], ['Which is better for a shop door: motion or distance sensor?', 'Let the class discuss. Distance knows how near, motion sees a wider area.']],
          mistakes: ['The counter goes up even when no food is given.', 'The door closes at once because the delay is missing.'],
          home: 'Plan a machine that helps an animal. Draw it with its sensor and its motor.',
        },
      ],
      [
        'Bug hunt and a robot arm',
        {
          title: '🐞 The arm that never comes back',
          pieces: [servo('D9', 'the arm')],
          code: 'sweep up and down again',
          how: 'The second loop says a++ but it must count down: a -= 10. Now the loop never ends.',
          sketch: `#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);
}

void loop() {
  for (int a = 0; a <= 180; a += 10) {
    servo9.write(a);
    delay(40);
  }
  for (int a = 180; a >= 0; a -= 10) {
    servo9.write(a);
    delay(40);
  }
}
`,
          start: `// 🐞 The arm goes up, but it never comes back. Why?
#include <Servo.h>
Servo servo9;

void setup() {
  servo9.attach(9);
}

void loop() {
  for (int a = 0; a <= 180; a += 10) {
    servo9.write(a);
    delay(40);
  }
  for (int a = 180; a >= 0; a += 10) {
    servo9.write(a);
    delay(40);
  }
}
`,
          typed: ['for', 'Servo.write'],
          tests: [['Up …', 'Press Start.', ['servo:180']], ['… and down again', 'It must come back to 0.', ['servo:0+@servo:180', 'servo:90+@servo:180']]],
          explore: ['Use 👣 Step mode to watch a in the 📦 box.', 'What does the board do in an endless loop?', 'Which loops run for ever on purpose?'],
          learn: [
            ['Endless loops', 'a starts at 180 and grows. It is always >= 0, so the loop never stops. The question and the step must fit together.', 'codeFor'],
            ['Three questions for a loop', 'Where does it start? When does it stop? Does each step bring it nearer to the end?', 'codeFor'],
          ],
          ask: ['for (int i = 10; i > 0; i--): how often does it run?', ['10 times', 'For ever', 'Never'], 0, 'i is 10, 9, … 1. At 0 it stops.'],
        },
        {
          title: 'Robot arm in a sweet factory',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), servo('D9', 'the arm'), servo('D6', 'the hand'), leds([['D13', 'green', 'packed']])],
          code: 'a box comes: turn, put the sweet in, turn back',
          how: 'If digitalRead(2) == HIGH: servo9.write(120); delay(500); servo6.write(60) (open the hand); delay(400); pin 13 HIGH; servo9.write(0); servo6.write(0); delay(500); pin 13 LOW. Else both to 0.',
          loop: [when(high('D2'), [turn('D9', 120), wait(0.5), turn('D6', 60), wait(0.4), on('D13'), turn('D9', 0), turn('D6', 0), wait(0.5), off('D13')], [turn('D9', 0), turn('D6', 0), wait(0.1)])],
          play: [{}, { room: { obstacle: true }, secs: 1 }, { room: { obstacle: false }, secs: 2 }],
          tests: [['It waits for a box', 'Press Start.', ['!obstacle+servo:0+!lit']], ['The arm turns and the hand opens', 'Send a box.', ['servo:120+@obstacle', 'servo:120+servo:60']], ['Packed!', 'The green light says it is done.', ['lit:green+servo:0']]],
          explore: ['Count the boxes and print the number.', 'Two sweets in each box: use a for loop.', 'What must happen if a child’s hand is in the way?'],
          learn: [
            ['Two joints', 'Each servo is one joint. Your own arm has seven ways to move, from shoulder to wrist. Big robot arms have about six.', 'servo'],
            ['The same every time', 'A robot does the same movement ten thousand times without getting tired. People are better at noticing that something is strange.', 'loopFlow'],
          ],
          ask: ['What are robots better at than people?', ['Doing the same thing thousands of times', 'Making a joke', 'Noticing something new'], 0, 'That is why they work together best.'],
        },
        {
          hook: 'Stand up and be a robot: take a pen, turn, put it down, turn back. Now say each movement as a line of code.',
          ideas: [['The end of a loop', 'For each loop, find the line that brings it nearer to its end.'], ['Degrees of freedom', 'Engineers count in how many ways a machine can move. More is more flexible, and harder to control.']],
          high: ['🛰️', 'An arm in space', 'The Canadarm2 on the space station is 17 metres long. It catches supply ships that fly at 28,000 km/h next to the station.'],
          asks: [['How can you see an endless loop?', 'Everything after it never happens.'], ['Should robots do all boring work?', 'Let the class discuss: who gains, who loses?']],
          mistakes: ['Both servos on one pin.', 'The movements run into each other because the delays are too short.'],
          home: 'Write the exact steps for making a sandwich. Let someone follow them word for word!',
        },
      ],
    ],
  },
  {
    title: 'Reaction games',
    emoji: '🎮',
    weeks: [
      [
        'A stopwatch in the board',
        {
          title: 'How fast are you?',
          pieces: [leds([['D13', 'green', 'now!']]), buttons([['D2', 'react']])],
          code: 'measure the milliseconds until you press',
          how: 'After random(2000, 5000) turn the LED on and remember start = millis(). Then while (digitalRead(2) == HIGH) { } waits for the press. Print millis() - start.',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  delay(random(1000, 3000));
  digitalWrite(13, HIGH);
  long start = millis();
  while (digitalRead(2) == HIGH) {
  }
  long time = millis() - start;
  digitalWrite(13, LOW);
  Serial.print("Your time: ");
  Serial.println(time);
  delay(1500);
}
`,
          typed: ['millis', 'while', 'random'],
          play: [{ secs: 3.5 }, { press: 'D2', secs: 0.5 }, { press: null, secs: 0.5 }],
          tests: [['The light comes as a surprise', 'Press Start and wait.', ['lit:green+!serialPrinted']], ['Your time is printed', 'Press as fast as you can.', ['serialPrinted+!lit+@lit']]],
          explore: ['Do it five times and work out the average.', 'Is your left hand slower?', 'Someone who presses too early is cheating. Can your program notice it?'],
          learn: [
            ['millis()', 'It tells how many milliseconds have passed since the board started. Look twice, subtract, and you have a stopwatch.', 'codeMs'],
            ['while', 'while repeats as long as the question is true. With empty { } it simply waits for the button.', 'codeFor'],
          ],
          ask: ['start is 2000 and now millis() is 2310. How much time has passed?', ['310 milliseconds', '4310 milliseconds', '2310 milliseconds'], 0, '2310 − 2000.'],
        },
        {
          title: 'Hold it for exactly 3 seconds',
          pieces: [buttons([['D2', 'hold']]), leds([['D13', 'green', 'great!'], ['D12', 'red', 'try again']])],
          code: 'press, feel 3 seconds, let go',
          how: 'Wait for the press with while. start = millis(). Wait with while (digitalRead(2) == LOW) { } until it is let go. held = millis() - start. If held is between 2500 and 3500 → green, else red. Print it, delay(1500), both off.',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  while (digitalRead(2) == HIGH) {
  }
  long start = millis();
  while (digitalRead(2) == LOW) {
  }
  long held = millis() - start;
  Serial.println(held);
  if (held > 2500 && held < 3500) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(12, HIGH);
  }
  delay(1500);
  digitalWrite(13, LOW);
  digitalWrite(12, LOW);
}
`,
          typed: ['millis', 'while', '&&'],
          play: [{ secs: 0.3 }, { press: 'D2', secs: 0.5 }, { press: null, secs: 2.5 }, { press: 'D2', secs: 3 }, { press: null, secs: 2.5 }],
          tests: [['Too short: red', 'Press Start. First press only shortly.', ['!pressed+litOnly:red']], ['Just right: green', 'Now hold it for 3 seconds. Count in your head!', ['!pressed+litOnly:green']]],
          explore: ['Make it harder: only 100 milliseconds more or less.', 'Who in your class has the best inner clock?', 'Does time feel shorter while you sing?'],
          learn: [
            ['Between two numbers', 'In maths you write 2500 < held < 3500. In code you need two questions joined with &&.', 'codeCompare'],
            ['Your inner clock', 'Your brain has no stopwatch. Excitement, fun and fever change how long a second feels.', 'codeMs'],
          ],
          ask: ['How do you ask “x is between 5 and 10”?', ['x > 5 && x < 10', '5 < x < 10', 'x = 5 to 10'], 0, 'Two comparisons, joined with “and”.'],
        },
        {
          hook: 'Close your eyes. Raise your hand when you think that one minute has passed. Ready? Go! Who was nearest?',
          ideas: [['Two looks at the clock', 'Every time measurement is a subtraction: end minus start.'], ['while and for', 'for when you know how often, while when you wait for something to happen.']],
          high: ['🛰️', 'GPS is a stopwatch', 'Your phone measures how long signals from satellites need. An error of only one millionth of a second would put you 300 metres away from where you are.'],
          asks: [['What is the difference between delay and millis?', 'delay stops everything. millis only tells the time.'], ['What is a normal reaction time?', 'About 200 to 300 milliseconds.']],
          mistakes: ['int for the time: on a real Uno it is full after about 32 seconds. Use long.', 'while with the wrong HIGH or LOW: it does not wait at all.'],
          home: 'Measure the reaction time of your family with the ruler test or your program. Does age make a difference?',
        },
      ],
      [
        'Chance decides',
        {
          title: 'Two dice for a board game',
          pieces: [buttons([['D2', 'roll']]), screen],
          code: 'two dice and their sum',
          how: 'When pressed: a = random(1, 7); b = random(1, 7); sum = a + b; delay(300). Line 1: “Dice A” and a. Line 2: “Sum” and sum.',
          needs: ['var'],
          loop: [when(pressed('D2'), [set('a', random(1, 6)), set('b', random(1, 6)), set('sum', 'a', '+', 'b'), wait(0.3)]), lcd(1, 'Dice A', 'a'), lcd(2, 'Sum', 'sum')],
          play: [{}, { press: 'D2', secs: 0.5 }, { press: null }],
          tests: [['The sum is from 2 to 12', 'Press Start and roll.', (s) => s.flags.includes('press:D2') && runs(s, 'powered:display') && shown(s).length === 2 && shown(s)[1] >= 2 && shown(s)[1] <= 12 && shown(s)[1] > shown(s)[0]]],
          explore: ['Roll 50 times. Which sum comes most often? Why 7?', 'Show “Double!” when both are equal.', 'Use it for a real board game at home.'],
          learn: [
            ['random(1, 7)', 'It gives 1 to 6. The second number is never reached. It sounds strange, but many languages count like that.', 'variable'],
            ['Why 7?', 'There are six ways to get 7 (1+6, 2+5, 3+4 and turned round), but only one way to get 2 or 12.', 'codeVariable'],
          ],
          ask: ['Which numbers can random(1, 4) give?', ['1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3'], 0, 'The upper number is left out.'],
        },
        {
          title: 'Rock, paper, scissors against Volt',
          pieces: [buttons([['D2', 'play']]), leds([['D13', 'red', 'rock'], ['D12', 'yellow', 'paper'], ['D11', 'green', 'scissors']]), buzzer('D8')],
          code: 'three beeps, then Volt shows its choice',
          how: 'When pressed: a for loop with three beeps. Then pick = random(0, 3). if (pick == 0) red, else if (pick == 1) yellow, else green. delay(2000), all off.',
          needs: ['var', 'repeat'],
          loop: [when(pressed('D2'), [repeat(3, tone('D8', 700), wait(0.1), hush('D8'), wait(0.3)), set('pick', random(0, 2)), when(eq('pick', 0), [on('D13')], [when(eq('pick', 1), [on('D12')], [on('D11')])]), wait(2), off('D13'), off('D12'), off('D11')])],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 4 }],
          tests: [['Three beeps', 'Press Start and then play. Show your hand at the third beep.', ['tone:700+!lit']], ['Volt chooses one', 'Only one light may be on.', ['litCount:1']]],
          explore: ['Play 20 rounds and write down who won.', 'Let Volt keep the score with two more buttons.', 'A human never plays quite randomly. What would a clever program look for?'],
          learn: [
            ['Fair against a machine', 'Volt does not see your hand. It picks by chance, so nobody can read its mind.', 'codeIf'],
            ['People have habits', 'After winning many people play the same again. Champions of this game (they exist!) use that.', 'variable'],
          ],
          ask: ['What is your chance to win a round against pure luck?', ['One in three', 'One in two', 'Nearly none'], 0, 'One third win, one third draw, one third lose.'],
        },
        {
          hook: 'Rock, paper, scissors! Everybody against your neighbour, three rounds. Was it luck, or did you read their mind?',
          ideas: [['Probability', 'Count all possible results, then count the ones you want. Divide.'], ['Computers and luck', 'A computer works out “random” numbers with a formula. For real surprise it needs something from outside, like noise on a pin.']],
          high: ['🧬', 'Chance helps science', 'To test a medicine, chance decides who gets it and who gets a pill without it. So nobody can cheat, not even by accident.'],
          asks: [['Two coins: how likely are two heads?', 'One in four: HH, HT, TH, TT.'], ['Why is random(1, 7) right for a dice?', 'Because 7 itself never comes.']],
          mistakes: ['random(1, 6): there is never a six.', 'The choice is made again in every round of loop, so the lights flicker.'],
          home: 'Roll two dice 36 times and draw the bars for 2 to 12. Compare with what we expect.',
        },
      ],
      [
        'Levels and lives',
        {
          title: 'It gets faster',
          pieces: [leds([['D13', 'yellow', 'target']]), buttons([['D2', 'hit']]), buzzer('D8'), screen],
          code: 'hit the light: the next flash is shorter',
          how: 'flash = 1.0 at the start (setup). In loop: light on, delay(flash). If pressed: score + 1, flash × 0.8, beep. Light off, show the score, delay(800).',
          needs: ['var'],
          setup: [set('flash', 1)],
          loop: [on('D13'), wait('flash'), when(pressed('D2'), [add('score', 1), set('flash', 'flash', '×', 0.8), tone('D8', 1200), wait(0.1), hush('D8')]), off('D13'), lcd(1, 'Score', 'score'), wait(0.8)],
          play: [{ press: 'D2', secs: 5 }, { press: null, secs: 1 }],
          tests: [['Hit two times', 'Press Start. The button must be down at the end of the flash.', ['tone:1200', 'lcdNum:2']]],
          explore: ['Show the level as well: one level for every 5 hits.', 'Stop people who hold the button all the time.', 'When is it too fast for everybody? Test it!'],
          learn: [
            ['× 0.8', 'Each time 80 % remains: 1000, 800, 640, 512 … It gets shorter, but never reaches 0.', 'codeVariable'],
            ['Good games grow with you', 'Too easy is boring, too hard is no fun. Games keep you just between the two.', 'codeIf'],
          ],
          ask: ['flash is 500 ms. What is it after one hit?', ['400 ms', '300 ms', '499.2 ms'], 0, '500 × 0.8 = 400.'],
        },
        {
          title: 'Three lives',
          pieces: [buttons([['D2', 'ouch!']]), leds([['D13', 'red', 'life 1'], ['D12', 'red', 'life 2'], ['D11', 'red', 'life 3']]), buzzer('D8')],
          code: 'each mistake costs a life. 0 lives: game over',
          how: 'lives = 3 in setup. When pressed: lives − 1, tone(8, 200), delay(400), noTone. Light as many LEDs as lives. If lives == 0: notes 400, 300, 200, then lives = 3.',
          needs: ['var'],
          setup: [set('lives', 3)],
          loop: [
            when(gt('lives', 0), [on('D13')], [off('D13')]),
            when(gt('lives', 1), [on('D12')], [off('D12')]),
            when(gt('lives', 2), [on('D11')], [off('D11')]),
            when(eq('lives', 0), [...note(400, 0.3), ...note(300, 0.3), ...note(200, 0.6), hush('D8'), wait(0.5), set('lives', 3)]),
            when(pressed('D2'), [add('lives', -1), ...note(150, 0.3), hush('D8'), wait(0.1)]),
          ],
          play: [{}, ...[1, 2, 3].flatMap(() => [{ press: 'D2', secs: 0.2 }, { press: null, secs: 0.8 }]), { secs: 2 }],
          tests: [['Three lives', 'Press Start.', ['litCount:3']], ['Two … one …', 'Make mistakes with the button.', ['litCount:2', 'litCount:1']], ['Game over, then a new game', 'Lose the last life.', ['!lit+tone:300', 'litCount:3+@tone:300']]],
          explore: ['Win a life back for 10 points.', 'Build a “hot wire” game: a wire loop on pin 2 and a bent wire on GND.', 'A longer, sadder melody for the end.'],
          learn: [
            ['One number, three lights', 'lives is the truth, the LEDs only show it. Change the number and the picture follows.', 'variable'],
            ['Hot wire', 'If the loop touches the wire, pin 2 is joined to GND. For the board this is the same as a pressed button.', 'codeListen'],
          ],
          ask: ['lives is 2. Which LEDs are on?', ['Two of them', 'All three', 'None'], 0, 'More than 0: yes. More than 1: yes. More than 2: no.'],
        },
        {
          hook: 'Why do we play a game again after we have lost? What did the maker of the game do to us?',
          ideas: [['Flow', 'When a task is just hard enough, we forget the time. Teachers and game makers both look for this point.'], ['Data and picture', 'Keep the number in one place and let the lights show it. Big programs are built like this too.']],
          high: ['✈️', 'Learning to fly on the ground', 'Pilots practise engine failures and storms in simulators. They may crash there as often as needed, and learn from it.'],
          asks: [['Which numbers does a car race game need?', 'Speed, lap, time, place, damage, fuel …'], ['When should you stop playing?', 'Let the class talk about good rules.']],
          mistakes: ['lives = 3; inside loop: you can never lose.', 'lives goes below 0, so the game never ends.'],
          home: 'Invent a game with lives and levels on paper. Play it with your family before you program it.',
        },
      ],
      [
        'Bug hunt and a penalty',
        {
          title: '🐞 The score that jumps',
          pieces: [buttons([['D2', 'goal']]), screen],
          code: 'one press must be one goal',
          how: 'After goals = goals + 1 there is no pause, so one press counts many times. Add delay(300).',
          needs: ['var'],
          loop: [when(pressed('D2'), [add('goals', 1), wait(0.3)]), lcd(1, 'Goals', 'goals')],
          bug: { loop: [when(pressed('D2'), [add('goals', 1)]), lcd(1, 'Goals', 'goals')] },
          play: [{}, ...[1, 2, 3].flatMap(() => [{ press: 'D2', secs: 0.2 }, { press: null, secs: 0.6 }])],
          tests: [['1, 2, 3: one by one', 'Press Start and press 3 times.', ['lcdNum:1', 'lcdNum:2', 'lcdNum:3']]],
          explore: ['Better: wait with while until the button is let go.', 'How high can you get with one single press in the buggy version?', 'A second button for goals that do not count.'],
          learn: [
            ['Too fast for us', 'Your finger stays down for about a fifth of a second. The loop runs hundreds of times in that time.', 'codeDelay'],
            ['Two good repairs', 'A short delay is simple. Waiting until the button is let go is exact. Both are used in real machines.', 'buttonSpring'],
          ],
          ask: ['Why did one press give many goals?', ['loop ran many times while it was pressed', 'The button was broken', 'The screen was slow'], 0, 'The board counts in every round.'],
        },
        {
          title: 'Penalty shoot-out',
          pieces: [buttons([['D2', 'shoot left'], ['D3', 'shoot right']]), servo('D9', 'the goalkeeper'), leds([['D13', 'green', 'GOAL'], ['D12', 'red', 'saved']]), buzzer('D8')],
          code: 'you shoot, the keeper jumps by chance',
          how: 'keeper = random(0, 2). Left button: side = 0, right button: side = 1. The servo goes to 30 (keeper 0) or 150 (keeper 1). If side == keeper → red and a low note, else green and a high one. After 1.5 s the keeper goes back to 90.',
          needs: ['var'],
          loop: [
            set('side', -1),
            when(pressed('D2'), [set('side', 0)]),
            when(pressed('D3'), [set('side', 1)]),
            when(gt('side', -1), [
              set('keeper', random(0, 1)),
              when(eq('keeper', 0), [turn('D9', 30)], [turn('D9', 150)]),
              when(eq('side', 'keeper'), [on('D12'), tone('D8', 200)], [on('D13'), tone('D8', 1000)]),
              wait(0.6),
              hush('D8'),
              wait(0.9),
              off('D12'),
              off('D13'),
            ], [turn('D9', 90)]),
          ],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }],
          tests: [['The keeper waits in the middle', 'Press Start.', ['!pressed+servo:90+!lit']], ['You shoot: goal or saved?', 'Press left or right.', ['litCount:1+sound']], ['Ready for the next one', 'Wait a moment.', ['servo:90+!lit+@lit']]],
          explore: ['Five shots each: count goals and saves.', 'Let the keeper learn: which side do you choose more often?', 'Build a goal from a box with a paper keeper on the servo.'],
          learn: [
            ['A code for “nothing yet”', 'side = −1 means: nobody has shot. Programmers often use a special number for “empty”.', 'codeVariable'],
            ['The keeper’s problem', 'A penalty needs less than half a second to reach the goal. The keeper must choose a side before he sees the ball fly.', 'servo'],
          ],
          ask: ['Why does the keeper jump before he can see the ball’s way?', ['The ball is faster than his reaction', 'He is nervous', 'The rules say so'], 0, 'Reaction plus jump take longer than the shot.'],
        },
        {
          hook: 'A penalty in the last minute. Left or right? How would you decide if you were the keeper?',
          ideas: [['Bounce and hold', 'A button press is a long event for a computer. Programs must turn it into one single “click”.'], ['Game theory', 'If you always shoot to the same side, the keeper learns it. The best plan has some chance in it.']],
          high: ['⚽', 'A chip in the ball', 'At big tournaments a sensor inside the ball measures its movement 500 times a second. It helps to decide very close calls.'],
          asks: [['Why does side start with −1 in every round?', 'To forget the old shot.'], ['How many different results are there?', 'Four: left or right for you, left or right for the keeper. Two of them are goals.']],
          mistakes: ['random(0, 1) in typed code always gives 0. It must be random(0, 2).', 'The keeper chooses anew all the time and trembles.'],
          home: 'Watch or imagine 10 penalties. Write down the side of the shot and of the keeper. Do you see a pattern?',
        },
      ],
    ],
  },
  {
    title: 'My smart home',
    emoji: '🏠',
    weeks: [
      [
        'Cool and fresh',
        {
          title: 'A fan that thinks',
          pieces: [sensor('temp', 'A0'), motor('D9', 'the fan')],
          code: 'above 30 degrees the fan runs',
          how: 'float t = (analogRead(A0) * 5 / 1023.0 - 0.5) * 100; if (t > 30) digitalWrite(9, HIGH); else digitalWrite(9, LOW); delay(200);',
          needs: ['var'],
          loop: [set('t', temp()), when(gt('t', 30), [on('D9')], [off('D9')]), wait(0.2)],
          world: { kind: 'room' },
          play: [{ room: { temp: 22 } }, { room: { temp: 38 } }, { secs: 5 }],
          tests: [['Cool: the fan rests', 'Press Start.', ['cool+!spin']], ['Hot: the fan runs', 'Make it hot.', ['hot+spin']]],
          explore: ['Two speeds: analogWrite(9, 130) above 28 and 255 above 33.', 'Near 30 degrees it switches on and off all the time. Start at 30, stop at 27!', 'Work out the cost: a 70-watt fan for 8 hours.'],
          learn: [
            ['The transistor helps', 'A motor needs more current than a pin can give. The pin switches the transistor, and the transistor switches the motor.', 'transistor'],
            ['Moving air feels cool', 'A fan does not cool the room. It helps the sweat on your skin to dry, and that takes heat away from you. So switch it off when nobody is there.', 'motor'],
          ],
          ask: ['Why is a fan in an empty room useless?', ['It cools skin, not the room', 'It is afraid of the dark', 'It is too loud'], 0, 'It even warms the room a tiny bit.'],
        },
        {
          title: 'Window that knows the weather',
          pieces: [sensor('temp', 'A0'), rainSensor('D2'), servo('D9', 'the window')],
          code: 'hot: open. But rain: always closed!',
          how: 'If digitalRead(2) == HIGH → servo9.write(0). Else if t > 28 → servo9.write(90). Else → servo9.write(0).',
          needs: ['var'],
          loop: [set('t', temp()), when(high('D2'), [turn('D9', 0)], [when(gt('t', 28), [turn('D9', 90)], [turn('D9', 0)])]), wait(0.2)],
          play: [{ room: { temp: 22 } }, { room: { temp: 35 } }, { room: { rain: 0.8 } }],
          tests: [['Cool: closed', 'Press Start.', ['cool+servo:0']], ['Hot and dry: open', 'Make it hot.', ['hot+!raining+servo:90']], ['Hot, but rain: closed', 'Let it rain.', ['hot+raining+servo:0']]],
          explore: ['Close it also when nobody is at home.', 'Open it only a little (30) between 25 and 28 degrees.', 'Show the reason on a screen: “Closed: rain”.'],
          learn: [
            ['Rules with different weight', 'Fresh air is nice, a wet floor is bad. So rain is asked first and wins.', 'codeIf'],
            ['A table of rules', 'Two questions, four cases: hot/cool and rain/dry. Write the table, then check every case.', 'game:rain'],
          ],
          ask: ['It is hot and it rains. What does the window do?', ['It closes', 'It opens', 'Half and half'], 0, 'The rain question comes first.'],
        },
        {
          hook: 'You are at school. At home the Sun is burning, then heavy rain starts. Your window is open. What should it know?',
          ideas: [['Smart means: it decides well without you', 'Not every thing with a chip is smart. Ask: does it really help somebody?'], ['Two limits are better than one', 'Start at 30, stop at 27: the fan does not jump on and off. This is called hysteresis.']],
          high: ['🏙️', 'Houses that cool themselves', 'Termite hills stay cool through clever air channels. A building in Harare in Zimbabwe copies the idea and needs far less energy for cooling than others of its size.'],
          asks: [['How many cases do two yes/no questions have?', 'Four. With three questions it is eight.'], ['What is the job of the transistor?', 'A small current switches a big one.']],
          mistakes: ['The fan motor is wired directly to the pin.', 'The order of rain and heat is mixed up.'],
          home: 'Which device at home uses the most electricity? Look for the number of watts on it.',
        },
      ],
      [
        'A safe front door',
        {
          title: 'Is the door open?',
          pieces: [doorSensor('D2'), leds([['D13', 'red', 'door open']]), buzzer('D8')],
          code: 'door open for too long: beep',
          how: 'If digitalRead(2) == HIGH (open): red on, delay(2000), and if it is still HIGH: tone(8, 900), delay(300), noTone(8). Else: red off.',
          loop: [when(high('D2'), [on('D13'), wait(2), when(high('D2'), [tone('D8', 900), wait(0.3), hush('D8')])], [off('D13')])],
          world: { kind: 'door' },
          play: [{}, { room: { doorOpen: true }, secs: 4 }, { room: { doorOpen: false }, secs: 3 }],
          tests: [['Closed: all quiet', 'Press Start.', ['!doorOpen+!lit+!sound']], ['Open: first light, then sound', 'Open the door and wait.', ['doorOpen+lit+!sound', 'doorOpen+tone:900']], ['Closed again', 'Close it.', ['!doorOpen+!lit+@doorOpen']]],
          explore: ['Count how often the door is opened in a day.', 'Work out with the class how much cool air you lose when a door stays open.', 'Beep faster the longer it is open.'],
          learn: [
            ['Ask twice', 'Opening a door is normal. Only a door that is STILL open after two seconds is worth a beep. So we ask again.', 'codeIf'],
            ['A magnet and two strips', 'In the frame sit two thin metal strips, in the door a magnet. When the door closes, the magnet pulls the strips together.', 'magReed'],
          ],
          ask: ['Why does the program ask a second time after the delay?', ['Maybe the door is closed by now', 'The sensor is forgetful', 'To save power'], 0, 'Somebody may just have walked in.'],
        },
        {
          title: 'Secret knock code',
          pieces: [buttons([['D2', 'A'], ['D3', 'B']]), servo('D9', 'the bolt'), leds([['D13', 'green', 'open'], ['D12', 'red', 'locked']])],
          code: 'only A, A, B opens the door',
          how: 'step = 0. If A: if step < 2 then step + 1, else step = 1; delay(300). If B: if step == 2 then open (servo 90, green, 2 s), step = 0; delay(300). Otherwise: servo 0, red.',
          needs: ['var'],
          loop: [
            turn('D9', 0),
            off('D13'),
            on('D12'),
            when(pressed('D2'), [when(lt('step', 2), [add('step', 1)], [set('step', 1)]), wait(0.3)]),
            when(pressed('D3'), [when(eq('step', 2), [turn('D9', 90), on('D13'), off('D12'), wait(2)]), set('step', 0), wait(0.3)]),
          ],
          play: [{}, { press: 'D3', secs: 0.2 }, { press: null, secs: 0.6 }, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.5 }, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.2 }, { press: null, secs: 3 }],
          tests: [['Wrong code: locked', 'Press Start and press only B.', ['press:D3+litOnly:red+servo:0']], ['A, A, B: open', 'Now the right code.', ['litOnly:green+servo:90']], ['It locks itself', 'Wait.', ['litOnly:red+servo:0+@servo:90']]],
          explore: ['Choose your own, longer code.', 'After three wrong tries it waits 10 seconds.', 'How many different codes are there with 3 presses of 2 buttons? With 5?'],
          learn: [
            ['The program remembers the way', 'step says how far you have got in the code. Each right press goes one step on, a wrong one goes back.', 'codeVariable'],
            ['Long codes are stronger', 'Three presses with two buttons: 2 × 2 × 2 = 8 codes. Ten presses: 1024 codes. That is why long passwords are safer.', 'variable'],
          ],
          ask: ['What makes a password much stronger?', ['More letters', 'Your birthday', 'Writing it on the door'], 0, 'Each extra letter multiplies the possibilities.'],
        },
        {
          hook: 'Knock, knock-knock. Only your friends know this rhythm. How could a door learn it?',
          ideas: [['State machine', 'A program that goes from step to step is called a state machine. Lifts, games and washing machines work like this.'], ['Good passwords', 'Long, different for every account, and never shared, not even with your best friend.']],
          high: ['🔐', 'Guessing a billion times', 'A fast computer can try billions of short passwords in a second. With every extra letter it needs many times longer, so a sentence makes a very good password.'],
          asks: [['How many codes are possible with 4 presses of 2 buttons?', '16.'], ['What should a lock do after many wrong tries?', 'Wait longer and longer, or call somebody.']],
          mistakes: ['A wrong press does not set step back: then any long row of presses opens the door.', 'No delay: one press counts as two.'],
          home: 'Check the passwords of your family together (without saying them aloud!): are they long and all different?',
        },
      ],
      [
        'Save energy',
        {
          title: 'Light only when needed',
          pieces: [lightSensor('A0'), sensor('pir', 'D7', 'motion sensor'), leds([['D13', 'yellow', 'lamp']])],
          code: 'dark AND somebody there: light',
          how: 'if (analogRead(A0) < 300 && digitalRead(7) == HIGH) { … } else { … }',
          needs: ['if'],
          loop: [when(lt(read('A0'), 300), [when(high('D7'), [on('D13'), wait(1)], [off('D13')])], [off('D13')])],
          world: { kind: 'room' },
          play: [{ light: 0.9 }, { room: { motion: true } }, { light: 0.05 }, { room: { motion: false }, secs: 2.5 }],
          tests: [['Day: no lamp, even with people', 'Press Start. Walk past in the light.', ['bright+motion+!lit']], ['Night with people: lamp on', 'Make it dark.', ['dark+motion+lit']], ['Night, nobody: off', 'Walk away.', ['dark+!motion+!lit+@lit']]],
          explore: ['Fill in the table with 4 cases.', 'How many hours a day would this lamp be off now?', 'Let the lamp shine softly when nobody is there, and fully when somebody comes.'],
          learn: [
            ['And saves energy', 'Each “and” makes the rule stricter: the lamp is on less often, but still every time you need it.', 'andGate'],
            ['LED or old bulb?', 'An LED lamp needs only about a tenth of the electricity of an old glowing bulb for the same light.', 'smartHome'],
          ],
          ask: ['In how many of the 4 cases is the lamp on?', ['In 1', 'In 2', 'In 3'], 0, 'Only dark and somebody there.'],
        },
        {
          title: 'Energy traffic light',
          pieces: [knob('A0', 'electricity used now'), leds([['D13', 'green', 'little'], ['D12', 'yellow', 'medium'], ['D11', 'red', 'a lot']]), screen],
          words: { pot: { title: '⚡ Devices switched on', ends: ['few', 'many'] } },
          code: 'show the watts and the right colour',
          how: 'watts = analogRead(A0) * 2. Show “Watts” with watts. Below 500 → green, below 1400 → yellow, else red. Only one light at a time.',
          needs: ['var'],
          loop: [set('watts', read('A0'), '×', 2), lcd(1, 'Watts', 'watts'), off('D13'), off('D12'), off('D11'), when(lt('watts', 500), [on('D13')], [when(lt('watts', 1400), [on('D12')], [on('D11')])]), wait(0.2)],
          play: [{ knob: 0.1 }, { knob: 0.5 }, { knob: 0.95 }],
          tests: [['Green, yellow, red', 'Press Start and switch more and more devices on with the knob.', ['litOnly:green', 'litOnly:yellow', 'litOnly:red']]],
          explore: ['Add the cost: 1000 watts for one hour is one unit. What does a unit cost where you live?', 'Beep when it has been red for 5 seconds.', 'Hold a contest: which family keeps it green in the evening?'],
          learn: [
            ['Watts', 'Watts say how fast a thing uses energy. A LED lamp: about 10. A fan: 70. An iron or a geyser: 1000 to 2000.', 'sensorNumber'],
            ['What you see, you save', 'People use less when a display shows them their numbers. Just looking changes what we do.', 'lcd'],
          ],
          ask: ['Which one uses the most electricity?', ['A geyser (water heater)', 'A phone charger', 'An LED lamp'], 0, 'Making heat needs a lot of energy.'],
        },
        {
          hook: 'Guess: which thing in your home eats the most electricity? The TV? The fridge? The phone? Let us vote first.',
          ideas: [['Power and energy', 'Watts × hours = energy. A small lamp that burns all night can use more than a strong one for five minutes.'], ['Heat is expensive', 'Everything that makes heat needs much power: iron, kettle, heater, geyser.']],
          high: ['☀️', 'A village that runs on sunlight', 'Modhera in Gujarat, known for its old Sun temple, became the first village in India to get electricity from solar power round the clock, with big batteries for the night.'],
          asks: [['A 10-watt lamp burns 10 hours. A 1000-watt iron runs 6 minutes. Which uses more?', 'Both the same: 100 watt-hours.'], ['What could your school switch off at night?', 'Make a list together.']],
          mistakes: ['Two lights on together because the old one was not switched off.', 'Thinking that the sensor itself saves energy. Only switching off saves.'],
          home: 'Read the electricity meter today and tomorrow at the same time. How many units did you use?',
        },
      ],
      [
        'My smart home model',
        {
          title: '🐞 The smart lamp that is not smart',
          pieces: [lightSensor('A0'), buttons([['D2', 'night button']]), leds([['D13', 'yellow']])],
          code: 'lamp on only when dark AND button pressed',
          how: 'The program uses || (or). So one true part is enough. Change it to && (and).',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (analogRead(A0) < 300 && digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
          start: `// 🐞 The lamp should shine only when it is dark AND the button is pressed.
void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (analogRead(A0) < 300 || digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
          typed: ['if', '&&'],
          play: [{ light: 0.9 }, { press: 'D2' }, { light: 0.05, press: null }, { press: 'D2' }],
          tests: [['Day + button: off', 'Press Start. Press the button in the light.', ['bright+pressed+!lit']], ['Dark, no button: off', 'Make it dark and do nothing.', ['dark+!pressed+!lit']], ['Dark + button: on', 'Now press.', ['dark+pressed+lit']]],
          explore: ['Write all four cases in a table and test each.', 'For which machine is “or” right?', 'Try with three questions. How many cases now?'],
          learn: [
            ['Small sign, big change', 'In daily language people mix up “and” and “or”. A machine takes them exactly as they are.', 'orGate'],
            ['Test all cases', 'Two questions have four cases. The bug showed only in two of them. If you test one case, you may miss it.', 'andGate'],
          ],
          ask: ['How many tests do you need for two yes/no questions?', ['4', '1', '2'], 0, 'no-no, no-yes, yes-no, yes-yes.'],
        },
        {
          title: 'Project: my smart home',
          pieces: [sensor('temp', 'A0'), lightSensor('A1'), leds([['D13', 'yellow', 'lamp']]), servo('D9', 'the window'), screen],
          code: 'your home: it looks after light, air and tells you about it',
          how: 'It must do this: dark → lamp on, bright → off. Warmer than 28 → window 90, else 0. The screen shows the temperature. Write it in three parts and test each one.',
          needs: ['var'],
          loop: [set('t', temp()), when(lt(read('A1'), 300), [on('D13')], [off('D13')]), when(gt('t', 28), [turn('D9', 90)], [turn('D9', 0)]), lcd(1, 'Temp', 't'), wait(0.2)],
          play: [{ light: 0.9 }, { light: 0.05 }, { room: { temp: 35 } }, { room: { temp: 21 }, light: 0.9 }],
          tests: [['It looks after the light', 'Press Start. Day and night.', ['bright+!lit', 'dark+lit']], ['It looks after the air', 'Make it warm, then cool.', ['hot+servo:90', 'cool+servo:0']], ['It tells you', 'The screen shows the temperature.', ['screenText+lcdWord:temp']]],
          explore: ['Add your best idea of this year: a door, an alarm, a fan.', 'Build the house from a shoebox.', 'Write a page: what does it save, and whom does it help?'],
          learn: [
            ['Three small programs', 'A big program is made of small ones that you have tested alone. Put them one under the other in loop.', 'smartHome'],
            ['You type real code', 'A year ago you could not type one line. The language you use now is C++. Games, robots and planes use it too.', 'codeUpload'],
          ],
          ask: ['What is the best way to write a big program?', ['Part by part, and test each part', 'All at once', 'Only at night'], 0, 'So you always know where a bug must be.'],
        },
        {
          hook: 'Today you are architects. You have a shoebox, a board and a year of ideas. What can your house do that no house could 50 years ago?',
          ideas: [['Parts', 'Write the parts as comments first: // light, // air, // screen. Then fill in the code.'], ['Show your work', 'Explain your house to somebody who knows nothing about code.']],
          high: ['🏘️', 'Homes that help old people', 'Sensors can notice that somebody did not get up in the morning, and call the family. No camera is needed: an unopened fridge door tells enough.'],
          asks: [['What in a smart home could be a danger?', 'Strangers on the network, a power cut, a program with a bug. How would your house behave then?'], ['Which of your ideas saves the most energy?', 'Let each group estimate with numbers.']],
          mistakes: ['A long delay in one part makes all other parts slow.', 'Everything is joined before the single parts were tested.'],
          home: 'Show your smart home at home. Ask: which idea would you really like to have?',
        },
      ],
    ],
  },
]
