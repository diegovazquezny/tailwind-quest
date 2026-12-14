export interface Pt {
  x: number
  y: number
}
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

const len = (p: Pt) => Math.hypot(p.x, p.y) || 1
export const unit = (p: Pt): Pt => ({ x: p.x / len(p), y: p.y / len(p) })
export const center = (b: Box): Pt => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })

/** Where the ray from `from` (inside the box) toward `to` leaves the box. */
export function exitPoint(b: Box, from: Pt, to: Pt): Pt {
  const d = { x: to.x - from.x, y: to.y - from.y }
  const tx = d.x ? (d.x > 0 ? b.x + b.w - from.x : b.x - from.x) / d.x : Infinity
  const ty = d.y ? (d.y > 0 ? b.y + b.h - from.y : b.y - from.y) / d.y : Infinity
  const t = Math.min(tx, ty)
  return Number.isFinite(t) ? { x: from.x + d.x * t, y: from.y + d.y * t } : from
}

export interface Ends {
  /** Point on each table's border and the direction pointing away from that table along the line. */
  s: Pt
  su: Pt
  t: Pt
  tu: Pt
  /** SVG path for the line. */
  path: string
}

/**
 * A straight line between two tables, shifted sideways by `offset` so parallel
 * relationships between the same pair don't overlap.
 */
export function straightEnds(a: Box, b: Box, offset = 0): Ends {
  const ca = center(a)
  const cb = center(b)
  const u = unit({ x: cb.x - ca.x, y: cb.y - ca.y })
  const n = { x: -u.y, y: u.x }
  const fa = { x: ca.x + n.x * offset, y: ca.y + n.y * offset }
  const fb = { x: cb.x + n.x * offset, y: cb.y + n.y * offset }
  const s = exitPoint(a, fa, fb)
  const t = exitPoint(b, fb, fa)
  return {
    s,
    su: u,
    t,
    tu: { x: -u.x, y: -u.y },
    path: `M${s.x},${s.y} L${t.x},${t.y}`,
  }
}

/**
 * A loop off the bottom-right corner for a table related to itself (the top-right is the Delete button's).
 * The ends sit between the corner and the edge handles; extra loops nest outside the first.
 */
export function selfLoopEnds(b: Box, index = 0): Ends {
  const s = { x: b.x + b.w, y: b.y + b.h * 0.75 - Math.min(index * 8, b.h * 0.2) }
  const t = { x: b.x + b.w * 0.75 - index * 14, y: b.y + b.h }
  const reach = 90 + index * 30
  const c1 = { x: s.x + reach, y: s.y }
  const c2 = { x: t.x, y: t.y + reach }
  return { s, su: { x: 1, y: 0 }, t, tu: { x: 0, y: 1 }, path: `M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${t.x},${t.y}` }
}
