import { useEffect, useState, type ReactNode } from 'react'
import { Segmented, type SegmentedOption } from '../../components/Segmented/Segmented'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { useChartWidth } from '../useChartWidth'

export interface ScrollyStackedSeries {
  key: string
  label: string
  series?: 'a' | 'b' | 'c'
  values: readonly number[]
}

export interface ScrollyStackedStep {
  id: string
  title: string
  body: ReactNode
  seriesKey?: string
}

export interface ScrollyStackedColumnsProps {
  labels: readonly string[]
  series: readonly ScrollyStackedSeries[]
  steps: readonly ScrollyStackedStep[]
  title?: string
}

type ScrollyMode = 'absolute' | 'share'

const MODE_OPTIONS: readonly SegmentedOption<ScrollyMode>[] = [
  { value: 'absolute', label: 'Absolute' },
  { value: 'share', label: 'Share of total' },
]

const SERIES_CYCLE = ['a', 'b', 'c'] as const
const WIDTH = 480
const HEIGHT = 280
const PAD_TOP = 16
const PAD_BOTTOM = 32
const PAD_LEFT = 36
const PAD_RIGHT = 12
const PLOT_HEIGHT = HEIGHT - PAD_TOP - PAD_BOTTOM

function finiteCount(value: number): number {
  return Number.isFinite(value) ? Math.max(value, 0) : 0
}

function seriesClassFor(
  series: ScrollyStackedSeries,
  index: number,
): 'a' | 'b' | 'c' {
  return series.series ?? SERIES_CYCLE[index % SERIES_CYCLE.length]
}

