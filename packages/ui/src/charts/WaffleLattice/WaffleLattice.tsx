import { useId } from 'react'
import { cx } from '../../utils/cx'
import { clamp } from '../chart-math'
import { useChartWidth } from '../useChartWidth'

export interface WaffleLatticeProps {
  filled: number
  hatched?: number
  total?: number
  label?: string
}

const CELL = 12
const GAP = 2
const PAD = 2
const MAX_COLUMNS = 10
const MAX_CELLS = 1000

function countValue(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value)
    ? Math.floor(Math.max(value, 0))
    : 0
}

export function WaffleLattice({
  filled,
  hatched = 0,
  total = 100,
  label,
}: WaffleLatticeProps) {
  const rawId = useId()
  const cleanId = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const patternId = `folio-waffle-hatch-${cleanId}`
  const titleId = `folio-waffle-title-${cleanId}`
  const rawTotal = Number.isFinite(total)
    ? Math.floor(Math.max(total, 0))
    : 0
  const safeTotal = Math.min(rawTotal, MAX_CELLS)
  const columns = Math.max(
    1,
    Math.min(MAX_COLUMNS, Math.ceil(Math.sqrt(safeTotal))),
  )
  const rows = safeTotal > 0 ? Math.ceil(safeTotal / columns) : 1
  const naturalWidth = PAD * 2 + columns * CELL + (columns - 1) * GAP
  const { containerRef, width } = useChartWidth<HTMLDivElement>(naturalWidth)
  const viewWidth = Math.max(1, width)

  if (safeTotal <= 0) {
    return (
      <div className="folio-waffle-chart" ref={containerRef}>
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const filledCount = clamp(countValue(filled), 0, safeTotal)
  const hatchedCount = clamp(
    countValue(hatched),
    0,
    safeTotal - filledCount,
  )
  const cellSizeRaw =
    (viewWidth - PAD * 2 - (columns - 1) * GAP) / columns
  const cellSize =
    Number.isFinite(cellSizeRaw) && cellSizeRaw > 0 ? cellSizeRaw : CELL
  const height = PAD * 2 + rows * cellSize + (rows - 1) * GAP
  const name = label ?? 'Waffle lattice'
  const capNote = rawTotal > safeTotal ? ` (capped at ${MAX_CELLS})` : ''
  const summary = `${name}: ${filledCount} of ${safeTotal} filled${
    hatchedCount > 0 ? `, ${hatchedCount} hatched` : ''
  }${capNote}`

  const cells = Array.from({ length: safeTotal }, (_, index) => {
    const column = Math.floor(index / rows)
    const rowFromBottom = index % rows
    const x = PAD + column * (cellSize + GAP)
    const y = PAD + (rows - 1 - rowFromBottom) * (cellSize + GAP)
    const state =
      index < filledCount
        ? 'filled'
        : index < filledCount + hatchedCount
          ? 'hatched'
          : 'empty'
    return { index, x, y, state }
  })

  return (
    <div className="folio-waffle-chart" ref={containerRef}>
      <svg
        className="folio-waffle"
        viewBox={`0 0 ${viewWidth} ${height}`}
        role="img"
        tabIndex={0}
        aria-label={name}
        aria-describedby={titleId}
      >
        <title id={titleId}>{summary}</title>
        <defs>
          <pattern
            id={patternId}
            className="folio-waffle-hatch"
            width={6}
            height={6}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect
              className="folio-waffle-hatch-bg"
              width={6}
              height={6}
            />
            <line
              className="folio-waffle-hatch-line"
              x1={0}
              y1={0}
              x2={0}
              y2={6}
            />
          </pattern>
        </defs>
        {cells.map((cell) => (
          <rect
            key={cell.index}
            className={cx(
              'folio-waffle-cell',
              `folio-waffle-cell--${cell.state}`,
            )}
            data-index={cell.index}
            x={cell.x}
            y={cell.y}
            width={cellSize}
            height={cellSize}
            fill={
              cell.state === 'hatched'
                ? `url(#${patternId})`
                : cell.state === 'filled'
                  ? 'var(--violet)'
                  : 'var(--paper)'
            }
          />
        ))}
      </svg>
    </div>
  )
}
