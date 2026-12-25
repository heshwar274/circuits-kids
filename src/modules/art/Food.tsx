import type { ReactNode } from 'react'

// 🍛 Foods of the drawing kit, each about 60 wide around (0, 0), with soft light from the top left (needs <Paint />).

export type FoodId = 'rice' | 'dal' | 'roti' | 'sabzi' | 'banana' | 'orange' | 'carrot' | 'egg' | 'milk' | 'paneer' | 'chana' | 'chips' | 'cola' | 'samosa' | 'biscuit' | 'water' | 'potato' | 'sugar' | 'oil' | 'jalebi' | 'peanut' | 'leaves' | 'amla' | 'curd' | 'pizza' | 'ragi' | 'bread' | 'juice' | 'apple' | 'salt' | 'cucumber'

const Bowl = ({ fill, children }: { fill: string; children?: ReactNode }) => (
  <g>
    <path d="M-27 -6H27Q26 20 9 22H-9Q-26 20 -27 -6Z" fill="url(#i2-steel)" /><path d="M8 -6H27Q26 20 9 22H2Q12 12 8 -6Z" fill="#000" opacity="0.12" />
    <ellipse cy={-6} rx={27} ry={9} fill="#f4f7fa" /><ellipse cy={-5} rx={23} ry={7} fill={fill} />{children}
  </g>
)
const Glass = ({ fill, children }: { fill: string; children?: ReactNode }) => (
  <g><path d="M-15 -24H15L11 24H-11Z" fill="#d3e8f4" stroke="#9fc0d3" strokeWidth="1.6" /><path d="M-13.6 -12H13.6L11 24H-11Z" fill={fill} /><path d="M-11 -20L-8 20" stroke="#fff" strokeWidth="3" opacity="0.7" strokeLinecap="round" />{children}</g>
)
const DOTS = [[-14, -8], [-5, -11], [5, -9], [13, -7], [-9, -4], [1, -4], [10, -3]] as const
const ART: Record<FoodId, ReactNode> = {
  rice: <Bowl fill="#fff"><path d="M-21 -6Q-10 -24 2 -21Q18 -20 21 -6Q0 2 -21 -6Z" fill="#fff" />{DOTS.map(([x, y]) => <ellipse key={x} cx={x} cy={y - 4} rx={3} ry={1.4} fill="#dfe5ea" transform={`rotate(${x * 7} ${x} ${y - 4})`} />)}</Bowl>,
  dal: <Bowl fill="#f2b530">{[[-10, -6], [3, -8], [12, -4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={3.4} ry={1.6} fill="#ffd976" />)}<path d="M-3 -4q3 -5 7 -2" stroke="#4d9a35" strokeWidth="2" fill="none" /></Bowl>,
  roti: <g><ellipse cy={8} rx={29} ry={14} fill="#c98f4c" /><ellipse cy={3} rx={29} ry={14} fill="#e7b877" /><ellipse cy={-2} rx={29} ry={14} fill="#f3d09a" />{[[-12, -5], [6, -8], [14, 1], [-4, 4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={4} ry={2} fill="#a96a30" opacity="0.7" />)}</g>,
  ragi: <g><ellipse cy={8} rx={29} ry={14} fill="#4d2e25" /><ellipse cy={3} rx={29} ry={14} fill="#7a4c3d" /><ellipse cy={-2} rx={29} ry={14} fill="#94614e" />{[[-12, -5], [6, -8], [14, 1], [-4, 4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={4} ry={2} fill="#4d2e25" opacity="0.8" />)}</g>,
  sabzi: <Bowl fill="#3f8f35">{DOTS.map(([x, y], i) => <circle key={x} cx={x} cy={y - 3} r={5} fill={['#58b947', '#2f7d2c', '#f08a24'][i % 3]} />)}</Bowl>,
  leaves: <g>{[-34, -10, 14, 38].map((a, i) => <g key={a} transform={`rotate(${a} 0 24)`}><path d="M0 24V-4" stroke="#8fd05a" strokeWidth="4" /><path d="M0 -28Q17 -16 11 2Q0 10 -11 2Q-17 -16 0 -28Z" fill={i % 2 ? '#2f9a4c' : '#48b957'} /><path d="M0 4V-22" stroke="#a9e58f" strokeWidth="1.6" /></g>)}</g>,
  banana: <g><path d="M-24 -14Q-18 18 20 14Q27 12 26 6Q-2 8 -14 -18Q-20 -22 -24 -14Z" fill="#ffd93b" /><path d="M-19 -4Q-8 16 21 11" stroke="#d99a0c" strokeWidth="2.4" fill="none" /><path d="M-24 -13l1 -8l7 1l1 4Z" fill="#7a5a22" /></g>,
  orange: <g><circle r={23} fill="url(#i2-pumpkin)" /><path d="M0 -21Q8 -34 20 -27Q13 -18 0 -21Z" fill="#48b957" /><circle cx={-8} cy={-8} r={5} fill="#fff" opacity="0.35" /></g>,
  amla: <g>{[[-13, 5], [13, 4], [0, -10]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={14} fill="#c3dc52" /><path d={`M${x} ${y - 14}V${y + 14}M${x - 9} ${y - 11}q-4 11 1 21M${x + 9} ${y - 11}q4 11 -1 21`} stroke="#93b02e" strokeWidth="1.6" fill="none" /><circle cx={x - 5} cy={y - 5} r={3} fill="#fff" opacity="0.5" /></g>)}</g>,
  carrot: <g transform="rotate(38)"><path d="M-9 -16Q0 -23 9 -16Q9 10 0 30Q-9 10 -9 -16Z" fill="url(#i2-orange)" /><path d="M-7 -6h7M8 2h-7M-5 10h6" stroke="#c2540a" strokeWidth="1.8" /><path d="M0 -18Q-13 -26 -11 -36M0 -18Q0 -30 3 -39M0 -18Q12 -24 14 -34" stroke="#48b957" strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  egg: <g><path d="M-9 -19Q7 -21 9 1Q9 17 -9 17Q-27 17 -26 1Q-24 -18 -9 -19Z" fill="url(#i2-white)" /><g transform="translate(13 8)"><ellipse rx={17} ry={12} fill="#fff" /><circle r={7} fill="#ffb52e" /><circle cx={-2} cy={-2} r={2} fill="#fff" opacity="0.6" /></g></g>,
  milk: <Glass fill="#ffffff" />,
  curd: <Bowl fill="#ffffff"><path d="M-12 -6q6 -6 12 0t12 0" stroke="#dbe4ea" strokeWidth="2" fill="none" /></Bowl>,
  water: <Glass fill="#7fd3f7"><circle cx={-2} cy={8} r={2} fill="#fff" /><circle cx={4} cy={-2} r={1.6} fill="#fff" /></Glass>,
  juice: <Glass fill="#ff9d2e"><path d="M4 -34L-2 18" stroke="#ef4444" strokeWidth="3.4" /></Glass>,
  paneer: <g>{[[-14, 6], [12, 8], [-1, -10]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-12 -6L2 -11L13 -5L-1 1Z" fill="#fffdf3" /><path d="M-12 -6L-1 1V13L-12 6Z" fill="#efe6cd" /><path d="M-1 1L13 -5V7L-1 13Z" fill="#dccfae" /></g>)}</g>,
  chana: <Bowl fill="#8a5427">{DOTS.map(([x, y]) => <g key={x}><circle cx={x} cy={y - 4} r={5.4} fill="#c98a45" /><circle cx={x - 1.5} cy={y - 5.6} r={1.6} fill="#fff" opacity="0.5" /></g>)}</Bowl>,
  peanut: <g>{[[-11, -6, 20], [10, 6, -30]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-19 0Q-20 -10 -10 -9Q0 -4 9 -10Q20 -11 19 0Q19 11 9 9Q0 4 -10 9Q-20 9 -19 0Z" fill="#dba765" /><path d="M-13 -4v8M-6 -3v6M8 -5v10M14 -4v8" stroke="#a87437" strokeWidth="1.6" /></g>)}</g>,
  chips: <g>{[-12, -4, 5, 13].map((x, i) => <rect key={x} x={x - 3.5} y={-28 + (i % 2) * 6} width={7} height={32} rx={2} fill={i % 2 ? '#ffd45e' : '#f3b62e'} transform={`rotate(${x} ${x} 0)`} />)}<path d="M-20 -6Q0 4 20 -6L15 25H-15Z" fill="#e11d48" /><path d="M-9 2L-6 24" stroke="#fff" strokeWidth="4" opacity="0.5" /></g>,
  cola: <g><path d="M-14 -24H14L15 -19V20L12 25H-12L-15 20V-19Z" fill="#c81432" /><path d="M5 -24H14L15 -19V20L12 25H6Z" fill="#000" opacity="0.18" /><ellipse cy={-24} rx={14} ry={4} fill="#dfe6ec" /><path d="M-15 3Q0 -10 15 1V8Q0 -3 -15 10Z" fill="#fff" /><path d="M-10 -17V17" stroke="#fff" strokeWidth="3" opacity="0.35" strokeLinecap="round" /></g>,
  samosa: <g>{[[-11, 5, 0.85], [11, 7, 0.95]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -29Q5 -28 21 11Q22 17 15 17H-15Q-22 17 -21 11Q-5 -28 0 -29Z" fill="#dc9a41" /><path d="M0 -29Q5 -28 21 11Q22 17 15 17H4Q9 -4 0 -29Z" fill="#b97325" /><path d="M-13 12h22" stroke="#f0c277" strokeWidth="2.6" strokeLinecap="round" /></g>)}</g>,
  biscuit: <g>{[[-9, 7], [8, -6]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={17} fill="#d49a50" /><circle cx={x - 1} cy={y - 1.5} r={14.6} fill="#edc182" />{[[-6, -5], [5, -6], [0, 2], [-6, 6], [7, 5]].map(([a, b]) => <circle key={a + b * 9} cx={x + a} cy={y + b} r={1.7} fill="#9a6225" />)}</g>)}</g>,
  jalebi: <g fill="none" stroke="#f28a12" strokeWidth="6" strokeLinecap="round"><path d="M0 0Q8 -8 10 2Q8 14 -5 12Q-18 8 -15 -8Q-8 -22 8 -19Q24 -13 22 5Q17 23 -4 23" /><path d="M-1 -1Q7 -9 9 1Q7 13 -6 11Q-19 7 -16 -9" stroke="#ffc46b" strokeWidth="2" /></g>,
  potato: <g><path d="M-24 2Q-26 -16 -7 -17Q14 -21 24 -5Q28 14 8 17Q-20 20 -24 2Z" fill="#c69a5b" /><ellipse cx={3} cy={0} rx={17} ry={12} fill="#fbeab5" /></g>,
  cucumber: <g>{[[-10, 5], [11, 6], [0, -10]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={14} fill="#3f9f3c" /><circle cx={x} cy={y} r={11.6} fill="#dff3bd" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 5} rx={1.2} ry={2.6} fill="#a8cf7a" transform={`rotate(${a} ${x} ${y})`} />)}</g>)}</g>,
  sugar: <Bowl fill="#fff"><path d="M-20 -6Q0 -30 20 -6Q0 2 -20 -6Z" fill="#fff" />{DOTS.map(([x, y]) => <rect key={x} x={x} y={y - 5} width={2.6} height={2.6} fill="#c9d8e6" transform={`rotate(45 ${x} ${y})`} />)}</Bowl>,
  salt: <g><path d="M-19 -18L-15 -25H15L19 -18V24H-19Z" fill="#1c6fd1" /><path d="M8 -25H15L19 -18V24H8Z" fill="#000" opacity="0.15" /><rect x={-14} y={-9} width={26} height={16} rx={3} fill="#fff" /></g>,
  oil: <g><path d="M-6 -28H6V-18Q15 -13 15 -4V20Q15 25 10 25H-10Q-15 25 -15 20V-4Q-15 -13 -6 -18Z" fill="#ffd24a" /><rect x={-7} y={-32} width={14} height={7} rx={2} fill="#e8650a" /><rect x={-15} y={0} width={30} height={14} fill="#fff" opacity="0.85" /><path d="M-10 -8V18" stroke="#fff" strokeWidth="3" opacity="0.6" strokeLinecap="round" /></g>,
  pizza: <g><path d="M-26 -14Q0 -28 26 -14L3 25Q0 28 -3 25Z" fill="#ffd05a" /><path d="M-28 -13Q0 -31 28 -13L25 -7Q0 -22 -25 -7Z" fill="#c98240" />{[[-9, -5], [9, -4], [0, 9]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={4.6} fill="#d8351f" />)}</g>,
  bread: <g><path d="M-22 -10Q-26 -24 -8 -24H10Q27 -23 22 -9V19Q22 23 18 23H-18Q-22 23 -22 19Z" fill="#c98240" /><path d="M-18 -9Q-22 -20 -8 -20H9Q22 -19 18 -8V19H-18Z" fill="#fff3dc" /></g>,
  apple: <g><path d="M0 -13Q-13 -23 -22 -9Q-27 10 -9 23Q0 26 9 23Q27 10 22 -9Q13 -23 0 -13Z" fill="#e0263f" /><path d="M10 -17Q26 -14 20 7Q15 20 7 24Q22 6 10 -17Z" fill="#000" opacity="0.14" /><path d="M0 -13Q0 -22 5 -28" stroke="#6b4323" strokeWidth="3" fill="none" /><path d="M4 -21Q13 -31 21 -23Q13 -15 4 -21Z" fill="#48b957" /><ellipse cx={-11} cy={-4} rx={4} ry={7} fill="#fff" opacity="0.35" /></g>,
}
export const Food = ({ id, x, y, s = 1 }: { id: FoodId; x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={25} rx={24} ry={4} fill="#10240f" opacity="0.15" />{ART[id]}</g>
)
