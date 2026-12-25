import Strip from '../game/Strip'
import { NEEDS } from './team'

// the row of steps above every level: what a strong team needs
export const TeamStrip = ({ at }: { at: number }) => <Strip steps={NEEDS} at={at} label="What a strong team needs" />
