import { add, buttons, buzzer, dist, distance, gt, high, hush, knob, leds, lightSensor, lt, motor, now, off, on, pump, pwm, read, repeat, screen, sensor, servo, set, temp, tone, turn, wait, when } from '../book/kit'
import { dht, doorSensor, notify, phoneHeld, phoneOn, show, slider, soundSensor } from './kit'
import type { Status } from '../missions'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 10, "Invent": months 5 to 8. Live dashboards, smart farm and city, robots by Bluetooth, my own invention.
// ======================================================================

const SCREEN = 'For the screen: #include <LiquidCrystal_I2C.h> and LiquidCrystal_I2C lcd(0x27, 16, 2); at the top, lcd.init(); and lcd.backlight(); in setup. '
const LCD = `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
`
const LCD_ON = `  lcd.init();
  lcd.backlight();`
const EMPTY = `void setup() {

}

void loop() {

}

`
// TMP36 on the Uno (5 V, 0 to 1023) and on the ESP32 (3.3 V, 0 to 4095)
const CELSIUS = `// TMP36: volts → degrees
float celsius() {
  return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;
}
`
const CELSIUS_ESP = `// TMP36 on the ESP32: volts → degrees
float celsius() {
  return (analogRead(34) * 3.3 / 4095 - 0.5) * 100;
}
`
const SONAR = `// HC-SR04: send a 10 µs ping, then time the echo (sound takes 58 µs per cm, there and back)
long readDistanceCm(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  return pulseIn(echo, HIGH, 30000) / 58;
}
`
const nums = (s: Status, prefix: string) => s.facts.filter((f) => f.startsWith(prefix)).map((f) => Number(f.slice(prefix.length)))
const some = (s: Status, prefix: string, ok: (n: number) => boolean) => nums(s, prefix).some(ok)

// the two wheels of a robot on the ESP32: left on pin 25, right on pin 26
const wheels = [motor('D25', 'left wheel'), motor('D26', 'right wheel', 1)]
const go = [on('D25'), on('D26')]
const stop = [off('D25'), off('D26')]
const left = [off('D25'), on('D26')]
const right = [on('D25'), off('D26')]
const cm = dist('D5', 'D18')

