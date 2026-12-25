import { FREE, UNO } from './access'
import type { Access } from './access'
import { chapterItems } from './badges'
import { CHAPTERS } from './path'

// in a few words, for the lists
export function accessText(access: Access): string {
  if (access === null) return '✅ Everything (without 📖 My school book)'
  if (!access.length) return '🔒 Nothing'
  const main = CHAPTERS.flatMap((ch, i) => (ch.grade ? [] : chapterItems(i))).filter((p) => access.includes(p.id)).length
  const chapters = access.filter((k) => k.startsWith('book:')).length
  return [
    main && `📚 ${main} lessons and missions`,
    access.includes(FREE) && '🎨 Free Build',
    chapters && `📖 ${chapters} book chapters`,
    access.includes(UNO) && '🔌 real Arduino',
  ]
    .filter(Boolean)
    .join(' · ')
}
