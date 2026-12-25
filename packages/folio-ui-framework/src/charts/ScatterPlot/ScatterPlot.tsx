import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { extent, olsRegression, scaleLinear } from '../chart-math'
import { useChartWidth } from '../useChartWidth'

export interface ScatterPoint {
  id: string
  x: number
  y: number
  category: string
  label?: string
}

export interface ScatterPlotProps {
  points: readonly ScatterPoint[]
  categories: readonly string[]
  title?: string
  showTrend?: boolean
}

const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'ring'] as const
type ScatterShape = (typeof SHAPES)[number]

const WIDTH = 480
const HEIGHT = 320
const PLOT_LEFT = 44
const PLOT_RIGHT_INSET = 16
const PLOT_TOP = 16
const PLOT_BOTTOM = 280
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

function formatStat(value: number | undefined): string {
  return value !== undefined && Number.isFinite(value)
    ? value.toFixed(2)
    : '—'
}

function shapeForCategory(
  category: string,
  categories: readonly string[],
): ScatterShape {
  const index = categories.indexOf(category)
  const safeIndex = index >= 0 ? index : 0
  return SHAPES[safeIndex % SHAPES.length]
}

function pointName(point: ScatterPoint): string {
  const base = point.label ?? point.id
  return `${base} — ${point.category}, x ${point.x}, y ${point.y}`
}

