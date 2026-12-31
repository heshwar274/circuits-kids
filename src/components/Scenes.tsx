import { BbInsideScene, BbLookScene, BbMistakeScene, BbPushScene, BbShareScene } from './BreadboardScenes'
import { FindGndScene, LedLegsScene, PlusMinusScene, ShortWireScene, WhichSidesScene, WireBreakScene, WireOneScene, WireSensorScene, WireTwoScene, WireWhyScene } from './WireScenes'
import { CodeCompareScene, CodeFloatScene, CodeForScene, CodeIfScene, CodeListenScene, CodeSerialScene } from './CodeScenes2'
import {
  CodeAnatomyScene,
  CodeCaseScene,
  CodeDelayScene,
  CodeHighLowScene,
  CodeIntroScene,
  CodeMsScene,
  CodePinModeScene,
  CodeSemicolonScene,
  CodeStepBlinkScene,
  CodeStepLightScene,
  CodeTypesScene,
  CodeUploadScene,
  CodeVariableScene,
} from './CodeScenes'
import { LibIncludeScene, LibInstallScene, LibMatchScene, LibPhoneScene, LibUseScene, LibWhyScene } from './LibraryScenes'
import type { ComponentType } from 'react'
import { SensorGameScene } from './SensorGames'
import {
  MagCoilScene,
  MagCraneScene,
  MagDistanceScene,
  MagEarthScene,
  MagFieldScene,
  MagGeneratorScene,
  MagMotorScene,
  MagPolesScene,
  MagStickScene,
  MagWindScene,
  MagWireScene,
} from './MagnetScenes'
import { MagBikeScene, MagCodeCraneScene, MagReedScene, MagRegenScene, MagServoScene, MagSpeakerScene, MagWaveScene } from './MagnetMoments'
import type { SceneName } from '../missions'
import { BRANCH, CODE, INK, LANE, LOOP, VIEW } from './sceneGeometry'
import type { BulbState } from './sceneGeometry'
import { Battery, Break, Bulb, Dots, Res, Wire } from './ScenePieces'
import {
  AddParallelScene,
  AddSeriesScene,
  BreakParallelScene,
  BreakSeriesScene,
  ColorPickScene,
  FixGapScene,
  KnobTurnScene,
  PickResistorScene,
  PumpTapScene,
  VoltSliderScene,
} from './InteractiveScenes'
import type { InteractProps } from './InteractiveScenes'
import {
  ButtonHoldScene,
  ButtonSpringScene,
  BuzzerBackwardsScene,
  BuzzerScene,
  DoorbellScene,
  SwitchVsButtonScene,
} from './PartScenes'
import {
  MotorScene,
  TransistorScene,
  TransistorTapScene,
  ArduinoScene,
  BlocksScene,
  LoopFlowScene,
  AnalogDigitalScene,
  PwmScene,
  PwmSliderScene,
  SerialScene,
  VariableScene,
  SensorNumberScene,
  RelayScene,
  ServoScene,
  RgbMixScene,
  LcdScene,
  RobotScene,
  SmartHomeScene,
  Esp32Scene,
  WifiScene,
  CloudScene,
} from './ChipScenes'
import {
  AndGateScene,
  DividerScene,
  LdrScene,
  LdrSunScene,
  LightDividerScene,
  MeterProbeScene,
  MeterScene,
  OrGateScene,
  PotInsideScene,
  SwitchClosedScene,
  SwitchOpenScene,
  SwitchTapScene,
} from './MoreScenes'

// Animated pictures for lesson slides. All drawn in a 300 × 185 box.

// ---------- the circuit-loop scenes ----------

type LoopConfig = {
  volts?: string
  bulb: BulbState
  resistors: 'none' | 'one' | 'series' | 'parallel'
  broken?: 'main' | 'branch'
  dots: number
  dur: number
}

