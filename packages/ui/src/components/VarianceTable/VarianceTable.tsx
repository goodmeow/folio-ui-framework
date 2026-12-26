import {
  forwardRef,
  type ReactNode,
  type TableHTMLAttributes,
} from 'react'
import { cx } from '../../utils/cx'

export interface VarianceTableRow {
  id: string
  label: string
  actual: number | null
  comparison: number | null
  level?: 0 | 1 | 2
  total?: boolean
  higherIsBetter?: boolean
  note?: ReactNode
}

export interface VarianceTableProps
  extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  rows: readonly VarianceTableRow[]
  caption?: string
  emptyMessage?: string
  actualLabel?: string
  comparisonLabel?: string
  varianceLabel?: string
  percentLabel?: string
  noteLabel?: string
  format?: (value: number | null) => string
  percentDigits?: number
}

function defaultFormat(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—'
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

function finiteOrNull(value: number | null): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function signed(
  value: number | null,
  format: (value: number | null) => string,
): string {
  if (value === null || !Number.isFinite(value)) return '—'
  const text = format(value)
  return value > 0 && !text.startsWith('+') ? `+${text}` : text
}

function VarianceValue({
  value,
  tone,
  children,
}: {
  value: number | null
  tone: 'favorable' | 'unfavorable' | 'neutral'
  children: ReactNode
}) {
  return (
    <span className="folio-variance-value">
      {children}
      {value !== null && tone !== 'neutral' ? (
        <span className="folio-sr-only"> {tone}</span>
      ) : null}
    </span>
  )
}

export const VarianceTable = forwardRef<HTMLTableElement, VarianceTableProps>(
  function VarianceTable(
    {
      rows,
      caption,
      emptyMessage,
      actualLabel = 'Actual',
      comparisonLabel = 'Comparison',
      varianceLabel = 'Variance',
      percentLabel = 'Variance %',
      noteLabel = 'Note',
      format = defaultFormat,
      percentDigits = 1,
      className,
      ...rest
    },
    ref,
  ) {
    const hasNotes = rows.some((row) => row.note != null)
    const columnCount = hasNotes ? 6 : 5

    return (
      <div className="folio-data-table-wrap">
        <table
          ref={ref}
          {...rest}
          className={cx('folio-data-table', 'folio-variance-table', className)}
        >
          {caption ? <caption>{caption}</caption> : null}
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="folio-num">
                {actualLabel}
              </th>
              <th scope="col" className="folio-num">
                {comparisonLabel}
              </th>
              <th scope="col" className="folio-num">
                {varianceLabel}
              </th>
              <th scope="col" className="folio-num">
                {percentLabel}
              </th>
              {hasNotes ? <th scope="col">{noteLabel}</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="folio-table-empty-row">
                <td colSpan={columnCount} className="folio-table-empty">
                  {emptyMessage ?? 'No data'}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const actual = finiteOrNull(row.actual)
                const comparison = finiteOrNull(row.comparison)
                const variance =
                  actual !== null && comparison !== null
                    ? actual - comparison
                    : null
                const percent =
                  variance !== null &&
                  comparison !== null &&
                  comparison !== 0
                    ? (variance / Math.abs(comparison)) * 100
                    : null
                const favorable: 'favorable' | 'unfavorable' | 'neutral' =
                  variance === null || variance === 0
                    ? 'neutral'
                    : (variance > 0) === (row.higherIsBetter ?? true)
                      ? 'favorable'
                      : 'unfavorable'
                const direction =
                  variance === null || variance === 0
                    ? 'flat'
                    : variance > 0
                      ? 'up'
                      : 'down'
                const glyph = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '–'
                const level = row.level ?? 0

                return (
                  <tr
                    key={row.id}
                    className={cx(
                      row.total && 'folio-variance-row--total',
                      level > 0 && `folio-variance-row--level-${level}`,
                    )}
                  >
                    <th scope="row" className="folio-variance-label">
                      {row.label}
                    </th>
                    <td className="folio-num">{format(actual)}</td>
                    <td className="folio-num">{format(comparison)}</td>
                    <td className="folio-num">
                      <VarianceValue
                        value={variance === 0 ? null : variance}
                        tone={favorable}
                      >
                        <span
                          className={cx(
                            'folio-variance-delta',
                            `folio-variance-delta--${favorable}`,
                          )}
                        >
                          <span aria-hidden="true">{glyph}</span>{' '}
                          {signed(variance, format)}
                        </span>
                      </VarianceValue>
                    </td>
                    <td className="folio-num">
                      <VarianceValue
                        value={percent === 0 ? null : percent}
                        tone={favorable}
                      >
                        <span
                          className={cx(
                            'folio-variance-delta',
                            `folio-variance-delta--${favorable}`,
                          )}
                        >
                          {percent === null
                            ? '—'
                            : `${percent > 0 ? '+' : ''}${percent.toFixed(percentDigits)}%`}
                        </span>
                      </VarianceValue>
                    </td>
                    {hasNotes ? <td>{row.note ?? ''}</td> : null}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    )
  },
)
VarianceTable.displayName = 'FolioVarianceTable'
