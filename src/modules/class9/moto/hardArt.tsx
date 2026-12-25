import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Drone, MapPic } from './art'

// the pictures of the harder steps
export const Trip = ({ k, t, line }: { k: number; t: number; line: boolean }) => <MapPic><path d="M110 190H260V40" stroke="#2563eb" strokeWidth="5" strokeDasharray="10 7" fill="none" />{line && <path d={`M110 190L${mix(110, 260, k)} ${mix(190, 40, k)}`} stroke="#dc2626" strokeWidth="6" />}<Drone x={line ? 260 : k < 0.5 ? mix(110, 260, k * 2) : 260} y={(line ? 40 : k < 0.5 ? 190 : mix(190, 40, k * 2 - 1)) - 10} s={0.55} t={t} /></MapPic>
export const Two = ({ fill = 0, k = 1 }: { fill?: number; k?: number }) => <g><rect width={460} height={264} fill="#eef6fb" /><path d="M90 170L190 70V170Z" fill="#fbbf24" opacity={fill >= 1 ? 0.9 : 0.25} /><rect x={190} y={70} width={150} height={100} fill="#34d399" opacity={fill >= 2 ? 0.9 * k : 0.25} /><path d="M90 24V170H390" stroke="#334155" strokeWidth="5" fill="none" /><path d="M90 170L190 70H340" stroke="#dc2626" strokeWidth="6" fill="none" /><Txt x={62} y={76} size={17}>10</Txt><Txt x={190} y={194} size={17}>4 s</Txt><Txt x={340} y={194} size={17}>10 s</Txt><Txt x={144} y={36} size={16}>velocity in m/s</Txt></g>
