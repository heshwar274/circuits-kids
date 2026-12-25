// 👆 A place in a picture that can be tapped: a dashed orange ring that breathes. show={false}: tappable, without the ring.

const RING = { fill: 'none', stroke: '#f59e0b', strokeWidth: 3, strokeDasharray: '6 5' }
type HotProps = { x: number; y: number; r: number; label: string; onTap: () => void; show?: boolean }

export default function Hot({ x, y, r, label, onTap, show = true }: HotProps) {
  return (
    <g role="button" tabIndex={0} aria-label={label} onClick={onTap} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTap()} style={{ cursor: 'pointer' }}>
      <circle cx={x} cy={y} r={r} fill="#fff" opacity="0" />
      {show && <circle cx={x} cy={y} r={r - 4} {...RING}><animate attributeName="r" values={`${r - 7};${r - 2};${r - 7}`} dur="1.4s" repeatCount="indefinite" /></circle>}
    </g>
  )
}
