import {
  forwardRef,
  useState,
  type ForwardedRef,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react'
import { cx } from '../../utils/cx'

export type DataTableSortDirection = 'asc' | 'desc'

export interface DataTableSort {
  key: string
  direction: DataTableSortDirection
}

export interface DataTableColumn<T> {
  key: string
  header: ReactNode
  render?: (row: T) => ReactNode
  sortable?: boolean
  sortValue?: (row: T) => string | number | null | undefined
  align?: 'start' | 'num'
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T, index: number) => string | number
  caption?: string
  emptyMessage?: string
  sort?: DataTableSort
  defaultSort?: DataTableSort
  onSortChange?: (sort: DataTableSort) => void
  className?: string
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
  columns: readonly DataTableColumn<T>[],
  sort: DataTableSort | undefined,
): readonly T[] {
  if (!sort) return rows
  const column = columns.find((candidate) => candidate.key === sort.key)
  if (!column) return rows

  const entries = rows.map((row, index) => ({
    row,
    index,
    value:
      column.sortValue?.(row) ?? (row as Record<string, unknown>)[column.key],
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

function headerLabel(header: ReactNode, fallback: string): string {
  return typeof header === 'string' || typeof header === 'number'
    ? String(header)
    : fallback
}

function DataTableComponent<T>(
  {
    columns,
    rows,
    rowKey,
    caption,
    emptyMessage,
    sort,
    defaultSort,
    onSortChange,
    className,
  }: DataTableProps<T>,
  ref: ForwardedRef<HTMLTableElement>,
) {
  const isControlled = sort !== undefined
  const [internalSort, setInternalSort] = useState<DataTableSort | undefined>(
    () => defaultSort,
  )
  const activeSort = isControlled ? sort : internalSort
  const sortedRows = sortRows(rows, columns, activeSort)

  const handleSort = (column: DataTableColumn<T>) => {
    const next: DataTableSort =
      activeSort?.key === column.key
        ? {
            key: column.key,
            direction: activeSort.direction === 'asc' ? 'desc' : 'asc',
          }
        : { key: column.key, direction: 'asc' }
    if (!isControlled) setInternalSort(next)
    onSortChange?.(next)
  }

  return (
    <div className="folio-data-table-wrap">
      <table ref={ref} className={cx('folio-data-table', className)}>
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => {
              const active = activeSort?.key === column.key
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    active
                      ? activeSort.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className="folio-table-sort-btn"
                      aria-label={`Sort by ${headerLabel(column.header, column.key)}`}
                      onClick={() => handleSort(column)}
                    >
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
          {sortedRows.length === 0 ? (
            <tr className="folio-table-empty-row">
              <td colSpan={columns.length} className="folio-table-empty">
                {emptyMessage ?? 'No data'}
              </td>
            </tr>
          ) : (
            sortedRows.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx(column.align === 'num' && 'folio-num')}
                  >
                    {column.render
                      ? column.render(row)
                      : (row as Record<string, ReactNode>)[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

const DataTableRoot = forwardRef(DataTableComponent)
DataTableRoot.displayName = 'FolioDataTable'

type DataTableComponentType = {
  <T>(
    props: DataTableProps<T> & RefAttributes<HTMLTableElement>,
  ): ReactElement | null
  displayName?: string
}

export const DataTable = DataTableRoot as DataTableComponentType
