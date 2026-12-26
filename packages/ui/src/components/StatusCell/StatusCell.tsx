import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export type StatusTone = 'positive' | 'warning' | 'negative' | 'neutral'

export interface StatusCellProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone
}

export const StatusCell = forwardRef<HTMLSpanElement, StatusCellProps>(
  function StatusCell({ tone = 'neutral', className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        {...rest}
        className={cx('folio-status-cell', `folio-status-cell--${tone}`, className)}
      >
        <span
          aria-hidden="true"
          className={cx('folio-status-mark', `folio-status-mark--${tone}`)}
        />
        {children}
      </span>
    )
  },
)
StatusCell.displayName = 'FolioStatusCell'
