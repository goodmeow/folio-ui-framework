import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    size = 'md',
    fullWidth = false,
    loading = false,
    type = 'button',
    disabled,
    'aria-busy': ariaBusy,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading ? 'true' : ariaBusy}
      className={cx(
        'folio-btn',
        `folio-btn--${variant}`,
        `folio-btn--${size}`,
        fullWidth && 'folio-btn--full',
        loading && 'folio-btn--loading',
        className,
      )}
    >
      {loading && <span className="folio-btn-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
})
Button.displayName = 'FolioButton'
