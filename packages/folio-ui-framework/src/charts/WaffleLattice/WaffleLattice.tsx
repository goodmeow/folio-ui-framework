import { useId } from 'react'
import { cx } from '../../utils/cx'
import { clamp } from '../chart-math'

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
  const safeTotal = Number.isFinite(total)
    ? Math.floor(Math.max(total, 0))
    : 0

  if (safeTotal <= 0) {
    return (
      <div className="folio-waffle-chart">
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
  const columns = Math.min(MAX_COLUMNS, safeTotal)
  const rows = Math.ceil(safeTotal / columns)
  const width = PAD * 2 + columns * CELL + (columns - 1) * GAP
  const height = PAD * 2 + rows * CELL + (rows - 1) * GAP
  const name = label ?? 'Waffle lattice'
  const summary = `${name}: ${filledCount} of ${safeTotal} filled${
    hatchedCount > 0 ? `, ${hatchedCount} hatched` : ''
  }`

  const cells = Array.from({ length: safeTotal }, (_, index) => {
    const column = Math.floor(index / rows)
    const rowFromBottom = index % rows
    const x = PAD + column * (CELL + GAP)
    const y = PAD + (rows - 1 - rowFromBottom) * (CELL + GAP)
    const state =
      index < filledCount
        ? 'filled'
        : index < filledCount + hatchedCount
          ? 'hatched'
          : 'empty'
    return { index, x, y, state }
  })

  return (
    <div className="folio-waffle-chart">
      <svg
        className="folio-waffle"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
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
            width={CELL}
            height={CELL}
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