export function ScrollyStackedColumns({
  labels,
  series,
  steps,
  title,
}: ScrollyStackedColumnsProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [hiddenSeries, setHiddenSeries] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  const [mode, setMode] = useState<ScrollyMode>('absolute')
  const { containerRef, width } = useChartWidth<HTMLDivElement>(WIDTH)
  const viewWidth = Math.max(1, width)

  useEffect(() => {
    setHiddenSeries((current) => {
      const validKeys = new Set(series.map((entry) => entry.key))
      const next = new Set<string>()
      for (const key of current) {
        if (validKeys.has(key)) next.add(key)
      }
      if (
        series.length > 0 &&
        series.every((entry) => next.has(entry.key))
      ) {
        next.clear()
      }
      const unchanged =
        next.size === current.size &&
        [...next].every((key) => current.has(key))
      return unchanged ? current : next
    })
  }, [series])

  const activeIndex =
    steps.length > 0
      ? Math.min(Math.max(activeStepIndex, 0), steps.length - 1)
      : -1
  const activeStep = activeIndex >= 0 ? steps[activeIndex] : null

  const activateStep = (index: number, step: ScrollyStackedStep) => {
    setActiveStepIndex(index)
    announce(step.title)
  }

  const toggleSeries = (key: string, label: string) => {
    if (hiddenSeries.has(key)) {
      const next = new Set(hiddenSeries)
      next.delete(key)
      setHiddenSeries(next)
      announce(`${label}: shown`)
      return
    }
    const visibleCount = series.filter(
      (entry) => !hiddenSeries.has(entry.key),
    ).length
    if (visibleCount <= 1) {
      announce(`${label}: at least one series must remain visible`)
      return
    }
    const next = new Set(hiddenSeries)
    next.add(key)
    setHiddenSeries(next)
    announce(`${label}: hidden`)
  }

  const changeMode = (nextMode: ScrollyMode) => {
    setMode(nextMode)
    announce(nextMode === 'absolute' ? 'Absolute values' : 'Share of total')
  }

  if (labels.length === 0 || series.length === 0) {
    return (
      <div className="folio-scrolly" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const activeSeries = series.filter((entry) => !hiddenSeries.has(entry.key))
  const columns = labels.map((label, labelIndex) => {
    const segments = activeSeries.map((entry) => {
      const index = series.indexOf(entry)
      const raw = entry.values[labelIndex]
      const value = typeof raw === 'number' ? finiteCount(raw) : 0
      return {
        key: entry.key,
        label: entry.label,
        seriesClass: seriesClassFor(entry, index),
        value,
      }
    })
    let sum = 0
    for (const segment of segments) sum += segment.value
    return {
      label,
      labelIndex,
      segments,
      total: Number.isFinite(sum) ? sum : 0,
    }
  })

  const maxTotal = columns.reduce(
    (max, column) => Math.max(max, column.total),
    0,
  )
  const plotWidth = Math.max(1, viewWidth - PAD_LEFT - PAD_RIGHT)
  const slot = plotWidth / labels.length
  const barWidth = Number.isFinite(slot)
    ? Math.min(40, Math.max(4, slot * 0.6))
    : 0
  const requestedHighlight = activeStep?.seriesKey ?? null
  const highlightKey =
    requestedHighlight !== null &&
    activeSeries.some((entry) => entry.key === requestedHighlight)
      ? requestedHighlight
      : null

  return (
    <div
      className="folio-scrolly"
      ref={containerRef}
      role="group"
      aria-label={title ?? 'Scrollytelling stacked columns'}
    >
      <div className="folio-scrolly-steps">
        <ol className="folio-scrolly-step-list">
          {steps.map((step, index) => {
            const active = index === activeIndex
            return (
              <li
                key={step.id}
                className={cx(
                  'folio-scrolly-step-item',
                  active && 'is-active',
                )}
              >
                <button
                  type="button"
                  className={cx('folio-scrolly-step', active && 'is-active')}
                  aria-pressed={active}
                  onClick={() => activateStep(index, step)}
                >
                  {step.title}
                </button>
              </li>
            )
          })}
        </ol>
        {activeStep ? (
          <div className="folio-scrolly-step-body">{activeStep.body}</div>
        ) : null}
      </div>
      <div className="folio-scrolly-stage">
        <svg
          className="folio-scrolly-chart"
          viewBox={`0 0 ${viewWidth} ${HEIGHT}`}
          role="img"
          aria-label={title ?? 'Scrollytelling stacked columns'}
        >
          <line
            className="folio-scrolly-axis"
            x1={PAD_LEFT}
            y1={PAD_TOP + PLOT_HEIGHT}
            x2={PAD_LEFT + plotWidth}
            y2={PAD_TOP + PLOT_HEIGHT}
          />
          {columns.map((column) => {
            const heightScale =
              mode === 'share'
                ? column.total > 0
                  ? PLOT_HEIGHT / column.total
                  : 0
                : maxTotal > 0
                  ? PLOT_HEIGHT / maxTotal
                  : 0
            const x =
              PAD_LEFT +
              slot * column.labelIndex +
              (slot - barWidth) / 2
            let cursor = 0
            return (
              <g key={`${column.label}-${column.labelIndex}`}>
                {column.segments.map((segment) => {
                  const rawHeight = segment.value * heightScale
                  const height =
                    Number.isFinite(rawHeight) && rawHeight > 0
                      ? rawHeight
                      : 0
                  const y = PAD_TOP + PLOT_HEIGHT - cursor - height
                  cursor += height
                  const highlighted =
                    highlightKey !== null && segment.key === highlightKey
                  const muted =
                    highlightKey !== null && segment.key !== highlightKey
                  const safeX = Number.isFinite(x) ? x : PAD_LEFT
                  const safeY = Number.isFinite(y)
                    ? y
                    : PAD_TOP + PLOT_HEIGHT
                  return (
                    <rect
                      key={`${column.labelIndex}-${segment.key}`}
                      className={cx(
                        'folio-scrolly-bar',
                        `folio-series-${segment.seriesClass}`,
                        highlighted && 'is-highlighted',
                        muted && 'is-muted',
                      )}
                      data-label={column.label}
                      data-series-key={segment.key}
                      x={safeX}
                      y={safeY}
                      width={Number.isFinite(barWidth) ? barWidth : 0}
                      height={height}
                    >
                      <title>
                        {`${column.label} — ${segment.label}: ${segment.value}`}
                      </title>
                    </rect>
                  )
                })}
                <text
                  className="folio-scrolly-label"
                  x={PAD_LEFT + slot * column.labelIndex + slot / 2}
                  y={HEIGHT - 10}
                  textAnchor="middle"
                >
                  {column.label}
                </text>
              </g>
            )
          })}
        </svg>
        <div className="folio-scrolly-controls">
          <div className="folio-legend">
            {series.map((entry, index) => {
              const active = !hiddenSeries.has(entry.key)
              return (
                <button
                  key={entry.key}
                  type="button"
                  className={cx(
                    'folio-legend-chip',
                    'folio-scrolly-chip',
                    active && `folio-series-${seriesClassFor(entry, index)}`,
                  )}
                  aria-pressed={active}
                  onClick={() => toggleSeries(entry.key, entry.label)}
                >
                  {entry.label}
                </button>
              )
            })}
          </div>
          <Segmented
            options={MODE_OPTIONS}
            value={mode}
            onChange={changeMode}
            ariaLabel="Scale mode"
          />
        </div>
      </div>
    </div>
  )
}
