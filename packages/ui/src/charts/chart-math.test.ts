import { describe, expect, it } from 'vitest'
import {
  clamp,
  extent,
  linePoints,
  olsRegression,
  scaleLinear,
} from './chart-math'

function parsePoints(points: string): Array<[number, number]> {
  return points.split(' ').map((pair) => {
    const [x, y] = pair.split(',').map(Number)
    return [x, y]
  })
}

describe('clamp', () => {
  it('returns values within bounds unchanged', () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(0, 0, 10)).toBe(0)
    expect(clamp(10, 0, 10)).toBe(10)
  })

  it('clamps below min and above max', () => {
    expect(clamp(-4, 0, 10)).toBe(0)
    expect(clamp(14, 0, 10)).toBe(10)
  })
})

describe('scaleLinear', () => {
  it('maps ascending domains and ranges', () => {
    const scale = scaleLinear(0, 10, 0, 100)
    expect(scale(0)).toBe(0)
    expect(scale(5)).toBe(50)
    expect(scale(10)).toBe(100)
  })

  it('maps inverted domains and inverted ranges', () => {
    const invertedDomain = scaleLinear(10, 0, 0, 100)
    expect(invertedDomain(10)).toBe(0)
    expect(invertedDomain(0)).toBe(100)
    expect(invertedDomain(5)).toBe(50)

    const invertedRange = scaleLinear(0, 10, 100, 0)
    expect(invertedRange(0)).toBe(100)
    expect(invertedRange(10)).toBe(0)
    expect(invertedRange(2.5)).toBe(75)
  })

  it('returns the range midpoint for a zero-width domain without NaN', () => {
    const scale = scaleLinear(4, 4, 10, 30)
    expect(scale(4)).toBe(20)
    expect(scale(-100)).toBe(20)
    expect(scale(100)).toBe(20)
    expect(Number.isNaN(scale(0))).toBe(false)
  })
})

describe('extent', () => {
  it('returns [0, 0] for an empty series', () => {
    expect(extent([])).toEqual([0, 0])
  })

  it('returns min and max for negative, unsorted, and single values', () => {
    expect(extent([3, -7, 12, 0])).toEqual([-7, 12])
    expect(extent([-5, -2])).toEqual([-5, -2])
    expect(extent([4])).toEqual([4, 4])
  })

  it('ignores non-finite values and falls back to [0, 0] when none are finite', () => {
    expect(extent([Number.NaN, 1, 2])).toEqual([1, 2])
    expect(extent([3, Number.NaN, -1, Number.POSITIVE_INFINITY])).toEqual([
      -1, 3,
    ])
    expect(
      extent([
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]),
    ).toEqual([0, 0])
  })
})

describe('linePoints', () => {
  it('returns an empty string for an empty series', () => {
    expect(linePoints([], 100, 50)).toBe('')
  })

  it('plots a single point at the left edge and vertical center with no NaN', () => {
    const points = parsePoints(linePoints([42], 100, 50))
    expect(points).toHaveLength(1)
    const [[x, y]] = points
    expect(Number.isFinite(x)).toBe(true)
    expect(Number.isFinite(y)).toBe(true)
    expect(Number.isNaN(x)).toBe(false)
    expect(Number.isNaN(y)).toBe(false)
    expect(x).toBe(2)
    expect(y).toBe(25)
  })

  it('renders a flat series as a horizontal midline', () => {
    const points = parsePoints(linePoints([5, 5, 5], 100, 50))
    expect(points).toHaveLength(3)
    expect(points.map(([, y]) => y)).toEqual([25, 25, 25])
    expect(points.map(([x]) => x)).toEqual([2, 50, 98])
  })

  it('distributes x evenly, maps y with inverted SVG coordinates, and respects padding', () => {
    const points = parsePoints(linePoints([0, 10, 5], 100, 50, 10))
    expect(points).toHaveLength(3)
    expect(points[0][0]).toBe(10)
    expect(points[1][0]).toBe(50)
    expect(points[2][0]).toBe(90)
    expect(points[0][1]).toBe(40)
    expect(points[1][1]).toBe(10)
    expect(points[2][1]).toBe(25)
    for (const [x, y] of points) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
      expect(x).toBeGreaterThanOrEqual(10)
      expect(x).toBeLessThanOrEqual(90)
      expect(y).toBeGreaterThanOrEqual(10)
      expect(y).toBeLessThanOrEqual(40)
    }
  })

  it('uses a default padding of 2 and stays finite within bounds', () => {
    const points = parsePoints(linePoints([-4, 0, 9, 3], 120, 80))
    expect(points[0][0]).toBe(2)
    expect(points[points.length - 1][0]).toBe(118)
    const ys = points.map(([, y]) => y)
    expect(Math.min(...ys)).toBe(2)
    expect(Math.max(...ys)).toBe(78)
    expect(ys.every((y) => Number.isFinite(y) && y >= 2 && y <= 78)).toBe(
      true,
    )
  })

  it('skips non-finite values so coordinates are always finite', () => {
    const raw = linePoints(
      [Number.NaN, 1, Number.POSITIVE_INFINITY, 2],
      100,
      50,
    )
    expect(raw).not.toMatch(/NaN|Infinity/)
    const points = parsePoints(raw)
    expect(points).toHaveLength(2)
    expect(points.map(([x]) => x)).toEqual([2, 98])
    for (const [x, y] of points) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
    }
    expect(
      linePoints([Number.NaN, Number.POSITIVE_INFINITY], 100, 50),
    ).toBe('')
  })

  it('stays finite when width, height, or padding are non-finite', () => {
    const raw = linePoints(
      [0, 10],
      Number.NaN,
      50,
      Number.POSITIVE_INFINITY,
    )
    expect(raw).not.toMatch(/NaN|Infinity/)
    const points = parsePoints(raw)
    expect(points).toHaveLength(2)
    for (const [x, y] of points) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
    }
  })

  it('clamps padding so coordinates stay inside the box', () => {
    const points = parsePoints(linePoints([0, 10, 5], 4, 100, 10))
    expect(points).toHaveLength(3)
    expect(points.map(([x]) => x)).toEqual([2, 2, 2])
    for (const [x, y] of points) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(4)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(100)
    }
  })
})

