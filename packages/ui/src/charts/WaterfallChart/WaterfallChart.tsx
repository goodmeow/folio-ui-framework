import { useRef, useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { clamp, extent, scaleLinear } from '../chart-math'

export interface WaterfallItem {
  id: string
  label: string
  value: number
  kind?: 'delta' | 'total'
}

export interface WaterfallChartProps {
  items: readonly WaterfallItem[]
  title?: string
  format?: (value: number) => string
}

const VIEW_WIDTH = 480
const VIEW_HEIGHT = 280
const PLOT_LEFT = 20
const PLOT_RIGHT = 460
const PLOT_TOP = 28
const PLOT_BOTTOM = 224

function truncateLabel(label: string): string {
  return label.length > 13 ? `${label.slice(0, 12)}…` : label
}

export function WaterfallChart({
  items,
  title,
  format = String,
}: WaterfallChartProps) {
  const [rawActiveIndex, setRawActiveIndex] = useState(0)
  const barRefs = useRef<Array<SVGRectElement | null>>([])

  const planned: Array<
    WaterfallItem & {
      value: number
      isTotal: boolean
      start: number
      end: number
    }
  > = []
  let running = 0
  for (const item of items) {
    const value = Number.isFinite(item.value) ? item.value : 0
    const isTotal = item.kind === 'total'
    const start = isTotal ? 0 : running
    const end = isTotal ? value : start + value
    running = end
    planned.push({ ...item, value, isTotal, start, end })
  }

  if (planned.length === 0) {
    return (
      <div className="folio-waterfall-chart">
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const [rawMin, rawMax] = extent(
    planned.flatMap((bar) => [bar.start, bar.end, 0]),
  )
  const yMin = Math.min(0, rawMin)
  const yMax = Math.max(0, rawMax) === yMin ? yMin + 1 : Math.max(0, rawMax)
  const scaleY = scaleLinear(yMin, yMax, PLOT_BOTTOM, PLOT_TOP)
  const plotWidth = PLOT_RIGHT - PLOT_LEFT
  const slot = plotWidth / planned.length
  const barWidth = clamp(slot * 0.58, 8, 56)
  const activeIndex = planned.some((_, index) => index === rawActiveIndex)
    ? rawActiveIndex
    : 0

  const geometry = planned.map((bar, index) => {
    const centerX = PLOT_LEFT + slot * (index + 0.5)
    const yStart = scaleY(bar.start)
    const yEnd = scaleY(bar.end)
    const top = Math.min(yStart, yEnd)
    const height = Math.abs(yEnd - yStart)
    return {
      ...bar,
      x: centerX - barWidth / 2,
      centerX,
      top,
      height,
      endY: yEnd,
    }
  })

  const moveTo = (index: number) => {
    setRawActiveIndex(index)
    barRefs.current[index]?.focus()
  }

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
    let next: number | null = null
    if (event.key === 'ArrowLeft') next = Math.max(index - 1, 0)
    else if (event.key === 'ArrowRight') {
      next = Math.min(index + 1, geometry.length - 1)
    } else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = geometry.length - 1
    if (next === null || next === index) return
    event.preventDefault()
    moveTo(next)
  }

  return (
    <div className="folio-waterfall-chart">
      <svg
        className="folio-waterfall"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="group"
        aria-label={title ?? 'Waterfall chart'}
      >
        <line
          className="folio-waterfall-baseline"
          x1={PLOT_LEFT}
          y1={scaleY(0)}
          x2={PLOT_RIGHT}
          y2={scaleY(0)}
        />
        {geometry.slice(1).map((bar, index) => {
          const previous = geometry[index]
          const connectionValue = bar.isTotal ? bar.end : bar.start
          if (Math.abs(connectionValue - previous.end) > 1e-9) return null
          const y = scaleY(connectionValue)
          const fromX =
            previous.x + barWidth < bar.x
              ? previous.x + barWidth
              : previous.centerX
          const toX = bar.centerX
          return (
            <line
              key={`connector-${bar.id}`}
              className="folio-waterfall-connector"
              x1={fromX}
              y1={y}
              x2={toX}
              y2={y}
            />
          )
        })}
        {geometry.map((bar, index) => {
          const formatted = format(bar.value)
          const label = `${bar.label}: ${formatted}`
          const tone = bar.isTotal
            ? 'total'
            : bar.value >= 0
              ? 'positive'
              : 'negative'
          const valueY = clamp(bar.top - 6, 12, PLOT_BOTTOM - 2)
          return (
            <g key={bar.id} className="folio-waterfall-column">
              <rect
                ref={(element) => {
                  barRefs.current[index] = element
                }}
                className={cx(
                  'folio-waterfall-bar',
                  `folio-waterfall-bar--${tone}`,
                )}
                x={bar.x}
                y={bar.top}
                width={barWidth}
                height={bar.height}
                tabIndex={index === activeIndex ? 0 : -1}
                role="img"
                aria-label={label}
                onFocus={() => {
                  setRawActiveIndex(index)
                  announce(label)
                }}
                onKeyDown={(event) => handleKeyDown(event, index, label)}
              >
                <title>{label}</title>
              </rect>
              <text
                className="folio-waterfall-value"
                x={bar.centerX}
                y={valueY}
                textAnchor="middle"
              >
                {formatted}
              </text>
              <text
                className="folio-waterfall-label"
                x={bar.centerX}
                y={PLOT_BOTTOM + 20}
                textAnchor="middle"
              >
                {truncateLabel(bar.label)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
