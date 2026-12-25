export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function scaleLinear(
  d0: number,
  d1: number,
  r0: number,
  r1: number,
): (value: number) => number {
  if (d0 === d1) {
    const midpoint = (r0 + r1) / 2
    return () => midpoint
  }
  const ratio = (r1 - r0) / (d1 - d0)
  return (value: number) => r0 + (value - d0) * ratio
}

export function extent(values: readonly number[]): [number, number] {
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (const value of values) {
    if (!Number.isFinite(value)) continue
    if (value < min) min = value
    if (value > max) max = value
  }
  if (min === Number.POSITIVE_INFINITY) return [0, 0]
  return [min, max]
}

function fixed(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : '0'
}

function nonNegativeFinite(value: number): number {
  return Number.isFinite(value) ? Math.max(value, 0) : 0
}

export function linePoints(
  values: readonly number[],
  width: number,
  height: number,
  padding = 2,
): string {
  const finiteValues = values.filter((value) => Number.isFinite(value))
  if (finiteValues.length === 0) return ''
  const safeWidth = nonNegativeFinite(width)
  const safeHeight = nonNegativeFinite(height)
  const safePadding = nonNegativeFinite(padding)
  const pad = Math.min(safePadding, safeWidth / 2, safeHeight / 2)
  const [min, max] = extent(finiteValues)
  const innerWidth = safeWidth - pad * 2
  const innerHeight = safeHeight - pad * 2
  const step =
    finiteValues.length === 1 ? 0 : innerWidth / (finiteValues.length - 1)
  const flat = min === max
  return finiteValues
    .map((value, index) => {
      const x = finiteValues.length === 1 ? pad : pad + step * index
      const y = flat
        ? safeHeight / 2
        : safeHeight - pad - ((value - min) / (max - min)) * innerHeight
      return `${fixed(x)},${fixed(y)}`
    })
    .join(' ')
}

export function olsRegression(
  points: readonly { x: number; y: number }[],
): { slope: number; intercept: number; r2: number } | null {
  const finitePoints = points.filter(
    (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
  )
  if (finitePoints.length < 2) return null
  const first = finitePoints[0]
  if (
    finitePoints.every((point) => point.x === first.x) ||
    finitePoints.every((point) => point.y === first.y)
  ) {
    return null
  }

  const count = finitePoints.length
  let sumX = 0
  let sumY = 0
  let scaleX = 0
  let scaleY = 0
  for (const point of finitePoints) {
    sumX += point.x
    sumY += point.y
    scaleX = Math.max(scaleX, Math.abs(point.x))
    scaleY = Math.max(scaleY, Math.abs(point.y))
  }
  const meanX = sumX / count
  const meanY = sumY / count

  let sxx = 0
  let syy = 0
  let sxy = 0
  for (const point of finitePoints) {
    const dx = point.x - meanX
    const dy = point.y - meanY
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }

  const floatTolerance = Number.EPSILON * Number.EPSILON * count
  if (
    sxx === 0 ||
    syy === 0 ||
    sxx <= floatTolerance * scaleX * scaleX ||
    syy <= floatTolerance * scaleY * scaleY
  ) {
    return null
  }

  const slope = sxy / sxx
  const intercept = meanY - slope * meanX
  const correlation = sxy / Math.sqrt(sxx * syy)
  const r2 = clamp(correlation * correlation, 0, 1)
  if (
    !Number.isFinite(slope) ||
    !Number.isFinite(intercept) ||
    !Number.isFinite(r2)
  ) {
    return null
  }
  return { slope, intercept, r2 }
}
