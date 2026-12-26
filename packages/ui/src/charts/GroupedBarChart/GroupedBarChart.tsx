import { useRef, useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { extent, scaleLinear } from '../chart-math'

export type GroupedBarTone = 'a' | 'b' | 'c'

export interface GroupedBarSeries {
  id: string
  label: string
  values: readonly (number | null)[]
  tone?: GroupedBarTone
}

export interface GroupedBarChartProps {
  labels: readonly string[]
  series: readonly GroupedBarSeries[]
  title?: string
  format?: (value: number) => string
}

const VIEW_WIDTH = 480
const VIEW_HEIGHT = 280
const PLOT_LEFT = 46
const PLOT_RIGHT = 464
const PLOT_TOP = 20
const PLOT_BOTTOM = 228
const TONES: readonly GroupedBarTone[] = ['a', 'b', 'c']

function cleanValue(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function truncate(label: string): string {
  return label.length > 10 ? `${label.slice(0, 9)}…` : label
}

export function GroupedBarChart({
  labels,
  series,
  title,
  format = String,
}: GroupedBarChartProps) {
  const [rawActiveIndex, setRawActiveIndex] = useState(0)
  const barRefs = useRef<Array<SVGRectElement | null>>([])

  const safeSeries = series.map((item, index) => ({
    ...item,
    tone: item.tone ?? TONES[index % TONES.length],
  }))

  const values = safeSeries.flatMap((item) =>
    labels.map((_, labelIndex) => cleanValue(item.values[labelIndex])),
  )
  const finiteValues = values.filter((value): value is number => value !== null)

  if (labels.length === 0 || safeSeries.length === 0 || finiteValues.length === 0) {
    return (
      <div className="folio-grouped-chart">
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const [rawMin, rawMax] = extent([0, ...finiteValues])
  const yMin = Math.min(0, rawMin)
  const yMax = Math.max(0, rawMax) === yMin ? yMin + 1 : Math.max(0, rawMax)
  const scaleY = scaleLinear(yMin, yMax, PLOT_BOTTOM, PLOT_TOP)
  const plotWidth = PLOT_RIGHT - PLOT_LEFT
  const slot = plotWidth / labels.length
  const seriesCount = Math.max(safeSeries.length, 1)
  const barWidth = Math.max(4, Math.min(24, (slot * 0.68) / seriesCount))
  const barGap = seriesCount > 1 ? Math.min(3, barWidth * 0.18) : 0
  const groupWidth = seriesCount * barWidth + (seriesCount - 1) * barGap
  const zeroY = scaleY(0)
  const midpoint = (yMax + yMin) / 2

  type Bar = {
    key: string
    label: string
    seriesLabel: string
    tone: GroupedBarTone
    value: number
    x: number
    y: number
    height: number
  }

  const bars: Bar[] = []
  labels.forEach((label, labelIndex) => {
    const groupLeft =
      PLOT_LEFT + slot * labelIndex + (slot - groupWidth) / 2
    safeSeries.forEach((item, seriesIndex) => {
      const value = cleanValue(item.values[labelIndex])
      if (value === null) return
      const yValue = scaleY(value)
      bars.push({
        key: `${item.id}-${labelIndex}`,
        label,
        seriesLabel: item.label,
        tone: item.tone,
        value,
        x: groupLeft + seriesIndex * (barWidth + barGap),
        y: Math.min(zeroY, yValue),
        height: Math.abs(yValue - zeroY),
      })
    })
  })

  const activeIndex = bars.some((_, index) => index === rawActiveIndex)
    ? rawActiveIndex
    : 0

  const moveTo = (index: number) => {
    setRawActiveIndex(index)
    barRefs.current[index]?.focus()
  }

  const handleKeyDown = (
    event: KeyboardEvent<SVGRectElement>,
    index: number,
    name: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      announce(name)
      return
    }
    let next: number | null = null
    if (event.key === 'ArrowLeft') next = Math.max(index - 1, 0)
    else if (event.key === 'ArrowRight') next = Math.min(index + 1, bars.length - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = bars.length - 1
    if (next === null || next === index) return
    event.preventDefault()
    moveTo(next)
  }

  return (
    <div className="folio-grouped-chart">
      <svg
        className="folio-grouped"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="group"
        aria-label={title ?? 'Grouped bar chart'}
      >
        <line
          className="folio-grouped-grid"
          x1={PLOT_LEFT}
          y1={scaleY(midpoint)}
          x2={PLOT_RIGHT}
          y2={scaleY(midpoint)}
        />
        <line
          className="folio-grouped-grid"
          x1={PLOT_LEFT}
          y1={PLOT_TOP}
          x2={PLOT_RIGHT}
          y2={PLOT_TOP}
        />
        <line
          className="folio-grouped-axis"
          x1={PLOT_LEFT}
          y1={scaleY(0)}
          x2={PLOT_RIGHT}
          y2={scaleY(0)}
        />
        <line
          className="folio-grouped-axis"
          x1={PLOT_LEFT}
          y1={PLOT_TOP}
          x2={PLOT_LEFT}
          y2={PLOT_BOTTOM}
        />
        <text
          className="folio-grouped-tick"
          x={PLOT_LEFT - 8}
          y={PLOT_TOP + 4}
          textAnchor="end"
        >
          {format(yMax)}
        </text>
        <text
          className="folio-grouped-tick"
          x={PLOT_LEFT - 8}
          y={scaleY(midpoint) + 4}
          textAnchor="end"
        >
          {format(midpoint)}
        </text>
        <text
          className="folio-grouped-tick"
          x={PLOT_LEFT - 8}
          y={PLOT_BOTTOM + 4}
          textAnchor="end"
        >
          {format(yMin)}
        </text>
        {labels.map((label, labelIndex) => (
          <text
            key={`${label}-${labelIndex}`}
            className="folio-grouped-tick"
            x={PLOT_LEFT + slot * (labelIndex + 0.5)}
            y={PLOT_BOTTOM + 24}
            textAnchor="middle"
          >
            {truncate(label)}
          </text>
        ))}
        {bars.map((bar, index) => {
          const name = `${bar.label} — ${bar.seriesLabel}: ${format(bar.value)}`
          return (
            <rect
              key={bar.key}
              ref={(element) => {
                barRefs.current[index] = element
              }}
              className={cx('folio-grouped-bar', `folio-series-${bar.tone}`)}
              x={bar.x}
              y={bar.y}
              width={barWidth}
              height={bar.height}
              tabIndex={index === activeIndex ? 0 : -1}
              role="img"
              aria-label={name}
              onFocus={() => {
                setRawActiveIndex(index)
                announce(name)
              }}
              onKeyDown={(event) => handleKeyDown(event, index, name)}
            >
              <title>{name}</title>
            </rect>
          )
        })}
      </svg>
      <div className="folio-legend">
        {safeSeries.map((item) => (
          <span
            key={item.id}
            className={cx('folio-legend-chip', `folio-series-${item.tone}`)}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}
