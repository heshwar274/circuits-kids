// ======================================================================
// 📚 The library shelf: ready-made code a kid can install into their own space,
// like the Library Manager in the real Arduino IDE.
// Typed code can only #include a library that is built in or installed.
// ======================================================================

export type Library = {
  id: string
  name: string // as the Arduino Library Manager shows it
  by: string
  version: string
  emoji: string
  headers: string[] // the files you #include
  about: string // what it is for, in kid words
  forParts?: string // which parts it talks to
  example: string
  builtIn?: boolean // comes with the board: no install needed
  esp32?: boolean // only for the ESP32
  helper?: boolean // a Circuit Kids helper (works in this simulator)
}

export const LIBRARIES: Library[] = [
  // ---------- to install ----------
  {
    id: 'liquidcrystal-i2c',
    name: 'LiquidCrystal I2C',
    by: 'Frank de Brabander',
    version: '1.1.2',
    emoji: '📺',
    headers: ['LiquidCrystal_I2C.h'],
    about: 'Shows letters and numbers on a 16×2 screen using just two data wires (SDA and SCL).',
    forParts: 'Screen (16×2 LCD)',
    example: '#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n// in setup:\nlcd.init();\nlcd.backlight();\nlcd.print("Hello!");',
  },
  {
    id: 'dht',
    name: 'DHT sensor library',
    by: 'Adafruit',
    version: '1.4.6',
    emoji: '💧',
    headers: ['DHT.h'],
    about: 'Reads the temperature and how wet the air is from a DHT11 or DHT22 sensor.',
    forParts: 'DHT11',
    example: '#include <DHT.h>\nDHT dht(2, DHT11);\n// in setup:\ndht.begin();\n// in loop:\nfloat wet = dht.readHumidity();',
  },
  {
    id: 'esp32servo',
    name: 'ESP32Servo',
    by: 'Kevin Harrington',
    version: '3.0.5',
    emoji: '🦾',
    headers: ['ESP32Servo.h'],
    about: 'Makes servo motors work on the ESP32 (the Arduino Uno uses the built-in Servo library instead).',
    forParts: 'Servo motor on an ESP32',
    example: '#include <ESP32Servo.h>\nServo arm;\n// in setup:\narm.attach(13);\narm.write(90);',
    esp32: true,
  },
  {
    id: 'kids-remote',
    name: 'KidsRemote',
    by: 'Circuit Kids',
    version: '1.0.0',
    emoji: '📺',
    headers: ['KidsRemote.h'],
    about: 'Reads which button (1 … 9) is pressed on a TV remote. A simpler helper instead of the big IRremote library.',
    forParts: 'IR remote receiver',
    example: '#include "KidsRemote.h"\nKidsRemote remote(11);\n// in setup:\nremote.begin();\n// in loop:\nint b = remote.button();',
    helper: true,
  },
  {
    id: 'kids-keypad',
    name: 'KidsKeypad',
    by: 'Circuit Kids',
    version: '1.0.0',
    emoji: '🔢',
    headers: ['KidsKeypad.h'],
    about: 'Gives the number someone typed on the keypad after they press ✓.',
    forParts: 'Keypad',
    example: '#include "KidsKeypad.h"\nKidsKeypad keypad;\n// in setup:\nkeypad.begin();\n// in loop:\nif (keypad.code() == 1234) { … }',
    helper: true,
  },
  {
    id: 'kids-card-reader',
    name: 'KidsCardReader',
    by: 'Circuit Kids',
    version: '1.0.0',
    emoji: '💳',
    headers: ['KidsCardReader.h'],
    about: 'Gives the number of the card held on the RFID card reader. A simpler helper instead of the MFRC522 library.',
    forParts: 'RFID card reader',
    example: '#include "KidsCardReader.h"\nKidsCardReader reader;\n// in setup:\nreader.begin();\n// in loop:\nint card = reader.cardNumber();',
    helper: true,
  },
  {
    id: 'kids-steps',
    name: 'KidsSteps',
    by: 'Circuit Kids',
    version: '1.0.0',
    emoji: '👟',
    headers: ['KidsSteps.h'],
    about: 'Counts steps with the MPU6050 motion sensor, like a fitness watch.',
    forParts: 'Step counter (MPU6050)',
    example: '#include "KidsSteps.h"\nKidsSteps steps;\n// in setup:\nsteps.begin();\n// in loop:\nint n = steps.count();',
    helper: true,
  },
  // ---------- built in: they come with the board ----------
  {
    id: 'kids-phone',
    name: 'KidsPhone',
    by: 'Circuit Kids',
    version: 'built in',
    emoji: '📱',
    headers: ['KidsPhone.h'],
    about: 'Switches, buttons, sliders, charts and alerts on the phone, for the ESP32.',
    forParts: 'The phone',
    example: '#include <WiFi.h>\n#include "KidsPhone.h"\nKidsPhone phone;\n// in setup:\nWiFi.begin("MyHomeWiFi", "password");\nphone.begin("my-esp32");\n// in loop:\nif (phone.switchOn("Light")) { … }',
    builtIn: true,
    esp32: true,
    helper: true,
  },
  {
    id: 'servo',
    name: 'Servo',
    by: 'Arduino',
    version: 'built in',
    emoji: '🦾',
    headers: ['Servo.h'],
    about: 'Turns a servo motor to an exact angle. It comes with the Arduino, so there is nothing to install.',
    forParts: 'Servo motor',
    example: '#include <Servo.h>\nServo arm;\n// in setup:\narm.attach(9);\narm.write(90);',
    builtIn: true,
  },
  {
    id: 'wire',
    name: 'Wire',
    by: 'Arduino',
    version: 'built in',
    emoji: '🔌',
    headers: ['Wire.h'],
    about: 'Talks over the two I2C data wires (SDA and SCL). Other libraries use it for you.',
    example: '#include <Wire.h>',
    builtIn: true,
  },
  {
    id: 'spi',
    name: 'SPI',
    by: 'Arduino',
    version: 'built in',
    emoji: '🔌',
    headers: ['SPI.h'],
    about: 'Talks over four fast data wires. Card readers and SD cards use it.',
    example: '#include <SPI.h>',
    builtIn: true,
  },
  {
    id: 'wifi',
    name: 'WiFi',
    by: 'Espressif',
    version: 'built in',
    emoji: '📶',
    headers: ['WiFi.h'],
    about: 'Connects the ESP32 to a Wi-Fi network.',
    example: '#include <WiFi.h>',
    builtIn: true,
    esp32: true,
  },
  {
    id: 'bluetooth',
    name: 'BluetoothSerial',
    by: 'Espressif',
    version: 'built in',
    emoji: '🔵',
    headers: ['BluetoothSerial.h'],
    about: 'Lets the ESP32 talk to a phone over Bluetooth.',
    example: '#include <BluetoothSerial.h>',
    builtIn: true,
    esp32: true,
  },
]

// the library a #include file belongs to (case doesn't matter, like on Windows)
export const libraryFor = (header: string) => LIBRARIES.find((l) => l.headers.some((h) => h.toLowerCase() === header.toLowerCase()))
export const libraryById = (id: string) => LIBRARIES.find((l) => l.id === id)
