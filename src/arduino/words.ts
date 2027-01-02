// ======================================================================
// 📖 The Arduino word book: every word a kid can type, explained simply.
// Used by the 📖 Words tab and the typing suggestions in the code editor.
// ======================================================================

export type Word = {
  word: string // what you type
  group: 'Shape' | 'Pins' | 'Time' | 'Boxes' | 'Decide' | 'Loops' | 'Serial' | 'Maths' | 'Sound' | 'Libraries'
  meaning: string
  example: string
  complete?: string // what the suggestion types for you (defaults to the word)
}

export const WORDS: Word[] = [
  // the shape of every sketch
  { word: 'void setup()', group: 'Shape', meaning: 'Runs ONCE when the board wakes up. Put things that only need doing once here, like pinMode.', example: 'void setup() {\n  pinMode(13, OUTPUT);\n}', complete: 'void setup() {\n  \n}' },
  { word: 'void loop()', group: 'Shape', meaning: 'Runs again and again, forever. When it reaches the bottom }, it jumps back to the top.', example: 'void loop() {\n  digitalWrite(13, HIGH);\n}', complete: 'void loop() {\n  \n}' },
  { word: '{ }', group: 'Shape', meaning: 'Curly brackets hold a group of instructions together, like the walls of a box. Every { needs a }.', example: 'void loop() {\n  // instructions live in here\n}' },
  { word: ';', group: 'Shape', meaning: 'The full stop of code. Every instruction ends with a semicolon.', example: 'delay(1000);' },
  { word: '//', group: 'Shape', meaning: 'A comment: a note for people. The board ignores everything after // on that line.', example: '// turn the light on' },
  { word: 'void', group: 'Shape', meaning: 'Means "gives nothing back". setup and loop do things, but don\'t give an answer back.', example: 'void blinkTwice() { … }' },

  // pins
  { word: 'pinMode', group: 'Pins', meaning: 'Tells a pin its job: OUTPUT (send power out) or INPUT (listen). Usually in setup().', example: 'pinMode(13, OUTPUT);', complete: 'pinMode(13, OUTPUT);' },
  { word: 'OUTPUT', group: 'Pins', meaning: 'A pin job: the pin sends power out, to light LEDs or make sounds.', example: 'pinMode(13, OUTPUT);' },
  { word: 'INPUT', group: 'Pins', meaning: 'A pin job: the pin listens to what is wired to it.', example: 'pinMode(7, INPUT);' },
  { word: 'INPUT_PULLUP', group: 'Pins', meaning: 'Listen, and stay HIGH unless something (like a button) joins the pin to GND. Pressed = LOW.', example: 'pinMode(2, INPUT_PULLUP);' },
  { word: 'digitalWrite', group: 'Pins', meaning: 'Turns a pin ON (HIGH) or OFF (LOW).', example: 'digitalWrite(13, HIGH);', complete: 'digitalWrite(13, HIGH);' },
  { word: 'HIGH', group: 'Pins', meaning: 'ON: the pin gives 5 volts (3.3 V on the ESP32). It is the same as 1.', example: 'digitalWrite(13, HIGH);' },
  { word: 'LOW', group: 'Pins', meaning: 'OFF: the pin gives 0 volts. It is the same as 0.', example: 'digitalWrite(13, LOW);' },
  { word: 'digitalRead', group: 'Pins', meaning: 'Listens to a pin: gives back HIGH (1) or LOW (0).', example: 'int pressed = digitalRead(2);', complete: 'digitalRead(2)' },
  { word: 'analogRead', group: 'Pins', meaning: 'Measures the voltage on an A pin: gives a number from 0 (0 V) to 1023 (5 V).', example: 'int knob = analogRead(A0);', complete: 'analogRead(A0)' },
  { word: 'analogWrite', group: 'Pins', meaning: 'Dims a ~ pin: 0 = off, 255 = full on, 128 = half.', example: 'analogWrite(9, 128);', complete: 'analogWrite(9, 128);' },
  { word: 'LED_BUILTIN', group: 'Pins', meaning: 'The number of the pin with the little light on the board (13 on the Uno).', example: 'pinMode(LED_BUILTIN, OUTPUT);' },
  { word: 'A0', group: 'Pins', meaning: 'An analog pin, for measuring voltages. The Uno has A0 to A5.', example: 'analogRead(A0)' },

  // time
  { word: 'delay', group: 'Time', meaning: 'Waits. The number is in milliseconds: 1000 = 1 second. Nothing else happens while waiting.', example: 'delay(1000); // wait 1 second', complete: 'delay(1000);' },
  { word: 'millis', group: 'Time', meaning: 'How many milliseconds since the board started. Like a stopwatch that never stops.', example: 'unsigned long now = millis();', complete: 'millis()' },
  { word: 'delayMicroseconds', group: 'Time', meaning: 'A tiny wait: a millionth of a second each.', example: 'delayMicroseconds(10);', complete: 'delayMicroseconds(10);' },

  // boxes (variables)
  { word: 'int', group: 'Boxes', meaning: 'Makes a box (variable) for a whole number, like 13 or -5.', example: 'int ledPin = 13;', complete: 'int ' },
  { word: 'float', group: 'Boxes', meaning: 'A box for a number with a dot, like 3.14 or 22.5.', example: 'float temperature = 22.5;', complete: 'float ' },
  { word: 'long', group: 'Boxes', meaning: 'A box for a really big whole number (like millis()).', example: 'long big = 100000;', complete: 'long ' },
  { word: 'bool', group: 'Boxes', meaning: 'A box for true or false.', example: 'bool isOn = true;', complete: 'bool ' },
  { word: 'const', group: 'Boxes', meaning: 'A box whose value can never change.', example: 'const int ledPin = 13;', complete: 'const int ' },
  { word: '[ ]', group: 'Boxes', meaning: 'A list (array): one name for many boxes in a row. The number in [ ] says which box; the first one is 0.', example: 'int lamps[] = {13, 12, 11};\ndigitalWrite(lamps[0], HIGH); // pin 13', complete: 'int list[] = {1, 2, 3};' },
  { word: '=', group: 'Boxes', meaning: 'Puts a value into a box. It does NOT ask "are they equal?" (that is ==).', example: 'speed = 200;' },
  { word: '++', group: 'Boxes', meaning: 'Adds 1 to a box.', example: 'count++;' },
  { word: '+=', group: 'Boxes', meaning: 'Adds a number to a box.', example: 'brightness += 5;' },

  // decide
  { word: 'if', group: 'Decide', meaning: 'Asks a question. If the answer is true, the { } part runs.', example: 'if (light < 300) {\n  digitalWrite(13, HIGH);\n}', complete: 'if () {\n  \n}' },
  { word: 'else', group: 'Decide', meaning: 'What to do when the if question is false.', example: '} else {\n  digitalWrite(13, LOW);\n}', complete: 'else {\n  \n}' },
  { word: '==', group: 'Decide', meaning: 'Asks "are these the same?".', example: 'if (count == 10)' },
  { word: '!=', group: 'Decide', meaning: 'Asks "are these different?".', example: 'if (x != 0)' },
  { word: '< >', group: 'Decide', meaning: 'Smaller than, bigger than. <= and >= also allow "the same".', example: 'if (distance < 20)' },
  { word: '&&', group: 'Decide', meaning: 'AND: both questions must be true.', example: 'if (dark && someone)' },
  { word: '||', group: 'Decide', meaning: 'OR: at least one question must be true.', example: 'if (hot || noisy)' },
  { word: 'true', group: 'Decide', meaning: 'Yes. The same as 1.', example: 'bool ready = true;' },
  { word: 'false', group: 'Decide', meaning: 'No. The same as 0.', example: 'bool ready = false;' },

  // loops
  { word: 'for', group: 'Loops', meaning: 'Repeats a number of times: start; keep going while; step.', example: 'for (int i = 0; i < 3; i++) {\n  // runs 3 times\n}', complete: 'for (int i = 0; i < 3; i++) {\n  \n}' },
  { word: 'while', group: 'Loops', meaning: 'Repeats as long as the question is true.', example: 'while (digitalRead(2) == LOW) {\n  // wait for the button\n}', complete: 'while () {\n  \n}' },
  { word: 'break', group: 'Loops', meaning: 'Jumps out of a loop straight away.', example: 'if (done) break;' },
  { word: 'return', group: 'Loops', meaning: 'Leaves a function, and can give back an answer.', example: 'return total;' },

  // serial monitor
  { word: 'Serial.begin', group: 'Serial', meaning: 'Switches on the Serial Monitor so the board can talk to the computer. Use 9600.', example: 'Serial.begin(9600);', complete: 'Serial.begin(9600);' },
  { word: 'Serial.println', group: 'Serial', meaning: 'Writes a message or number in the Serial Monitor, then starts a new line.', example: 'Serial.println("Hello!");', complete: 'Serial.println();' },
  { word: 'Serial.print', group: 'Serial', meaning: 'Writes without starting a new line, so the next print goes next to it.', example: 'Serial.print("Light: ");', complete: 'Serial.print();' },
  { word: 'Serial.available', group: 'Serial', meaning: 'How many letters you typed in the Serial Monitor are waiting. 0 = none.', example: 'if (Serial.available() > 0) { … }', complete: 'Serial.available()' },
  { word: 'Serial.read', group: 'Serial', meaning: 'Takes one typed letter. Compare it with a letter in single quotes.', example: "char letter = Serial.read();\nif (letter == 'a') { … }", complete: 'Serial.read()' },
  { word: 'Serial.parseInt', group: 'Serial', meaning: 'Reads a whole number you typed, like 90.', example: 'int angle = Serial.parseInt();', complete: 'Serial.parseInt()' },

  { word: 'sleepMinutes', group: 'Time', meaning: 'Circuit Kids helper for the ESP32: nearly everything in the board switches off to save the battery. (Real code calls it deep sleep.) In the simulator 1 hour passes in 1 second.', example: 'sleepMinutes(30);', complete: 'sleepMinutes(30);' },

  // maths
  { word: 'map', group: 'Maths', meaning: 'Stretches a number from one range to another, like 0–1023 into 0–255.', example: 'int b = map(knob, 0, 1023, 0, 255);', complete: 'map(x, 0, 1023, 0, 255)' },
  { word: 'random', group: 'Maths', meaning: 'A surprise number. random(1, 7) gives 1 to 6, like a dice.', example: 'int dice = random(1, 7);', complete: 'random(1, 7)' },
  { word: 'constrain', group: 'Maths', meaning: 'Keeps a number between a smallest and biggest value.', example: 'speed = constrain(speed, 0, 255);', complete: 'constrain(x, 0, 255)' },
  { word: '%', group: 'Maths', meaning: 'The leftover after dividing. 7 % 3 is 1.', example: 'if (count % 2 == 0) // even' },

  // sound
  { word: 'tone', group: 'Sound', meaning: 'Plays a note on a buzzer: the pin and how many wobbles a second (Hz).', example: 'tone(8, 440); // the note A', complete: 'tone(8, 440);' },
  { word: 'noTone', group: 'Sound', meaning: 'Stops the note.', example: 'noTone(8);', complete: 'noTone(8);' },

  // libraries
  { word: '#include', group: 'Libraries', meaning: 'Borrows ready-made code (a library) that someone else wrote.', example: '#include <Servo.h>', complete: '#include <Servo.h>' },
  { word: 'Servo', group: 'Libraries', meaning: 'A servo motor object from the Servo library. Give it a name, attach a pin, then write an angle.', example: 'Servo arm;\narm.attach(9);\narm.write(90);', complete: 'Servo ' },
  { word: 'DHT', group: 'Libraries', meaning: 'The DHT11 temperature + humidity sensor. Make it with its DATA pin, begin() it, then read.', example: '#include <DHT.h>\nDHT dht(2, DHT11);\n// in setup: dht.begin();\nfloat wet = dht.readHumidity();', complete: 'DHT dht(2, DHT11);' },
  { word: 'readHumidity', group: 'Libraries', meaning: 'How wet the air is, in % (from a DHT11).', example: 'float wet = dht.readHumidity();', complete: 'readHumidity()' },
  { word: 'readTemperature', group: 'Libraries', meaning: 'The temperature in °C (from a DHT11).', example: 'float hot = dht.readTemperature();', complete: 'readTemperature()' },
  { word: 'KidsRemote', group: 'Libraries', meaning: 'Circuit Kids helper for the IR remote receiver. button() gives the button pressed (1 … 9), or 0.', example: '#include "KidsRemote.h"\nKidsRemote remote(11);\n// in setup: remote.begin();\nif (remote.button() == 1) { … }', complete: 'KidsRemote remote(11);' },
  { word: 'KidsKeypad', group: 'Libraries', meaning: 'Circuit Kids helper for the keypad (on SDA/SCL). code() gives the number typed, or 0.', example: '#include "KidsKeypad.h"\nKidsKeypad keypad;\n// in setup: keypad.begin();\nif (keypad.code() == 1234) { … }', complete: 'KidsKeypad keypad;' },
  { word: 'KidsCardReader', group: 'Libraries', meaning: 'Circuit Kids helper for the RFID card reader (on SDA/SCL). cardNumber() gives the card on it, or 0.', example: '#include "KidsCardReader.h"\nKidsCardReader reader;\n// in setup: reader.begin();\nif (reader.cardNumber() == 101) { … }', complete: 'KidsCardReader reader;' },
  { word: 'KidsSteps', group: 'Libraries', meaning: 'Circuit Kids helper for the step counter (MPU6050, on SDA/SCL). count() gives the steps so far.', example: '#include "KidsSteps.h"\nKidsSteps steps;\n// in setup: steps.begin();\nlcd.print(steps.count());', complete: 'KidsSteps steps;' },
  { word: 'QMC5883LCompass', group: 'Libraries', meaning: 'The compass sensor (on SDA/SCL). init() it, then read() and getAzimuth() give the angle: 0 north, 90 east, 180 south, 270 west.', example: '#include <QMC5883LCompass.h>\nQMC5883LCompass compass;\n// in setup: compass.init();\ncompass.read();\nint way = compass.getAzimuth();', complete: 'QMC5883LCompass compass;' },
  { word: 'getAzimuth', group: 'Libraries', meaning: 'The angle of the compass, 0 to 359. Call read() first.', example: 'compass.read();\nint way = compass.getAzimuth();', complete: 'getAzimuth()' },
  { word: 'KidsGPS', group: 'Libraries', meaning: 'Circuit Kids helper for the GPS. Make it with its TX pin. ready(), lat(), lng(), speed() and metresTo(lat, lng).', example: '#include "KidsGPS.h"\nKidsGPS gps(4);\n// in setup: gps.begin();\nfloat m = gps.metresTo(17.3850, 78.4867);', complete: 'KidsGPS gps(4);' },
  { word: 'metresTo', group: 'Libraries', meaning: 'How many metres it is from the GPS to another place.', example: 'float m = gps.metresTo(17.3850, 78.4867);', complete: 'metresTo(17.3850, 78.4867)' },
  { word: 'KidsInternet', group: 'Libraries', meaning: 'Circuit Kids helper for the internet (ESP32 only): hour(), minute(), temperature("Delhi") and rain("Delhi").', example: '#include <WiFi.h>\n#include "KidsInternet.h"\nKidsInternet net;\n// in setup: net.begin();\nint h = net.hour();', complete: 'KidsInternet net;' },
  { word: 'KidsFriend', group: 'Libraries', meaning: 'Circuit Kids helper: two ESP32 boards talk without Wi-Fi. send(5) sends a number, got() is the last number that came, signal() how near the other one is.', example: '#include "KidsFriend.h"\nKidsFriend other;\n// in setup: other.begin();\nother.send(1);', complete: 'KidsFriend other;' },
  { word: 'KidsPhone', group: 'Libraries', meaning: 'Circuit Kids helper for the phone (ESP32 only). Give it a name, begin() it, then use its switches, buttons, sliders and charts.', example: '#include <WiFi.h>\n#include "KidsPhone.h"\nKidsPhone phone;\n// in setup:\nWiFi.begin("MyHomeWiFi", "password");\nphone.begin("my-esp32");', complete: 'KidsPhone phone;' },
  { word: 'switchOn', group: 'Libraries', meaning: 'Is this switch on the phone ON?', example: 'if (phone.switchOn("Light")) { … }', complete: 'switchOn("Light")' },
  { word: 'held', group: 'Libraries', meaning: 'Is this button on the phone held down?', example: 'if (phone.held("Forward")) { … }', complete: 'held("Forward")' },
  { word: 'slider', group: 'Libraries', meaning: 'Where a slider on the phone stands, 0 to 100.', example: 'int speed = phone.slider("Speed");', complete: 'slider("Speed")' },
  { word: 'show', group: 'Libraries', meaning: 'Sends a number to a chart on the phone.', example: 'phone.show("Temperature", 25);', complete: 'show("Temperature", 25);' },
  { word: 'notify', group: 'Libraries', meaning: 'Sends an alert to the phone.', example: 'phone.notify("Water me!");', complete: 'notify("Water me!");' },
  { word: 'RSSI', group: 'Libraries', meaning: 'How strongly the ESP32 hears the Wi-Fi: a number below 0. Nearer to 0 is stronger.', example: 'int now = WiFi.RSSI();', complete: 'RSSI()' },
  { word: 'pulseIn', group: 'Libraries', meaning: 'Measures how long a pin stays HIGH, in microseconds. Used with the HC-SR04 distance sensor.', example: 'long time = pulseIn(10, HIGH);', complete: 'pulseIn(10, HIGH)' },
]

