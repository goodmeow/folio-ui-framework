import { useEffect, useState, type ReactNode } from 'react'
import { cx } from '../../utils/cx'
import { downloadCsv, type CsvColumn } from '../../utils/csv'

export interface DataIndexColumn<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  sortValue?: (row: T) => string | number | null | undefined
  searchValue?: (row: T) => string
  barValue?: (row: T) => number | undefined
  sparklineValues?: (row: T) => readonly number[] | undefined
  align?: 'start' | 'num'
}

export interface DataIndexFilter<T> {
  id: string
  label: string
  test: (row: T) => boolean
}

export interface DataIndexTableProps<T> {
  columns: readonly DataIndexColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T, index: number) => string | number
  caption?: string
  searchPlaceholder?: string
  filters?: readonly DataIndexFilter<T>[]
  csvFilename?: string
  emptyMessage?: string
  className?: string
}

type SortDirection = 'asc' | 'desc'

interface IndexSort {
  key: string
  direction: SortDirection
}

function isMissing(value: unknown): boolean {
  return value == null || (typeof value === 'number' && Number.isNaN(value))
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a < b ? -1 : a > b ? 1 : 0
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b)
  }
  return String(a).localeCompare(String(b))
}

function sortRows<T>(
  rows: readonly T[],
  columns: readonly DataIndexColumn<T>[],
  sort: IndexSort | undefined,
): readonly T[] {
  if (!sort) return rows
  const column = columns.find((candidate) => candidate.key === sort.key)
  const sortValue = column?.sortValue
  if (!sortValue) return rows

  const entries = rows.map((row, index) => ({
    row,
    index,
    value: sortValue(row),
  }))

  entries.sort((a, b) => {
    const aMissing = isMissing(a.value)
    const bMissing = isMissing(b.value)
    if (aMissing || bMissing) {
      if (aMissing && bMissing) return a.index - b.index
      return aMissing ? 1 : -1
    }
    const compared = compareValues(a.value, b.value)
    if (compared !== 0) {
      return sort.direction === 'asc' ? compared : -compared
    }
    return a.index - b.index
  })

  return entries.map((entry) => entry.row)
}

function sparklinePoints(values: readonly number[] | undefined): string {
  if (!values || values.length < 2) return ''
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  const lastIndex = values.length - 1
  const round = (value: number) => Number(value.toFixed(2))
  return values
    .map((value, index) => {
      const x = (index / lastIndex) * 96
      const y = range === 0 ? 12 : 22 - ((value - min) / range) * 20
      return `${round(x)},${round(y)}`
    })
    .join(' ')
}

function renderCell<T>(column: DataIndexColumn<T>, row: T): ReactNode {
  if (column.render) return column.render(row)
  if (column.barValue) {
    const pct = column.barValue(row)
    if (pct === undefined) return null
    const clamped = Math.min(
      100,
      Math.max(0, Number.isFinite(pct) ? pct : 0),
    )
    return (
      <span className="folio-table-meter" role="img" aria-label={`${pct}%`}>
        <span
          className="folio-table-meter-fill"
          style={{ width: `${clamped}%` }}
        />
      </span>
    )
  }
  if (column.sparklineValues) {
    const points = sparklinePoints(column.sparklineValues(row))
    return (
      <svg
        className="folio-sparkline"
        width="96"
        height="24"
        viewBox="0 0 96 24"
        aria-hidden="true"
        focusable="false"
      >
        <polyline
          fill="none"
          stroke="var(--violet)"
          strokeWidth="1.5"
          points={points}
        />
      </svg>
    )
  }
  return (row as Record<string, ReactNode>)[column.key]
}

export function DataIndexTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  searchPlaceholder,
  filters,
  csvFilename,
  emptyMessage,
  className,
}: DataIndexTableProps<T>) {
  const [query, setQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [activeFilterId, setActiveFilterId] = useState<string | null>(null)
  const [sort, setSort] = useState<IndexSort | undefined>(undefined)

  useEffect(() => {
    if (query === activeQuery) return
    const timer = setTimeout(() => setActiveQuery(query), 120)
    return () => clearTimeout(timer)
  }, [query, activeQuery])

  const activeFilter = activeFilterId
    ? filters?.find((filter) => filter.id === activeFilterId)
    : undefined
  const searchTerm = activeQuery.trim().toLowerCase()

  let visibleRows = activeFilter ? rows.filter(activeFilter.test) : rows
  if (searchTerm !== '') {
    visibleRows = visibleRows.filter((row) =>
      columns
        .map((column) => column.searchValue?.(row) ?? '')
        .join(' ')
        .toLowerCase()
        .includes(searchTerm),
    )
  }
  visibleRows = sortRows(visibleRows, columns, sort)

  const reset = () => {
    setQuery('')
    setActiveQuery('')
    setActiveFilterId(null)
    setSort(undefined)
  }

  const handleSort = (column: DataIndexColumn<T>) => {
    setSort((current) =>
      current?.key === column.key
        ? {
            key: column.key,
            direction: current.direction === 'asc' ? 'desc' : 'asc',
          }
        : { key: column.key, direction: 'asc' },
    )
  }

  const handleExport = () => {
    const csvColumns: CsvColumn<T>[] = columns.map((column) => ({
      key: column.key,
      header: column.header,
      value: (row) =>
        String(
          column.sortValue?.(row) ??
            (row as Record<string, unknown>)[column.key] ??
            '',
        ),
    }))
    downloadCsv(csvFilename ?? 'folio-data.csv', visibleRows, csvColumns)
  }

  const hasActiveFilterOrQuery =
    activeFilterId !== null || activeQuery !== '' || query !== ''

  return (
    <div className="folio-index">
      <div className="folio-index-toolbar">
        <input
          type="search"
          className="folio-text-input"
          aria-label={searchPlaceholder ?? 'Search'}
          placeholder={searchPlaceholder ?? 'Search'}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {filters && filters.length > 0 ? (
          <div className="folio-seg-group">
            <button
              type="button"
              className="folio-seg-btn"
              aria-pressed={activeFilterId === null}
              onClick={() => setActiveFilterId(null)}
            >
              All
            </button>
            {filters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className="folio-seg-btn"
                aria-pressed={activeFilterId === filter.id}
                onClick={() =>
                  setActiveFilterId((current) =>
                    current === filter.id ? null : filter.id,
                  )
                }
              >
                {filter.label}
              </button>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          className="folio-fig-table-btn"
          onClick={handleExport}
        >
          Export CSV
        </button>
      </div>
      <div className="folio-index-table-wrap">
        <table className={cx('folio-index-table', className)}>
          {caption ? <caption>{caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((column) => {
                const sortable = Boolean(column.sortValue)
                const active = sortable && sort?.key === column.key
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      active
                        ? sort?.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    {sortable ? (
                      <button
                        type="button"
                        className="folio-table-sort-btn"
                        onClick={() => handleSort(column)}
                      >
                        <span className="folio-sr-only">Sort by </span>
                        {column.header}
                        <span className="folio-sort-glyph" aria-hidden="true" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr className="folio-table-empty-row">
                <td colSpan={columns.length} className="folio-table-empty">
                  {emptyMessage ?? 'No data'}
                  {hasActiveFilterOrQuery ? (
                    <>
                      {' '}
                      <button
                        type="button"
                        className="folio-fig-table-btn"
                        onClick={reset}
                      >
                        Reset filters
                      </button>
                    </>
                  ) : null}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, index) => (
                <tr key={rowKey(row, index)}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(column.align === 'num' && 'folio-num')}
                    >
                      {renderCell(column, row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
