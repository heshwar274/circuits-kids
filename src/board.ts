// The two microcontroller boards: Arduino Uno (5 V) and ESP32 (3.3 V, with WiFi and Bluetooth).

export type BoardType = 'arduino' | 'esp32'

export type BoardDef = {
  name: string
  logicV: number // a HIGH pin gives this many volts
  adcMax: number // analogRead gives 0 … adcMax
  power: string // the pin that always gives logicV
  digital: string[] // pins that can be outputs or digital inputs
  analog: string[] // pins that can read a voltage as a number
  pwm: string[] // pins that can dim (analogWrite)
  sda: string // the screen's data pin
  scl: string // the screen's clock pin
  top: string[] // pin order along the top edge (left to right)
  bottom: string[] // pin order along the bottom edge (left to right)
  w: number
  h: number
}

export const PIN_SPACING = 22

export const BOARDS: Record<BoardType, BoardDef> = {
  arduino: {
    name: 'Arduino Uno',
    logicV: 5,
    adcMax: 1023,
    power: '5V',
    digital: ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'A0', 'A1', 'A2', 'A3'],
    analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    pwm: ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'],
    sda: 'A4',
    scl: 'A5',
    top: ['GND2', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2'],
    bottom: ['5V', 'GND', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    w: 320,
    h: 170,
  },
  esp32: {
    name: 'ESP32',
    logicV: 3.3,
    adcMax: 4095,
    power: '3V3',
    digital: ['D2', 'D4', 'D5', 'D13', 'D14', 'D18', 'D19', 'D23', 'D25', 'D26', 'D27', 'D32', 'D33'],
    analog: ['D32', 'D33', 'D34', 'D35'],
    pwm: ['D2', 'D4', 'D5', 'D13', 'D14', 'D18', 'D19', 'D23', 'D25', 'D26', 'D27', 'D32', 'D33'],
    sda: 'D21',
    scl: 'D22',
    top: ['GND2', 'D23', 'D22', 'D21', 'D19', 'D18', 'D5', 'D4', 'D2', 'D13'],
    bottom: ['3V3', 'GND', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32', 'D35', 'D34'],
    w: 260,
    h: 150,
  },
}

export const isBoard = (type: string): type is BoardType => type === 'arduino' || type === 'esp32'

// Where each pin sits on the board drawing (relative to its top-left corner).
export function boardTerminals(type: BoardType) {
  const b = BOARDS[type]
  const row = (pins: string[], y: number) => {
    const start = (b.w - (pins.length - 1) * PIN_SPACING) / 2
    return pins.map((name, i) => ({ name, dx: start + i * PIN_SPACING, dy: y }))
  }
  return [...row(b.top, 10), ...row(b.bottom, b.h - 10)]
}

// The number used in Arduino code for a pin: D13 → 13, A0 → A0.
export const pinCode = (pin: string) => (pin.startsWith('D') ? pin.slice(1) : pin)

// A short label for a pin on the drawing: D13 → 13, D9 → ~9 on a dimming pin.
export function pinLabel(type: BoardType, pin: string) {
  if (pin === 'GND2') return 'GND'
  const b = BOARDS[type]
  const short = pin.startsWith('D') ? pin.slice(1) : pin
  return type === 'arduino' && b.pwm.includes(pin) ? `~${short}` : short
}
