import { useRef, useState, type KeyboardEvent } from 'react'
import { announce } from '../../utils/announce'
import { cx } from '../../utils/cx'
import { clamp, extent } from '../chart-math'

export interface HeatmapProps {
  rows: readonly string[]
  columns: readonly string[]
  values: readonly (readonly number[])[]
  min?: number
  max?: number
  threshold?: number
  onThresholdChange?: (value: number) => void
  title?: string
}

interface SortState {
  column: number
  direction: 'ascending' | 'descending'
}

function cellValueAt(
  values: readonly (readonly number[])[],
  rowIndex: number,
  columnIndex: number,
): number | null {
  const row = values[rowIndex]
  if (!row) return null
  const value = row[columnIndex]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function binFor(value: number | null, min: number, max: number): number | null {
  if (value === null) return null
  if (!(max > min)) return 0
  const ratio = clamp((value - min) / (max - min), 0, 1)
  return Math.min(5, Math.floor(ratio * 6))
}

export function Heatmap({
  rows,
  columns,
  values,
  min,
  max,
  threshold,
  onThresholdChange,
  title,
}: HeatmapProps) {
  const [sort, setSort] = useState<SortState | null>(null)
  const [internalThreshold, setInternalThreshold] = useState<number | null>(
    null,
  )
  const [activeCell, setActiveCell] = useState({ row: 0, col: 0 })
  const tableRef = useRef<HTMLTableElement>(null)

  const flat: number[] = []
  for (const row of values) {
    if (!row) continue
    for (const value of row) {
      if (typeof value === 'number' && Number.isFinite(value)) flat.push(value)
    }
  }
  const [dataMin, dataMax] = extent(flat)
  let lo = min !== undefined && Number.isFinite(min) ? min : dataMin
  let hi = max !== undefined && Number.isFinite(max) ? max : dataMax
  if (lo > hi) {
    const swap = lo
    lo = hi
    hi = swap
  }

  const controlled = threshold !== undefined && onThresholdChange !== undefined
  const rawThreshold = controlled
    ? threshold
    : internalThreshold ?? threshold ?? lo
  const thresholdValue = clamp(
    Number.isFinite(rawThreshold) ? rawThreshold : lo,
    lo,
    hi,
  )

  if (rows.length === 0 || columns.length === 0) {
    return (
      <div className="folio-heatmap-chart">
        <p className="folio-chart-empty">No data</p>
      </div>
    )
  }

  const indexedRows = rows.map((label, index) => ({ label, index }))
  const orderedRows = sort
    ? [...indexedRows].sort((a, b) => {
        const aValue = cellValueAt(values, a.index, sort.column)
        const bValue = cellValueAt(values, b.index, sort.column)
        if (aValue === null && bValue === null) return a.index - b.index
        if (aValue === null) return 1
        if (bValue === null) return -1
        if (aValue === bValue) return a.index - b.index
        return sort.direction === 'descending'
          ? bValue - aValue
          : aValue - bValue
      })
    : indexedRows

  const activeRow = Math.min(activeCell.row, orderedRows.length - 1)
  const activeCol = Math.min(activeCell.col, columns.length - 1)

  const toggleSort = (columnIndex: number) => {
    const direction =
      sort?.column === columnIndex && sort.direction === 'descending'
        ? 'ascending'
        : 'descending'
    setSort({ column: columnIndex, direction })
    announce(`${columns[columnIndex]}: sorted ${direction}`)
  }

  const handleThreshold = (value: number) => {
    const next = Number.isFinite(value) ? value : lo
    if (!controlled) setInternalThreshold(next)
    onThresholdChange?.(next)
    announce(`Threshold: ${next}`)
  }

  const moveFocus = (row: number, col: number) => {
    const nextRow = clamp(row, 0, orderedRows.length - 1)
    const nextCol = clamp(col, 0, columns.length - 1)
    setActiveCell({ row: nextRow, col: nextCol })
    const target = tableRef.current?.querySelector<HTMLTableCellElement>(
      `[role="gridcell"][data-row="${nextRow}"][data-col="${nextCol}"]`,
    )
    target?.focus()
  }

  const handleCellKeyDown = (
    event: KeyboardEvent<HTMLTableCellElement>,
    row: number,
    col: number,
  ) => {
    let nextRow = row
    let nextCol = col
    switch (event.key) {
      case 'ArrowLeft':
        nextCol = col - 1
        break
      case 'ArrowRight':
        nextCol = col + 1
        break
      case 'ArrowUp':
        nextRow = row - 1
        break
      case 'ArrowDown':
        nextRow = row + 1
        break
      case 'Home':
        nextCol = 0
        break
      case 'End':
        nextCol = columns.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    moveFocus(nextRow, nextCol)
  }

  return (
    <div className="folio-heatmap-chart">
      <div className="folio-heatmap-controls">
        <span className="folio-heatmap-threshold-label" aria-hidden="true">
          Threshold
        </span>
        <input
          type="range"
          className="folio-heatmap-range"
          min={lo}
          max={hi}
          step="any"
          value={thresholdValue}
          aria-label="Threshold"
          onChange={(event) => handleThreshold(Number(event.target.value))}
        />
      </div>
      <div className="folio-heatmap-wrap">
        <table
          ref={tableRef}
          role="grid"
          className="folio-heatmap"
          aria-label={title ?? 'Heatmap'}
        >
          <thead>
            <tr>
              <td className="folio-heat-corner" aria-hidden="true" />
              {columns.map((column, columnIndex) => {
                const active = sort?.column === columnIndex
                return (
                  <th
                    key={`${column}-${columnIndex}`}
                    scope="col"
                    className="folio-heat-col-head"
                    aria-sort={active ? sort.direction : undefined}
                  >
                    <button
                      type="button"
                      className="folio-heat-sort"
                      onClick={() => toggleSort(columnIndex)}
                    >
                      {column}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {orderedRows.map(({ label, index: rowIndex }, displayRow) => (
              <tr key={`${label}-${rowIndex}`}>
                <th scope="row" className="folio-heat-row-head">
                  {label}
                </th>
                {columns.map((column, columnIndex) => {
                  const value = cellValueAt(values, rowIndex, columnIndex)
                  const bin = binFor(value, lo, hi)
                  const muted = value !== null && value < thresholdValue
                  const isActive =
                    displayRow === activeRow && columnIndex === activeCol
                  const cellLabel =
                    value === null
                      ? `${label}, ${column}: no data`
                      : `${label}, ${column}: ${value}`
                  return (
                    <td
                      key={`${column}-${columnIndex}`}
                      role="gridcell"
                      data-row={displayRow}
                      data-col={columnIndex}
                      tabIndex={isActive ? 0 : -1}
                      className={cx(
                        'folio-heat-cell',
                        bin !== null && `folio-heat-bin-${bin}`,
                        bin === 5 && 'folio-heat-bin-dark',
                        bin === null && 'folio-heat-cell--empty',
                        muted && 'folio-heat-muted',
                      )}
                      aria-label={cellLabel}
                      onFocus={() => {
                        setActiveCell({ row: displayRow, col: columnIndex })
                        announce(cellLabel)
                      }}
                      onKeyDown={(event) =>
                        handleCellKeyDown(event, displayRow, columnIndex)
                      }
                    >
                      {value === null ? '' : value}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