export const MONTHS_B: CourseMonth[] = [
  {
    title: 'Live dashboards',
    emoji: '📈',
    weeks: [
      [
        'Clean data',
        {
          title: 'Ten measurements, one message',
          board: 'esp32',
          phone: 'wifi',
          pieces: [knob('D34', 'water level')],
          code: 'measure ten times, send only the average',
          how: 'Set sum to 0. Repeat 10 times: change sum by “read pin 34”, wait 0.05 seconds. Set level to sum ÷ 410 (ten values, then per cent). Show Level.',
          needs: ['repeat', 'var'],
          loop: [set('sum', 0), repeat(10, add('sum', read('D34')), wait(0.05)), set('level', 'sum', '÷', 410), show('Level', 'level')],
          play: [{ knob: 0.1, secs: 2 }, { knob: 0.9, secs: 2 }],
          watch: {
            lowLevel: (s) => now(s, 'codeRunning') && some(s, 'phoneNow:level:', (n) => n <= 25),
            highLevel: (s) => now(s, 'codeRunning') && some(s, 'phoneNow:level:', (n) => n >= 75),
          },
          tests: [['Little water', 'Press Start and turn the knob to about 10 %.', ['lowLevel']], ['Much water', 'Turn it to about 90 % and wait a moment.', ['highLevel']]],
          explore: ['Compare: send each single value. How does the curve look?', 'Why ÷ 410? Work it out on paper.', 'Waves in the tank make the value jump. How many measurements are enough?'],
          learn: [
            ['First clean, then send', 'Raw data is noisy. The board is close to the sensor, so it does the tidying up. Only the clean number travels.', 'sensorNumber'],
            ['Think at the edge', 'Working on data right at the sensor is called edge computing. It saves time, power and network.', 'wifi'],
          ],
          ask: ['Ten values, each about 2050. What is sum ÷ 410?', ['50', '205', '5'], 0, '20,500 ÷ 410 = 50 per cent.'],
        },
        {
          title: 'A table for the computer',
          board: 'esp32',
          pieces: [sensor('temp', 'D34')],
          code: 'write “second,temperature” in each line',
          how: 'Serial.begin(9600); each second: Serial.print(millis() / 1000); Serial.print(","); Serial.println(celsius(), 1); celsius() is ready on the page.',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.print(millis() / 1000);
  Serial.print(",");
  Serial.println(celsius(), 1);
  delay(1000);
}

${CELSIUS_ESP}`,
          start: `${EMPTY}${CELSIUS_ESP}`,
          typed: ['millis', 'Serial.print', 'Serial.println'],
          play: [{ room: { temp: 24 }, secs: 2.5 }, { room: { temp: 33 }, secs: 2.5 }],
          tests: [['A line each second', 'Press Start and read the Serial Monitor.', ['tempNow:24+said:24']], ['The table follows the room', 'Set the temperature to 33.', ['tempNow:33+said:33']]],
          explore: ['Add a first line with the names: second,temp', 'Copy ten lines into a table program and draw a curve.', 'A third column: the difference from the line before.'],
          learn: [
            ['Commas make columns', 'Such a file is called CSV. Nearly every program in the world can read it: tables, maps, statistics.', 'serial'],
            ['Data without time is worth little', '38.5 degrees: when? where? of what? Always write down what belongs to it.', 'codeVariable'],
          ],
          ask: ['What does the line 12,24.5 tell us?', ['After 12 seconds it was 24.5 degrees', '12 sensors, 24.5 volts', 'Nothing'], 0, 'The first column is the time.'],
        },
        {
          hook: 'Here are 500 numbers from a factory on paper. What do you see? (Nothing.) And now the same as a curve.',
          ideas: [['From number to insight', 'Measure → clean → send → show → decide. A mistake in one step spoils all that follow.'], ['Formats', 'If everybody writes data in the same way, machines and people can work together.']],
          high: ['🔭', 'A picture from eight telescopes', 'The first picture of a black hole was made from data of eight observatories. There was so much that the hard disks were flown by plane, because the internet would have been slower.'],
          asks: [['When is an average a lie?', 'When one very large value hides the rest, like one millionaire in a small village.'], ['How many lines a day come from one line each second?', '86,400.']],
          mistakes: ['sum is not set back to 0.', 'println after each part: the columns stand below each other.'],
          home: 'Write a table for a week: hours of sleep and your mood from 1 to 5. Do you see anything?',
        },
      ],
      [
        'Limits and goals',
        {
          title: 'Coldest and warmest',
          board: 'esp32',
          pieces: [sensor('temp', 'D34'), screen],
          code: 'the screen remembers the lowest and the highest value',
          how: `${SCREEN}float low = 100; float top = -100; In loop: t = celsius(); low = min(low, t); top = max(top, t); Line 1: “Low” and low, line 2: “Top” and top, each with 0 decimals. celsius() is ready.`,
          sketch: `${LCD}
float low = 100;
float top = -100;

void setup() {
${LCD_ON}
}

void loop() {
  float t = celsius();
  low = min(low, t);
  top = max(top, t);
  lcd.setCursor(0, 0);
  lcd.print("Low ");
  lcd.print(low, 0);
  lcd.print(" ");
  lcd.setCursor(0, 1);
  lcd.print("Top ");
  lcd.print(top, 0);
  lcd.print(" ");
  delay(200);
}

${CELSIUS_ESP}`,
          start: `${EMPTY}${CELSIUS_ESP}`,
          typed: ['min', 'max', 'LCD.print', 'LCD.setCursor'],
          play: [{ room: { temp: 25 } }, { room: { temp: 12 } }, { room: { temp: 38 } }, { room: { temp: 25 } }],
          watch: { remembers: (s) => now(s, 'codeRunning', 'lcdWord:low', 'lcdWord:top') && some(s, 'tempNow:', (n) => n >= 20 && n <= 30) && some(s, 'lcdNum:', (n) => n <= 15) && some(s, 'lcdNum:', (n) => n >= 35) },
          tests: [['Low and Top', 'Press Start.', ['lcdWord:low+lcdWord:top']], ['It remembers both ends', 'Cool the room below 15, heat it above 35, then go back to about 25.', ['remembers']]],
          explore: ['A button that forgets both values.', 'Show when the highest value was measured.', 'Why does low start at 100 and not at 0?'],
          learn: [
            ['min and max', 'min(a, b) gives the smaller one, max(a, b) the bigger one. One word takes the place of a whole if.', 'codeCompare'],
            ['Extremes matter', 'Plants do not die of the average. One night of frost is enough. So we remember the ends.', 'heat'],
          ],
          ask: ['low is 18, t is 21. What is min(low, t)?', ['18', '21', '39'], 0, 'The smaller one.'],
        },
        {
          title: 'Set the limit by phone',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34'), motor('D18', 'fan')],
          code: 'the slider chooses the temperature at which the fan starts',
          how: 'Set limit to “slider Limit” ÷ 2 (0 to 50 degrees). If the temperature is more than limit → pin 18 ON, else OFF. Show Heat and Limit. Wait 0.3 seconds.',
          needs: ['var', 'if'],
          loop: [set('limit', slider('Limit'), '÷', 2), when(gt(temp('D34'), 'limit'), [on('D18')], [off('D18')]), show('Heat', temp('D34')), show('Limit', 'limit'), wait(0.3)],
          world: { kind: 'room' },
          play: [{ room: { temp: 30 } }, { phone: { sliders: { Limit: 50 } }, secs: 4 }],
          watch: {
            calm: (s) => now(s, 'codeRunning', 'phoneData') && !now(s, 'spin'),
            cooling: (s) => now(s, 'codeRunning', 'spin') && some(s, 'tempNow:', (t) => some(s, 'phoneNow:limit:', (l) => t >= l)),
            done: (s) => s.flags.includes('cooling') && now(s, 'codeRunning') && !now(s, 'spin'),
          },
          tests: [['Warmer than the limit: it blows', 'Press Start and pull the slider until the limit is below the room temperature.', ['cooling']], ['Cool enough: it stops', 'Wait, or raise the limit.', ['done']]],
          explore: ['It switches on and off too often near the limit. Give it a gap of 2 degrees.', 'A light that shows the limit has been reached.', 'Who may move the slider in a classroom with 40 students?'],
          learn: [
            ['Programs with screws', 'If numbers can be set from outside, nobody has to change the program. One program fits a thousand rooms.', 'codeVariable'],
            ['Show the goal, too', 'A dashboard with value and limit tells you at once: all fine or not.', 'wifi'],
          ],
          ask: ['The slider stands at 60. What is the limit?', ['30 degrees', '60 degrees', '120 degrees'], 0, '60 ÷ 2.'],
        },
        {
          hook: 'Is 38 a good or a bad number? For a bath, for a room, for your body, for a result in maths? A number needs a limit to speak.',
          ideas: [['Value, limit, trend', 'Three things make a dashboard: where am I, where should I be, where am I going?'], ['Settings', 'Everything that could be different elsewhere should be a setting, not a fixed number.']],
          high: ['🏥', 'Many numbers, one look', 'Monitors in hospitals show heartbeat, breathing and oxygen at once, each with its own limits. A tone calls for help before it gets dangerous.'],
          asks: [['What happens if a limit is set much too low?', 'Constant alarm. In the end nobody listens.'], ['How do you find a good limit?', 'Measure normal days first.']],
          mistakes: ['low starts at 0 and stays at 0.', 'The limit is not shown: nobody knows why the fan starts.'],
          home: 'Find five limits in daily life: speed, age, weight, fever … Who has set them?',
        },
      ],
      [
        'What will happen next?',
        {
          title: 'How long was the lamp on?',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'lamp']])],
          code: 'count the seconds only while the lamp is on',
          how: 'If “phone switch Lamp” → pin 18 ON and change seconds by 1. Else → pin 18 OFF. Show Seconds. Wait 1 second.',
          needs: ['var'],
          loop: [when(phoneOn('Lamp'), [on('D18'), add('seconds', 1)], [off('D18')]), show('Seconds', 'seconds'), wait(1)],
          world: { kind: 'room' },
          play: [{ secs: 2 }, { phone: { switches: { Lamp: true } }, secs: 4 }, { phone: { switches: { Lamp: false } }, secs: 2.5 }],
          watch: { paused: (s) => s.flags.includes('phoneNow:seconds:3') && now(s, 'codeRunning') && !now(s, 'phoneSwitchOn') && !now(s, 'lit') && some(s, 'phoneNow:seconds:', (n) => n >= 3) },
          tests: [['Off: 0 seconds', 'Press Start.', ['!lit+phoneNow:seconds:0']], ['On: it counts', 'Switch the lamp on and wait.', ['lit:yellow+phoneNow:seconds:3']], ['Off: the number stays', 'Switch it off.', ['paused']]],
          explore: ['A 10 watt lamp, how much energy in a year with 5 hours a day?', 'Show the cost. What does one unit (kWh) cost with you?', 'Count how often it was switched.'],
          learn: [
            ['Adding up', 'Each second a little bit comes on top. In this way power becomes energy, speed becomes distance, and drops become a full bucket.', 'codeVariable'],
            ['What is measured gets better', 'Families who see their use of electricity often use less, without being told to.', 'smartHome'],
          ],
          ask: ['10 watts for 100 hours. How many units (kWh)?', ['1', '10', '1000'], 0, '1,000 watt-hours are one kWh.'],
        },
        {
          title: 'Rising, falling, steady',
          pieces: [sensor('temp', 'A0'), screen],
          code: 'compare with one second ago and show the trend',
          how: `${SCREEN}Each second: t = celsius(); diff = t - before; before = t; line 1: the value, line 2: “rising” if diff > 1, “falling” if diff < -1, else “steady”. celsius() is ready.`,
          sketch: `${LCD}
float before = 0;

void setup() {
${LCD_ON}
  before = celsius();
}

void loop() {
  float t = celsius();
  float diff = t - before;
  before = t;
  lcd.clear();
  lcd.print(t, 1);
  lcd.setCursor(0, 1);
  if (diff > 1) {
    lcd.print("rising");
  } else if (diff < -1) {
    lcd.print("falling");
  } else {
    lcd.print("steady");
  }
  delay(1000);
}

${CELSIUS}`,
          start: `${EMPTY}${CELSIUS}`,
          typed: ['if', 'else', 'LCD.print', 'LCD.setCursor'],
          play: [{ room: { temp: 20 }, secs: 2.5 }, { room: { temp: 32 }, secs: 2.5 }, { room: { temp: 18 }, secs: 2.5 }],
          tests: [['Nothing changes: steady', 'Press Start and wait.', ['lcdWord:steady']], ['It gets warmer', 'Move the temperature up.', ['lcdWord:rising']], ['It gets colder', 'Move it down.', ['lcdWord:falling']]],
          explore: ['Guess the future: what will it be in 10 seconds if it goes on like this?', 'Compare with 10 seconds ago: a list as a ring helps.', 'Warn when the value is still fine but rising quickly.'],
          learn: [
            ['The direction counts', '30 and rising is something else than 30 and falling. Doctors, pilots and bankers look at the trend first.', 'codeCompare'],
            ['A straight line into the future', 'If it rises 2 degrees a minute, it will be 10 more in five minutes: the simplest forecast. It is often wrong, but useful.', 'sensorNumber'],
          ],
          ask: ['28 degrees now, 3 more every minute. When do we reach 40?', ['In 4 minutes', 'In 12 minutes', 'In 3 minutes'], 0, '12 degrees are missing, 12 ÷ 3 = 4.'],
        },
        {
          hook: 'I let a ball fall. Where will it be in half a second? Why are you so sure? And why can nobody say so easily if it will rain next Sunday?',
          ideas: [['Sum and difference', 'The sum over time tells how much. The difference over time tells how quickly.'], ['Forecast', 'A forecast must be checked later. Otherwise it is only an opinion.']],
          high: ['🌪️', 'Two days of warning', 'Storms over the ocean are found by satellites, and computers work out their path. Warnings days before have saved hundreds of thousands of lives.'],
          asks: [['Why is the trend over one second nervous?', 'Small errors of measurement count a lot. Longer gaps are calmer.'], ['What can a learning computer do better?', 'It finds patterns in old data. But it can only know what was in there.']],
          mistakes: ['before is updated before diff is worked out: always 0.', 'The seconds are counted in the wrong branch.'],
          home: 'Read the electricity meter at home on two evenings. How much was it in 24 hours? Forecast the month.',
        },
      ],
      [
        'Bug hunt and a class dashboard',
        {
          title: '🐞 The curve that never moves',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34')],
          code: 'the phone must follow the room',
          how: 'The temperature is measured only once, in “when started”. Move the block “set heat” into the loop, before “show on phone”.',
          needs: ['var'],
          loop: [set('heat', temp('D34')), show('Heat', 'heat'), wait(0.5)],
          bug: { setup: [set('heat', temp('D34'))], loop: [show('Heat', 'heat'), wait(0.5)] },
          play: [{ room: { temp: 22 }, secs: 2 }, { room: { temp: 36 }, secs: 2 }],
          watch: { follows: (s) => now(s, 'codeRunning', 'hot') && some(s, 'phoneNow:heat:', (n) => n >= 29) },
          tests: [['Numbers come', 'Press Start.', ['phoneData']], ['And they follow the room', 'Heat the room above 30 degrees.', ['follows']]],
          explore: ['How can you notice on a dashboard that the data is old?', 'Send the seconds as well, as a sign of life.', 'Which things really belong into “when started”?'],
          learn: [
            ['Old data looks like good data', 'A flat curve can mean: all calm. Or: the sensor has been dead for a week. Always show how fresh a value is.', 'wifi'],
            ['Once or always?', 'setup is for what happens once: pins, start values. Measuring belongs in the loop.', 'loopFlow'],
          ],
          ask: ['Which sign of life is good for a station?', ['A number that changes all the time, like the seconds', 'A green picture', 'The name of the station'], 0, 'If it stops, you know that something is broken.'],
        },
        {
          title: 'Project: classroom dashboard',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34'), lightSensor('D35'), soundSensor('D32'), leds([['D18', 'red', 'too loud']])],
          code: 'warmth, light and noise on the phone, with a noise light',
          how: 'Set light to “read pin 35” ÷ 41 and noise to “read pin 32” ÷ 41. Show Heat, Light and Noise. If noise is more than 60 → pin 18 ON and alert “Too loud!”, else OFF. Wait 0.5 seconds.',
          needs: ['var', 'if'],
          loop: [
            set('light', read('D35'), '÷', 41),
            set('noise', read('D32'), '÷', 41),
            show('Heat', temp('D34')),
            show('Light', 'light'),
            show('Noise', 'noise'),
            when(gt('noise', 60), [on('D18'), notify('Too loud!')], [off('D18')]),
            wait(0.5),
          ],
          play: [{ room: { sound: 0.1 }, secs: 3 }, { room: { sound: 0.9 }, secs: 2 }, { room: { sound: 0.1 }, secs: 2 }],
          watch: {
            three: (s) => now(s, 'codeRunning') && ['heat', 'light', 'noise'].every((n) => nums(s, `phoneNow:${n}:`).length > 0),
            loud: (s) => now(s, 'codeRunning', 'clap', 'lit:red', 'note:too') && some(s, 'phoneNow:noise:', (n) => n > 60),
            quietAgain: (s) => s.flags.includes('loud') && now(s, 'codeRunning') && !now(s, 'lit') && !now(s, 'clap'),
          },
          tests: [['Three values', 'Press Start and look at the phone.', ['three']], ['Too loud!', 'Make a lot of noise.', ['loud']], ['Quiet again', 'Pst!', ['quietAgain']]],
          explore: ['Light up only if it is loud for more than 3 seconds. One cough is no noise.', 'Compare Monday and Friday.', 'Which fourth value would really help you to learn better?'],
          learn: [
            ['Data for a better room', 'Too warm, too dark, too loud: each of them makes learning harder. Whoever measures can change something.', 'smartHome'],
            ['Measure the room, not the people', 'A noise sensor needs only the loudness. It must not record what is said. Good inventors collect as little as possible.', 'sensorNumber'],
          ],
          ask: ['Why does the dashboard show only loudness and not the voices?', ['Nobody needs the words, and they are private', 'It would be too beautiful', 'The phone is too small'], 0, 'Collect only what the purpose needs.'],
        },
        {
          hook: 'Our classroom gets a dashboard. Which three numbers should it show? And which ones never, although we could measure them?',
          ideas: [['Purpose first', 'What do we want to decide? Only then: what do we measure?'], ['Fresh, complete, honest', 'Time of the last value, gaps visible, no tricks with the scale.']],
          high: ['🌍', 'Breathing with the planet', 'On a mountain in Hawaii the CO₂ of the air has been measured since 1958. This one curve has changed how the world thinks about the climate.'],
          asks: [['How can a curve lie?', 'If the axis does not begin at 0, small changes look huge.'], ['Who should see the class dashboard?', 'Talk about it: class, teachers, parents?']],
          mistakes: ['Two of the three values have the same name.', 'The alert comes every few seconds and gets on everyone’s nerves.'],
          home: 'Design your dashboard on paper: at most five numbers. What would you decide with each of them?',
        },
      ],
    ],
  },
  {
    title: 'Smart farm and city',
    emoji: '🌾',
    weeks: [
      [
        'Water from afar',
        {
          title: 'Water the field by phone',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('soil', 'D34'), pump('D18')],
          code: 'hold Water: the pump runs. The phone shows the soil',
          how: 'If “phone button Water is held” → pin 18 ON, else OFF. Set soil to “read pin 34” ÷ 41 and show Soil. Wait 0.2 seconds.',
          needs: ['var'],
          loop: [when(phoneHeld('Water'), [on('D18')], [off('D18')]), set('soil', read('D34'), '÷', 41), show('Soil', 'soil'), wait(0.2)],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.2 } }, { phone: { holds: { Water: true } }, secs: 2.5 }, { phone: { holds: { Water: false } } }],
          watch: { watered: (s) => s.flags.includes('pumping') && now(s, 'codeRunning') && !now(s, 'pumping') && some(s, 'phoneNow:soil:', (n) => n >= 50) },
          tests: [['Dry, and the pump rests', 'Press Start with dry soil (the number is small).', ['dry+!pumping+phoneData']], ['Hold: water!', 'Hold the Water button.', ['phoneHold:Water+pumping']], ['Enough', 'Let go when the soil is above 50.', ['watered']]],
          explore: ['An alert “I am thirsty!” below 30.', 'Stop by itself at 80, even if you still hold the button.', 'What does it cost to walk to the field three times a day? What does the board cost?'],
          learn: [
            ['Hands far away', 'You press in town, the pump runs in the village. The number shows you that it has really worked.', 'wifi'],
            ['The relay', 'The small pin cannot drive the pump. It only moves a switch, and that one switches the big current.', 'relay'],
          ],
          ask: ['Why do we show the soil on the phone as well?', ['To see that the watering works', 'Because it looks nice', 'So that the pump is quicker'], 0, 'A command without an answer is only a hope.'],
        },
        {
          title: 'The field looks after itself',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('soil', 'D34'), pump('D18')],
          code: 'switch Auto: below 40 the pump runs, otherwise it rests',
          how: 'Set soil to “read pin 34” ÷ 41. If “phone switch Auto” → inside: if soil is less than 40 → pin 18 ON, else OFF. Else → pin 18 OFF. Show Soil, wait 0.2 seconds.',
          needs: ['var', 'if'],
          loop: [set('soil', read('D34'), '÷', 41), when(phoneOn('Auto'), [when(lt('soil', 40), [on('D18')], [off('D18')])], [off('D18')]), show('Soil', 'soil'), wait(0.2)],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.15 } }, { phone: { switches: { Auto: true } }, secs: 4 }],
          watch: { enough: (s) => s.flags.includes('pumping') && now(s, 'codeRunning', 'phoneSwitchOn') && !now(s, 'pumping') && !now(s, 'dry') },
          tests: [['Auto off: nothing happens', 'Press Start with dry soil.', ['dry+!phoneSwitchOn+!pumping']], ['Auto on: it waters', 'Switch on Auto.', ['phoneSwitchOn+pumping']], ['It stops by itself', 'Wait.', ['enough']]],
          explore: ['On below 35, off above 60: why is this kinder to the pump?', 'Water only at night. Why does this save water?', 'The sensor falls out of the soil. What happens? How do you protect the field?'],
          learn: [
            ['A closed loop', 'Dry → pump → wet → stop. The field reports, the program decides, the pump acts, and the field reports again.', 'loopFlow'],
            ['Drop by drop', 'Farming uses about 70 per cent of all the fresh water that people take. Every sensor that avoids one unnecessary watering helps.', 'water'],
          ],
          ask: ['The sensor lies in the air and reports 0. What does Auto do?', ['It pumps without end', 'It stops', 'It calls for help'], 0, 'A good program also limits the time of the pump.'],
        },
        {
          hook: 'Who decides when a field gets water: the calendar, the clock, the farmer’s eye or the soil? Which one is right most often?',
          ideas: [['By hand, then automatic', 'First build the remote control and watch. Only then let the machine decide.'], ['Guard the automatic', 'Longest time, impossible values, off switch: three belts for every automatic system.']],
          high: ['🛰️', 'Fields seen from space', 'Satellites see in infrared how healthy plants are. Farmers can water or fertilise exactly where it is needed, to the metre.'],
          asks: [['How can you protect against a broken sensor?', 'Two sensors, a time limit, and an alert.'], ['Does a small farmer need all this?', 'Discuss price, use, repair, and sharing in the village.']],
          mistakes: ['Auto off leaves the pump as it was.', '< and > are mixed up: it waters wet soil.'],
          home: 'Ask a farmer or gardener how they know when to water. Which sensor is nearest to that?',
        },
      ],
      [
        'Greenhouse and fields',
        {
          title: 'The window opens itself',
          board: 'esp32',
          pieces: [dht('D4'), servo('D18', 'the window')],
          code: 'too warm OR too damp → open the window',
          how: '#include <DHT.h>, DHT dht(4, DHT11); #include <Servo.h>, Servo window; dht.begin(); window.attach(18); if (dht.readTemperature() > 30 || dht.readHumidity() > 80) write(90), else write(0). delay(1000).',
          sketch: `#include <DHT.h>
#include <Servo.h>
DHT dht(4, DHT11);
Servo window;

void setup() {
  dht.begin();
  window.attach(18);
}

void loop() {
  if (dht.readTemperature() > 30 || dht.readHumidity() > 80) {
    window.write(90);
  } else {
    window.write(0);
  }
  delay(1000);
}
`,
          typed: ['||', 'if', 'DHT.readTemperature', 'DHT.readHumidity', 'Servo.write'],
          world: { kind: 'greenhouse' },
          play: [{ room: { temp: 24, humidity: 50 }, secs: 2.5 }, { room: { temp: 36 }, secs: 2.5 }, { room: { temp: 24, humidity: 90 }, secs: 2.5 }],
          tests: [['Pleasant: closed', 'Press Start at about 24 degrees and 50 %.', ['cool+!humid+servo:0']], ['Too warm: open', 'Heat it above 30.', ['hot+!humid+servo:90']], ['Too damp: open as well', 'Cool it to 24 and make it very damp.', ['cool+humid+servo:90']]],
          explore: ['Open a little or wide: map the warmth to the angle.', 'It is raining in! Add the rain sensor. Which rule is stronger?', 'Why is very damp air dangerous for tomatoes?'],
          learn: [
            ['|| one is enough', 'Too warm or too damp: each reason alone opens the window. With && both would have to come together.', 'orGate'],
            ['A trap for warmth', 'Sunlight gets in through the glass, the warm air does not get out. In summer a closed greenhouse can reach 50 degrees.', 'heat'],
          ],
          ask: ['24 degrees, 85 % damp. What does the window do?', ['It opens', 'It stays closed', 'It opens halfway'], 0, 'One of the two reasons is enough.'],
        },
        {
          title: 'Fire in the field!',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('flame', 'D4'), pump('D18'), buzzer('D19')],
          code: 'fire → pump, siren and an alert on the phone',
          how: 'If pin 4 is HIGH → pin 18 ON, tone 1500 on pin 19, alert “Fire in the field!”. Else → pin 18 OFF and stop the tone.',
          loop: [when(high('D4'), [on('D18'), tone('D19', 1500), notify('Fire in the field!')], [off('D18'), hush('D19')])],
          world: { kind: 'farm' },
          play: [{}, { room: { flame: 1 } }, { room: { flame: 0 } }],
          watch: { alarm: (s) => now(s, 'codeRunning', 'fire', 'pumping', 'tone:1500', 'note:fire') },
          tests: [['All calm', 'Press Start.', ['!fire+!pumping+!sound']], ['Fire: all three', 'Light a fire.', ['alarm']], ['Put out', 'Put it out.', ['!fire+!pumping+!sound+@pumping']]],
          explore: ['A button on the phone for a test alarm.', 'The sun can fool the flame sensor. How can a second sensor help?', 'Who should get the alert first: farmer, neighbour or fire brigade?'],
          learn: [
            ['Act and call', 'First do what helps at once (water), then tell people. Not the other way round.', 'codeIf'],
            ['Minutes count', 'A small fire can be put out with a bucket. Ten minutes later it needs the fire brigade.', 'buzzer'],
          ],
          ask: ['Why is the siren useful although there is an alert?', ['People nearby hear it at once', 'It makes the pump stronger', 'It saves water'], 0, 'Not everybody looks at the phone.'],
        },
        {
          hook: 'You are a tomato. Tell us about your perfect day: light, warmth, water, air. What annoys you most?',
          ideas: [['AND and OR', 'Alarm: often OR, one sign is enough. Starting a machine: often AND, everything must be right.'], ['False alarm and missed alarm', 'You can never have neither. Which one is worse here?']],
          high: ['🥬', 'Salad on the 10th floor', 'In vertical farms vegetables grow in shelves under pink light, without soil and with very little water, in the middle of the city.'],
          asks: [['Window: || or &&, and why?', '||, because each problem alone already harms.'], ['What is the weak point of our fire alarm?', 'Power and network may fail just when it burns.']],
          mistakes: ['The DHT is asked too often.', 'In the else branch the tone is forgotten.'],
          home: 'Build a mini greenhouse from a bottle. Measure inside and outside at noon.',
        },
      ],
      [
        'The thinking city',
        {
          title: 'Street lamp with manners',
          pieces: [lightSensor('A0'), sensor('pir', 'D2'), leds([['D9', 'yellow', 'street lamp']])],
          code: 'day: off. Night: weak. Somebody comes: bright',
          how: 'int light = analogRead(A0); if (light > 500) analogWrite(9, 0); else if (digitalRead(2) == HIGH) analogWrite(9, 255); else analogWrite(9, 70); delay(50).',
          sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(9, OUTPUT);
}

void loop() {
  int light = analogRead(A0);
  if (light > 500) {
    analogWrite(9, 0);
  } else if (digitalRead(2) == HIGH) {
    analogWrite(9, 255);
  } else {
    analogWrite(9, 70);
  }
  delay(50);
}
`,
          typed: ['analogRead', 'analogWrite', 'if', 'else'],
          world: { kind: 'street' },
          play: [{ light: 1 }, { light: 0.05 }, { room: { motion: true } }, { room: { motion: false } }],
          tests: [['Day: off', 'Press Start in bright light.', ['bright+!lit']], ['Night, nobody there: weak', 'Make it dark.', ['dark+!motion+veryDim']], ['Somebody comes: bright', 'Let somebody walk by.', ['dark+motion+glowing']]],
          explore: ['Stay bright for 5 seconds after the person has gone.', 'Tell the next lamp: somebody is coming! How?', 'How much energy is saved if 70 of 255 are used most of the night?'],
          learn: [
            ['Three states, two questions', 'First: is it dark? Then: is somebody there? So only one answer is left each time.', 'codeIf'],
            ['Too much light', 'Light at night confuses birds, insects and turtles, and hides the stars. Weak light where nobody walks helps everybody.', 'ldrSun'],
          ],
          ask: ['It is day and somebody walks by. What does the lamp do?', ['It stays off', 'It shines brightly', 'It shines weakly'], 0, 'The first question has already decided.'],
        },
        {
          title: 'How many places are free?',
          pieces: [sensor('irsensor', 'D2', 'entry sensor'), buttons([['D3', 'a car leaves']]), leds([['D13', 'red', 'full']]), screen],
          code: 'count down from 3; at 0 show “Full” and red',
          how: `${SCREEN}int places = 3; A new car (edge on pin 2) and places > 0 → places--. Button edge and places < 3 → places++. Show “Free” and places, or “Full   ” if it is 0. Red LED = places == 0.`,
          sketch: `${LCD}
int places = 3;
int carBefore = 0;
int buttonBefore = HIGH;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  int car = digitalRead(2);
  if (car == 1 && carBefore == 0 && places > 0) {
    places--;
  }
  carBefore = car;
  int button = digitalRead(3);
  if (button == LOW && buttonBefore == HIGH && places < 3) {
    places++;
  }
  buttonBefore = button;
  lcd.setCursor(0, 0);
  if (places == 0) {
    lcd.print("Full   ");
  } else {
    lcd.print("Free ");
    lcd.print(places);
    lcd.print(" ");
  }
  digitalWrite(13, places == 0);
  delay(30);
}
`,
          typed: ['if', '&&', 'digitalRead', 'LCD.print'],
          words: { irsensor: { title: '🚗 At the entry', on: '🚗 A car drives in', off: '✅ It has passed' } },
          play: [{}, ...[1, 2, 3].flatMap(() => [{ room: { obstacle: true }, secs: 0.5 }, { room: { obstacle: false }, secs: 0.5 }]), { press: 'D3', secs: 0.3 }, { press: null }],
          tests: [['Three places', 'Press Start.', ['lcdWord:free+lcdNum:3+!lit']], ['Full!', 'Let three cars drive in.', ['lcdWord:full+lit:red']], ['One leaves', 'Press the button.', ['lcdWord:free+lcdNum:1+!lit+@lit:red']]],
          explore: ['A barrier (servo) that stays closed when it is full.', 'A car turns round in the entry. Now the number is wrong. What do you do?', 'Which places should always stay free?'],
          learn: [
            ['Looking for a place', 'In city centres a good part of the traffic is people looking for a parking place. A sign at the entry saves fuel and nerves.', 'lcd'],
            ['Fences for numbers', 'places > 0 and places < 3 keep the number in the possible range, even if a sensor makes a mistake.', 'codeCompare'],
          ],
          ask: ['Why do we ask places > 0 before places--?', ['So that there is never a number below 0', 'So that it is quicker', 'Because of the screen'], 0, '“Free −1” would be nonsense.'],
        },
        {
          hook: 'You are mayor for one day. The city has money for 100 sensors. Where do you put them, and what for?',
          ideas: [['Data for decisions', 'Where is it dark, loud, full, dangerous? First measure, then build.'], ['Freedom', 'A city that measures everything also watches everybody. Where is the border?']],
          high: ['🚦', 'Green for the ambulance', 'In some cities traffic lights notice ambulances and buses and give them green. Seconds are saved at every crossing.'],
          asks: [['What does the counting system do after a power cut?', 'It starts with 3 although cars are inside. Store the number, or count new.'], ['Which data must a city not collect?', 'There is no single right answer. Collect reasons.']],
          mistakes: ['The order of the questions at the lamp is wrong.', 'The old word “Full” stays on the screen: spaces are missing.'],
          home: 'Walk your way to school with open eyes. Note three places where a sensor would help.',
        },
      ],
      [
        'Bug hunt and a smart village',
        {
          title: '🐞 The thirsty field',
          board: 'esp32',
          pieces: [sensor('soil', 'D34'), pump('D18')],
          code: 'below 40 per cent the pump must run',
          how: 'This is an ESP32: analogRead gives 0 to 4095, not 0 to 1023. Write raw * 100L / 4095.',
          sketch: `void setup() {
  pinMode(18, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(34);
  int soil = raw * 100L / 4095;
  Serial.println(soil);
  digitalWrite(18, soil < 40);
  delay(200);
}
`,
          start: `// 🐞 The soil is dry as dust, but the pump does not run!
// (The program worked well on the old Arduino Uno.)
void setup() {
  pinMode(18, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(34);
  int soil = raw * 100L / 1023;
  Serial.println(soil);
  digitalWrite(18, soil < 40);
  delay(200);
}
`,
          typed: ['analogRead', 'digitalWrite', 'Serial.println'],
          world: { kind: 'farm' },
          play: [{ room: { moisture: 0.2 }, secs: 3 }],
          watch: { wetEnough: (s) => s.flags.includes('dryPump') && now(s, 'codeRunning') && !now(s, 'dry') && !now(s, 'pumping'), dryPump: (s) => now(s, 'codeRunning', 'dry', 'pumping') },
          tests: [['Dry: the pump runs', 'Press Start with dry soil and read the number in the Serial Monitor.', ['dryPump']], ['Wet enough: it stops', 'Wait.', ['wetEnough']]],
          explore: ['Which number did the buggy program print? What should have made you suspicious?', 'const int FULL = 4095; at the top: why is this better?', 'Search your older programs for numbers that fit only one board.'],
          learn: [
            ['An old program on a new board', 'It compiles, it runs, and it is wrong. Such bugs are the meanest, because there is no error message.', 'sensorNumber'],
            ['In 1996 a rocket was lost this way', 'Ariane 5 took over a program part from its smaller sister. A number became too big for its box, and the rocket broke apart after 37 seconds.', 'codeTypes'],
          ],
          ask: ['The program says the soil has 160 per cent. What does that tell you?', ['The calculation must be wrong', 'It is very wet', 'The pump is broken'], 0, 'Impossible values are the best clue.'],
        },
        {
          title: 'Project: the smart village',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('soil', 'D34'), lightSensor('D35'), pump('D18'), leds([['D19', 'yellow', 'street lamp']])],
          code: 'field and street look after themselves, the phone shows both',
          how: 'Set soil to “read pin 34” ÷ 41 and light to “read pin 35” ÷ 41. soil less than 40 → pin 18 ON, else OFF. light less than 50 → pin 19 ON, else OFF. Show Soil and Light, wait 0.2 seconds.',
          needs: ['var', 'if'],
          loop: [
            set('soil', read('D34'), '÷', 41),
            set('light', read('D35'), '÷', 41),
            when(lt('soil', 40), [on('D18')], [off('D18')]),
            when(lt('light', 50), [on('D19')], [off('D19')]),
            show('Soil', 'soil'),
            show('Light', 'light'),
            wait(0.2),
          ],
          world: { kind: 'farm' },
          play: [{ light: 1, room: { moisture: 0.6 } }, { room: { moisture: 0.15 }, secs: 3 }, { light: 0.05 }],
          watch: {
            both: (s) => now(s, 'codeRunning') && nums(s, 'phoneNow:soil:').length > 0 && nums(s, 'phoneNow:light:').length > 0,
            soilCare: (s) => now(s, 'codeRunning', 'pumping') && !now(s, 'lit'),
          },
          tests: [['Two values on the phone', 'Press Start.', ['both']], ['A dry field gets water', 'Make the soil dry, by day.', ['soilCare']], ['Night: the lamp goes on', 'Make it dark.', ['dark+lit:yellow']]],
          explore: ['Add your own third service: water tank, school bell, bus stop …', 'A switch “Holiday” for everything.', 'Explain your village to your grandparents in two minutes.'],
          learn: [
            ['Everything from one board?', 'If the board dies, light and water both fail. Big systems are split into parts that can live alone.', 'smartHome'],
            ['People first', 'Technology is only smart if the village needs it. Ask first what really annoys people every day.', 'wifi'],
          ],
          ask: ['Why does a real city not let one single computer control everything?', ['One fault would stop everything', 'It would be too cheap', 'Computers do not like cities'], 0, 'Split the risk.'],
        },
        {
          hook: 'A village has 100 families, little water and a lot of sun. You have one year and little money. What do you do first?',
          ideas: [['Test impossible values', 'More than 100 %? Below 0? Too quick? The program itself can check that and raise the alarm.'], ['Systems', 'Water, power, light and people hang together. Who changes one thing changes others too.']],
          high: ['☀️', 'Pumps that run on sunshine', 'In many dry regions solar pumps bring water to the fields without diesel or cables. The sun shines most just when the plants are thirsty.'],
          asks: [['Which part would you give a back-up?', 'Water and safety first.'], ['Who repairs it in five years?', 'Think about it before you build: spare parts, instructions, people.']],
          mistakes: ['Numbers of the Uno on the ESP32.', 'An else is missing: the lamp burns all day.'],
          home: 'Talk with somebody over 60: which invention has changed their village or town the most?',
        },
      ],
    ],
  },
  {
    title: 'Robots by Bluetooth',
    emoji: '🦾',
    weeks: [
      [
        'Thumb and wheels',
        {
          title: 'Go, as long as I hold',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: wheels,
          code: 'hold Go: both wheels turn. Let go: stop',
          how: 'If “phone button Go is held” → pins 25 and 26 ON. Else → both OFF.',
          loop: [when(phoneHeld('Go'), go, stop)],
          play: [{}, { phone: { holds: { Go: true } } }, { phone: { holds: { Go: false } } }],
          tests: [['It stands', 'Press Start.', ['!phoneHold:Go+!spin']], ['Go!', 'Hold Go on the phone.', ['phoneHold:Go+spinCount:2']], ['Stop', 'Let go.', ['!phoneHold:Go+!spin+@spin']]],
          explore: ['Why hold and not a switch? Try it with a switch.', 'Start gently: first 150, then 255.', 'How far does Bluetooth reach in your school? Guess, then look it up.'],
          learn: [
            ['Bluetooth: straight to the robot', 'No router, no internet: the phone talks directly to the robot, up to about ten metres.', 'wifi'],
            ['The name comes from a king', 'Harald Bluetooth united Denmark and Norway about 1,000 years ago. Bluetooth unites devices. Its sign is made of his initials in runes.', 'robot'],
          ],
          ask: ['You want to steer a robot on a field without Wi-Fi. What do you take?', ['Bluetooth', 'A longer cable to the router', 'Nothing works there'], 0, 'It needs no network.'],
        },
        {
          title: 'Left, right, go',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: wheels,
          code: 'three buttons, and stop if none is held',
          how: 'If Go is held → both ON. Else: if Left is held → only the right wheel (26) ON. Else: if Right is held → only the left wheel (25) ON. Else → both OFF.',
          loop: [when(phoneHeld('Go'), go, [when(phoneHeld('Left'), left, [when(phoneHeld('Right'), right, stop)])])],
          play: [{}, { phone: { holds: { Go: true } } }, { phone: { holds: { Go: false, Left: true } } }, { phone: { holds: { Left: false, Right: true } } }, { phone: { holds: { Right: false } } }],
          tests: [['Go: two wheels', 'Press Start and hold Go.', ['phoneHold:Go+spinCount:2']], ['Curves: one wheel', 'Hold Left, then Right.', ['phoneHold:Left+spinCount:1', 'phoneHold:Right+spinCount:1']], ['Nothing held: stop', 'Let go of everything.', ['!phoneHold:Go+!phoneHold:Left+!phoneHold:Right+!spin+@spin']]],
          explore: ['Who drives a figure of eight?', 'Left and Go together: a wide curve. Which order of questions do you need?', 'Build a course and measure times.'],
          learn: [
            ['Exactly one answer', 'The chain of if and else has one winner at a time. The wheels never get two orders at once.', 'codeIf'],
            ['Think from the robot', 'If it drives towards you, its left is your right. Pilots of drones must learn this too.', 'robot'],
          ],
          ask: ['Which wheel turns for a left curve?', ['The right one', 'The left one', 'Neither'], 0, 'The right wheel pushes the robot round to the left.'],
        },
        {
          hook: 'Who wants to be a robot? Who steers with three calls? The robot walks only as long as it hears the word. What happens when the driver sneezes?',
          ideas: [['Hold to run', 'Letting go is the safest stop. No extra button is needed.'], ['Wi-Fi or Bluetooth', 'Far and many: Wi-Fi. Near, direct and saving power: Bluetooth.']],
          high: ['💣', 'Robots for dangerous places', 'Robots steered from afar look at suspicious bags, work in damaged power plants and search under water. The person stays safe.'],
          asks: [['What if two phones want to steer the same robot?', 'Pairing: one robot, one driver at a time.'], ['What should the robot do if the connection is lost?', 'Stop at once.']],
          mistakes: ['Three separate ifs: the last one always wins and stops the robot.', 'The wheels are swapped: left is right.'],
          home: 'Steer a blindfolded person safely through a room. Which commands did you really need?',
        },
      ],
      [
        'Speed and eyes',
        {
          title: 'Racing car or snail',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: wheels,
          code: 'the slider sets the speed, Go drives',
          how: 'Set power to “slider Speed” × 2.5. If Go is held → set pins 25 and 26 to power, else → set both to 0.',
          needs: ['var'],
          loop: [set('power', slider('Speed'), '×', 2.5), when(phoneHeld('Go'), [pwm('D25', 'power'), pwm('D26', 'power')], [pwm('D25', 0), pwm('D26', 0)])],
          play: [{ phone: { sliders: { Speed: 100 } } }, { phone: { holds: { Go: true } } }, { phone: { holds: { Go: false }, sliders: { Speed: 45 } } }, { phone: { holds: { Go: true } } }, { phone: { holds: { Go: false } } }],
          watch: {
            racing: (s) => now(s, 'codeRunning', 'spinCount:2') && some(s, 'speed:', (n) => n >= 8),
            snail: (s) => now(s, 'codeRunning', 'spinCount:2') && some(s, 'speed:', (n) => n <= 6),
          },
          tests: [['Full speed', 'Press Start, pull the slider far up and hold Go.', ['racing']], ['Slowly', 'Pull it to a little below the middle and hold Go.', ['snail']], ['Stop', 'Let go.', ['!phoneHold:Go+!spin+@spin']]],
          explore: ['One wheel is always a bit stronger. A second slider “Trim” helps.', 'A turbo button for two seconds.', 'How long is the braking way at half and at full speed?'],
          learn: [
            ['Double speed, four times the way', 'A car twice as fast needs about four times the way to brake. So a little slower is much safer.', 'motor'],
            ['Small power, no movement', 'Below a certain value the motor cannot beat friction. Find this value and start the slider there.', 'pwmSlider'],
          ],
          ask: ['At speed 1 the braking way is 10 cm. How long is it at speed 2?', ['About 40 cm', '20 cm', '10 cm'], 0, 'Double speed, four times the way.'],
        },
        {
          title: 'It brakes for you',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [distance('D5', 'D18'), ...wheels],
          code: 'Go works only if there are more than 20 cm in front',
          how: 'Set cm to the distance (TRIG 5, ECHO 18). Show Distance. If cm is less than 20 → both wheels OFF. Else: if Go is held → both ON, else OFF.',
          needs: ['var', 'if'],
          loop: [set('cm', cm), show('Distance', 'cm'), when(lt('cm', 20), stop, [when(phoneHeld('Go'), go, stop)]), wait(0.05)],
          play: [{ room: { distance: 100 } }, { phone: { holds: { Go: true } } }, { room: { distance: 10 } }, { phone: { holds: { Go: false } }, room: { distance: 100 } }],
          watch: { saved: (s) => s.flags.includes('spinCount:2') && now(s, 'codeRunning', 'close') && !now(s, 'spin') },
          tests: [['Free way: it drives', 'Press Start with nothing in front. Hold Go.', ['phoneHold:Go+far+spinCount:2']], ['A wall: it refuses', 'Put a wall at 10 cm and hold Go again.', ['saved']], ['The phone shows the distance', 'Look at the curve.', ['phoneData5']]],
          explore: ['It may turn away from the wall, only not drive forward.', 'Slower between 50 and 20 cm.', 'When must a person be able to overrule the machine?'],
          learn: [
            ['A helper, not a boss', 'You steer, the robot watches over you. In cars such helpers are called assistance systems.', 'game:distance'],
            ['The most important question first', 'Before every order the program asks: is it dangerous? This if stands outside all the others.', 'codeIf'],
          ],
          ask: ['Go is held and the wall is 15 cm away. What does the robot do?', ['It stands', 'It drives', 'It turns'], 0, 'Safety comes before the order.'],
        },
        {
          hook: 'An emergency brake in the car: it brakes although the driver steps on the gas. Would you want it? And if it brakes by mistake?',
          ideas: [['Levels of autonomy', 'Remote → helper → partly by itself → completely alone. Where is our robot today?'], ['Physics is the limit', 'No program can brake faster than the tyres allow.']],
          high: ['🚁', 'Helicopter on Mars', 'A radio signal to Mars takes many minutes. So the little helicopter Ingenuity had to fly all by itself. Planned were 5 flights, it made 72.'],
          asks: [['Why does the distance to Mars make remote control impossible?', 'The picture arrives minutes late, and the order takes the same time again.'], ['Who is responsible when the helper fails?', 'Driver, maker, programmer? A good debate.']],
          mistakes: ['The safety question stands inside the Go branch after the order.', 'The sensor looks over a low wall.'],
          home: 'Measure the braking way of your bicycle: slowly and fast. (A safe place, with a helmet!)',
        },
      ],
      [
        'By itself and by hand',
        {
          title: 'Switch to autopilot',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [distance('D5', 'D18'), ...wheels],
          code: 'Auto on: it drives and turns at walls. Auto off: Go drives',
          how: 'Set cm to the distance. If “switch Auto” → inside: if cm is less than 25 → only the left wheel (turn), else both. Else: Go held → both, else stop. Wait 0.05 seconds.',
          needs: ['var', 'if'],
          loop: [set('cm', cm), when(phoneOn('Auto'), [when(lt('cm', 25), right, go)], [when(phoneHeld('Go'), go, stop)]), wait(0.05)],
          play: [{ room: { distance: 100 } }, { phone: { holds: { Go: true } } }, { phone: { holds: { Go: false } } }, { phone: { switches: { Auto: true } } }, { room: { distance: 10 } }, { room: { distance: 100 } }, { phone: { switches: { Auto: false } } }],
          tests: [['By hand', 'Press Start with Auto off. Hold Go.', ['!phoneSwitchOn+phoneHold:Go+spinCount:2']], ['Autopilot: free way', 'Let go and switch on Auto.', ['phoneSwitchOn+!phoneHold:Go+far+spinCount:2']], ['Autopilot: a wall', 'Put a wall in front: it turns.', ['phoneSwitchOn+close+spinCount:1']], ['Auto off: it stands', 'Switch Auto off.', ['!phoneSwitchOn+!phoneHold:Go+!spin+@phoneSwitchOn']]],
          explore: ['If you press Go, the autopilot should give up at once.', 'Drive backwards a bit before you turn. What hardware do you need?', 'Let it run for five minutes. Where does it get stuck?'],
          learn: [
            ['Who is driving?', 'It must always be clear: you or the machine. Accidents happen when each believes that the other is paying attention.', 'codeIf'],
            ['Autopilots are old', 'The first one held an aeroplane straight in 1914. The inventor’s son raised both hands to show it to the crowd.', 'robot'],
          ],
          ask: ['What must an autopilot always have?', ['A quick way for the person to take over', 'A loud voice', 'A screen in colour'], 0, 'The person has the last word.'],
        },
        {
          title: 'Arm and hand',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [servo('D18', 'the arm'), leds([['D19', 'green', 'hand closed']])],
          code: 'a slider moves the arm, a switch closes the hand',
          how: 'Set angle to “slider Arm” × 1.8 and turn the servo on pin 18 to angle. If “switch Hand” → pin 19 ON (the magnet hand holds), else OFF.',
          needs: ['var', 'if'],
          loop: [set('angle', slider('Arm'), '×', 1.8), turn('D18', 'angle'), when(phoneOn('Hand'), [on('D19')], [off('D19')])],
          world: { kind: 'factory' },
          play: [{ phone: { sliders: { Arm: 5 } } }, { phone: { switches: { Hand: true } } }, { phone: { sliders: { Arm: 95 } } }, { phone: { switches: { Hand: false } } }],
          watch: {
            grab: (s) => now(s, 'codeRunning', 'lit:green') && some(s, 'servo:', (n) => n <= 20),
            carry: (s) => s.flags.includes('grab') && now(s, 'codeRunning', 'lit:green') && some(s, 'servo:', (n) => n >= 160),
            drop: (s) => s.flags.includes('carry') && now(s, 'codeRunning') && !now(s, 'lit') && some(s, 'servo:', (n) => n >= 160),
          },
          tests: [['Take it on the left', 'Press Start. Arm far to the left, then switch Hand on.', ['grab']], ['Carry it to the right', 'Keep the hand closed and pull the arm to the right.', ['carry']], ['Let go', 'Switch Hand off.', ['drop']]],
          explore: ['One button “Bring!” that does all three steps.', 'Stack five boxes: who is the quickest without an accident?', 'A real hand has how many joints? Count yours.'],
          learn: [
            ['Take, carry, put down', 'Three steps, and the order is everything. Nearly all work of robots in factories is made of them.', 'servo'],
            ['The hand is the difficult part', 'A robot beats everybody at chess, but folding a T-shirt is hard for it. Feeling and dexterity are our strengths.', 'robot'],
          ],
          ask: ['In which order do you bring a box from left to right?', ['Left, close, right, open', 'Close, left, open, right', 'Right, open, left, close'], 0, 'Only close when you are there.'],
        },
        {
          hook: 'Tie your shoes with one hand. Now with thick gloves. Now tell me: what does your brain do here without asking you?',
          ideas: [['Modes', 'One machine, several modes. The mode must always be visible.'], ['Sequences', 'Take, carry, put down: write the steps, then the conditions for going on.']],
          high: ['🩺', 'Operating with steady hands', 'With robot arms surgeons work through cuts of one centimetre. The robot filters out trembling. The doctor decides every move.'],
          asks: [['How does a pilot know that the autopilot is off?', 'Light, text and a loud tone. Always more than one signal.'], ['What can a robot arm do better than you?', 'The same thing, exactly, ten thousand times.']],
          mistakes: ['Both modes write to the wheels in the same round.', 'The hand opens before the arm has arrived.'],
          home: 'Film yourself taking a glass. How many movements do you count?',
        },
      ],
      [
        'Bug hunt and my robot',
        {
          title: '🐞 The robot that loves walls',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [distance('D5', 'D18'), ...wheels],
          code: 'drive if the way is free, stop at walls',
          how: 'The comparison is the wrong way round. It should be: if the distance is less than 20 → stop, else → drive.',
          needs: ['if'],
          loop: [when(phoneOn('Auto'), [when(lt(cm, 20), stop, go)], stop), wait(0.05)],
          bug: { loop: [when(phoneOn('Auto'), [when(gt(cm, 20), stop, go)], stop), wait(0.05)] },
          play: [{ room: { distance: 100 } }, { phone: { switches: { Auto: true } } }, { room: { distance: 10 } }],
          tests: [['Free way: it drives', 'Press Start, a free way, and switch on Auto.', ['phoneSwitchOn+far+spinCount:2']], ['A wall: it stops', 'Put a wall at 10 cm.', ['phoneSwitchOn+close+!spin']]],
          explore: ['There are two ways to repair it. Find both.', 'What does the robot do if the sensor falls off and always says 0?', 'Write a test plan with three lines: what I do, what must happen, what happened.'],
          learn: [
            ['Read it aloud', '“If the distance is more than 20, stop.” Whoever reads that aloud hears the mistake at once.', 'codeCompare'],
            ['First on blocks', 'Test a robot with its wheels in the air first. Then a bug costs no teeth.', 'robot'],
          ],
          ask: ['Where do you first test new driving code?', ['With the wheels in the air', 'On the table edge', 'In the traffic'], 0, 'So nothing can fall or crash.'],
        },
        {
          title: 'Project: my Bluetooth robot',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [distance('D5', 'D18'), ...wheels, buzzer('D19'), leds([['D23', 'yellow', 'head light']])],
          code: 'drive, curves, horn, light and an emergency brake',
          how: 'Switch Light → pin 23. Horn held → tone 600 on pin 19, else stop the tone. Then: distance less than 15 → stop; else Go → both, Left → only 26, Right → only 25, nothing → stop.',
          needs: ['if'],
          loop: [
            when(phoneOn('Light'), [on('D23')], [off('D23')]),
            when(phoneHeld('Horn'), [tone('D19', 600)], [hush('D19')]),
            when(lt(cm, 15), stop, [when(phoneHeld('Go'), go, [when(phoneHeld('Left'), left, [when(phoneHeld('Right'), right, stop)])])]),
          ],
          play: [{ room: { distance: 100 } }, { phone: { switches: { Light: true } } }, { phone: { holds: { Horn: true } } }, { phone: { holds: { Horn: false, Go: true } } }, { phone: { holds: { Go: false, Left: true } } }, { phone: { holds: { Left: false, Go: true } }, room: { distance: 8 } }],
          watch: { braked: (s) => s.flags.includes('spinCount:2') && now(s, 'codeRunning', 'close') && !now(s, 'spin') },
          tests: [['Light and horn', 'Press Start. Switch on Light, hold Horn.', ['lit:yellow', 'phoneHold:Horn+tone:600']], ['Drive and turn', 'Hold Go, then Left.', ['phoneHold:Go+spinCount:2', 'phoneHold:Left+spinCount:1']], ['Emergency brake', 'Put a wall at 8 cm and hold Go.', ['braked']]],
          explore: ['Give it a job: carry chalk, water plants, greet guests.', 'A button “Dance” with your own moves.', 'Robot football: two teams, one ball, what rules?'],
          learn: [
            ['Independent and dependent', 'Light and horn are separate. The wheels share one chain of questions, because only one order may win.', 'codeIf'],
            ['A body, a brain, a job', 'You have built all three now. From here on it is only bigger, not different.', 'robot'],
          ],
          ask: ['Why does the horn have its own if and not a place in the driving chain?', ['You want to drive and honk at the same time', 'It is louder then', 'The chain would be too short'], 0, 'What may happen together must not share a chain.'],
        },
        {
          hook: 'Today every group shows its robot for one minute. Not “what it has” but “whom it helps”.',
          ideas: [['Test plan', 'Before the show: test every function once, in the same order, with a tick on paper.'], ['Version that works', 'Save before every change. The best teams go back when something new fails.']],
          high: ['📚', 'Robots in hospitals and hotels', 'Wheeled robots bring medicine, food and bed sheets through corridors. They take the lift and say sorry when somebody stands in the way.'],
          asks: [['Which jobs should robots take over?', 'Dirty, dull, dangerous ones are named most. Is that right?'], ['What has cost you the most time?', 'Usually loose wires and empty batteries. Plan for it.']],
          mistakes: ['The brake stands at the end of the chain and loses.', 'The battery is too weak for motors and radio.'],
          home: 'Write the instructions for your robot on half a page, with one drawing.',
        },
      ],
    ],
  },
  {
    title: 'My own invention',
    emoji: '💡',
    weeks: [
      [
        'Inventing for people',
        {
          title: 'Did you take your medicine?',
          pieces: [doorSensor('D2'), leds([['D13', 'red', 'reminder']]), buzzer('D8')],
          code: 'it reminds after 5 seconds, until the box is opened',
          how: 'unsigned long last = 0; If the lid is open (pin 2 HIGH) → last = millis(). bool late = millis() - last > 5000; LED = late; late → tone(8, 900), else noTone(8). (5 seconds in the test, 8 hours in real life.)',
          sketch: `unsigned long last = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    last = millis();
  }
  bool late = millis() - last > 5000;
  digitalWrite(13, late);
  if (late) {
    tone(8, 900);
  } else {
    noTone(8);
  }
  delay(20);
}
`,
          typed: ['millis', 'if', 'tone', 'digitalWrite'],
          play: [{ secs: 6.5 }, { room: { doorOpen: true } }, { room: { doorOpen: false }, secs: 2 }],
          tests: [['Quiet at first', 'Press Start.', ['!lit+!sound']], ['Time for the medicine', 'Wait five seconds.', ['!doorOpen+lit:red+tone:900']], ['Opened: it is quiet', 'Open the box.', ['doorOpen+!lit+!sound+@lit']]],
          explore: ['First only light, after a while the tone.', 'How many milliseconds are 8 hours? Will it fit into unsigned long?', 'The person is hard of hearing. What do you change?'],
          learn: [
            ['Start with a person', 'Not “what can I build with a buzzer?” but “what is difficult for my grandmother?” Good inventions begin with listening.', 'codeListen'],
            ['Quick time for tests', 'Nobody waits 8 hours for a test. Put the time into a constant, test with seconds, deliver with hours.', 'codeMs'],
          ],
          ask: ['What is the best start for an invention?', ['A problem that a real person has', 'The most expensive sensor', 'A nice name'], 0, 'Then somebody will really use it.'],
        },
        {
          title: 'A stick that sees',
          pieces: [distance('D9', 'D10'), buzzer('D8')],
          code: 'the nearer the obstacle, the quicker the beeps',
          how: 'long cm = readDistanceCm(9, 10); if (cm < 60) { tone(8, 800, 50); delay(60 + cm * 8); } else delay(50). readDistanceCm is ready on the page.',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
}

void loop() {
  long cm = readDistanceCm(9, 10);
  if (cm < 60) {
    tone(8, 800, 50);
    delay(60 + cm * 8);
  } else {
    delay(50);
  }
}

${SONAR}`,
          start: `${EMPTY}${SONAR}`,
          typed: ['if', 'tone', 'delay', 'pulseIn'],
          play: [{ room: { distance: 150 } }, { room: { distance: 10 }, secs: 2 }],
          watch: { beeping: (s) => now(s, 'codeRunning', 'close', 'tone:800') },
          tests: [['Free way: quiet', 'Press Start with nothing in front.', ['far+!sound']], ['Something is near: beeps', 'Come closer than 20 cm.', ['beeping']]],
          explore: ['Vibration (a motor) is better than sound. Why?', 'Try it blindfolded, with a helper beside you. What is missing?', 'Stairs go down! How could the stick notice that?'],
          learn: [
            ['Hearing the distance', 'Your ear turns the gap between the beeps into a feeling for distance. Parking helpers in cars do the same.', 'buzzer'],
            ['Nothing about us without us', 'Blind people know best what they need. Ask them first and test with them, not only for them.', 'game:distance'],
          ],
          ask: ['What is the pause at 50 cm?', ['460 ms', '50 ms', '60 ms'], 0, '60 + 50 × 8.'],
        },
        {
          hook: 'Think of one person you know well. What annoys them every day? Write it down in one sentence, without naming a solution.',
          ideas: [['Problem before solution', 'Interview three people. Ask “Tell me about the last time …” and not “Would you like …?”'], ['Prototype', 'Quick, cheap and ugly. It must only answer one question.']],
          high: ['♿', 'Helpful for everybody', 'Lowered kerbs were made for wheelchairs. Today prams, suitcases, bicycles and delivery people use them too. What helps some often helps all.'],
          asks: [['How do you find out whether your idea is good?', 'Somebody uses it again without being asked.'], ['What do you do when nobody needs it?', 'Be glad that you found out so early, and take the next idea.']],
          mistakes: ['The time is measured in int: after 32 seconds it goes wrong on a Uno.', 'The beep blocks the measuring for too long.'],
          home: 'Interview two people about an everyday problem. Write down their own words.',
        },
      ],
      [
        'Put ideas together',
        {
          title: 'No helmet, no ride',
          pieces: [sensor('touch', 'D2', 'helmet sensor'), buttons([['D3', 'start']]), motor('D5', 'scooter'), leds([['D13', 'red', 'put on your helmet']])],
          code: 'it starts only with a helmet, and stops without it',
          how: 'int riding = 0; helmet = digitalRead(2). No helmet → riding = 0. Helmet and button pressed → riding = 1. Motor = riding. Red LED = no helmet.',
          sketch: `int riding = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool helmet = digitalRead(2);
  if (!helmet) {
    riding = 0;
  } else if (digitalRead(3) == LOW) {
    riding = 1;
  }
  digitalWrite(5, riding);
  digitalWrite(13, !helmet);
  delay(20);
}
`,
          typed: ['if', 'else', 'digitalRead', 'digitalWrite'],
          play: [{}, { press: 'D3' }, { press: null }, { room: { touch: true } }, { press: 'D3', secs: 0.5 }, { press: null }, { room: { touch: false } }],
          tests: [['Without a helmet nothing works', 'Press Start, then the start button.', ['pressed+!touched+!spin+lit:red']], ['Helmet on, start: it rides', 'Put the helmet on, then press start.', ['touched+spin+!lit']], ['Helmet off: stop', 'Take it off.', ['!touched+!spin+lit:red+@spin']]],
          explore: ['Should it really stop at once in the middle of the road? Find something better.', 'Somebody puts a melon into the helmet. How do you notice?', 'Which other machines should ask before they start?'],
          words: { touch: { title: '⛑️ Your helmet', on: '⛑️ Put the helmet on (tap again to take it off)' } },
          learn: [
            ['Memory and condition', 'riding remembers the start. The helmet can end it at any time. Machines often have one way in and many ways out.', 'codeIf'],
            ['A helmet saves lives', 'It is the cheapest safety part there is. A good helmet lowers the danger of a bad head injury by about two thirds.', 'switchTap'],
          ],
          ask: ['What happens when the helmet comes back on after the stop?', ['It waits for the start button', 'It rides on at once', 'It is broken'], 0, 'riding is 0 until you press start.'],
        },
        {
          title: 'Where is my bag?',
          board: 'esp32',
          phone: 'bluetooth',
          pieces: [buzzer('D19'), leds([['D18', 'red', 'bag light']])],
          code: 'the switch Find lets the bag beep and blink',
          how: 'If “switch Find” → pin 18 ON, tone 1200 on pin 19, wait 0.2, pin 18 OFF, stop the tone, wait 0.2. Else → pin 18 OFF and stop the tone.',
          loop: [when(phoneOn('Find'), [on('D18'), tone('D19', 1200), wait(0.2), off('D18'), hush('D19'), wait(0.2)], [off('D18'), hush('D19')])],
          play: [{}, { phone: { switches: { Find: true } }, secs: 2 }, { phone: { switches: { Find: false } } }],
          tests: [['The bag is quiet', 'Press Start.', ['!phoneSwitchOn+!lit+!sound']], ['Find: it beeps and blinks', 'Tap Find.', ['phoneSwitchOn+lit:red+tone:1200', 'phoneSwitchOn+!lit+!sound+@lit']], ['Found!', 'Switch it off.', ['!phoneSwitchOn+!lit+!sound+@lit']]],
          explore: ['The other way round: the bag calls the phone when it gets too far away.', 'How small could it be? Which parts do you really need?', 'How long does the battery last? What eats most?'],
          learn: [
            ['Old parts, new idea', 'A buzzer, a lamp, a radio: you know them all. An invention is often only a new combination.', 'wifi'],
            ['The dark side', 'With such a tag one could also follow a person in secret. Inventors must think about misuse, too.', 'smartHome'],
          ],
          ask: ['What is an invention very often?', ['Known things put together in a new way', 'Something out of nothing', 'Only luck'], 0, 'Look at what exists and combine it.'],
        },
        {
          hook: 'A suitcase and wheels: both are thousands of years old. Suitcases with wheels came only about 50 years ago. Which two things has nobody put together yet?',
          ideas: [['Combine', 'Make two lists: 10 things of daily life and 10 sensors. Draw lines between them by chance. Laugh first, then think.'], ['Think about misuse', 'What could somebody do with it who means harm? Build the protection in.']],
          high: ['🦟', 'Learned from nature', 'The hook-and-loop fastener was invented by a man who looked at the burrs in his dog’s fur under the microscope.'],
          asks: [['How do you protect a good idea?', 'Write it down with the date, show it, and for big ones there are patents. Sharing it freely is also a way.'], ['Which of your ideas needs the fewest parts?', 'Often this is the best one.']],
          mistakes: ['riding is not set back when the helmet is taken off.', 'Too many ideas in one device.'],
          home: 'Draw three inventions, each on one page: name, for whom, sensors, what it does.',
        },
      ],
      [
        'Test and improve',
        {
          title: 'Check yourself!',
          pieces: [leds([['D13', 'red'], ['D12', 'green']]), buzzer('D8'), servo('D9', 'the arm'), screen],
          code: 'at the start the machine tests every part once',
          how: `${SCREEN}#include <Servo.h>. In setup call selfTest(): show “Test”, red on 400 ms, green on 400 ms, tone(8, 800, 300) and delay(400), arm to 0, delay(400), to 180, delay(400), to 90. Then clear and show “Ready”, and green stays on.`,
          sketch: `${LCD}#include <Servo.h>
Servo arm;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  arm.attach(9);
${LCD_ON}
  selfTest();
  lcd.clear();
  lcd.print("Ready");
  digitalWrite(12, HIGH);
}

void loop() {
}

void selfTest() {
  lcd.print("Test");
  lamp(13);
  lamp(12);
  tone(8, 800, 300);
  delay(400);
  arm.write(0);
  delay(400);
  arm.write(180);
  delay(400);
  arm.write(90);
}

void lamp(int pin) {
  digitalWrite(pin, HIGH);
  delay(400);
  digitalWrite(pin, LOW);
}
`,
          typed: ['function', 'tone', 'Servo.write', 'LCD.print'],
          tests: [['Every part once', 'Press Start and watch.', ['litOnly:red+lcdWord:test', 'litOnly:green+lcdWord:test', 'tone:800', 'servo:0', 'servo:180']], ['Ready', 'Wait for the end.', ['lcdWord:ready+litOnly:green+servo:90']]],
          explore: ['Test the sensors too: is the temperature between −10 and 60?', 'If something is wrong: show which part it is.', 'Cars do this whenever you turn the key. Which lamps do you see for a moment?'],
          learn: [
            ['Before every flight', 'Pilots go through a list before each start, even after 20 years. Checklists save lives, because everybody forgets something.', 'loopFlow'],
            ['Find it before your user does', 'A self-test finds the loose wire on your table and not on the stage.', 'switchTap'],
          ],
          ask: ['When does selfTest() run?', ['Once at every start', 'All the time', 'Only when there is an error'], 0, 'It is called in setup.'],
        },
        {
          title: 'Sleep saves the battery',
          pieces: [buttons([['D2', 'wake up']]), leds([['D13', 'green', 'awake']]), screen],
          code: 'after 5 seconds without a press everything goes dark',
          how: `${SCREEN}unsigned long last = 0; Button pressed → last = millis(). bool awake = millis() - last < 5000; if awake differs from before: awake → show “Hello”, LED on; else lcd.clear(), LED off. Then before = awake.`,
          sketch: `${LCD}
unsigned long last = 0;
bool before = false;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  if (digitalRead(2) == LOW) {
    last = millis();
  }
  bool awake = millis() - last < 5000;
  if (awake != before) {
    lcd.clear();
    if (awake) {
      lcd.print("Hello");
    }
    digitalWrite(13, awake);
    before = awake;
  }
  delay(20);
}
`,
          typed: ['millis', 'if', '!=', 'LCD.clear'],
          play: [{ secs: 6.5 }, { press: 'D2', secs: 0.4 }, { press: null, secs: 1 }],
          watch: {
            asleep: (s) => s.flags.includes('lcdWord:hello') && now(s, 'codeRunning') && !now(s, 'lit') && !now(s, 'screenText'),
            wokenUp: (s) => s.flags.includes('asleep') && now(s, 'codeRunning', 'lit:green', 'lcdWord:hello'),
          },
          tests: [['Awake', 'Press Start.', ['lit:green+lcdWord:hello']], ['It falls asleep', 'Do nothing for five seconds.', ['asleep']], ['Good morning', 'Press the button.', ['wokenUp']]],
          explore: ['A motion sensor in place of the button.', 'Let the light get weaker first, as a warning.', 'A battery gives 2,000 mAh, your machine takes 50 mA. How many hours is that?'],
          learn: [
            ['The best power is the one you do not use', 'A remote control sleeps 99.9 per cent of the time. That is why its batteries last for years.', 'codeMs'],
            ['mAh divided by mA', 'The capacity of the battery divided by the current gives the hours. 2,000 ÷ 50 = 40 hours.', 'meter'],
          ],
          ask: ['1,000 mAh, 10 mA. How long does it run?', ['100 hours', '10 hours', '10,000 hours'], 0, '1,000 ÷ 10.'],
        },
        {
          hook: 'Give your machine to the group next to you. They may do everything except break it. What do they find in three minutes that you did not find in three weeks?',
          ideas: [['Test with strangers', 'Say nothing, only watch. Every question they ask is a hint for an improvement.'], ['Improve in rounds', 'Build, test, learn, again. Change only one thing in each round.']],
          high: ['🌀', '5,126 failures', 'James Dyson built 5,127 prototypes until his vacuum cleaner without a bag worked. He says he learned something from each of them.'],
          asks: [['Which fault would be the worst for your machine?', 'Think about safety first, then about annoyance.'], ['When is it finished?', 'When it does what it should, safely. Never when you run out of ideas.']],
          mistakes: ['selfTest() is called in loop.', 'last is only set once: it never wakes up again.'],
          home: 'Let two people try your invention. Write down every moment in which they hesitate.',
        },
      ],
      [
        'The last bug and the big day',
        {
          title: '🐞 Two bugs before the show',
          pieces: [knob('A0', 'pressure'), leds([['D13', 'green', 'fine'], ['D12', 'red', 'too high']]), buzzer('D8')],
          code: 'above 70 per cent: red and alarm. Below: green and quiet',
          how: 'Bug 1: raw / 1023 * 100 with whole numbers is nearly always 0. Write raw * 100L / 1023. Bug 2: the tone is never stopped. Add noTone(8) to the else branch.',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  int raw = analogRead(A0);
  int percent = raw * 100L / 1023;
  if (percent > 70) {
    digitalWrite(12, HIGH);
    digitalWrite(13, LOW);
    tone(8, 1000);
  } else {
    digitalWrite(12, LOW);
    digitalWrite(13, HIGH);
    noTone(8);
  }
  delay(50);
}
`,
          start: `// 🐞🐞 Two bugs, ten minutes to the show!
void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  int raw = analogRead(A0);
  int percent = raw / 1023 * 100;
  if (percent > 70) {
    digitalWrite(12, HIGH);
    digitalWrite(13, LOW);
    tone(8, 1000);
  } else {
    digitalWrite(12, LOW);
    digitalWrite(13, HIGH);
  }
  delay(50);
}
`,
          typed: ['analogRead', 'if', 'tone', 'noTone'],
          play: [{ knob: 0.3 }, { knob: 0.85 }, { knob: 0.3 }],
          tests: [['Fine', 'Press Start with a low pressure.', ['litOnly:green+!sound']], ['Too high', 'Turn it to about 85 %.', ['litOnly:red+tone:1000']], ['Fine again, and quiet', 'Turn it down.', ['litOnly:green+!sound+@lit:red']]],
          explore: ['With which single value does the buggy calculation work?', 'Print raw and percent: how quickly do you find bug 1?', 'Put two bugs into a program for your friend.'],
          learn: [
            ['One after the other', 'If two bugs are mixed, nothing seems to fit. Repair one, test, then the next.', 'codeCase'],
            ['Whole numbers cut off', '800 / 1023 is 0 for an int. First multiply, then divide.', 'codeTypes'],
          ],
          ask: ['int x = 3 / 4 * 100; What is x?', ['0', '75', '100'], 0, '3 / 4 is 0 with whole numbers, and 0 × 100 stays 0.'],
        },
        {
          title: 'Project: my invention',
          pieces: [distance('D9', 'D10'), leds([['D13', 'green', 'working'], ['D12', 'red', 'take a break']]), buzzer('D8'), screen],
          code: 'an example to change: the desk that sends you for a break',
          how: `${SCREEN}Somebody is there if the distance is < 50. Each second with somebody: sitting + 1, nobody → sitting = 0. Show “Sitting” and the seconds. From 6 seconds on: red and a beep, else green while somebody is there. Then make your own invention out of it!`,
          sketch: `${LCD}
