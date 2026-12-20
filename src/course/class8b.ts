import { buttons, buzzer, card, cardReader, distance, eq, gt, high, hush, knob, lcd, leds, lt, now, off, on, pump, pwm, read, rgb, screen, sensor, servo, set, temp, tone, turn, wait, when, dist, print } from '../book/kit'
import { keypad, rainSensor, soundSensor, tones, typedCode } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 8, "Measure": months 5 to 8. Colour and sound, farm and water, screen games, a smart school.
// ======================================================================

const bar5: [string, 'red' | 'yellow' | 'green' | 'blue' | 'white'][] = [['D9', 'red'], ['D10', 'yellow'], ['D11', 'green'], ['D12', 'blue'], ['D13', 'white']]
const LCD_START = `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();

}

void loop() {

}
`

export const MONTHS_B: CourseMonth[] = [
  {
    title: 'Colour and sound',
    emoji: '🎨',
    weeks: [
      [
        'Millions of colours',
        {
          title: 'From blue to red on a knob',
          pieces: [knob('A0', 'colour'), rgb()],
          code: 'left = blue, middle = purple, right = red',
          how: 'int r = analogRead(A0) / 4; int b = 255 - r; analogWrite(9, r); analogWrite(11, b);',
          needs: ['var'],
          loop: [set('r', read('A0'), '÷', 4), set('b', 255, '−', 'r'), pwm('D9', 'r'), pwm('D11', 'b'), wait(0.03)],
          play: [{ knob: 0 }, { knob: 0.5 }, { knob: 1 }],
          tests: [['Blue at one end', 'Press Start and turn the knob to the left.', ['rgb:001']], ['Purple in the middle', 'Turn it slowly to the middle.', ['rgb:101']], ['Red at the other end', 'Turn it all the way to the right.', ['rgb:100']]],
          explore: ['Let green join in: pin 10 is brightest in the middle.', 'Cover the LED with thin paper: the colours mix better.', 'Print r and b. What is always true about their sum?'],
          learn: [
            ['Three numbers, one colour', 'Each colour on a screen is three numbers from 0 to 255: red, green and blue. That gives 256 × 256 × 256, more than 16 million colours.', 'rgbMix'],
            ['Mixed in your eye', 'The LED has no purple inside. Red and blue light reach your eye together, and your brain calls it purple.', 'rgbMix'],
          ],
          ask: ['Which colour is 255, 255, 0 (red, green, blue)?', ['Yellow', 'Purple', 'White'], 0, 'Red light and green light together look yellow.'],
        },
        {
          title: 'Sunset in a lamp',
          pieces: [rgb()],
          code: 'green slides to yellow, then to red',
          how: 'Green on full. Loop 1: for (int r = 0; r <= 255; r += 5) analogWrite(9, r); Loop 2: for (int g = 255; g >= 0; g -= 5) analogWrite(10, g); with delay(15) in each.',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  analogWrite(9, 0);
  analogWrite(10, 255);
  delay(500);
  // red comes up: green turns into yellow
  for (int r = 0; r <= 255; r += 5) {
    analogWrite(9, r);
    delay(15);
  }
  // green goes down: yellow turns into red
  for (int g = 255; g >= 0; g -= 5) {
    analogWrite(10, g);
    delay(15);
  }
  delay(500);
}
`,
          typed: ['for', 'analogWrite'],
          tests: [['Green, yellow, red', 'Press Start and watch the whole sunset.', ['rgb:010', 'rgb:110', 'rgb:100']]],
          explore: ['Let the red fade out too: night comes.', 'Make a sunrise. Which loops must be turned round?', 'A sunset in 10 minutes: how long is each delay?'],
          learn: [
            ['One colour at a time', 'To slide from one colour to the next, change only one of the three numbers. Then the next one.', 'pwmSlider'],
            ['Why is the sunset red?', 'In the evening the light goes a long way through the air. Blue light is scattered away on this way, and red is left.', 'ldrSun'],
          ],
          ask: ['Yellow becomes red. Which number changes?', ['Green goes down to 0', 'Red goes up', 'Blue goes up'], 0, 'Red stays at 255 and green disappears.'],
        },
        {
          hook: 'Look at a white part of your phone screen through a drop of water. What do you see? There is no white at all!',
          ideas: [['Light adds, paint takes away', 'Red and green light give yellow. Red and green paint give brown, because paint swallows light.'], ['A path through colours', 'Think of red, green and blue as three directions. A fade is a walk from one point to another.']],
          high: ['👁️', 'You have three kinds of colour cells', 'Your eye feels red, green and blue light with three kinds of cells. Screens use exactly this. Some shrimps have twelve or more kinds!'],
          asks: [['How many colours can you make with digitalWrite only?', 'Eight, if you count “all off” as black.'], ['What is 128, 128, 128?', 'Grey: all three equal, but not full.']],
          mistakes: ['Two colours are changed in one loop by accident, and the light gets darker in the middle.', 'A colour from the last round is still on.'],
          home: 'Open the colour picker of a drawing program. Write down the three numbers of your favourite colour.',
        },
      ],
      [
        'How loud is it?',
        {
          title: 'Noise traffic light',
          pieces: [soundSensor('A0'), leds([['D13', 'green', 'fine'], ['D12', 'yellow', 'loud'], ['D11', 'red', 'too loud']])],
          code: 'one lamp for quiet, loud and too loud',
          how: 'int n = analogRead(A0); All off. if (n > 700) red, else if (n > 400) yellow, else green. delay(100).',
          needs: ['var'],
          loop: [set('n', read('A0')), off('D13'), off('D12'), off('D11'), when(gt('n', 700), [on('D11')], [when(gt('n', 400), [on('D12')], [on('D13')])]), wait(0.1)],
          play: [{ room: { sound: 0.1 } }, { room: { sound: 0.5 } }, { room: { sound: 0.9 } }],
          tests: [['Quiet: green', 'Press Start and make no noise.', ['litOnly:green']], ['Loud: yellow', 'Move the sound slider to the middle.', ['litOnly:yellow']], ['Too loud: red', 'Now a lot of noise.', ['clap+litOnly:red']]],
          explore: ['Measure five times and use the biggest number.', 'Put it in your classroom. Does it change how you talk?', 'Let red stay on for two seconds, so that everybody sees it.'],
          learn: [
            ['Sound is shaking air', 'The microphone has a thin skin that shakes with the air. The shaking becomes a voltage.', 'magSpeaker'],
            ['Decibels', 'Loudness is measured in decibels: whispering about 30, talking 60, a jet 120. Above 85 for hours can damage your ears.', 'sensorNumber'],
          ],
          ask: ['The sound gives 520. Which lamp shines?', ['Yellow', 'Green', 'Red'], 0, '520 is more than 400, but not more than 700.'],
        },
        {
          title: 'Clap on, clap off',
          pieces: [soundSensor('A0'), leds([['D13', 'white', 'lamp']])],
          code: 'each clap switches the lamp over',
          how: 'int lamp = 0; int before = 0; In loop: int loud = analogRead(A0) > 600; if (loud == 1 && before == 0) lamp = 1 - lamp; digitalWrite(13, lamp); before = loud; delay(50).',
          sketch: `int lamp = 0;
int before = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  int loud = analogRead(A0) > 600;
  if (loud == 1 && before == 0) {
    lamp = 1 - lamp;
  }
  digitalWrite(13, lamp);
  before = loud;
  delay(50);
}
`,
          typed: ['if', '&&', 'analogRead'],
          play: [{ room: { sound: 0 } }, { room: { sound: 0.9 }, secs: 0.5 }, { room: { sound: 0 } }, { room: { sound: 0.9 }, secs: 0.5 }, { room: { sound: 0 } }],
          tests: [['One clap: on, and it stays on', 'Press Start and clap once.', ['!clap+lit:white']], ['The next clap: off', 'Clap again.', ['!clap+!lit+@lit']]],
          explore: ['Only two claps within a second shall count.', 'A dog barks and the light goes on. How could you stop that?', 'Who could use such a lamp really well?'],
          learn: [
            ['1 − lamp', 'If lamp is 0 it becomes 1. If it is 1 it becomes 0. A short trick for “the other one”.', 'codeVariable'],
            ['Only the start counts', 'A clap lasts longer than one round of loop. So we count only the change from quiet to loud.', 'codeCompare'],
          ],
          ask: ['lamp is 1. What is 1 - lamp?', ['0', '1', '-1'], 0, '1 − 1 = 0: the lamp goes off.'],
        },
        {
          hook: 'Let us be silent for 20 seconds. What do you hear now that you did not hear before?',
          ideas: [['Loud or often?', 'One slammed door is not the same as 40 minutes of noise. What should a meter punish?'], ['Toggle', 'One signal, two effects: on, off, on … You need a variable that remembers.']],
          high: ['🐋', 'Voices across an ocean', 'Blue whales call with about 180 decibels under water. Other whales can hear them hundreds of kilometres away. The noise of ships now drowns their calls.'],
          asks: [['Why do the limits 400 and 700 not fit every room?', 'Each sensor and room is different. You must measure first and then choose.'], ['What happens without the variable before?', 'The lamp flickers as long as the sound lasts.']],
          mistakes: ['One quick measurement between two sounds says “quiet”.', 'before is set inside the if.'],
          home: 'List the five loudest things in your home. Which one can you make quieter?',
        },
      ],
      [
        'Music and maths',
        {
          title: 'Twelve steps to double',
          pieces: [buzzer('D8')],
          code: 'all 12 notes from one formula',
          how: 'float f = 262; for (int i = 0; i <= 12; i++) { tone(8, f); delay(200); f = f * 1.0595; }',
          sketch: `void setup() {
}

void loop() {
  float f = 262;
  for (int i = 0; i <= 12; i++) {
    tone(8, f);
    delay(200);
    f = f * 1.0595;
  }
  noTone(8);
  delay(800);
}
`,
          typed: ['for', 'float', 'tone'],
          tests: [['At least ten different notes, then silence', 'Press Start and listen to the staircase.', (s) => tones(10)(s) && s.flags.includes('sound') && now(s, 'codeRunning')]],
          explore: ['Play it downwards: f / 1.0595.', 'Use only the steps 0, 2, 4, 5, 7, 9, 11, 12. Do you know this?', 'Print f. What is the last number, and what is 2 × 262?'],
          learn: [
            ['An octave doubles', 'The same note one octave higher shakes exactly twice as fast: 262 and 524 times a second.', 'buzzer'],
            ['A very special number', '1.0595 multiplied by itself 12 times gives 2. So twelve equal steps fill the octave.', 'codeVariable'],
          ],
          ask: ['A has 440 Hz. What has the A one octave higher?', ['880 Hz', '441 Hz', '452 Hz'], 0, 'One octave up means double.'],
        },
        {
          title: 'Light organ for a party',
          pieces: [soundSensor('A0'), leds(bar5)],
          code: 'the louder the music, the more lights',
          how: 'int n = map(analogRead(A0), 0, 1023, 0, 6); for (int i = 0; i < 5; i++) digitalWrite(9 + i, i < n); delay(30).',
          sketch: `void setup() {
  for (int p = 9; p <= 13; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  int n = map(analogRead(A0), 0, 1023, 0, 6);
  for (int i = 0; i < 5; i++) {
    digitalWrite(9 + i, i < n);
  }
  delay(30);
}
`,
          typed: ['for', 'map', 'analogRead'],
          play: [{ room: { sound: 0 } }, { room: { sound: 0.3 } }, { room: { sound: 0.6 } }, { room: { sound: 1 } }],
          tests: [['Silence: dark', 'Press Start and make no noise.', ['!clap+!lit']], ['A few, then all five', 'Turn the sound up slowly.', ['litCount:1', 'litCount:3', 'litCount:5']]],
          explore: ['Let the top light fall slowly, as on real mixers.', 'Use an RGB LED: quiet blue, loud red.', 'Which music makes the best show?'],
          learn: [
            ['A question is a number', 'i < n is 1 when it is true and 0 when not. So it can go directly into digitalWrite.', 'codeCompare'],
            ['Everybody sees the sound', 'Deaf people use such lights: a doorbell, an alarm or a baby that cries becomes light.', 'pwm'],
          ],
          ask: ['What does (3 < 5) give in Arduino code?', ['1', '3', '5'], 0, 'True is 1, false is 0.'],
        },
        {
          hook: 'I play two notes together. Nice? And these two? Why do some notes fit and others hurt?',
          ideas: [['Multiply, do not add', 'Notes are equal steps in multiplication. This is why the keys of low notes are only a few hertz apart and high ones many.'], ['One loop, one scale', 'A formula replaces a list of 13 numbers.']],
          high: ['🎻', 'Simple fractions sound good', 'Strings with lengths in the ratio 2 to 3 sound pleasant together. People in Greece, India and China found this out more than 2,000 years ago.'],
          asks: [['Why float for f and not int?', 'int would cut off the part behind the point in every round, and the notes get lower and lower.'], ['Which range can you hear?', 'About 20 to 20,000 hertz. Older people hear less of the high sounds.']],
          mistakes: ['f is made inside the for loop: always the same note.', 'f + 1.0595 in place of f * 1.0595.'],
          home: 'Fill glasses with different amounts of water and tap them. Find three that sound good together.',
        },
      ],
      [
        'Bug hunt and a noise report',
        {
          title: '🐞 The yellow that never comes',
          pieces: [rgb()],
          code: 'red, then yellow, then green, one second each',
          how: 'Yellow needs red AND green together. The program switches red off too early. Switch it off only after the yellow second.',
          loop: [on('D9'), off('D10'), wait(1), on('D10'), wait(1), off('D9'), wait(1)],
          bug: { loop: [on('D9'), off('D10'), wait(1), off('D9'), on('D10'), wait(1), off('D9'), wait(1)] },
          tests: [['Red and green alone', 'Press Start.', ['rgb:100', 'rgb:010']], ['Yellow in between', 'Look at the second moment.', ['rgb:110']]],
          explore: ['Write a table: second, red, green, blue. Compare it with the program.', 'Add white. Which three lines?', 'Make orange with analogWrite.'],
          learn: [
            ['Outputs remember', 'A pin stays as it is until you change it. So the order of on and off matters.', 'codeHighLow'],
            ['Find it with a table', 'Write down after each line which pins are on. The mistake jumps out at you.', 'codeStepBlink'],
          ],
          ask: ['Red is on. Which one line makes yellow?', ['digitalWrite(10, HIGH);', 'digitalWrite(9, LOW);', 'digitalWrite(11, HIGH);'], 0, 'Green joins red.'],
        },
        {
          title: 'Project: noise report for the class',
          pieces: [soundSensor('A0'), leds([['D13', 'red', 'warning']]), screen],
          code: 'show the average noise and count the warnings',
          how: 'sum of 10 measurements with delay(20), noise = sum / 10 * 100L / 1023. If noise > 60: warnings + 1, LED on for a second, then off. Line 1: “Noise” and noise, line 2: “Warnings” and the count.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int warnings = 0;

void setup() {
  pinMode(13, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 10; i++) {
    sum += analogRead(A0);
    delay(20);
  }
  int noise = sum / 10 * 100 / 1023;
  if (noise > 60) {
    warnings = warnings + 1;
    digitalWrite(13, HIGH);
  }
  lcd.setCursor(0, 0);
  lcd.print("Noise ");
  lcd.print(noise);
  lcd.print("   ");
  lcd.setCursor(0, 1);
  lcd.print("Warnings ");
  lcd.print(warnings);
  if (noise > 60) {
    delay(1000);
  }
  digitalWrite(13, LOW);
}
`,
          start: LCD_START,
          typed: ['for', 'if', 'analogRead', 'LCD.print'],
          play: [{ room: { sound: 0.2 }, secs: 2 }, { room: { sound: 0.9 }, secs: 1.2 }, { room: { sound: 0.1 }, secs: 2.5 }],
          tests: [['A calm class: no warning', 'Press Start with little noise.', ['lcdWord:noise+lcdWord:warnings+lcdNum:0+!lit']], ['Too loud: a warning is counted', 'Make a lot of noise.', ['lit:red+lcdNum:1']], ['Calm again: the number stays', 'Be quiet.', ['!lit+@lit+lcdWord:warnings']]],
          explore: ['Show the loudest value of the lesson.', 'A button that sets the warnings to 0 for the next lesson.', 'Discuss: is the report fair? Who should see it?'],
          learn: [
            ['Average against single claps', 'One short clap hardly changes the average of ten. Only real, long noise gives a warning.', 'sensorNumber'],
            ['Feedback helps', 'People change their behaviour when they can see it. That is why new electricity meters have a display.', 'lcd'],
          ],
          ask: ['Why do we use an average here?', ['One short sound should not give a warning', 'It is louder', 'The screen needs it'], 0, 'Ten values together are calmer than one.'],
        },
        {
          hook: 'Who is louder: girls or boys, the front or the back, before lunch or after? Guesses are cheap. How could we find out fairly?',
          ideas: [['State tables', 'One line for each moment, one column for each pin. It is the best tool for bugs with lights.'], ['Measuring people', 'As soon as we measure people we must ask: who may see the numbers, and what for?']],
          high: ['🏙️', 'Noise maps', 'Many cities have maps that show how loud each street is. They help to plan trees, walls and quiet roads near schools and hospitals.'],
          asks: [['Which colour comes if red is switched off one line too late in the yellow–green change?', 'A short flash of yellow: too short to see, but there.'], ['How would you test the noise meter?', 'With known sounds: silence, a clap, steady music.']],
          mistakes: ['sum is not set to 0 for each new average.', 'The count goes up many times in one long noise. Is this right or wrong? Decide!'],
          home: 'Estimate the noise of your day from 1 to 10 for each hour. When do your ears rest?',
        },
      ],
    ],
  },
  {
    title: 'Farm and water',
    emoji: '🚜',
    weeks: [
      [
        'Ask the soil',
        {
          title: 'How thirsty is the plant?',
          pieces: [sensor('soil', 'A0'), screen],
          code: 'soil water in per cent, and “Dry” or “OK”',
          how: 'int wet = analogRead(A0) * 100L / 1023; Line 1: “Soil” and wet. Line 2: “Dry” below 30, else “OK ” (with a blank).',
          needs: ['var'],
          loop: [set('wet', read('A0'), '÷', 10.23), lcd(1, 'Soil', 'wet'), when(lt('wet', 30), [lcd(2, 'Dry')], [lcd(2, 'OK')]), wait(0.3)],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.7 } }, { room: { moisture: 0.1 } }],
          tests: [['Wet soil: OK', 'Press Start with moist soil.', ['wet+lcdWord:soil+lcdWord:ok']], ['Dry soil: Dry', 'Let the soil dry out.', ['dry+lcdWord:dry']]],
          explore: ['Write the date and the value of a real pot for a week.', 'Which plants like it dry? Change the limit for a cactus.', 'Measure at the top and 10 cm deep. Why are they different?'],
          learn: [
            ['Water lets current through', 'Wet soil conducts better than dry soil, because salts are dissolved in the water. The sensor feels this.', 'sensorNumber'],
            ['Too much is bad too', 'Roots need air. In soil that is always wet they rot. Most house plants die from too much water.', 'codeCompare'],
          ],
          ask: ['Why does wet soil conduct better?', ['Dissolved salts carry the current', 'Water is metal', 'It is heavier'], 0, 'Pure water hardly conducts. The salts do it.'],
        },
        {
          title: 'The plant waters itself',
          pieces: [sensor('soil', 'A0'), pump('D7')],
          code: 'pump on below 30 %, off only above 65 %',
          how: 'int wet = analogRead(A0); if (wet < 300) digitalWrite(7, HIGH); if (wet > 670) digitalWrite(7, LOW); Between the two nothing changes.',
          needs: ['var'],
          loop: [set('wet', read('A0')), when(lt('wet', 300), [on('D7')]), when(gt('wet', 670), [off('D7')]), wait(0.1)],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.5 } }, { room: { moisture: 0.1 }, secs: 4 }],
          tests: [['Half wet: the pump rests', 'Press Start at about 50 %.', ['!pumping+!dry']], ['Dry: the pump starts', 'Let the soil dry out.', ['dry+pumping']], ['Wet enough: it stops', 'Wait until the water has done its work.', ['wet+!pumping+@pumping']]],
          explore: ['Use only one limit (300). What does the pump do?', 'Stop after 10 seconds at the latest, even if the sensor says dry. Why is this wise?', 'How much water does your plant need in a week?'],
          learn: [
            ['Two limits keep it calm', 'Start at 30, stop at 65. The pump runs once for a while and not a hundred times for a moment.', 'codeCompare'],
            ['The relay', 'The pump needs more current than a pin can give. The relay is a switch that the pin only has to push.', 'relay'],
          ],
          ask: ['The soil is at 50 % and the pump is running. What happens?', ['It goes on until 65 %', 'It stops at once', 'It starts to blink'], 0, '50 is between the limits: nothing changes.'],
        },
        {
          hook: 'Two pots, one seed each, the same sun. One plant is dead. I watered it every single day! What went wrong?',
          ideas: [['Control loop', 'Measure, compare, act, measure again. The plant, the heater, your body: all are control loops.'], ['Plan for failure', 'What if the sensor falls out of the pot? Then it is dry for ever, and the pump floods the room.']],
          high: ['💧', 'Drop by drop', 'In drip irrigation, pipes bring water directly to each root. It can save about half of the water that flooding a field needs. Farmers in dry parts of India use it for many crops.'],
          asks: [['Which numbers would you take for a cactus?', 'Much lower ones, e.g. start at 5 %, stop at 20 %.'], ['Why not water at noon?', 'Much of the water dries up before the roots can drink it.']],
          mistakes: ['An else that switches the pump off at 31 %.', 'The pump goes directly to the pin, without a relay.'],
          home: 'Put your finger two centimetres into the soil of three pots. Estimate the per cent. Which need water?',
        },
      ],
      [
        'The water tank',
        {
          title: 'How full is the tank?',
          pieces: [distance(), screen],
          code: 'measure from above, show per cent',
          how: 'The sensor hangs 100 cm above the bottom. int d = readDistanceCm(9, 10); int full = 100 - d; Show “Tank” and full.',
          needs: ['var'],
          loop: [set('d', dist()), set('full', 100, '−', 'd'), lcd(1, 'Tank', 'full'), wait(0.3)],
          words: { distance: { title: '🛢️ Water surface below the sensor', ends: ['full', 'empty'] } },
          play: [{ room: { distance: 80 } }, { room: { distance: 10 } }],
          watch: {
            nearlyEmpty: (s) => now(s, 'distNow:80', 'lcdWord:tank') && s.facts.some((f) => /^lcdNum:(19|20|21)$/.test(f)),
            nearlyFull: (s) => now(s, 'distNow:10', 'lcdWord:tank') && s.facts.some((f) => /^lcdNum:(89|90|91)$/.test(f)),
          },
          tests: [['80 cm away: 20 % full', 'Press Start and put the water 80 cm below the sensor.', ['nearlyEmpty']], ['10 cm away: 90 % full', 'Now fill the tank.', ['nearlyFull']]],
          explore: ['Show the litres: a tank of 1 m × 1 m holds 10 litres for each centimetre.', 'Draw the level as a bar of # signs.', 'Your tank is 140 cm high. What must you change?'],
          learn: [
            ['Why from above?', 'The sensor stays dry and clean. It measures the air above the water, and we work out the rest.', 'game:distance'],
            ['Small air, much water', 'When the distance gets smaller, the water gets more. 100 − d turns it round.', 'codeVariable'],
          ],
          ask: ['The tank is 100 cm high, the sensor says 35. How full is it?', ['65 %', '35 %', '135 %'], 0, '100 − 35 = 65.'],
        },
        {
          title: 'A tank that never runs dry',
          pieces: [distance(), pump('D7'), leds([['D13', 'blue', 'pump runs']])],
          code: 'pump from 80 cm, stop at 20 cm',
          how: 'int d = readDistanceCm(9, 10); if (d > 80) pump and LED on. if (d < 20) both off. Nothing else!',
          needs: ['var'],
          loop: [set('d', dist()), when(gt('d', 80), [on('D7'), on('D13')]), when(lt('d', 20), [off('D7'), off('D13')]), wait(0.2)],
          words: { distance: { title: '🛢️ Water surface below the sensor', ends: ['full', 'empty'] } },
          play: [{ room: { distance: 50 } }, { room: { distance: 90 } }, { room: { distance: 50 } }, { room: { distance: 10 } }, { room: { distance: 50 } }],
          watch: { stillFilling: (s) => now(s, 'distNow:50', 'pumping') },
          tests: [['Nearly empty: the pump starts', 'Press Start and let the water sink to 90 cm.', ['far+pumping']], ['Half full: it goes on', 'Let the water rise to 50 cm.', ['stillFilling']], ['Full: it stops', 'Now to 10 cm.', ['close+!pumping+@pumping']]],
          explore: ['Add a red light if the pump runs for too long. What could be broken?', 'A dry well destroys a pump. How can you protect it?', 'How much water flows over in your street each morning? Estimate.'],
          learn: [
            ['Overflowing costs twice', 'Water is wasted, and the electricity for the pump too. One small sensor stops both.', 'relay'],
            ['It remembers without a variable', 'In the middle no line changes the pin. The pin itself is the memory.', 'codeHighLow'],
          ],
          ask: ['It is 50 cm, the pump is off. What happens?', ['It stays off until 80 cm', 'It starts', 'It blinks'], 0, 'Only above 80 does anything happen.'],
        },
        {
          hook: 'Water runs over the roof tank every morning. Why does nobody switch the pump off? And who pays for it?',
          ideas: [['Measure what you can, work out what you want', 'We measure centimetres of air and want litres of water.'], ['Good places for sensors', 'Dry, clean and easy to reach. A bad place makes the best sensor useless.']],
          high: ['🛰️', 'Weighing water from space', 'Two satellites fly one behind the other and measure their distance very exactly. Where there is much water in the ground, the Earth pulls a little more. So they see how ground water shrinks.'],
          asks: [['How many litres are in a tank of 1 m × 1 m × 1 m?', '1000.'], ['What happens if the sensor cable breaks and gives 0?', '0 means “full”, so the pump stays off. Is this the safe side? Discuss.']],
          mistakes: ['The limits are mixed up: full is the small number.', 'else switches the pump off in the middle.'],
          home: 'Find out how big the water tank of your house is and how long it lasts.',
        },
      ],
      [
        'Save every drop',
        {
          title: 'Watering in portions',
          pieces: [pump('D7'), screen],
          code: 'three short portions, with pauses to soak in',
          how: 'for (int i = 1; i <= 3; i++) { show “Portion” and i; pump HIGH, delay(700), LOW, delay(700); } Then show “Pause” on line 1 and delay(3000).',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  pinMode(7, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int i = 1; i <= 3; i++) {
    lcd.setCursor(0, 0);
    lcd.print("Portion ");
    lcd.print(i);
    digitalWrite(7, HIGH);
    delay(700);
    digitalWrite(7, LOW);
    delay(700);
  }
  lcd.clear();
  lcd.print("Pause");
  delay(3000);
}
`,
          start: LCD_START,
          typed: ['for', 'digitalWrite', 'LCD.print'],
          play: [{ secs: 6 }],
          tests: [['Three portions', 'Press Start and count.', ['pumping+lcdNum:1', 'pumping+lcdNum:3']], ['Then a pause without water', 'Wait until the portions are done.', ['lcdWord:pause+!pumping']]],
          explore: ['Pour a glass of water on dry soil at once, and another one slowly. Which runs away?', 'Change portions and pauses for sand and for clay.', 'Count all portions of the day.'],
          learn: [
            ['Dry soil cannot drink fast', 'Hard, dry ground lets the water run off. After a small portion it opens and takes the next one.', 'codeFor'],
            ['Amount = flow × time', 'A pump that gives 2 litres a minute gives 1 litre in 30 seconds. So time measures water.', 'codeMs'],
          ],
          ask: ['The pump gives 3 litres a minute. How long for 1 litre?', ['20 seconds', '3 minutes', '60 seconds'], 0, '60 ÷ 3 = 20.'],
        },
        {
          title: 'Rain works for free',
          pieces: [sensor('soil', 'A0'), rainSensor('D2'), pump('D7')],
          code: 'pump only when it is dry AND not raining',
          how: 'if (analogRead(A0) < 400 && digitalRead(2) == LOW) digitalWrite(7, HIGH); else digitalWrite(7, LOW); delay(100).',
          loop: [when(lt(read('A0'), 400), [when(high('D2'), [off('D7')], [on('D7')])], [off('D7')]), wait(0.1)],
          needs: ['if', 'v:analog'],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.1, rain: 0.8 } }, { room: { moisture: 0.1, rain: 0 }, secs: 0.7 }, { room: { moisture: 0.8, rain: 0 } }],
          tests: [['Dry but raining: no pump', 'Press Start. Dry soil, and let it rain.', ['dry+raining+!pumping']], ['Dry and no rain: pump', 'Stop the rain.', ['!raining+pumping']], ['Wet: no pump', 'Now with wet soil.', ['wet+!raining+!pumping']]],
          explore: ['Wait for an hour after the rain before you measure. Why?', 'Use the weather forecast from a newspaper by hand: a button “rain today”.', 'Collect rain from a roof: 10 mm of rain on 50 m² is how many litres?'],
          learn: [
            ['Two reasons to wait', 'If the soil is wet or the rain is falling, the pump must rest. Only when both say “no” may it run.', 'codeIf'],
            ['1 mm of rain is 1 litre', 'On each square metre 1 millimetre of rain brings exactly 1 litre of water.', 'sensorNumber'],
          ],
          ask: ['10 mm of rain fall on a garden of 20 m². How many litres?', ['200', '10', '2'], 0, '10 litres for each square metre, 20 times.'],
        },
        {
          hook: 'It is raining, and in the park the sprinklers are running. You have seen this too, haven’t you? Who can repair it with one line of code?',
          ideas: [['Time as a measure', 'If you know the flow, a clock can measure water. Petrol stations and taps work like this.'], ['Combine questions', 'Soil AND rain AND time of day: each question saves some water.']],
          high: ['🏞️', 'Stepwells and rain harvest', 'For more than a thousand years people in dry parts of India built stepwells to store the monsoon for the whole year. Today many houses collect rain from the roof again.'],
          asks: [['Why are three portions better than one?', 'The water has time to soak in and does not run off.'], ['Which is worse for a crop: one day without water or one day too much?', 'It depends on the plant and the soil. Let them argue.']],
          mistakes: ['|| in place of &&: it waters in the rain.', 'The pause is forgotten, so all portions melt into one.'],
          home: 'Find one place at home or at school where water is wasted. Estimate the litres per day.',
        },
      ],
      [
        'Bug hunt and a mini farm',
        {
          title: '🐞 The pump that drowns the plant',
          pieces: [sensor('soil', 'A0'), pump('D7')],
          code: 'water dry soil, not wet soil',
          how: 'The sign is the wrong way round. Dry means a small number: if (wet < 400).',
          needs: ['var'],
          loop: [set('wet', read('A0')), when(lt('wet', 400), [on('D7')], [off('D7')]), wait(0.1)],
          bug: { loop: [set('wet', read('A0')), when(gt('wet', 400), [on('D7')], [off('D7')]), wait(0.1)] },
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.8 } }, { room: { moisture: 0.1 }, secs: 0.7 }],
          tests: [['Wet: the pump rests', 'Press Start with wet soil.', ['wet+!pumping']], ['Dry: the pump runs', 'Let the soil dry out.', ['dry+pumping']]],
          explore: ['Some real sensors give a BIG number for dry soil. Then the “bug” would be right! How do you find out?', 'What would happen to the plant after one night with the bug?', 'Write a test plan of two lines for this machine.'],
          learn: [
            ['First measure, then compare', 'Dip the sensor in water and look at the number. Dry it and look again. Only then choose < or >.', 'codeCompare'],
            ['It can get worse and worse', 'With the wrong sign more water leads to even more water. This is called a runaway.', 'sensorNumber'],
          ],
          ask: ['What do you do first with an unknown sensor?', ['Look at its numbers for dry and wet', 'Write the whole program', 'Paint it'], 0, 'You must know its language before you compare.'],
        },
        {
          title: 'Project: my mini farm',
          pieces: [sensor('temp', 'A0'), sensor('soil', 'A1'), pump('D7'), leds([['D13', 'red', 'too hot']]), screen],
          code: 'it drinks, it warns, it reports',
          how: 'Temperature: t = (analogRead(A0) * 5 / 1023.0 - 0.5) * 100. Above 35 → red LED. Soil below 300 → pump on, above 670 → off. Screen: “Temp” on line 1, “Soil” on line 2.',
          needs: ['var'],
          loop: [set('t', temp()), set('wet', read('A1')), when(gt('t', 35), [on('D13')], [off('D13')]), when(lt('wet', 300), [on('D7')]), when(gt('wet', 670), [off('D7')]), lcd(1, 'Temp', 't'), lcd(2, 'Soil', 'wet'), wait(0.2)],
          world: { kind: 'greenhouse' },
          play: [{}, { room: { temp: 40 } }, { room: { temp: 24, moisture: 0.1 }, secs: 4 }],
          tests: [['The report', 'Press Start: both values are on the screen.', ['lcdWord:temp+lcdWord:soil+!lit']], ['The heat warning', 'Make it 40 degrees.', ['hot+lit:red']], ['It drinks and stops', 'Let the soil dry out and wait.', ['dry+pumping', 'wet+!pumping+@pumping']]],
          explore: ['A servo opens the roof window when it is hot.', 'Write a logbook with Serial: temperature and soil every 10 seconds.', 'Grow mustard or coriander with and without your machine. Compare after two weeks.'],
          learn: [
            ['Two loops side by side', 'Heat and water do not know each other. Each part of the program looks after one thing.', 'smartHome'],
            ['Farming with data', 'Sensors in the field tell farmers where and when water is missing. Less water, less work, the same harvest.', 'sensorNumber'],
          ],
          ask: ['What is good about keeping the parts of the program separate?', ['You can test and repair each one alone', 'It looks longer', 'It needs less power'], 0, 'A bug in one part does not hide in another.'],
        },
        {
          hook: 'In 2050 nearly ten billion people want to eat. There will not be much more land or water. What can a board for a few hundred rupees do about it?',
          ideas: [['Calibrate', 'Every sensor gets its own two numbers: completely dry, completely wet.'], ['Experiments need a twin', 'Two pots, all the same except for one thing. Otherwise you do not know what helped.']],
          high: ['🚁', 'Drones over the rice field', 'Drones photograph fields in light that we cannot see. Plants that are ill reflect it differently. The farmer can help just there, and not spray everything.'],
          asks: [['What would you measure next for the plant?', 'Light, humidity, salt in the soil, the height of the plant …'], ['Which part of the farm must work during a power cut?', 'Let the groups decide and give reasons.']],
          mistakes: ['Sensor pins are mixed up: A0 and A1.', 'A long delay for the pump, and the heat warning comes too late.'],
          home: 'Start a growing diary: plant a seed in a cup and measure it every second day.',
        },
      ],
    ],
  },
  {
    title: 'Screen games',
    emoji: '👾',
    weeks: [
      [
        'Things that move on the screen',
        {
          title: 'A runner on the screen',
          pieces: [screen],
          code: 'a letter runs from box 0 to box 15',
          how: 'for (int x = 0; x < 16; x++) { lcd.clear(); lcd.setCursor(x, 0); lcd.print("R"); delay(150); }',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int x = 0; x < 16; x++) {
    lcd.clear();
    lcd.setCursor(x, 0);
    lcd.print("R");
    delay(150);
  }
}
`,
          start: LCD_START,
          typed: ['for', 'LCD.setCursor', 'LCD.print'],
          tests: [['It starts on the left and reaches the right end', 'Press Start and follow the R.', ['lcdAt1:0', 'lcdAt1:8', 'lcdAt1:15']]],
          explore: ['Let it run back in the second line.', 'Remove lcd.clear(). What do you get?', 'A faster second runner: who wins?'],
          learn: [
            ['Wipe, move, draw', 'Every film, every game does this: wipe the old picture, work out the new place, draw again.', 'lcd'],
            ['Counting starts at 0', 'The screen has 16 boxes: 0 to 15. Box 16 does not exist.', 'codeFor'],
          ],
          ask: ['Which box is the last one in a line with 16 boxes?', ['15', '16', '17'], 0, 'We start to count at 0.'],
        },
        {
          title: 'You steer the ship',
          pieces: [knob('A0', 'steering'), screen],
          code: 'the knob moves the ship along line 2',
          how: 'int x = constrain(map(analogRead(A0), 0, 1023, 0, 16), 0, 15); lcd.clear(); lcd.setCursor(x, 1); lcd.print("A"); delay(100);',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  int x = constrain(map(analogRead(A0), 0, 1023, 0, 16), 0, 15);
  lcd.clear();
  lcd.setCursor(x, 1);
  lcd.print("A");
  delay(100);
}
`,
          start: LCD_START,
          typed: ['map', 'analogRead', 'LCD.setCursor'],
          play: [{ knob: 0 }, { knob: 0.5 }, { knob: 1 }],
          tests: [['Left end, middle, right end', 'Press Start and turn the knob slowly from end to end.', (s) => s.flags.includes('lcdAt2:0') && s.flags.includes('lcdAt2:15') && ['lcdAt2:6', 'lcdAt2:7', 'lcdAt2:8'].some((f) => s.flags.includes(f))]],
          explore: ['Only draw again when x has changed: the flicker is gone.', 'A wide ship: "<A>". Where must it stop?', 'Let the ship drift back to the middle by itself.'],
          learn: [
            ['Input → place', 'The knob gives 1024 steps, the screen has 16 boxes. map joins them, and constrain keeps x from 0 to 15.', 'knobTurn'],
            ['Pictures per second', 'With delay(100) we draw 10 pictures a second. Games on a phone draw 60 and look smooth.', 'codeMs'],
          ],
          ask: ['The knob is in the middle. Where is the ship?', ['About in box 7', 'In box 512', 'In box 15'], 0, 'Half of 15 is 7.5, and the rest is cut off.'],
        },
        {
          hook: 'Draw a ball on the corner of 20 pages of your notebook, each time a little further. Now flip the pages. What happens in your head?',
          ideas: [['Coordinates', 'A place on the screen is two numbers: column and row. On a phone it is the same, only with millions of places.'], ['Frames', 'A moving picture is many still pictures. The number per second is called the frame rate.']],
          high: ['🎞️', 'The first films', 'Around 1890 films showed about 16 pictures a second. Your brain joins them to one movement. It wants to see a story, not single pictures.'],
          asks: [['How long does our runner need for the line?', '16 × 150 ms = 2.4 seconds.'], ['Why does the screen flicker with clear()?', 'For a moment nothing is there. Better: wipe only the old box.']],
          mistakes: ['setCursor(row, column): the two numbers are mixed up.', 'x goes to 16 and the figure disappears.'],
          home: 'Make a flip book with at least 15 pages. What does your figure do?',
        },
      ],
      [
        'Hit or miss',
        {
          title: 'Catch the star',
          pieces: [buttons([['D2', 'catch']]), buzzer('D8'), screen],
          code: 'press when the star is over your net (box 8)',
          how: 'for x from 0 to 15: clear, star * in line 1 at x, net U in line 2 at 8, delay(200). if (x == 8 && digitalRead(2) == LOW) { points + 1; tone(8, 1200); delay(150); noTone(8); } After the loop show the points for a second.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int points = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int x = 0; x < 16; x++) {
    lcd.clear();
    lcd.setCursor(x, 0);
    lcd.print("*");
    lcd.setCursor(8, 1);
    lcd.print("U");
    delay(200);
    if (x == 8 && digitalRead(2) == LOW) {
      points = points + 1;
      tone(8, 1200);
      delay(150);
      noTone(8);
    }
  }
  lcd.clear();
  lcd.print("Points ");
  lcd.print(points);
  delay(1000);
}
`,
          start: LCD_START,
          typed: ['for', 'if', '&&', 'LCD.setCursor'],
          play: [{ secs: 5 }, { press: 'D2', secs: 4.5 }, { press: null }],
          tests: [['The star flies past', 'Press Start and only watch.', ['lcdAt1:3+lcdAt2:8', 'lcdAt1:12+lcdAt2:8']], ['Caught!', 'Have the button down when the star is above the U.', ['tone:1200']], ['The point counts', 'Wait for the end of the round.', ['lcdWord:points+lcdNum:1']]],
          explore: ['If you hold the button all the time you always win. Stop the cheaters!', 'After each point the star gets faster.', 'A knob moves the net, and the star falls somewhere by chance.'],
          learn: [
            ['Collision', 'Two things meet if their numbers are equal. In big games it is the same question, only asked thousands of times for each picture.', 'codeCompare'],
            ['The right moment', 'You have 200 milliseconds. That is about the time your brain needs to react, so you must plan ahead.', 'codeMs'],
          ],
          ask: ['How does the program know that the star is above the net?', ['x == 8', 'It sees it', 'x > 0'], 0, 'The net stands in box 8.'],
        },
        {
          title: 'Jump over the cactus',
          pieces: [buttons([['D2', 'jump']]), buzzer('D8'), screen],
          code: 'the cactus comes, you must jump in time',
          how: 'for x from 15 down to 0: clear; cactus # in line 2 at x; the player P at box 2: in line 1 if the button is pressed, else in line 2; delay(150). If x == 2 and not pressed → tone(8, 150), show “Crash”, delay(1500), score = 0. If x == 2 and pressed → score + 1. Show “Score” after the round.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int score = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int x = 15; x >= 0; x--) {
    bool jump = digitalRead(2) == LOW;
    lcd.clear();
    lcd.setCursor(x, 1);
    lcd.print("#");
    lcd.setCursor(2, jump ? 0 : 1);
    lcd.print("P");
    delay(150);
    if (x == 2 && jump) {
      score = score + 1;
    }
    if (x == 2 && !jump) {
      lcd.clear();
      lcd.print("Crash");
      tone(8, 150);
      delay(500);
      noTone(8);
      delay(1000);
      score = 0;
    }
  }
  lcd.clear();
  lcd.print("Score ");
  lcd.print(score);
  delay(1000);
}
`,
          start: LCD_START,
          typed: ['for', 'if', '&&', 'LCD.setCursor'],
          play: [{ secs: 5.5 }, { press: 'D2', secs: 3.5 }, { press: null, secs: 1 }],
          tests: [['Asleep: crash', 'Press Start and do nothing.', ['lcdWord:crash+tone:150']], ['Jump: a point', 'Hold the button when the cactus reaches you.', ['lcdWord:score+lcdNum:1']]],
          explore: ['You can fly for ever. Let a jump last only three pictures.', 'Faster with each point: delay(150 - score * 10).', 'Keep the highest score of the day.'],
          learn: [
            ['Who moves?', 'You stay in box 2 all the time. The world comes towards you. Nearly all running games do this trick.', 'lcd'],
            ['One line for two places', 'jump ? 0 : 1 means: if jump is true take 0, else 1. A very short if.', 'codeIf'],
          ],
          ask: ['What does (hot ? 10 : 20) give when hot is true?', ['10', '20', '30'], 0, 'The first value is for true, the second for false.'],
        },
        {
          hook: 'A dinosaur that jumps over cactuses when the internet is gone: you know it. How many lines of code does it need? Guess! We will need about 40.',
          ideas: [['The game loop', 'Read the input, move everything, look for collisions, draw. Again and again.'], ['Fair or cheating?', 'Testers try everything that a player could do, also holding the button for ever.']],
          high: ['🎮', 'Games built by a few people', 'Some of the most played games in the world were started by one or two people at home. They began with small games like yours.'],
          asks: [['Where is the collision in Catch the star?', 'In x == 8 && pressed.'], ['How would you make the game easier without changing the speed?', 'A wider net: x >= 7 && x <= 9.']],
          mistakes: ['The button is read only once before the loop.', 'score = 0 at the wrong place, so you never get more than one point.'],
          home: 'Play a simple game for five minutes. Write down its rules as if-sentences.',
        },
      ],
      [
        'Think and react',
        {
          title: 'Higher or lower?',
          pieces: [knob('A0', 'your guess'), buttons([['D2', 'check']]), screen],
          code: 'find the secret number with hints',
          how: 'secret = random(20, 81) in setup. guess = map(analogRead(A0), 0, 1023, 0, 100). Line 1: “Guess” and guess. When pressed, line 2: “Higher” if guess < secret, “Lower ” if guess > secret, “Yes!   ” if equal.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int secret = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
  secret = random(20, 81);
}

void loop() {
  int guess = map(analogRead(A0), 0, 1023, 0, 100);
  lcd.setCursor(0, 0);
  lcd.print("Guess ");
  lcd.print(guess);
  lcd.print("  ");
  if (digitalRead(2) == LOW) {
    lcd.setCursor(0, 1);
    if (guess < secret) {
      lcd.print("Higher");
    } else if (guess > secret) {
      lcd.print("Lower ");
    } else {
      lcd.print("Yes!  ");
    }
  }
  delay(100);
}
`,
          start: LCD_START,
          typed: ['random', 'if', 'map', 'LCD.print'],
          play: [{ knob: 0 }, { press: 'D2', secs: 0.5 }, { press: null, knob: 1 }, { press: 'D2', secs: 0.5 }, { press: null }],
          tests: [['Too small: Higher', 'Press Start. Turn the knob to 0 and press.', ['lcdWord:guess+lcdWord:higher']], ['Too big: Lower', 'Turn it to 100 and press.', ['lcdWord:guess+lcdWord:lower']]],
          explore: ['Find the number with at most 7 tries. It always works! How?', 'Count the tries and show them.', 'A new secret after each win.'],
          learn: [
            ['Always take the middle', 'Ask for 50. Then for the middle of what is left. Each question throws half of the numbers away.', 'codeCompare'],
            ['Seven questions are enough', '100, 50, 25, 13, 7, 4, 2, 1. With 20 such questions you find one number among a million.', 'codeFor'],
          ],
          ask: ['The secret is between 0 and 100. What is the best first guess?', ['50', '1', '99'], 0, 'It cuts the possibilities in half, whatever the answer is.'],
        },
        {
          title: 'Reaction duel',
          pieces: [buttons([['D2', 'left player'], ['D3', 'right player']]), leds([['D13', 'green', 'go!']]), screen],
          code: 'the light comes by surprise. Who is first?',
          how: 'Show “Ready”. delay(random(1000, 3000)). LED on. while (both buttons are HIGH) { } Then if (digitalRead(2) == LOW) “Left wins”, else “Right wins”. LED off, delay(2000), lcd.clear().',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  lcd.clear();
  lcd.print("Ready");
  delay(random(1000, 3000));
  digitalWrite(13, HIGH);
  while (digitalRead(2) == HIGH && digitalRead(3) == HIGH) {
  }
  lcd.clear();
  if (digitalRead(2) == LOW) {
    lcd.print("Left wins");
  } else {
    lcd.print("Right wins");
  }
  digitalWrite(13, LOW);
  delay(2000);
}
`,
          start: LCD_START,
          typed: ['while', '&&', 'random', 'if'],
          play: [{ secs: 3.5 }, { press: 'D2', secs: 0.4 }, { press: null, secs: 5.5 }, { press: 'D3', secs: 0.4 }, { press: null }],
          tests: [['Ready … go!', 'Press Start and wait for the light.', ['lcdWord:ready+!lit', 'lit:green']], ['Left is first', 'Press the left button.', ['lcdWord:left+!lit']], ['Right is first', 'In the next round press the right one.', ['lcdWord:right+!lit']]],
          explore: ['Who presses before the light comes loses the round.', 'First to five points: add two counters.', 'If both press at the very same time, left wins. Is this fair? Repair it.'],
          learn: [
            ['Wait for two things', 'As long as button 2 is up AND button 3 is up, keep waiting. One press ends it.', 'codeListen'],
            ['Who is really first?', 'The board looks thousands of times a second. It sees differences that no referee can see.', 'codeMs'],
          ],
          ask: ['while (a && b) { } ends when …', ['one of the two becomes false', 'both become true', 'never'], 0, 'AND needs both. If one is gone, it is over.'],
        },
        {
          hook: 'I think of a number from 1 to 1000. You may ask ten yes/no questions. Can you be sure to find it?',
          ideas: [['Binary search', 'Cutting in half again and again is one of the most important ideas of computer science.'], ['Measuring fairly', 'The order of the questions in the program can favour one player. Look for such small injustices.']],
          high: ['🔎', 'How a search is so quick', 'A phone book with a million names needs about 20 looks, if it is sorted. Sorting and cutting in half make computers fast, not only their speed.'],
          asks: [['How many questions for 1 to 1000?', '10, because 2 × 2 × … (ten times) is 1024.'], ['Why random(20, 81) and not (0, 101)?', 'So that the first test values 0 and 100 are never the answer.']],
          mistakes: ['The secret is chosen in loop and changes all the time.', 'Higher and Lower are mixed up: for whom are they meant?'],
          home: 'Play Higher or lower with your family. How many tries do they need? And you with halving?',
        },
      ],
      [
        'Bug hunt and a game console',
        {
          title: '🐞 From 10 to 90',
          pieces: [screen],
          code: 'count down 12, 11, 10, 9, 8 … correctly',
          how: 'The 0 of the 10 is still on the screen when the 9 is written: “90”. Print a blank after the number, or use lcd.clear().',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int n = 12; n >= 5; n--) {
    lcd.setCursor(0, 0);
    lcd.print(n);
    lcd.print(" ");
    delay(400);
  }
  delay(1000);
}
`,
          start: `// 🐞 The rocket counts 12, 11, 10, 90, 80, 70 … Help!
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int n = 12; n >= 5; n--) {
    lcd.setCursor(0, 0);
    lcd.print(n);
    delay(400);
  }
  delay(1000);
}
`,
          typed: ['for', 'LCD.print'],
          tests: [['10, then 9, down to 5', 'Press Start and read every number.', (s) => ['lcdNum:10', 'lcdNum:9', 'lcdNum:5'].every((f) => s.flags.includes(f)) && !s.flags.includes('lcdNum:90')]],
          explore: ['From 100 down to 95: how many blanks do you need?', 'Put the 9 under the 0 of the 10 (right side). Hint: setCursor(n < 10 ? 1 : 0, 0).', 'Why does the same never happen in the Serial Monitor?'],
          learn: [
            ['The screen never forgets', 'Each box keeps its letter until something new is written into it.', 'lcd'],
            ['The program was right', 'n really was 9. Only the picture was wrong. Always ask: is the value wrong, or what I see?', 'codeVariable'],
          ],
          ask: ['The screen shows 100. Now you print 42 in the same place. What do you see?', ['420', '42', '142'], 0, 'The last 0 is still there.'],
        },
        {
          title: 'Project: my game console',
          pieces: [knob('A0', 'choose a game'), buttons([['D2', 'start']]), buzzer('D8'), screen],
          code: 'a menu with two games',
          how: 'game = 1 if analogRead(A0) < 512, else 2. Line 1: “Game” and game. When pressed: game 1 = dice (show “Dice” and random(1, 7)), game 2 = rocket (count 3, 2, 1 with beeps, then show “Go”). delay(1500), clear.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  pinMode(2, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
}

