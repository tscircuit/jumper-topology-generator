import type { Point } from "@tscircuit/find-convex-regions"

const EPSILON = 1e-9

export function isPointStrictlyInPolygon(
  point: Point,
  polygon: Point[],
): boolean {
  let inside = false
  const n = polygon.length
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const a = polygon[j]
    const b = polygon[i]
    if (!a || !b) continue
    const edgeLen = Math.hypot(a.x - b.x, a.y - b.y)
    if (edgeLen > EPSILON) {
      const crossVal =
        (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)
      const dist = Math.abs(crossVal) / edgeLen
      const dot = (point.x - a.x) * (b.x - a.x) + (point.y - a.y) * (b.y - a.y)
      if (
        dist <= EPSILON &&
        dot >= -EPSILON &&
        dot <= edgeLen * edgeLen + EPSILON
      ) {
        return false
      }
    }
    if (a.y > point.y !== b.y > point.y) {
      const xIntersect = a.x + ((point.y - a.y) * (b.x - a.x)) / (b.y - a.y)
      if (point.x < xIntersect) inside = !inside
    }
  }
  return inside
}