describe('olsRegression', () => {
  it('returns null for fewer than two points', () => {
    expect(olsRegression([])).toBeNull()
    expect(olsRegression([{ x: 1, y: 2 }])).toBeNull()
  })

  it('returns null for zero x-variance or zero y-variance', () => {
    expect(
      olsRegression([
        { x: 2, y: 1 },
        { x: 2, y: 4 },
        { x: 2, y: 9 },
      ]),
    ).toBeNull()
    expect(
      olsRegression([
        { x: 1, y: 3 },
        { x: 2, y: 3 },
        { x: 8, y: 3 },
      ]),
    ).toBeNull()
  })

  it('returns null for repeated decimal x or y values with rounding noise', () => {
    expect(
      olsRegression([
        { x: 0.1, y: 1 },
        { x: 0.1, y: 2 },
        { x: 0.1, y: 3 },
      ]),
    ).toBeNull()
    expect(
      olsRegression([
        { x: 1, y: 0.1 },
        { x: 2, y: 0.1 },
        { x: 3, y: 0.1 },
      ]),
    ).toBeNull()
  })

  it('fits a perfect positive line with r2 clamped to [0, 1]', () => {
    const fit = olsRegression([
      { x: 0, y: 1 },
      { x: 1, y: 3 },
      { x: 2, y: 5 },
    ])
    expect(fit).not.toBeNull()
    expect(fit?.slope).toBeCloseTo(2, 10)
    expect(fit?.intercept).toBeCloseTo(1, 10)
    expect(fit?.r2).toBeCloseTo(1, 10)
    expect(fit?.r2).toBeGreaterThanOrEqual(0)
    expect(fit?.r2).toBeLessThanOrEqual(1)
  })

  it('fits a perfect negative line with r2 clamped to 1', () => {
    const fit = olsRegression([
      { x: 0, y: 5 },
      { x: 1, y: 3 },
      { x: 2, y: 1 },
    ])
    expect(fit).not.toBeNull()
    expect(fit?.slope).toBeCloseTo(-2, 10)
    expect(fit?.intercept).toBeCloseTo(5, 10)
    expect(fit?.r2).toBeCloseTo(1, 10)
  })

  it('filters out non-finite points and returns null when fewer than two remain', () => {
    expect(
      olsRegression([
        { x: Number.NaN, y: 1 },
        { x: 1, y: 2 },
        { x: 2, y: Number.POSITIVE_INFINITY },
      ]),
    ).toBeNull()
    const fit = olsRegression([
      { x: 0, y: 1 },
      { x: Number.NaN, y: 2 },
      { x: 1, y: 3 },
      { x: 2, y: Number.NEGATIVE_INFINITY },
      { x: 2, y: 5 },
    ])
    expect(fit).not.toBeNull()
    expect(fit?.slope).toBeCloseTo(2, 10)
    expect(fit?.intercept).toBeCloseTo(1, 10)
    expect(fit?.r2).toBeCloseTo(1, 10)
  })

  it('returns null instead of non-finite coefficients when arithmetic overflows', () => {
    const fit = olsRegression([
      { x: Number.MAX_VALUE, y: Number.MAX_VALUE },
      { x: -Number.MAX_VALUE, y: 1 },
      { x: 1, y: 2 },
    ])
    expect(fit).toBeNull()
  })

  it('fits a known noisy set', () => {
    const fit = olsRegression([
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 5 },
      { x: 4, y: 4 },
      { x: 5, y: 6 },
    ])
    expect(fit).not.toBeNull()
    expect(fit?.slope).toBeCloseTo(0.9, 10)
    expect(fit?.intercept).toBeCloseTo(1.3, 10)
    expect(fit?.r2).toBeCloseTo(0.81, 10)
  })
})
