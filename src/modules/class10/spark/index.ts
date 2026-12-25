import { chapter } from '../../game/build'

// ⚡ Class 10, Chapter 11: Electricity.
export const SPARK_10 = chapter(10, 11, '⚡', 'Electricity', ['💡', 'The first lamp in the village'], () => import('./game'), [
  [0, 'Electric current is', 'flowing charge', 'stored heat', 'pressure of air', 'light', 'I = Q ÷ t, unit ampere.'],
  [0, 'What pushes the charges through the wire?', 'The potential difference (voltage)', 'The resistance', 'Gravity', 'The switch', 'V = W ÷ Q, unit volt.'],
  [0, '10 C flow in 5 s. The current is', '2 A', '50 A', '0.5 A', '15 A', '10 ÷ 5.'],
  [1, 'Ohm’s law says', 'V = I × R', 'V = I ÷ R', 'R = V × I', 'I = V × R', 'At constant temperature.'],
  [1, '12 V at 4 Ω: the current is', '3 A', '48 A', '8 A', '0.33 A', 'I = V ÷ R.'],
  [1, 'The V–I graph of a normal wire is', 'a straight line through zero', 'a circle', 'a wave', 'a horizontal line', 'Double voltage, double current.'],
  [2, 'A wire twice as long has', 'twice the resistance', 'half the resistance', 'the same resistance', 'four times', 'R = ρ × l ÷ A.'],
  [2, 'A thicker wire has', 'less resistance', 'more resistance', 'the same', 'no resistance at all', 'More room for the charges.'],
  [2, 'Heating coils are made of', 'nichrome', 'copper', 'silver', 'rubber', 'High resistance, does not burn easily.'],
  [3, '3 Ω and 6 Ω in parallel give', '2 Ω', '9 Ω', '4.5 Ω', '18 Ω', '1/3 + 1/6 = 1/2.'],
  [3, 'Lamps at home are connected in', 'parallel', 'series', 'one long chain', 'no circuit', 'Each gets 220 V and has its own switch.'],
  [3, 'In series, the same in all parts is', 'the current', 'the voltage', 'the power', 'the resistance', 'There is only one path.'],
  [4, 'The power of a device is', 'P = V × I', 'P = V ÷ I', 'P = I ÷ V', 'P = R ÷ V', 'Unit: watt.'],
  [4, '1 unit on the bill is', '1 kWh = 3.6 × 10⁶ J', '1 W', '1000 J', '1 A', '1000 W for one hour.'],
  [4, 'The heat made in a wire is', 'H = I² R t', 'H = I R', 'H = V ÷ t', 'H = R t', 'Double current: 4 times the heat.'],
], [
  'Current I = Q ÷ t (ampere). Voltage V = W ÷ Q (volt). Ammeter in series, voltmeter in parallel.',
  'Ohm: V = I × R.',
  'R = ρ × l ÷ A: long and thin = much resistance.',
  'Series: R = R₁ + R₂, same current, voltage is shared.',
  'Parallel: 1/R = 1/R₁ + 1/R₂, same voltage, current is shared.',
  'Heat: H = I² R t. Used in iron, toaster, fuse, bulb.',
  'Power P = V × I = I² R = V² ÷ R. Energy = P × t.',
  '1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J = 1 unit.',
])
