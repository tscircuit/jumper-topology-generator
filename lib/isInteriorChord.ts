import type { Point } from "@tscircuit/find-convex-regions"
import { isPointStrictlyInPolygon } from "./isPointStrictlyInPolygon"

const EPSILON = 1e-9

export function isInteriorChord(
  polygon: Point[],
  chord: { i: number; j: number },
): boolean {
  const n = polygon.length
  const { i, j } = chord
  if (i === j || (i + 1) % n === j || (j + 1) % n === i) return false
  const a = polygon[i]
  const b = polygon[j]
  if (!a || !b) return false
  const chordLen = Math.hypot(a.x - b.x, a.y - b.y)
  if (chordLen <= EPSILON) return false

  for (let k = 0; k < n; k++) {
    if (k !== i && k !== j) {
      const p = polygon[k]
      if (p) {
        const crossVal = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
        const dist = Math.abs(crossVal) / chordLen
        const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)
        if (
          dist <= EPSILON &&
          dot >= -EPSILON &&
          dot <= chordLen * chordLen + EPSILON
        ) {
          return false
        }
      }
    }
    const nextK = (k + 1) % n
    if (k === i || k === j || nextK === i || nextK === j) continue
    const c = polygon[k]
    const d = polygon[nextK]
    if (!c || !d) continue
    const d1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    const d2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x)
    const d3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x)
    const d4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x)
    if (
      ((d1 > EPSILON && d2 < -EPSILON) || (d1 < -EPSILON && d2 > EPSILON)) &&
      ((d3 > EPSILON && d4 < -EPSILON) || (d3 < -EPSILON && d4 > EPSILON))
    ) {
      return false
    }
  }

  return isPointStrictlyInPolygon(
    { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    polygon,
  )
}
