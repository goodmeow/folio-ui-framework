import { useId, useState, type ReactNode } from 'react'
import { cx } from '../utils/cx'

export interface ChartFigureColumn {
  key: string
  header: ReactNode
  align?: 'start' | 'num'
}

export interface ChartFigureProps {
  fig: string
  caption: string
  source?: string
  table: {
    columns: readonly ChartFigureColumn[]
    rows: readonly Record<string, ReactNode>[]
  }
  children: ReactNode
  className?: string
}

export function ChartFigure({
  fig,
  caption,
  source,
  table,
  children,
  className,
}: ChartFigureProps) {
  const [open, setOpen] = useState(false)
  const tableId = useId()

  return (
    <figure className={cx('folio-figure', className)}>
      {children}
      {open ? (
        <div id={tableId} className="folio-fig-table-wrap">
          <table className="folio-data-table">
            <caption className="folio-sr-only">
              Data table for {fig}: {caption}
            </caption>
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {table.columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(
                        column.align === 'num' && 'folio-num',
                      )}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <figcaption className="folio-fig-caption">
        <span className="folio-fig-number">{fig}</span>
        <span className="folio-fig-caption-text">{caption}</span>
        {source ? <span className="folio-fig-source">{source}</span> : null}
        <button
          type="button"
          className="folio-fig-table-btn"
          aria-expanded={open}
          aria-controls={open ? tableId : undefined}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Hide data table' : 'Show data table'}
        </button>
      </figcaption>
    </figure>
  )
}
