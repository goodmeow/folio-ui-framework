import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface SpreadProps extends HTMLAttributes<HTMLElement> {
  spined?: boolean
}

export const Spread = forwardRef<HTMLElement, SpreadProps>(function Spread(
  { spined = false, className, children, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      {...rest}
      className={cx('folio-spread', spined && 'folio-spread--spined', className)}
    >
      <div className="folio-spread-container">
        <div className="folio-spread-grid">{children}</div>
      </div>
    </section>
  )
})
Spread.displayName = 'FolioSpread'

export interface PageProps extends HTMLAttributes<HTMLDivElement> {
  side: 'left' | 'right'
  headlineFirst?: boolean
}

export const Page = forwardRef<HTMLDivElement, PageProps>(function Page(
  { side, headlineFirst = false, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cx(
        'folio-page',
        `folio-page--${side}`,
        headlineFirst && 'folio-page--headline-first',
        className,
      )}
    />
  )
})
Page.displayName = 'FolioPage'

export const BodyColumns = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function BodyColumns({ className, ...rest }, ref) {
    return <div ref={ref} {...rest} className={cx('folio-body-cols', className)} />
  },
)
BodyColumns.displayName = 'FolioBodyColumns'

export interface RuleProps extends HTMLAttributes<HTMLHRElement> {
  variant?: 'strong' | 'light'
}

export const Rule = forwardRef<HTMLHRElement, RuleProps>(function Rule(
  { variant = 'strong', className, ...rest },
  ref,
) {
  return (
    <hr
      ref={ref}
      {...rest}
      className={cx('folio-rule', `folio-rule--${variant}`, className)}
    />
  )
})
Rule.displayName = 'FolioRule'
