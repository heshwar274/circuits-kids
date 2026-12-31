import { FREE, NEW_THINGS, PHONE, UNO, courseCap, gradesIn } from './access'
import type { Access } from './access'
import { chapterItems } from './badges'
import { CHAPTERS } from './path'

// in a few words, for the lists
export function accessText(access: Access): string {
  if (access === null) return '✅ Everything (without 📖 My school book, 🤖 Arduino courses, 📱 real phone and 🆕 new things)'
  if (!access.length) return '🔒 Nothing'
  const main = CHAPTERS.flatMap((ch, i) => (ch.grade ? [] : chapterItems(i))).filter((p) => access.includes(p.id)).length
  const chapters = access.filter((k) => k.startsWith('book:')).length
  const courses = gradesIn(access, 'course').filter((g) => courseCap(access, g) > 0).sort((a, b) => a - b)
  return [
    main && `📚 ${main} lessons and missions`,
    access.includes(FREE) && '🎨 Free Build',
    chapters && `📖 ${chapters} book chapters`,
    courses.length > 0 && `🤖 Arduino course: Class ${courses.join(', ')}`,
    access.includes(PHONE) && '📱 real phone',
    access.includes(UNO) && '🔌 real Arduino',
    ...NEW_THINGS.filter((x) => access.includes(x.key)).map((x) => `${x.emoji} ${x.name}`),
  ]
    .filter(Boolean)
    .join(' · ')
}