export const WORD_GROUPS: { id: Word['group']; emoji: string }[] = [
  { id: 'Shape', emoji: '🏠' },
  { id: 'Pins', emoji: '💡' },
  { id: 'Time', emoji: '⏱️' },
  { id: 'Boxes', emoji: '📦' },
  { id: 'Decide', emoji: '🤔' },
  { id: 'Loops', emoji: '🔁' },
  { id: 'Serial', emoji: '🖥️' },
  { id: 'Maths', emoji: '➗' },
  { id: 'Sound', emoji: '🎵' },
  { id: 'Libraries', emoji: '📚' },
]

// typing suggestions: words that start with what has been typed so far
const SUGGESTIBLE = WORDS.filter((w) => /^[A-Za-z#]/.test(w.word)).map((w) => ({
  word: w.word.replace(/\(\)$/, '').replace(/^void /, ''),
  insert: w.complete ?? w.word,
  meaning: w.meaning,
}))
export function suggestions(prefix: string) {
  if (prefix.length < 2) return []
  const p = prefix.toLowerCase()
  return SUGGESTIBLE.filter((s) => s.word.toLowerCase().startsWith(p) && s.word !== prefix).slice(0, 4)
}

// the colour of each kind of word in the editor
export const TYPE_WORDS = new Set(['void', 'int', 'long', 'float', 'double', 'bool', 'boolean', 'byte', 'char', 'const', 'unsigned', 'short', 'word'])
export const FLOW_WORDS = new Set(['if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue'])
export const CONST_WORDS = new Set(['HIGH', 'LOW', 'OUTPUT', 'INPUT', 'INPUT_PULLUP', 'true', 'false', 'LED_BUILTIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'DHT11'])
export const FUNC_WORDS = new Set([
  'setup',
  'loop',
  'pinMode',
  'digitalWrite',
  'digitalRead',
  'analogRead',
  'analogWrite',
  'delay',
  'delayMicroseconds',
  'sleepMinutes',
  'millis',
  'micros',
  'tone',
  'noTone',
  'random',
  'randomSeed',
  'map',
  'constrain',
  'abs',
  'min',
  'max',
  'sqrt',
  'pow',
  'pulseIn',
  'Serial',
  'Servo',
  'LiquidCrystal_I2C',
  'DHT',
  'KidsRemote',
  'KidsKeypad',
  'KidsCardReader',
  'KidsSteps',
  'KidsPhone',
  'QMC5883LCompass',
  'KidsGPS',
  'KidsInternet',
  'KidsFriend',
  'WiFi',
])
