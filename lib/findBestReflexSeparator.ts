import type { Point } from "@tscircuit/find-convex-regions"
import type { ChokepointEliminationOptions } from "./chokepointElimination"
import { isInteriorChord } from "./isInteriorChord"

const EPSILON = 1e-9

export function findBestReflexSeparator(
  polygon: Point[],
  params: {
    options: ChokepointEliminationOptions
    totalArea: number
    scale: number
    evaluatedChords: Set<string>
    initialBest: { i: number; j: number; score: number } | null
  },
): { i: number; j: number; score: number } | null {
  const { options, totalArea, scale, evaluatedChords } = params
  let best = params.initialBest

  let signedArea2 = 0
  for (let idx = 0; idx < polygon.length; idx++) {
    const a = polygon[idx]
    const b = polygon[(idx + 1) % polygon.length]
    if (a && b) signedArea2 += a.x * b.y - b.x * a.y
  }
  const orientation = Math.sign(signedArea2)

  const reflexIndices: number[] = []
  for (let idx = 0; idx < polygon.length; idx++) {
    const prev = polygon[(idx - 1 + polygon.length) % polygon.length]
    const curr = polygon[idx]
    const next = polygon[(idx + 1) % polygon.length]
    if (!prev || !curr || !next) continue
    const prevLen = Math.hypot(prev.x - curr.x, prev.y - curr.y)
    const nextLen = Math.hypot(curr.x - next.x, curr.y - next.y)
    const crossVal =
      (curr.x - prev.x) * (next.y - prev.y) -
      (curr.y - prev.y) * (next.x - prev.x)
    if (
      prevLen > EPSILON &&
      nextLen > EPSILON &&
      (orientation * crossVal) / (prevLen * nextLen) < -1e-4
    ) {
      reflexIndices.push(idx)
    }
  }

  for (let aIdx = 0; aIdx < reflexIndices.length; aIdx++) {
    const i = reflexIndices[aIdx]
    if (i === undefined) continue
    for (let bIdx = aIdx + 1; bIdx < reflexIndices.length; bIdx++) {
      const j = reflexIndices[bIdx]
      if (j === undefined) continue
      const key = i < j ? `${i}_${j}` : `${j}_${i}`
      if (evaluatedChords.has(key)) continue
      const pI = polygon[i]
      const pJ = polygon[j]
      if (!pI || !pJ) continue
      const neckRatio = Math.hypot(pI.x - pJ.x, pI.y - pJ.y) / scale
      if (neckRatio > options.maxNeckRatio) continue
      if (!isInteriorChord(polygon, { i, j })) continue

      const subPoly: Point[] = []
      let cursor = i
      while (true) {
        const pt = polygon[cursor]
        if (pt) subPoly.push(pt)
        if (cursor === j) break
        cursor = (cursor + 1) % polygon.length
      }
      let subArea2 = 0
      for (let s = 0; s < subPoly.length; s++) {
        const u = subPoly[s]
        const v = subPoly[(s + 1) % subPoly.length]
        if (u && v) subArea2 += u.x * v.y - v.x * u.y
      }
      const sideArea = Math.abs(subArea2) / 2
      const balance = Math.min(sideArea, totalArea - sideArea) / totalArea
      if (balance < options.minSplitBalanceRatio) continue
      const score = neckRatio / Math.max(balance, EPSILON)
      if (!best || score < best.score) {
        best = { i, j, score }
      }
    }
  }

  return best
}
