// 📋 What the teacher writes on the board, and the students into their notebooks
export function Blackboard({ lines, big }: { lines: string[]; big?: boolean }) {
  return (
    <div className={`print-board break-inside-avoid rounded-2xl border-8 border-amber-900 bg-emerald-950 font-bold leading-relaxed text-white print:border-2 print:border-slate-700 print:bg-white print:text-slate-900 ${big ? 'space-y-3 p-6 text-2xl' : 'space-y-1 p-4 text-base'}`}>
      {lines.map((x, i) => <p key={x} className={i ? '' : 'text-amber-200 print:text-slate-900'}>{x}</p>)}
    </div>
  )
}
