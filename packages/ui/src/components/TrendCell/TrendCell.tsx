import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface TrendCellProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: number
  format?: (value: number) => string
  invert?: boolean
}

export const TrendCell = forwardRef<HTMLSpanElement, TrendCellProps>(
  function TrendCell(
    { value, format, invert = false, className, 'aria-label': ariaLabel, ...rest },
    ref,
  ) {
    if (!Number.isFinite(value)) {
      return (
        <span
          ref={ref}
          {...rest}
          aria-label={ariaLabel ?? 'No data'}
          className={cx(
            'folio-trend-cell',
            'folio-trend-cell--flat',
            'folio-trend-cell--neutral',
            className,
          )}
        >
          —
        </span>
      )
    }

    const direction = value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
    const positive = direction === 'flat' ? null : (direction === 'up') !== invert
    const tone = positive === null ? 'neutral' : positive ? 'positive' : 'negative'
    const formatted = format
      ? format(value)
      : `${value > 0 ? '+' : ''}${value}%`
    const glyph = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '–'
    const meaning =
      tone === 'positive'
        ? 'favorable'
        : tone === 'negative'
          ? 'unfavorable'
          : 'unchanged'

    return (
      <span
        ref={ref}
        {...rest}
        aria-label={ariaLabel ?? `${formatted}, ${meaning}`}
        className={cx(
          'folio-trend-cell',
          `folio-trend-cell--${direction}`,
          `folio-trend-cell--${tone}`,
          className,
        )}
      >
        <span className="folio-trend-glyph" aria-hidden="true">
          {glyph}
        </span>
        <span className="folio-trend-value folio-num">{formatted}</span>
      </span>
    )
  },
)
TrendCell.displayName = 'FolioTrendCell'