const LOOP_SCENES: Partial<Record<SceneName, LoopConfig>> = {
  loop: { bulb: 'bright', resistors: 'none', dots: 8, dur: 4 },
  resistor: { bulb: 'bright', resistors: 'one', dots: 4, dur: 8 },
  burnt: { bulb: 'burnt', resistors: 'none', dots: 16, dur: 1.5 },
  ohm: { bulb: 'soft', resistors: 'one', dots: 3, dur: 10 },
  open: { bulb: 'off', resistors: 'none', broken: 'main', dots: 0, dur: 1 },
  pushLow: { volts: '3V', bulb: 'soft', resistors: 'none', dots: 3, dur: 8 },
  pushHigh: { volts: '9V', bulb: 'bright', resistors: 'none', dots: 10, dur: 3 },
  series: { bulb: 'soft', resistors: 'series', dots: 3, dur: 11 },
  seriesBroken: { bulb: 'off', resistors: 'series', broken: 'main', dots: 0, dur: 1 },
  parallel: { bulb: 'bright', resistors: 'parallel', dots: 8, dur: 5 },
  parallelBroken: { bulb: 'soft', resistors: 'parallel', broken: 'branch', dots: 4, dur: 8 },
}

function LoopScene({ c }: { c: LoopConfig }) {
  const parallel = c.resistors === 'parallel'
  const paths = parallel && c.broken !== 'branch' ? [LOOP, BRANCH] : [LOOP]
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <Wire d={LOOP} />
      {parallel && <Wire d={LANE} />}
      <Battery volts={c.volts} />

      {c.resistors === 'one' && <Res cx={150} cy={130} />}
      {c.resistors === 'series' && (
        <>
          <Res cx={105} cy={130} />
          <Res cx={195} cy={130} />
        </>
      )}
      {parallel && (
        <>
          <Res cx={150} cy={130} />
          <Res cx={150} cy={165} />
        </>
      )}

      {c.broken === 'main' && <Break x={150} y={130} />}
      {c.broken === 'branch' && <Break x={100} y={165} />}

      <Bulb state={c.bulb} />
      {c.dots > 0 && <Dots paths={paths} count={c.dots} dur={c.dur} />}
    </svg>
  )
}

// ---------- special scenes ----------

// zoom into a copper wire: atoms stay put, electrons drift along
function WireScene() {
  const lanes = [70, 85, 100]
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <defs>
        <clipPath id="tube">
          <rect x="10" y="55" width="280" height="60" rx="30" />
        </clipPath>
      </defs>
      <text x="150" y="40" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#9a3412">
        inside a copper wire 🔍
      </text>
      <rect x="10" y="55" width="280" height="60" rx="30" fill="#fdba74" stroke={INK} strokeWidth="3" />
      <g clipPath="url(#tube)">
        {/* atoms */}
        {[40, 90, 140, 190, 240].flatMap((x) =>
          [70, 100].map((y) => (
            <circle key={`${x}-${y}`} cx={y === 100 ? x + 25 : x} cy={y} r="10" fill="#c2410c" opacity="0.6" />
          ))
        )}
        {/* electrons */}
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <circle r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5">
              <animateMotion
                dur="6s"
                repeatCount="indefinite"
                begin={`-${i * 0.5}s`}
                path={`M -10 ${lanes[i % 3]} H 310`}
              />
            </circle>
          </g>
        ))}
      </g>
      <circle cx="40" cy="150" r="8" fill="#c2410c" opacity="0.6" />
      <text x="54" y="155" fontSize="14" fontWeight="bold" fill="#334155">atom</text>
      <circle cx="150" cy="150" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
      <text x="162" y="155" fontSize="14" fontWeight="bold" fill="#334155">electron →</text>
    </svg>
  )
}