int sitting = 0;

void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
${LCD_ON}
}

void loop() {
  bool there = readDistanceCm(9, 10) < 50;
  if (there) {
    sitting++;
  } else {
    sitting = 0;
  }
  bool tired = sitting >= 6;
  digitalWrite(13, there && !tired);
  digitalWrite(12, tired);
  if (tired) {
    tone(8, 700, 200);
  }
  lcd.setCursor(0, 0);
  lcd.print("Sitting ");
  lcd.print(sitting);
  lcd.print("  ");
  delay(1000);
}

${SONAR}`,
          start: `${EMPTY}${SONAR}`,
          typed: ['if', '&&', 'tone', 'LCD.print', 'pulseIn'],
          play: [{ room: { distance: 150 }, secs: 2 }, { room: { distance: 30 }, secs: 8 }, { room: { distance: 150 }, secs: 2 }],
          tests: [['Nobody there: 0', 'Press Start with nobody in front.', ['lcdNum:0+!lit']], ['At work: green, it counts', 'Sit down (distance below 50 cm).', ['litOnly:green+lcdNum:3']], ['Time for a break', 'Stay for six seconds.', ['litOnly:red+tone:700']], ['Back to 0', 'Stand up.', ['lcdNum:0+!lit+@lit:red']]],
          explore: ['Change it: another sensor, another purpose, your own name on the screen.', 'Build it for real, in a box, and let somebody use it for a week.', 'Show it: problem, idea, demonstration, what comes next. Three minutes.'],
          learn: [
            ['You can do this now', 'Lists, functions, time, sensors, motors, radio, phone. With these tools people build companies, and solve real problems.', 'smartHome'],
            ['What comes next?', 'Join a contest, share your plans, help a younger class, read other people’s code. An inventor never stops being a beginner.', 'loopFlow'],
          ],
          ask: ['What makes an invention good?', ['It really helps somebody', 'It has many lamps', 'Nobody understands it'], 0, 'Everything else is decoration.'],
        },
        {
          hook: 'Today you are not students but inventors. Guests are coming. What is the first sentence you say about your invention?',
          ideas: [['A good presentation', 'A person with a problem, your idea, show it live, what you learned. And a film in case the demo fails.'], ['Share', 'Plans and code for everybody: others can build on it, just as you built on others.']],
          high: ['🌱', 'It began in a garage or a school', 'Many well-known companies and tools started with a few young people, a table and an idea. The Arduino itself was made so that students could build things cheaply.'],
          asks: [['Which moment of the year are you proud of?', 'Let everybody say one sentence.'], ['What would you tell the next Class 10?', 'Collect the advice and keep it for them.']],
          mistakes: ['Explaining for five minutes before anything moves.', 'New code five minutes before the show.'],
          home: 'Write to yourself in one year: what do you want to have built by then?',
        },
      ],
    ],
  },
]
