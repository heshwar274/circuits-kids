// The shared "3D look" for every part on the board.
// Light always comes from the top-left: tops are bright, bottoms are darker,
// round things get a shiny spot, flat boards get a thick edge underneath.
// The gradients live once in the board's <defs> (<Shade3dDefs />); the parts just use them.

// put this inside the board's <defs>
export function Shade3dDefs() {
  return (
    <>
      {/* a shiny white metal socket for every connection dot */}
      <radialGradient id="g3-term" cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#f1f5f9" />
        <stop offset="1" stopColor="#b6c2d2" />
      </radialGradient>
      {/* light on top, shadow at the bottom: lay it over any box or tube */}
      <linearGradient id="g3-sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="0.65" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
      </linearGradient>
      {/* dark sides, bright middle: a standing tube (motor can, battery seen from the side) */}
      <linearGradient id="g3-tube" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000000" stopOpacity="0.3" />
        <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.25" />
        <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.35" />
      </linearGradient>
      {/* a round, bulging thing: shiny spot top-left, shadow bottom-right */}
      <radialGradient id="g3-ball" cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
        <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.15" />
        <stop offset="0.6" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.4" />
      </radialGradient>
      {/* a dent (a hole, a speaker grill, a socket): dark at the top, lit at the bottom */}
      <linearGradient id="g3-dent" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0.2" />
      </linearGradient>
    </>
  )
}

const noTap = { pointerEvents: 'none' as const }

// a flat block with a thick edge showing below it (a circuit board, a switch body…)
export function Slab({
  x,
  y,
  w,
  h,
  rx = 4,
  fill,
  edge,
  sw = 2,
  depth = 5,
  opacity,
  sheen = 0.7,
}: {
  x: number
  y: number
  w: number
  h: number
  rx?: number
  fill: string
  edge: string
  sw?: number
  depth?: number
  opacity?: number
  sheen?: number
}) {
  return (
    <g opacity={opacity}>
      <rect x={x} y={y + depth} width={w} height={h} rx={rx} fill={edge} stroke={edge} strokeWidth={sw} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={edge} strokeWidth={sw} />
      {sheen > 0 && <rect x={x} y={y} width={w} height={h} rx={rx} fill="url(#g3-sheen)" opacity={sheen} style={noTap} />}
      {/* a thin bright line along the top edge, where the light hits */}
      <rect x={x + rx} y={y + sw / 2 + 0.5} width={Math.max(0, w - 2 * rx)} height="1.6" rx="0.8" fill="white" opacity="0.45" style={noTap} />
    </g>
  )
}

// the same box shading for any shape you already drew: pass the same path
export const SheenPath = ({ d, opacity = 0.7 }: { d: string; opacity?: number }) => (
  <path d={d} fill="url(#g3-sheen)" opacity={opacity} style={noTap} />
)
export const SheenRect = ({ x, y, w, h, rx = 0, opacity = 0.7, tube = false }: { x: number; y: number; w: number; h: number; rx?: number; opacity?: number; tube?: boolean }) => (
  <rect x={x} y={y} width={w} height={h} rx={rx} fill={tube ? 'url(#g3-tube)' : 'url(#g3-sheen)'} opacity={opacity} style={noTap} />
)

// shiny round shading over a circle you already drew (knobs, caps, domes, eyes)
export const Ball = ({ cx, cy, r, opacity = 1 }: { cx: number; cy: number; r: number; opacity?: number }) => (
  <circle cx={cx} cy={cy} r={r} fill="url(#g3-ball)" opacity={opacity} style={noTap} />
)
export const BallPath = ({ d, opacity = 1 }: { d: string; opacity?: number }) => (
  <path d={d} fill="url(#g3-ball)" opacity={opacity} style={noTap} />
)

// a round thing's thickness: a darker copy peeking out below it
export const Rim = ({ cx, cy, r, fill, depth = 4 }: { cx: number; cy: number; r: number; fill: string; depth?: number }) => (
  <circle cx={cx} cy={cy + depth} r={r} fill={fill} style={noTap} />
)

// a shiny metal leg: grey wire with a bright line along it
export function MetalLeg({ x1, y1, x2, y2, width = 4, color = '#8b95a5' }: { x1: number; y1: number; x2: number; y2: number; width?: number; color?: string }) {
  // move the bright line a little towards the top-left, across the leg
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  let nx = -(y2 - y1) / len
  let ny = (x2 - x1) / len
  if (nx + ny > 0) {
    nx = -nx
    ny = -ny
  }
  const o = width * 0.22
  return (
    <g style={noTap}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <line x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o} stroke="#f1f5f9" strokeWidth={width * 0.35} strokeLinecap="round" opacity="0.9" />
    </g>
  )
}

// a shiny bent metal leg along a path (no sideways shift, just a bright core)
export const MetalPath = ({ d, width = 3.5, color = '#8b95a5' }: { d: string; width?: number; color?: string }) => (
  <g style={noTap}>
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#f1f5f9" strokeWidth={width * 0.35} strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
  </g>
)

// a connection dot that looks like a little metal socket
export const Term = ({ x, y, color = '#2563eb' }: { x: number; y: number; color?: string }) => (
  <g>
    <circle cx={x} cy={y} r="7" fill="url(#g3-term)" stroke={color} strokeWidth="3" />
    <circle cx={x - 2} cy={y - 2.2} r="1.6" fill="white" style={noTap} />
  </g>
)
