import { useState } from 'react'
import { cx } from '../../utils/cx'
import { extent, scaleLinear } from '../chart-math'
import { useChartWidth } from '../useChartWidth'

export interface DumbbellRow {
  id: string
  label: string
  baseline: number
  latest: number
}

export interface DumbbellChartProps {
  rows: readonly DumbbellRow[]
  title?: string
  format?: (value: number) => string
}

type DumbbellSort = 'latest' | 'change' | 'baseline'

const SORTS: readonly { value: DumbbellSort; label: string }[] = [
  { value: 'latest', label: 'By Latest' },
  { value: 'change', label: 'By Change' },
  { value: 'baseline', label: 'By Baseline' },
]

const WIDTH = 400
const ROW_HEIGHT = 32
const PAD_Y = 8
const PLOT_LEFT = 140
const PLOT_RIGHT_INSET = 70
const VALUE_INSET = 4

function finite(value: number): number {
  return Number.isFinite(value) ? value : 0
}

export function DumbbellChart({ rows, title, format }: DumbbellChartProps) {
  const [sort, setSort] = useState<DumbbellSort>('latest')
  const { containerRef, width } = useChartWidth<HTMLDivElement>(WIDTH)
  const viewWidth = Math.max(1, width)
  const formatValue = (value: number) => (format ?? String)(value)

  const prepared = rows.map((row, index) => {
    const baseline = finite(row.baseline)
    const latest = finite(row.latest)
    return {
      row,
      index,
      baseline,
      latest,
      change: latest - baseline,
    }
  })
  const sorted = [...prepared].sort((a, b) => {
    const key = sort === 'latest' ? 'latest' : sort === 'change' ? 'change' : 'baseline'
    const diff = b[key] - a[key]
    if (diff === 0 || Number.isNaN(diff)) return a.index - b.index
    return diff
  })

  if (sorted.length === 0) {
    return (
      <div className="folio-dumbbell-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const [min, max] = extent(
    sorted.flatMap((entry) => [entry.baseline, entry.latest]),
  )
  const plotLeft = Math.min(PLOT_LEFT, Math.max(48, viewWidth * 0.35))
  const plotRight = Math.max(plotLeft + 32, viewWidth - PLOT_RIGHT_INSET)
  const valueX = viewWidth - VALUE_INSET
  const scaleX = scaleLinear(min, max, plotLeft, plotRight)
  const height = PAD_Y * 2 + sorted.length * ROW_HEIGHT

  return (
    <div className="folio-dumbbell-chart" ref={containerRef}>
      <div className="folio-seg-group" role="group" aria-label="Sort dumbbell chart">
        {SORTS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="folio-seg-btn"
            aria-pressed={sort === option.value}
            onClick={() => setSort(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <svg
        className="folio-dumbbell"
        viewBox={`0 0 ${viewWidth} ${height}`}
        role="img"
        tabIndex={0}
        aria-label={title ?? 'Dumbbell chart'}
      >
        {sorted.map((entry, index) => {
          const y = PAD_Y + index * ROW_HEIGHT + ROW_HEIGHT / 2
          const rawBaselineX = scaleX(entry.baseline)
          const rawLatestX = scaleX(entry.latest)
          const baselineX = Number.isFinite(rawBaselineX)
            ? rawBaselineX
            : plotLeft
          const latestX = Number.isFinite(rawLatestX)
            ? rawLatestX
            : plotRight
          const up = entry.latest >= entry.baseline
          return (
            <g
              key={entry.row.id}
              data-row-id={entry.row.id}
              className="folio-dumbbell-row"
            >
              <title>
                {`${entry.row.label}: ${formatValue(entry.baseline)} to ${formatValue(entry.latest)}`}
              </title>
              <line
                className={cx(
                  'folio-dumbbell-line',
                  up
                    ? 'folio-dumbbell-line--up'
                    : 'folio-dumbbell-line--down',
                )}
                x1={baselineX}
                y1={y}
                x2={latestX}
                y2={y}
              />
              <circle
                className="folio-dumbbell-baseline"
                cx={baselineX}
                cy={y}
                r={4.5}
              />
              <circle
                className="folio-dumbbell-latest"
                cx={latestX}
                cy={y}
                r={5}
              />
              <text
                className="folio-dumbbell-label"
                x={0}
                y={y}
                dominantBaseline="middle"
              >
                {entry.row.label}
              </text>
              <text
                className="folio-dumbbell-value"
                x={valueX}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {`${formatValue(entry.baseline)} → ${formatValue(entry.latest)}`}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