// water in pipes: pump = battery, water wheel = bulb
function WaterScene() {
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <path d={LOOP} fill="none" stroke="#475569" strokeWidth="16" strokeLinejoin="round" />
      <path d={LOOP} fill="none" stroke="#bae6fd" strokeWidth="11" strokeLinejoin="round" />
      <Dots paths={[LOOP]} count={14} dur={5} fill="#38bdf8" stroke="#0369a1" />

      {/* pump */}
      <circle cx="50" cy="85" r="24" fill="#0ea5e9" stroke={INK} strokeWidth="3" />
      <g>
        <line x1="50" y1="67" x2="50" y2="103" stroke="white" strokeWidth="5" strokeLinecap="round" />
        <line x1="32" y1="85" x2="68" y2="85" stroke="white" strokeWidth="5" strokeLinecap="round" />
        <animateTransform attributeName="transform" type="rotate" from="0 50 85" to="360 50 85" dur="2s" repeatCount="indefinite" />
      </g>

      {/* water wheel */}
      <circle cx="150" cy="40" r="22" fill="white" stroke={INK} strokeWidth="3" />
      <g>
        {[0, 45, 90, 135].map((a) => (
          <line key={a} x1="150" y1="20" x2="150" y2="60" stroke="#0369a1" strokeWidth="4" transform={`rotate(${a} 150 40)`} />
        ))}
        <animateTransform attributeName="transform" type="rotate" from="0 150 40" to="360 150 40" dur="3s" repeatCount="indefinite" />
      </g>

      <text x="150" y="162" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#334155">
        pump = battery · water = electrons · wheel = bulb
      </text>
    </svg>
  )
}

// a pipe that narrows in the middle, like a resistor
function NarrowScene() {
  const lanes = [65, 85, 105]
  const squeeze = (y: number) => 85 + (y - 85) * 0.35
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <path
        d="M 0 50 H 110 L 130 75 H 170 L 190 50 H 300 V 120 H 190 L 170 95 H 130 L 110 120 H 0 Z"
        fill="#bae6fd"
        stroke="#475569"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {Array.from({ length: 15 }).map((_, i) => {
        const y = lanes[i % 3]
        return (
          <circle key={i} r="5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5">
            <animateMotion
              dur="9s"
              repeatCount="indefinite"
              begin={`-${i * 0.6}s`}
              path={`M -10 ${y} H 110 L 130 ${squeeze(y)} H 170 L 190 ${y} H 310`}
            />
          </circle>
        )
      })}
      <text x="150" y="30" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#334155">
        the squeeze = the resistor
      </text>
      <Res cx={150} cy={152} />
      <text x="150" y="182" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#64748b">
        a resistor works like a narrow pipe
      </text>
    </svg>
  )
}

// a big resistor glowing warm, with heat waves rising
function HeatScene() {
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <line x1="10" y1="120" x2="290" y2="120" stroke={INK} strokeWidth="8" />
      <ellipse cx="150" cy="120" rx="80" ry="40" fill="#f97316" opacity="0.25">
        <animate attributeName="opacity" values="0.15;0.4;0.15" dur="1.5s" repeatCount="indefinite" />
      </ellipse>
      <g transform="translate(150 120) scale(2) translate(-150 -120)">
        <Res cx={150} cy={120} hot />
      </g>
      {[110, 150, 190].map((x, i) => (
        <path
          key={x}
          d={`M ${x} 80 q 8 -10 0 -20 q -8 -10 0 -20`}
          fill="none"
          stroke="#ef4444"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <animate attributeName="opacity" values="0;1;0" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 10;0 -10" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
        </path>
      ))}
      <Dots paths={['M -10 120 H 310']} count={6} dur={5} />
      <text x="150" y="178" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#b91c1c">
        🔥 electrons bump into atoms → heat
      </text>
    </svg>
  )
}

// a big resistor with labelled bands, and the colour code below