export function ScatterPlot({
  points,
  categories,
  title,
  showTrend = true,
}: ScatterPlotProps) {
  const [hiddenCategories, setHiddenCategories] = useState<
    ReadonlySet<string>
  >(() => new Set())
  const [minY, setMinY] = useState<number | null>(null)
  const [trendOn, setTrendOn] = useState(showTrend)
  const [activePointId, setActivePointId] = useState<string | null>(null)
  const { containerRef, width } = useChartWidth<HTMLDivElement>(WIDTH)
  const viewWidth = Math.max(1, width)
  const markRefs = useRef(new Map<string, SVGElement>())
  const rawId = useId()
  const cleanId = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `folio-scatter-clip-${cleanId}`

  useEffect(() => {
    setTrendOn(showTrend)
  }, [showTrend])

  const finitePoints = points.filter(
    (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
  )
  const [xMin, xMax] = extent(finitePoints.map((point) => point.x))
  const [yMin, yMax] = extent(finitePoints.map((point) => point.y))

  useEffect(() => {
    setMinY(null)
  }, [points, yMin, yMax])

  const currentMinY =
    minY === null ||
    !Number.isFinite(minY) ||
    minY < yMin ||
    minY > yMax
      ? yMin
      : minY

  const visiblePoints = finitePoints.filter(
    (point) =>
      !hiddenCategories.has(point.category) && point.y >= currentMinY,
  )

  const plotLeft = PLOT_LEFT
  const plotRight = Math.max(plotLeft + 1, viewWidth - PLOT_RIGHT_INSET)
  const plotWidth = plotRight - plotLeft
  const scaleX = scaleLinear(xMin, xMax, plotLeft, plotRight)
  const scaleY = scaleLinear(yMin, yMax, PLOT_BOTTOM, PLOT_TOP)
  const ols = olsRegression(
    visiblePoints.map((point) => ({ x: point.x, y: point.y })),
  )

  const activeVisibleId = visiblePoints.some(
    (point) => point.id === activePointId,
  )
    ? activePointId
    : (visiblePoints[0]?.id ?? null)

  const toggleCategory = (category: string) => {
    if (hiddenCategories.has(category)) {
      const next = new Set(hiddenCategories)
      next.delete(category)
      setHiddenCategories(next)
      announce(`${category}: shown`)
      return
    }
    const activeCount = categories.filter(
      (entry) => !hiddenCategories.has(entry),
    ).length
    if (activeCount <= 1) {
      announce(`${category}: at least one category must remain visible`)
      return
    }
    const next = new Set(hiddenCategories)
    next.add(category)
    setHiddenCategories(next)
    announce(`${category}: hidden`)
  }

  const handleMinYChange = (value: number) => {
    const next = Number.isFinite(value) ? value : yMin
    setMinY(next)
    announce(`Minimum Y: ${next}`)
  }

  const moveFrom = (point: ScatterPoint, key: string) => {
    let dx = 0
    let dy = 0
    if (key === 'ArrowLeft') dx = -1
    else if (key === 'ArrowRight') dx = 1
    else if (key === 'ArrowUp') dy = 1
    else if (key === 'ArrowDown') dy = -1
    else return false

    let best: ScatterPoint | null = null
    let bestDistance = Number.POSITIVE_INFINITY
    for (const candidate of visiblePoints) {
      if (candidate.id === point.id) continue
      const offsetX = candidate.x - point.x
      const offsetY = candidate.y - point.y
      if (dx === 1 && !(offsetX > 0)) continue
      if (dx === -1 && !(offsetX < 0)) continue
      if (dy === 1 && !(offsetY > 0)) continue
      if (dy === -1 && !(offsetY < 0)) continue
      const distance = Math.hypot(offsetX, offsetY)
      if (!Number.isFinite(distance)) continue
      if (distance < bestDistance) {
        bestDistance = distance
        best = candidate
      }
    }
    if (!best) return true
    setActivePointId(best.id)
    markRefs.current.get(best.id)?.focus()
    return true
  }

  const handleMarkKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    point: ScatterPoint,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      announce(pointName(point))
      return
    }
    const handled = moveFrom(point, event.key)
    if (handled) event.preventDefault()
  }

  if (finitePoints.length === 0) {
    return (
      <div className="folio-scatter-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  let trendCoords: {
    x1: number
    y1: number
    x2: number
    y2: number
  } | null = null
  if (ols) {
    const y1 = scaleY(ols.slope * xMin + ols.intercept)
    const y2 = scaleY(ols.slope * xMax + ols.intercept)
    if (Number.isFinite(y1) && Number.isFinite(y2)) {
      trendCoords = { x1: plotLeft, y1, x2: plotRight, y2 }
    }
  }
  const showTrendLine = trendOn && trendCoords !== null

  return (
    <div className="folio-scatter-chart" ref={containerRef}>
      <div className="folio-scatter-controls">
        <div className="folio-legend">
          {categories.map((category) => {
            const active = !hiddenCategories.has(category)
            const shape = shapeForCategory(category, categories)
            return (
              <button
                key={category}
                type="button"
                className={cx(
                  'folio-legend-chip',
                  'folio-scatter-chip',
                  `folio-scatter-chip--${shape}`,
                  active && 'is-active',
                )}
                aria-pressed={active}
                onClick={() => toggleCategory(category)}
              >
                {category}
              </button>
            )
          })}
        </div>
        <div className="folio-scatter-filter">
          <span className="folio-scatter-filter-label" aria-hidden="true">
            Minimum Y
          </span>
          <input
            type="range"
            className="folio-scatter-range"
            min={yMin}
            max={yMax}
            step="any"
            value={currentMinY}
            aria-label="Minimum Y"
            onChange={(event) => handleMinYChange(Number(event.target.value))}
          />
        </div>
        <button
          type="button"
          className="folio-fig-table-btn"
          aria-pressed={trendOn}
          onClick={() => {
            setTrendOn(!trendOn)
            announce(trendOn ? 'Trend line hidden' : 'Trend line shown')
          }}
        >
          Trend line
        </button>
      </div>
      {visiblePoints.length === 0 ? (
        <p className="folio-chart-empty">
          No points match the current filters
        </p>
      ) : (
      <svg
        className="folio-scatter"
        viewBox={`0 0 ${viewWidth} ${HEIGHT}`}
        role="group"
        aria-label={title ?? 'Scatter plot'}
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x={plotLeft}
              y={PLOT_TOP}
              width={plotWidth}
              height={PLOT_HEIGHT}
            />
          </clipPath>
        </defs>
        <line
          className="folio-scatter-axis"
          x1={plotLeft}
          y1={PLOT_BOTTOM}
          x2={plotRight}
          y2={PLOT_BOTTOM}
        />
        <line
          className="folio-scatter-axis"
          x1={plotLeft}
          y1={PLOT_TOP}
          x2={plotLeft}
          y2={PLOT_BOTTOM}
        />
        <text
          className="folio-scatter-tick"
          x={plotLeft}
          y={HEIGHT - 10}
          textAnchor="start"
        >
          {xMin}
        </text>
        <text
          className="folio-scatter-tick"
          x={plotRight}
          y={HEIGHT - 10}
          textAnchor="end"
        >
          {xMax}
        </text>
        <text
          className="folio-scatter-tick"
          x={plotLeft - 8}
          y={PLOT_BOTTOM}
          textAnchor="end"
        >
          {yMin}
        </text>
        <text
          className="folio-scatter-tick"
          x={plotLeft - 8}
          y={PLOT_TOP + 8}
          textAnchor="end"
        >
          {yMax}
        </text>
        <g clipPath={`url(#${clipId})`}>
          {showTrendLine && trendCoords ? (
            <line
              className="folio-scatter-trend"
              x1={finiteOr(trendCoords.x1, plotLeft)}
              y1={finiteOr(trendCoords.y1, PLOT_BOTTOM)}
              x2={finiteOr(trendCoords.x2, plotRight)}
              y2={finiteOr(trendCoords.y2, PLOT_TOP)}
            />
          ) : null}
          {visiblePoints.map((point) => {
            const shape = shapeForCategory(point.category, categories)
            const pointX = finiteOr(scaleX(point.x), plotLeft)
            const pointY = finiteOr(scaleY(point.y), PLOT_BOTTOM)
            const name = pointName(point)
            const active = point.id === activeVisibleId
            return (
              <g
                key={point.id}
                ref={(element) => {
                  if (element) markRefs.current.set(point.id, element)
                  else markRefs.current.delete(point.id)
                }}
                className={cx(
                  'folio-scatter-mark',
                  `folio-scatter-mark--${shape}`,
                )}
                data-point-id={point.id}
                role="img"
                aria-label={name}
                tabIndex={active ? 0 : -1}
                onFocus={() => {
                  setActivePointId(point.id)
                  announce(name)
                }}
                onKeyDown={(event) => handleMarkKeyDown(event, point)}
              >
                <title>{name}</title>
                {shape === 'circle' || shape === 'ring' ? (
                  <circle cx={pointX} cy={pointY} r={5} />
                ) : null}
                {shape === 'square' ? (
                  <rect
                    x={pointX - 5}
                    y={pointY - 5}
                    width={10}
                    height={10}
                  />
                ) : null}
                {shape === 'triangle' ? (
                  <polygon
                    points={`${pointX},${pointY - 6} ${pointX + 5.5},${pointY + 5} ${pointX - 5.5},${pointY + 5}`}
                  />
                ) : null}
                {shape === 'diamond' ? (
                  <polygon
                    points={`${pointX},${pointY - 6} ${pointX + 6},${pointY} ${pointX},${pointY + 6} ${pointX - 6},${pointY}`}
                  />
                ) : null}
              </g>
            )
          })}
        </g>
      </svg>
      )}
      <div className="folio-scatter-stats" aria-live="polite">
        <span>Slope: {formatStat(ols?.slope)}</span>
        <span>Intercept: {formatStat(ols?.intercept)}</span>
        <span>R²: {formatStat(ols?.r2)}</span>
      </div>
    </div>
  )
}
