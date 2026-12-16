// ======================================================================
// 📖 My school book: chapters of real school books, linked to our own missions and lessons.
// Chapter names come from the book; the words about them are our own (never copy text from a book).
// ======================================================================

export type BookChapter = {
  board: string
  book: string
  grade: number // the school class: 7 = Class 7
  no: number // chapter number in the book
  title: string
  emoji: string
  about: string
  items: { id: string; why: string }[] // ids from path.ts, in the order to do them
}

export const BOOK_CHAPTERS: BookChapter[] = [
  {
    board: 'NCERT',
    book: 'Curiosity',
    grade: 7,
    no: 3,
    title: 'Electricity: Circuits and their Components',
    emoji: '🔦',
    about: 'Electricity needs a full loop to flow. Build a lamp like the one in a torch, then add a switch to turn it ON and OFF.',
    items: [
      { id: 'glow', why: 'Join a battery and an LED in a full loop.' },
      { id: 'learn-switches', why: 'See how a switch opens and closes the loop.' },
      { id: 'switch', why: 'Add a switch and control your lamp.' },
    ],
  },
]
