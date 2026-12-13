import { umlLabel, type End } from './model'
import type { Pt } from './geometry'

export type Notation = 'crow' | 'uml'

/**
 * The symbol at one end of a line. `p` is on the table's border, `u` points away from it.
 * Crow's foot: the max symbol sits against the table, the min symbol just outside it.
 */
export function EndGlyph({ p, u, end, notation }: { p: Pt; u: Pt; end: End; notation: Notation }) {
  const n = { x: -u.y, y: u.x }
  const at = (d: number, side = 0) => ({
    x: p.x + u.x * d + n.x * side,
    y: p.y + u.y * d + n.y * side,
  })
  const line = (a: Pt, b: Pt) => `M${a.x},${a.y} L${b.x},${b.y}`

  // UML multiplicities are drawn as clickable pills by RelEdge, above the tables.
  if (notation === 'uml') return null

  const parts: string[] = []
  if (end.max === 'many') {
    const tip = at(15)
    parts.push(line(at(0, 8), tip), line(at(0), tip), line(at(0, -8), tip))
  } else {
    parts.push(line(at(9, 7), at(9, -7)))
  }
  if (end.min === 1) parts.push(line(at(21, 7), at(21, -7)))
  const c = at(25)
  return (
    <g className="erd-glyph">
      <path d={parts.join(' ')} />
      {end.min === 0 && <circle cx={c.x} cy={c.y} r={4.5} />}
    </g>
  )
}

/** A small standalone picture of an end, for pickers and the palette. */
export function EndIcon({ end, notation, className = '' }: { end: End; notation: Notation; className?: string }) {
  if (notation === 'uml') {
    return (
      <span className={`inline-flex h-6 min-w-10 items-center justify-center font-mono text-xs font-semibold ${className}`}>{umlLabel(end)}</span>
    )
  }
  // Table on the left, line running right.
  return (
    <svg viewBox="0 0 44 24" className={`h-6 w-11 ${className}`} aria-hidden="true">
      <rect x="0" y="2" width="3" height="20" rx="1" className="fill-slate-400" />
      <path d="M3,12 L44,12" className="erd-glyph" fill="none" />
      <EndGlyph p={{ x: 3, y: 12 }} u={{ x: 1, y: 0 }} end={end} notation="crow" />
    </svg>
  )
}
