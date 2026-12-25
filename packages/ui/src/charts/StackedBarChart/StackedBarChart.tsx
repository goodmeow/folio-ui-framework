import { useRef, useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { useChartWidth } from '../useChartWidth'

export interface StackedBarSegment {
  key: string
  label: string
  value: number
  series?: 'a' | 'b' | 'c'
}

export interface StackedBarChartProps {
  segments: readonly StackedBarSegment[]
  title?: string
  format?: (value: number) => string
}

const BAR_HEIGHT = 48

function clampSegment(value: number): number {
  return Number.isFinite(value) ? Math.max(value, 0) : 0
}

export function StackedBarChart({
  segments,
  title,
  format,
}: StackedBarChartProps) {
  const [rawActiveIndex, setRawActiveIndex] = useState(0)
  const segRefs = useRef<Array<SVGRectElement | null>>([])
  const { containerRef, width } = useChartWidth<HTMLDivElement>(100)
  const viewWidth = Math.max(1, width)
  const formatValue = (value: number) => (format ?? String)(value)
  const resolved = segments.map((segment) => ({
    ...segment,
    series: segment.series ?? 'a',
    safeValue: clampSegment(segment.value),
  }))
  const total = resolved.reduce((sum, segment) => sum + segment.safeValue, 0)

  if (resolved.length === 0 || !Number.isFinite(total) || total <= 0) {
    return (
      <div className="folio-stacked-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  let offset = 0
  const bars = resolved.map((segment) => {
    const raw = (segment.safeValue / total) * viewWidth
    const width = Number.isFinite(raw) ? raw : 0
    const x = offset
    offset += width
    return { ...segment, width, x }
  })
  const focusableIndices = bars.flatMap((bar, index) =>
    bar.width > 0 ? [index] : [],
  )
  const activeIndex = focusableIndices.includes(rawActiveIndex)
    ? rawActiveIndex
    : (focusableIndices[0] ?? -1)

  const handleKeyDown = (
    event: KeyboardEvent<SVGRectElement>,
    index: number,
    label: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      announce(label)
      return
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const position = focusableIndices.indexOf(index)
    if (position < 0) return
    event.preventDefault()
    const nextPosition =
      event.key === 'ArrowLeft'
        ? Math.max(position - 1, 0)
        : Math.min(position + 1, focusableIndices.length - 1)
    const next = focusableIndices[nextPosition]
    if (next === undefined || next === index) return
    setRawActiveIndex(next)
    segRefs.current[next]?.focus()
  }

  return (
    <div className="folio-stacked-chart" ref={containerRef}>
      <svg
        className="folio-stacked-bar"
        viewBox={`0 0 ${viewWidth} ${BAR_HEIGHT}`}
        preserveAspectRatio="none"
        role="group"
        aria-label={title ?? 'Stacked bar chart'}
      >
        {bars.map((bar, index) => {
          const label = `${bar.label}: ${formatValue(bar.safeValue)}`
          const focusable = bar.width > 0
          return (
            <rect
              key={bar.key}
              ref={(element) => {
                segRefs.current[index] = element
              }}
              className={cx('folio-stacked-seg', `folio-series-${bar.series}`)}
              x={bar.x}
              y={0}
              width={bar.width}
              height={BAR_HEIGHT}
              tabIndex={
                focusable ? (index === activeIndex ? 0 : -1) : undefined
              }
              aria-label={label}
              onFocus={() => {
                setRawActiveIndex(index)
                announce(label)
              }}
              onKeyDown={(event) => handleKeyDown(event, index, label)}
            >
              <title>{formatValue(bar.safeValue)}</title>
            </rect>
          )
        })}
      </svg>
      <div className="folio-legend">
        {resolved.map((segment) => (
          <span
            key={segment.key}
            className={cx(
              'folio-legend-chip',
              `folio-series-${segment.series}`,
            )}
          >
            {segment.label}: {formatValue(segment.safeValue)}
          </span>
        ))}
      </div>
    </div>
  )
}
