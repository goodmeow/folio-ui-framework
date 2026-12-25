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
  if (values.length === 0) return [0, 0]
  let min = values[0]
  let max = values[0]
  for (let index = 1; index < values.length; index += 1) {
    const value = values[index]
    if (value < min) min = value
    if (value > max) max = value
  }
  return [min, max]
}

function fixed(value: number): string {
  return value.toFixed(2)
}

export function linePoints(
  values: readonly number[],
  width: number,
  height: number,
  padding = 2,
): string {
  if (values.length === 0) return ''
  const [min, max] = extent(values)
  const innerWidth = Math.max(width - padding * 2, 0)
  const innerHeight = Math.max(height - padding * 2, 0)
  const step = values.length === 1 ? 0 : innerWidth / (values.length - 1)
  const flat = min === max
  return values
    .map((value, index) => {
      const x = values.length === 1 ? padding : padding + step * index
      const y = flat
        ? height / 2
        : height - padding - ((value - min) / (max - min)) * innerHeight
      return `${fixed(x)},${fixed(y)}`
    })
    .join(' ')
}

export function olsRegression(
  points: readonly { x: number; y: number }[],
): { slope: number; intercept: number; r2: number } | null {
  if (points.length < 2) return null
  const count = points.length
  let sumX = 0
  let sumY = 0
  for (const point of points) {
    sumX += point.x
    sumY += point.y
  }
  const meanX = sumX / count
  const meanY = sumY / count

  let sxx = 0
  let syy = 0
  let sxy = 0
  for (const point of points) {
    const dx = point.x - meanX
    const dy = point.y - meanY
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }
  if (sxx === 0 || syy === 0) return null

  const slope = sxy / sxx
  const intercept = meanY - slope * meanX
  const correlation = sxy / Math.sqrt(sxx * syy)
  const r2 = clamp(correlation * correlation, 0, 1)
  return { slope, intercept, r2 }
}