function ColorCodeScene() {
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <line x1="20" y1="60" x2="280" y2="60" stroke={INK} strokeWidth="6" />
      <rect x="70" y="35" width="160" height="50" rx="25" fill="#fde68a" stroke={INK} strokeWidth="3" />
      <rect x="98" y="37" width="14" height="46" fill="#f97316" />
      <rect x="124" y="37" width="14" height="46" fill="#f97316" />
      <rect x="150" y="37" width="14" height="46" fill="#92400e" />
      <rect x="196" y="37" width="10" height="46" fill="#ca8a04" />

      <text x="105" y="25" fontSize="16" fontWeight="bold" textAnchor="middle" fill={INK}>3</text>
      <text x="131" y="25" fontSize="16" fontWeight="bold" textAnchor="middle" fill={INK}>3</text>
      <text x="157" y="25" fontSize="14" fontWeight="bold" textAnchor="middle" fill={INK}>+0</text>
      <text x="201" y="25" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#a16207">±5%</text>
      <text x="150" y="112" fontSize="20" fontWeight="bold" textAnchor="middle" fill="#b45309">
        = 330 Ω
      </text>

      {CODE.map((k, i) => (
        <g key={k.name}>
          <rect x={10 + i * 28.5} y="135" width="24" height="24" rx="5" fill={k.c} stroke={INK} strokeWidth="1.5" />
          <text x={22 + i * 28.5} y="152" fontSize="13" fontWeight="bold" textAnchor="middle" fill={k.t}>
            {i}
          </text>
        </g>
      ))}
      <text x="150" y="178" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#64748b">
        the colour code
      </text>
    </svg>
  )
}

// a knob (potentiometer) turning, making a bulb brighter and dimmer
function KnobScene() {
  const turn = { dur: '4s', repeatCount: 'indefinite' }
  return (
    <svg viewBox={VIEW} className="mx-auto h-48 w-full max-w-sm">
      <path d="M 90 70 H 210" stroke={INK} strokeWidth="6" />
      <path d="M 90 70 V 150 H 210 V 80" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="130" y="135" width="40" height="30" rx="8" fill="#f59e0b" stroke={INK} strokeWidth="3" />
      <text x="150" y="156" fontSize="12" fontWeight="bold" textAnchor="middle" fill={INK}>+ −</text>

      {/* bulb, brightness follows the knob */}
      <circle cx="90" cy="70" r="40" fill="#fde047">
        <animate attributeName="opacity" values="0.05;0.6;0.05" {...turn} />
      </circle>
      <circle cx="90" cy="70" r="22" fill="#fef08a" stroke={INK} strokeWidth="3" />

      {/* knob */}
      <circle cx="210" cy="75" r="32" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
      <g>
        <line x1="210" y1="75" x2="210" y2="49" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
        <animateTransform attributeName="transform" type="rotate" values="-120 210 75;120 210 75;-120 210 75" {...turn} />
      </g>
      <circle cx="210" cy="75" r="6" fill={INK} />
      <text x="172" y="125" fontSize="12" fontWeight="bold" fill="#64748b">dim</text>
      <text x="228" y="125" fontSize="12" fontWeight="bold" fill="#64748b">bright</text>
    </svg>
  )
}

