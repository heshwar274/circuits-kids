import { CLASS_6 } from './class6'
import { CLASS_7 } from './class7'
import { CLASS_8 } from './class8'
import { CLASS_9 } from './class9'
import { CLASS_10 } from './class10'
import { LABS_6 } from '../lab/class6'
import { LABS_7 } from '../lab/class7'
import { LABS_8 } from '../lab/class8'
import { LABS_9 } from '../lab/class9'
import { LABS_10 } from '../lab/class10'
import type { BookMission } from './kit'

// every mission made for a chapter of a school book, class by class, in the order of the book
export const BOOK_MISSIONS: BookMission[] = [...CLASS_6, ...LABS_6, ...CLASS_7, ...LABS_7, ...CLASS_8, ...LABS_8, ...CLASS_9, ...LABS_9, ...CLASS_10, ...LABS_10]
