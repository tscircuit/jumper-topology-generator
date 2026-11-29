import { expect, test } from "bun:test"
import { splitPolygonsOnChokepoints } from "../lib/chokepointElimination"

test("splits hourglass chokepoint even when greedy ear clipping cuts across the waist", () => {
  const hourglass = [
    { x: -0.1, y: 0 },
    { x: -3, y: -4 },
    { x: 3, y: -4 },
    { x: 0.1, y: 0 },
    { x: 3, y: 4 },
    { x: -3, y: 4 },
  ]
  const split = splitPolygonsOnChokepoints([hourglass], {
    maxNeckRatio: 0.2,
    minSplitBalanceRatio: 0.2,
  })
  expect(split.length).toBe(2)
})
