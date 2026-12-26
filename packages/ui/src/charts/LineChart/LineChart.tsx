import { useRef, useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { extent, scaleLinear } from '../chart-math'
import { useChartWidth } from '../useChartWidth'

export type LineTone = 'a' | 'b' | 'c'

export interface LineChartSeries {
  id: string
  label: string
  values: readonly (number | null)[]
  tone?: LineTone
}

export interface LineChartProps {
  labels: readonly string[]
  series: readonly LineChartSeries[]
  title?: string
  format?: (value: number) => string
}

const HEIGHT = 280
const PLOT_LEFT = 46
const PLOT_RIGHT_INSET = 16
const PLOT_TOP = 20
const PLOT_BOTTOM = 232
const TONES: readonly LineTone[] = ['a', 'b', 'c']

function cleanValue(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function truncate(label: string): string {
  return label.length > 10 ? `${label.slice(0, 9)}…` : label
}

export function LineChart({
  labels,
  series,
  title,
  format = String,
}: LineChartProps) {
  const [rawActiveKey, setRawActiveKey] = useState<string | null>(null)
  const pointRefs = useRef(new Map<string, SVGCircleElement>())
  const { containerRef, width } = useChartWidth<HTMLDivElement>(480)
  const viewWidth = Math.max(1, width)
  const plotRight = Math.max(PLOT_LEFT + 1, viewWidth - PLOT_RIGHT_INSET)

  const safeSeries = series.map((item, index) => ({
    ...item,
    tone: item.tone ?? TONES[index % TONES.length],
    values: labels.map((_, labelIndex) => cleanValue(item.values[labelIndex])),
  }))

  const finiteValues = safeSeries.flatMap((item) =>
    item.values.filter((value): value is number => value !== null),
  )

  if (labels.length === 0 || finiteValues.length === 0) {
    return (
      <div className="folio-line-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const [rawMin, rawMax] = extent(finiteValues)
  const yMin = rawMin
  const yMax = rawMax
  const scaleX = scaleLinear(0, Math.max(labels.length - 1, 1), PLOT_LEFT, plotRight)
  const scaleY = scaleLinear(yMin, yMax, PLOT_BOTTOM, PLOT_TOP)
  const plotMid = (PLOT_BOTTOM + PLOT_TOP) / 2

  const points = safeSeries.flatMap((item) =>
    item.values.flatMap((value, labelIndex) =>
      value === null
        ? []
        : [
            {
              key: `${item.id}-${labelIndex}`,
              series: item,
              labelIndex,
              value,
              x: scaleX(labelIndex),
              y: scaleY(value),
            },
          ],
    ),
  )
  const activeKey = points.some((point) => point.key === rawActiveKey)
    ? rawActiveKey
    : (points[0]?.key ?? null)

  const pathFor = (values: readonly (number | null)[]): string => {
    let path = ''
    let penDown = false
    values.forEach((value, index) => {
      if (value === null) {
        penDown = false
        return
      }
      const x = scaleX(index)
      const y = scaleY(value)
      path += `${penDown ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)} `
      penDown = true
    })
    return path.trim()
  }

  const moveFrom = (point: (typeof points)[number], key: string) => {
    const index = points.findIndex((entry) => entry.key === point.key)
    if (index < 0) return false
    let next: number | null = null
    if (key === 'ArrowLeft') next = Math.max(index - 1, 0)
    else if (key === 'ArrowRight') next = Math.min(index + 1, points.length - 1)
    else if (key === 'Home') next = 0
    else if (key === 'End') next = points.length - 1
    else return false
    if (next === null || next === index) return true
    const target = points[next]
    if (!target) return true
    setRawActiveKey(target.key)
    pointRefs.current.get(target.key)?.focus()
    return true
  }

  const handlePointKeyDown = (
    event: KeyboardEvent<SVGCircleElement>,
    point: (typeof points)[number],
  ) => {
    const name = `${point.series.label}, ${labels[point.labelIndex] ?? ''}: ${format(point.value)}`
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      announce(name)
      return
    }
    if (moveFrom(point, event.key)) event.preventDefault()
  }

  const tickIndices =
    labels.length <= 6
      ? labels.map((_, index) => index)
      : [0, Math.round((labels.length - 1) / 3), Math.round((2 * (labels.length - 1)) / 3), labels.length - 1]

  return (
    <div className="folio-line-chart" ref={containerRef}>
      <svg
        className="folio-line"
        viewBox={`0 0 ${viewWidth} ${HEIGHT}`}
        role="group"
        aria-label={title ?? 'Line chart'}
      >
        <line
          className="folio-line-grid"
          x1={PLOT_LEFT}
          y1={plotMid}
          x2={plotRight}
          y2={plotMid}
        />
        <line
          className="folio-line-grid"
          x1={PLOT_LEFT}
          y1={PLOT_TOP}
          x2={plotRight}
          y2={PLOT_TOP}
        />
        <line
          className="folio-line-axis"
          x1={PLOT_LEFT}
          y1={PLOT_BOTTOM}
          x2={plotRight}
          y2={PLOT_BOTTOM}
        />
        <line
          className="folio-line-axis"
          x1={PLOT_LEFT}
          y1={PLOT_TOP}
          x2={PLOT_LEFT}
          y2={PLOT_BOTTOM}
        />
        <text className="folio-line-tick" x={PLOT_LEFT - 8} y={PLOT_TOP + 4} textAnchor="end">
          {format(yMax)}
        </text>
        <text className="folio-line-tick" x={PLOT_LEFT - 8} y={plotMid + 4} textAnchor="end">
          {format((yMin + yMax) / 2)}
        </text>
        <text className="folio-line-tick" x={PLOT_LEFT - 8} y={PLOT_BOTTOM + 4} textAnchor="end">
          {format(yMin)}
        </text>
        {[...new Set(tickIndices)].map((index) => (
          <text
            key={index}
            className="folio-line-tick"
            x={scaleX(index)}
            y={PLOT_BOTTOM + 22}
            textAnchor={
              index === 0
                ? 'start'
                : index === labels.length - 1
                  ? 'end'
                  : 'middle'
            }
          >
            {truncate(labels[index] ?? '')}
          </text>
        ))}
        {safeSeries.map((item) => (
          <path
            key={item.id}
            className={cx('folio-line-series', `folio-series-${item.tone}`)}
            d={pathFor(item.values)}
            fill="none"
          />
        ))}
        {points.map((point) => {
          const name = `${point.series.label}, ${labels[point.labelIndex] ?? ''}: ${format(point.value)}`
          return (
            <circle
              key={point.key}
              ref={(element) => {
                if (element) pointRefs.current.set(point.key, element)
                else pointRefs.current.delete(point.key)
              }}
              className={cx(
                'folio-line-point',
                `folio-series-${point.series.tone}`,
              )}
              cx={point.x}
              cy={point.y}
              r={4}
              tabIndex={point.key === activeKey ? 0 : -1}
              role="img"
              aria-label={name}
              onFocus={() => {
                setRawActiveKey(point.key)
                announce(name)
              }}
              onKeyDown={(event) => handlePointKeyDown(event, point)}
            >
              <title>{name}</title>
            </circle>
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