void loop() {
  int game = 2;
  if (analogRead(A0) < 512) {
    game = 1;
  }
  lcd.setCursor(0, 0);
  lcd.print("Game ");
  lcd.print(game);
  if (digitalRead(2) == LOW) {
    lcd.clear();
    if (game == 1) {
      lcd.print("Dice ");
      lcd.print(random(1, 7));
    } else {
      for (int n = 3; n > 0; n--) {
        lcd.setCursor(0, 0);
        lcd.print(n);
        tone(8, 800);
        delay(200);
        noTone(8);
        delay(300);
      }
      lcd.setCursor(0, 0);
      lcd.print("Go");
    }
    delay(1500);
    lcd.clear();
  }
  delay(50);
}
`,
          start: LCD_START,
          typed: ['if', 'random', 'for', 'LCD.print'],
          play: [{ knob: 0.1 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }, { knob: 0.9 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 3.5 }],
          tests: [['The menu', 'Press Start and turn the knob: Game 1, Game 2.', ['lcdWord:game+lcdNum:1', 'lcdWord:game+lcdNum:2']], ['Game 1: the dice', 'Choose 1 and press.', ['lcdWord:dice']], ['Game 2: the rocket', 'Choose 2 and press.', ['lcdNum:3+tone:800', 'lcdWord:go']]],
          explore: ['Swap in your own games of this month.', 'A third game in the menu: which lines change?', 'Draw a box for your console and invent a name for it.'],
          learn: [
            ['A menu is a variable', 'game says which part of the program runs. Phones and cash machines work the same way.', 'codeIf'],
            ['Small screens, good words', 'You have 16 letters. Short and clear words make a machine easy to use.', 'lcd'],
          ],
          ask: ['What does the knob change in this program?', ['Which game starts', 'The speed', 'The loudness'], 0, 'It chooses the value of game.'],
        },
        {
          hook: 'Every group built a game this month. Today we have a game fair. What makes you come back to a game a second time?',
          ideas: [['Value or view?', 'For every bug on a screen first print the value with Serial. Then you know where to look.'], ['User test', 'Give your game to somebody without a word. Watch. Where do they get stuck?']],
          high: ['🚀', 'A Moon computer with numbers for buttons', 'The computer of the Apollo flights had no pictures, only numbers and codes. The astronauts learned the codes by heart and landed on the Moon with it.'],
          asks: [['Which is the best order to test the console?', 'First the menu, then each game alone, then everything together.'], ['What makes a good game rule?', 'Easy to understand, hard to master.']],
          mistakes: ['lcd.clear() in every round of the menu: it flickers.', 'The button is still held after the game and starts the next one.'],
          home: 'Design one more game for a screen with 2 × 16 letters. Draw three pictures of it.',
        },
      ],
    ],
  },
  {
    title: 'My smart school',
    emoji: '🏫',
    weeks: [
      [
        'A bell that knows the time',
        {
          title: 'The timetable bell',
          pieces: [screen, buzzer('D8')],
          code: 'four lessons, a ring after each one',
          how: 'for (int lesson = 1; lesson <= 4; lesson++) { show “Lesson” and lesson; delay(1500); tone(8, 900); delay(400); noTone(8); } Then “Home” for two seconds. (1.5 seconds stand for 45 minutes.)',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  for (int lesson = 1; lesson <= 4; lesson++) {
    lcd.clear();
    lcd.print("Lesson ");
    lcd.print(lesson);
    delay(1500);
    tone(8, 900);
    delay(400);
    noTone(8);
  }
  lcd.clear();
  lcd.print("Home");
  delay(2000);
}
`,
          start: LCD_START,
          typed: ['for', 'tone', 'LCD.print'],
          play: [{ secs: 9.5 }],
          tests: [['Lesson 1 to lesson 4', 'Press Start and wait.', ['lcdWord:lesson+lcdNum:1', 'lcdWord:lesson+lcdNum:4']], ['A ring after a lesson', 'Listen.', ['lcdWord:lesson+tone:900']], ['Home time', 'After lesson 4.', ['lcdWord:home+!sound']]],
          explore: ['A longer break after lesson 2.', 'Friday ends after lesson 3: a button “Friday”.', 'Work out the real delay for 45 minutes. Why do you need a long number?'],
          learn: [
            ['A model runs faster', 'We squeeze a whole morning into ten seconds. So we can test the program before it hangs on the wall.', 'codeMs'],
            ['Big numbers', '45 minutes are 2,700,000 milliseconds: far too big for an int. Write 2700000L.', 'codeTypes'],
          ],
          ask: ['How many milliseconds are 10 minutes?', ['600,000', '10,000', '60,000'], 0, '10 × 60 × 1000.'],
        },
        {
          title: 'Silence, exam!',
          pieces: [buttons([['D2', 'exam mode']]), soundSensor('A0'), leds([['D13', 'blue', 'exam'], ['D12', 'red', 'too loud']])],
          code: 'the button switches exam mode; only then noise counts',
          how: 'int exam = 0. When pressed: exam = 1 - exam; delay(300). digitalWrite(13, exam). If (exam == 1 && analogRead(A0) > 400) red on, else red off.',
          sketch: `int exam = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    exam = 1 - exam;
    delay(300);
  }
  digitalWrite(13, exam);
  if (exam == 1 && analogRead(A0) > 400) {
    digitalWrite(12, HIGH);
  } else {
    digitalWrite(12, LOW);
  }
  delay(20);
}
`,
          typed: ['if', '&&', 'analogRead'],
          play: [{ room: { sound: 0.8 } }, { room: { sound: 0 }, press: 'D2', secs: 0.2 }, { press: null }, { room: { sound: 0.8 } }],
          tests: [['Break: noise is fine', 'Press Start and be loud. No light.', ['clap+!lit']], ['Exam mode on', 'Press the button shortly. Be quiet.', ['!pressed+litOnly:blue']], ['Noise in the exam: red', 'Now make a noise.', ['clap+lit:blue+lit:red']]],
          explore: ['After 30 seconds the exam mode ends by itself.', 'Show the rest of the exam time on a screen.', 'Your phone has such modes too. Which ones?'],
          learn: [
            ['Modes', 'The same noise, two reactions. A mode is a variable that changes the rules for everything else.', 'codeIf'],
            ['Show the mode!', 'The blue light tells everybody which rules are valid now. Machines that hide their mode cause accidents.', 'variable'],
          ],
          ask: ['exam is 0 and it is loud. What happens?', ['Nothing: both parts of && must be true', 'Red shines', 'Blue shines'], 0, 'The first question says no.'],
        },
        {
          hook: 'Who decides when a lesson is over: the teacher, the bell or the person who programmed the bell?',
          ideas: [['Time scale', 'Test with fast time, then change a single number to real time. Keep this number in one variable.'], ['Modes', 'Flight mode, night mode, exam mode: one variable changes many rules.']],
          high: ['⏰', 'One clock for a country', 'Before railways every town had its own time from the sun. Trains needed one timetable, so countries agreed on one time. India has used one standard time since 1906.'],
          asks: [['How long would our bell be wrong after a year, if it loses 1 second a day?', 'About 6 minutes.'], ['What should happen after a power cut?', 'It needs a clock chip with its own battery, or it starts with lesson 1 again.']],
          mistakes: ['delay(2700000) with an int variable: it overflows.', 'One press switches twice because the pause is missing.'],
          home: 'Draw the timetable of your day as a line with minutes. Where are the breaks?',
        },
      ],
      [
        'A classroom that cares',
        {
          title: 'Is anybody in there?',
          pieces: [sensor('irsensor', 'D2', 'sensor at the entrance'), buttons([['D3', 'somebody leaves']]), leds([['D13', 'yellow', 'classroom lamp']]), screen],
          code: 'count in and out; the lamp is on while somebody is inside',
          how: 'Entrance: the edge trick (here == 1 && before == 0) → people + 1. Button pressed and people > 0 → people - 1, delay(300). digitalWrite(13, people > 0). Show “Inside” and people.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int people = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  int here = digitalRead(2);
  if (here == 1 && before == 0) {
    people = people + 1;
  }
  before = here;
  if (digitalRead(3) == LOW && people > 0) {
    people = people - 1;
    delay(300);
  }
  digitalWrite(13, people > 0);
  lcd.setCursor(0, 0);
  lcd.print("Inside ");
  lcd.print(people);
  lcd.print(" ");
  delay(20);
}
`,
          start: LCD_START,
          typed: ['if', '&&', 'digitalRead', 'LCD.print'],
          play: [{}, { room: { obstacle: true }, secs: 0.6 }, { room: { obstacle: false }, secs: 0.6 }, { room: { obstacle: true }, secs: 0.6 }, { room: { obstacle: false }, secs: 0.6 }, { press: 'D3', secs: 0.2 }, { press: null, secs: 0.6 }, { press: 'D3', secs: 0.2 }, { press: null, secs: 0.6 }],
          tests: [['Empty: dark', 'Press Start.', ['lcdNum:0+!lit']], ['Two come in: light', 'Let two people walk past the sensor.', ['lcdNum:2+lit:yellow']], ['All leave: dark again', 'Press the leave button for each one.', ['lcdNum:0+!lit+@lit']]],
          explore: ['Show “Full” at 5 people.', 'Use two sensors at the door: the order tells in or out.', 'What happens if two people walk side by side?'],
          learn: [
            ['Never below zero', 'people > 0 protects the number. A room with −1 people would confuse every program.', 'codeCompare'],
            ['Light with a reason', 'An empty, bright classroom uses electricity for nobody. In a whole school that is a lot in a year.', 'smartHome'],
          ],
          ask: ['Why do we ask for people > 0 before we subtract?', ['There cannot be fewer than 0 people', 'To make it faster', 'So the lamp is brighter'], 0, 'One press too many must not break the count.'],
        },
        {
          title: 'Fresh air, fresh brain',
          pieces: [sensor('gas', 'A0', 'air sensor'), servo('D9', 'the window'), leds([['D13', 'green', 'fresh'], ['D12', 'red', 'stale']])],
          code: 'stale air opens the window, fresh air closes it',
          how: 'int air = analogRead(A0); if (air > 600) window 90, red on, green off. if (air < 300) window 0, green on, red off. (Two limits again!)',
          needs: ['var'],
          loop: [set('air', read('A0')), when(gt('air', 600), [turn('D9', 90), on('D12'), off('D13')]), when(lt('air', 300), [turn('D9', 0), on('D13'), off('D12')]), wait(0.2)],
          words: { gas: { title: '😮‍💨 Used air in the classroom', ends: ['fresh', 'stale'] } },
          play: [{ room: { gas: 0 } }, { room: { gas: 0.9 } }, { room: { gas: 0.4 } }, { room: { gas: 0 } }],
          watch: { stillOpen: (s) => now(s, 'gasNow:4', 'servo:90', 'lit:red') },
          tests: [['Fresh: closed and green', 'Press Start with fresh air.', ['servo:0+litOnly:green']], ['Stale: open and red', 'Use up the air.', ['gasHigh+servo:90+litOnly:red']], ['A bit better: still open', 'Go back to about 40 %.', ['stillOpen']], ['Fresh again: closed', 'All the way back.', ['gasLow+servo:0+@servo:90']]],
          explore: ['Real stations measure carbon dioxide (CO₂). Look up which number is good for a classroom.', 'How long does airing take? Plan an experiment.', 'In winter: how do you air without freezing?'],
          learn: [
            ['Why we get tired', 'Thirty people breathe in oxygen and breathe out CO₂. After an hour the air is used, and thinking becomes harder.', 'sensorNumber'],
            ['Short and wide', 'Five minutes with open windows change the whole air. A small gap for hours changes little and cools the walls.', 'servo'],
          ],
          ask: ['What do we breathe out more than we breathe in?', ['Carbon dioxide', 'Oxygen', 'Nothing'], 0, 'The body makes it when it gets energy from food.'],
        },
        {
          hook: 'It is the last lesson. Everybody is yawning. Boring teacher, or bad air? How could we find out?',
          ideas: [['Invisible problems', 'You cannot see stale air, and you do not smell it when you have been inside for long. A sensor does.'], ['In and out', 'Counting in both directions needs an order of events, not just events.']],
          high: ['🏥', 'Air that keeps people healthy', 'In operating rooms the whole air is changed about 20 times an hour and filtered. In a train or a plane the air is renewed too, all the time.'],
          asks: [['How could two sensors find the direction?', 'If the outer one sees the person first, somebody comes in.'], ['Who should decide about the window: people or machine?', 'A good design has both: automatic, and a button that wins.']],
          mistakes: ['The limits are too near to each other: the window opens and closes all the time.', 'people is shown without a blank: 10 becomes 90.'],
          home: 'Count for one evening how long a lamp is on in an empty room at home.',
        },
      ],
      [
        'Who may come in?',
        {
          title: 'Library card',
          pieces: [cardReader, leds([['D13', 'green', 'welcome'], ['D12', 'red', 'not known']]), screen],
          code: 'card 1 and card 2 are members, card 3 is not',
          how: 'The lines for the reader are ready. int c = reader.cardNumber(); 0 means no card: show “Your card?”, both LEDs off. 1 or 2 → green, “Welcome   ”. Others → red, “Not known ”.',
          needs: ['var'],
          loop: [
            set('c', card),
            off('D13'),
            off('D12'),
            when(eq('c', 0), [lcd(1, 'Your card?')], [when(lt('c', 3), [on('D13'), lcd(1, 'Welcome')], [on('D12'), lcd(1, 'Not known')])]),
            wait(0.2),
          ],
          play: [{ room: { card: 0 } }, { room: { card: 1 } }, { room: { card: 3 } }, { room: { card: 0 } }],
          tests: [['Waiting for a card', 'Press Start.', ['lcdWord:card+!lit']], ['A member', 'Hold card 1 or 2 to the reader.', ['lcdWord:welcome+litOnly:green']], ['A stranger', 'Hold card 3 to the reader.', ['card:3+lcdWord:known+litOnly:red']]],
          explore: ['Greet each member by name.', 'Count how many books card 1 has borrowed.', 'A friend finds your card in the yard. What can happen? What could help?'],
          learn: [
            ['A card without a battery', 'The reader sends out a radio wave. It gives the chip in the card just enough energy to say its number.', 'magWave'],
            ['A number, not a person', 'The reader knows only the number. A list in the program says who it belongs to.', 'variable'],
          ],
          ask: ['Where does the chip in the card get its energy from?', ['From the radio wave of the reader', 'From a battery in the card', 'From your hand'], 0, 'This is why such cards work for many years.'],
        },
        {
          title: 'Code lock for the science lab',
          pieces: [keypad, servo('D9', 'the bolt'), leds([['D13', 'green', 'open'], ['D12', 'red', 'wrong']])],
          code: '2468 opens for three seconds, other codes do not',
          how: 'int code = keypad.code(); 0 = nothing typed. If code == 2468: green on, servo 90, delay(3000), servo 0, green off. Else if code > 0: red on, delay(1000), red off.',
          needs: ['var'],
          setup: [turn('D9', 0)],
          loop: [set('code', typedCode), when(eq('code', 2468), [on('D13'), turn('D9', 90), wait(3), turn('D9', 0), off('D13')], [when(gt('code', 0), [on('D12'), wait(1), off('D12')])]), wait(0.1)],
          play: [{}, { room: { keypadCode: 1111 }, secs: 0.5 }, { room: { keypadCode: 0 }, secs: 2 }, { room: { keypadCode: 2468 }, secs: 0.5 }, { room: { keypadCode: 0 }, secs: 4 }],
          tests: [['Wrong code: red, and closed', 'Press Start. Type 1111.', ['litOnly:red+servo:0']], ['2468: the bolt opens', 'Type 2468.', ['litOnly:green+servo:90']], ['After three seconds it locks again', 'Wait.', ['!lit+servo:0+@servo:90']]],
          explore: ['After three wrong codes wait for 30 seconds.', 'How many codes with four digits are there? How long to try them all, 5 seconds each?', 'Worn keys show which digits are used. How many codes are left then?'],
          learn: [
            ['Know, have, be', 'A code is something you know, a card something you have, a fingerprint something you are. Two of them together are much safer.', 'codeIf'],
            ['Locked is the normal state', 'The program starts with the bolt closed and goes back to closed. A lock must be safe when nobody looks after it.', 'servo'],
          ],
          ask: ['How many codes with four digits are there (0000 to 9999)?', ['10,000', '4,000', '9,999'], 0, 'Ten choices for each of four places: 10 × 10 × 10 × 10.'],
        },
        {
          hook: 'A door with a key, a card, a code or a fingerprint. Which would you choose for our lab? What if you lose it, or forget it?',
          ideas: [['Security is a chain', 'The best code does not help if the window is open. Attackers look for the weakest point.'], ['Waiting time protects', 'A lock that waits after wrong tries makes guessing hopeless. Phones do the same.']],
          high: ['🔐', 'Never the same key twice', 'Many banks send you a code that is good for one minute and only once. Whoever sees it over your shoulder cannot use it later.'],
          asks: [['Try all codes, 5 seconds each: how long?', '50,000 seconds: nearly 14 hours.'], ['Is 2468 a good code?', 'No. People choose simple patterns, and thieves know it.']],
          mistakes: ['code == 0 also counts as wrong: the red light is always on.', 'The servo has no start position in setup.'],
          home: 'Talk at home: which of our passwords are simple patterns? Change one (but tell nobody).',
        },
      ],
      [
        'Bug hunt and our smart school',
        {
          title: '🐞 The bell that rings all day',
          pieces: [knob('A0', 'the hour'), buzzer('D8')],
          code: 'ring only at 8 o’clock',
          how: 'if (hour = 8) puts 8 into hour, and that is always “true”. To compare you need two signs: if (hour == 8).',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int hour = map(analogRead(A0), 0, 1023, 0, 24);
  Serial.println(hour);
  if (hour == 8) {
    tone(8, 900);
  } else {
    noTone(8);
  }
  delay(100);
}
`,
          start: `// 🐞 The knob is the clock: 0 to 24. The bell should ring only at 8.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int hour = map(analogRead(A0), 0, 1023, 0, 24);
  Serial.println(hour);
  if (hour = 8) {
    tone(8, 900);
  } else {
    noTone(8);
  }
  delay(100);
}
`,
          typed: ['if', '==', 'tone'],
          play: [{ knob: 0.6, secs: 1 }, { knob: 0.35, secs: 1 }, { knob: 0.8, secs: 1 }],
          tests: [['At 14 o’clock: silence', 'Press Start and turn the knob until the Serial Monitor says 14.', ['said:14+!sound']], ['At 8: it rings', 'Turn back to 8.', ['said:8+sound']]],
          explore: ['Ring at 8 and at 14: which sign joins the two questions?', 'Write 8 == hour. If you forget one =, the checker shouts at once. Why?', 'Ring only for the first three seconds of the hour.'],
          learn: [
            ['One = is an order', 'hour = 8 says: “hour, be 8!” hour == 8 asks: “are you 8?” The two look nearly the same.', 'codeCompare'],
            ['A very old trap', 'Even professionals fall into it after 30 years. Read yellow warnings, they often show exactly this.', 'codeIf'],
          ],
          ask: ['What does x = 5 do inside if ( )?', ['It changes x to 5 and counts as true', 'It asks if x is 5', 'Nothing'], 0, 'Every number except 0 counts as true.'],
        },
        {
          title: 'Project: our smart school',
          pieces: [sensor('temp', 'A0'), soundSensor('A1'), leds([['D13', 'red', 'too hot'], ['D12', 'yellow', 'too loud']]), buzzer('D8'), screen],
          code: 'one room that looks after heat and noise',
          how: 'Warmer than 30 → red LED and “Hot” on line 2. Else if A1 > 600 → yellow LED, a short beep and “Quiet please”. Else “All fine”. Line 1 always shows the temperature. Build it in steps!',
          needs: ['var'],
          loop: [
            set('t', temp()),
            set('n', read('A1')),
            lcd(1, 'Temp', 't'),
            off('D13'),
            off('D12'),
            when(gt('t', 30), [on('D13'), lcd(2, 'Hot')], [when(gt('n', 600), [on('D12'), lcd(2, 'Quiet please'), tone('D8', 700), wait(0.2), hush('D8')], [lcd(2, 'All fine')])]),
            print('noise', 'n'),
            wait(0.3),
          ],
          play: [{ room: { temp: 23, sound: 0.1 } }, { room: { sound: 0.9 } }, { room: { temp: 36, sound: 0.1 } }],
          tests: [['A good lesson', 'Press Start: about 23 degrees and quiet.', ['lcdWord:fine+!lit']], ['Too loud', 'Make a noise.', ['lcdWord:quiet+litOnly:yellow', 'tone:700']], ['Too hot', 'Quiet, but 36 degrees.', ['hot+lcdWord:hot+litOnly:red']]],
          explore: ['Add your own idea: lamp, air, bell, door, plant.', 'What if it is hot AND loud? Change the program so that both are shown.', 'Present it to your head teacher: what does it cost, what does it save?'],
          learn: [
            ['From number to action', 'Measure, compare, act, report. This is what you learned this year, and every smart machine in the world does it.', 'smartHome'],
            ['Engineers explain', 'A good machine that nobody understands will not be used. Practise two sentences: what is it for, and how does it help?', 'lcd'],
          ],
          ask: ['What is the right order in a control program?', ['Measure, compare, act', 'Act, measure, compare', 'Compare, act, measure'], 0, 'First you must know what is going on.'],
        },
        {
          hook: 'Imagine you may make one thing in our school smart. Only one! What would help the most people?',
          ideas: [['Read it aloud', 'Say “becomes” for = and “is equal to” for ==. Then your ear finds the bug.'], ['Steps', 'Temperature alone. Noise alone. Then both. Never join two things that you have not tested.']],
          high: ['🌱', 'A school as a laboratory', 'Some schools measure their electricity, water and waste with their students, and show the numbers in the entrance hall. Many save a tenth or more, just by looking.'],
          asks: [['Which is more important when it is hot and loud?', 'Our program says heat. Let the class discuss if this is right.'], ['What did you build this year that you are proud of?', 'Give everybody time for an answer.']],
          mistakes: ['= in place of == (again!).', 'Everything is written at once, and nobody knows where the bug is.'],
          home: 'Write a letter to your head teacher with your idea: the problem, the machine, the price, the use.',
        },
      ],
    ],
  },
]
