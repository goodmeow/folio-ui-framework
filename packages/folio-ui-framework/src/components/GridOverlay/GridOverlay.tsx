import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface GridOverlayProps extends HTMLAttributes<HTMLDivElement> {
  visible?: boolean
}

const COLUMNS = Array.from({ length: 12 }, (_, index) => index)

export const GridOverlay = forwardRef<HTMLDivElement, GridOverlayProps>(
  function GridOverlay({ visible = false, className, ...rest }, ref) {
    if (!visible) return null
    return (
      <div
        {...rest}
        ref={ref}
        className={cx('folio-grid-overlay', className)}
        aria-hidden="true"
      >
        {COLUMNS.map((column) => (
          <span key={column} className="folio-grid-overlay-col" />
        ))}
      </div>
    )
  },
)
GridOverlay.displayName = 'FolioGridOverlay'