const INTERACTIVE: Partial<Record<SceneName, ComponentType<InteractProps>>> = {
  pumpTap: PumpTapScene,
  voltSlider: VoltSliderScene,
  fixGap: FixGapScene,
  pickResistor: PickResistorScene,
  colorPick: ColorPickScene,
  knobTurn: KnobTurnScene,
  addSeries: AddSeriesScene,
  addParallel: AddParallelScene,
  breakSeries: BreakSeriesScene,
  breakParallel: BreakParallelScene,
  switchTap: SwitchTapScene,
  andGate: AndGateScene,
  orGate: OrGateScene,
  meterProbe: MeterProbeScene,
  divider: DividerScene,
  ldrSun: LdrSunScene,
  lightDivider: LightDividerScene,
  buttonHold: ButtonHoldScene,
  transistorTap: TransistorTapScene,
  pwmSlider: PwmSliderScene,
  rgbMix: RgbMixScene,
  codeAnatomy: CodeAnatomyScene,
  codeSemicolon: CodeSemicolonScene,
  codeHighLow: CodeHighLowScene,
  codeCase: CodeCaseScene,
  codeStepLight: CodeStepLightScene,
  codeStepBlink: CodeStepBlinkScene,
  codeDelay: CodeDelayScene,
  codeVariable: CodeVariableScene,
  codeListen: CodeListenScene,
  codeIf: CodeIfScene,
  codeCompare: CodeCompareScene,
  codeFor: CodeForScene,
  codeSerial: CodeSerialScene,
  libWhy: LibWhyScene,
  libInclude: LibIncludeScene,
  libInstall: LibInstallScene,
  libUse: LibUseScene,
  libPhone: LibPhoneScene,
  libMatch: LibMatchScene,
  magStick: MagStickScene,
  magField: MagFieldScene,
  magPoles: MagPolesScene,
  magDistance: MagDistanceScene,
  magWire: MagWireScene,
  magCoil: MagCoilScene,
  magCrane: MagCraneScene,
  magMotor: MagMotorScene,
  magGenerator: MagGeneratorScene,
  magWind: MagWindScene,
  magCodeCrane: MagCodeCraneScene,
  magReed: MagReedScene,
  magRegen: MagRegenScene,
  wireOne: WireOneScene,
  wireTwo: WireTwoScene,
  wireBreak: WireBreakScene,
  plusMinus: PlusMinusScene,
  ledLegs: LedLegsScene,
  findGnd: FindGndScene,
  wireSensor: WireSensorScene,
  whichSides: WhichSidesScene,
  shortWire: ShortWireScene,
  bbInside: BbInsideScene,
  bbPush: BbPushScene,
  bbMistake: BbMistakeScene,
  bbShare: BbShareScene,
}

const STATIC: Partial<Record<SceneName, ComponentType>> = {
  switchOpen: SwitchOpenScene,
  switchClosed: SwitchClosedScene,
  meter: MeterScene,
  potInside: PotInsideScene,
  ldr: LdrScene,
  buttonSpring: ButtonSpringScene,
  switchVsButton: SwitchVsButtonScene,
  buzzer: BuzzerScene,
  buzzerBackwards: BuzzerBackwardsScene,
  doorbell: DoorbellScene,
  motor: MotorScene,
  transistor: TransistorScene,
  arduino: ArduinoScene,
  blocks: BlocksScene,
  loopFlow: LoopFlowScene,
  analogDigital: AnalogDigitalScene,
  pwm: PwmScene,
  serial: SerialScene,
  variable: VariableScene,
  sensorNumber: SensorNumberScene,
  relay: RelayScene,
  servo: ServoScene,
  lcd: LcdScene,
  robot: RobotScene,
  smartHome: SmartHomeScene,
  esp32: Esp32Scene,
  wifi: WifiScene,
  cloud: CloudScene,
  codeIntro: CodeIntroScene,
  codeUpload: CodeUploadScene,
  codePinMode: CodePinModeScene,
  codeMs: CodeMsScene,
  codeTypes: CodeTypesScene,
  codeFloat: CodeFloatScene,
  magEarth: MagEarthScene,
  magSpeaker: MagSpeakerScene,
  magBike: MagBikeScene,
  magServo: MagServoScene,
  magWave: MagWaveScene,
  wireWhy: WireWhyScene,
  bbLook: BbLookScene,
}

const NO_INTERACT: InteractProps = { waiting: false, onDone: () => {}, onTry: () => {} }

export default function Scene({ name, interact = NO_INTERACT }: { name: SceneName; interact?: InteractProps }) {
  if (name.startsWith('game:')) return <SensorGameScene key={name} id={name.slice(5)} {...interact} />
  const Interactive = INTERACTIVE[name]
  if (Interactive) return <Interactive {...interact} />
  const Static = STATIC[name]
  if (Static) return <Static />
  const loop = LOOP_SCENES[name]
  if (loop) return <LoopScene c={loop} />
  if (name === 'wire') return <WireScene />
  if (name === 'water') return <WaterScene />
  if (name === 'narrow') return <NarrowScene />
  if (name === 'heat') return <HeatScene />
  if (name === 'colorcode') return <ColorCodeScene />
  if (name === 'knob') return <KnobScene />
  return null
}
