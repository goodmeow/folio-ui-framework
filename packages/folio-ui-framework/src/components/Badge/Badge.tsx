import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export type BadgeVariant = 'gift' | 'sub' | 'follow' | 'share' | 'join' | 'band'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = 'follow', className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      {...rest}
      className={cx('folio-badge', `folio-badge--${variant}`, className)}
    >
      {children}
    </span>
  )
})
Badge.displayName = 'FolioBadge'
