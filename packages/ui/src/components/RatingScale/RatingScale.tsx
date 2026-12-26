import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface RatingScaleProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: number
  max?: number
  label?: string
  showValue?: boolean
}

function fillClass(remainder: number): string {
  if (remainder === 0.75) return 'three-quarter'
  if (remainder === 0.5) return 'half'
  if (remainder === 0.25) return 'quarter'
  return 'empty'
}

export const RatingScale = forwardRef<HTMLSpanElement, RatingScaleProps>(
  function RatingScale(
    {
      value,
      max = 4,
      label,
      showValue = false,
      className,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) {
    const safeMax = Number.isInteger(max) && max > 0 && max <= 10 ? max : 4
    const raw = Number.isFinite(value) ? Math.min(Math.max(value, 0), safeMax) : 0
    const rounded = Math.round(raw * 4) / 4
    const full = Math.floor(rounded)
    const remainder = rounded - full
    const accessibleLabel =
      ariaLabel ??
      (label ? `${label}: ${raw} of ${safeMax}` : `${raw} of ${safeMax}`)

    return (
      <span
        ref={ref}
        {...rest}
        role="img"
        aria-label={accessibleLabel}
        className={cx('folio-rating', className)}
      >
        {Array.from({ length: safeMax }, (_, index) => {
          const fill =
            index < full
              ? 'full'
              : index === full && remainder > 0
                ? fillClass(remainder)
                : 'empty'
          return (
            <svg
              key={index}
              aria-hidden="true"
              viewBox="0 0 12 12"
              className={cx('folio-rating-mark', `folio-rating-mark--${fill}`)}
            >
              <circle className="folio-rating-mark-ring" cx="6" cy="6" r="5.25" />
              {fill === 'full' ? (
                <circle className="folio-rating-mark-fill" cx="6" cy="6" r="5.25" />
              ) : null}
              {fill === 'quarter' ? (
                <path
                  className="folio-rating-mark-fill"
                  d="M6 6 L6 0.75 A5.25 5.25 0 0 1 11.25 6 Z"
                />
              ) : null}
              {fill === 'half' ? (
                <path
                  className="folio-rating-mark-fill"
                  d="M6 0.75 A5.25 5.25 0 0 1 6 11.25 Z"
                />
              ) : null}
              {fill === 'three-quarter' ? (
                <path
                  className="folio-rating-mark-fill"
                  d="M6 6 L6 0.75 A5.25 5.25 0 1 1 0.75 6 Z"
                />
              ) : null}
            </svg>
          )
        })}
        {showValue ? (
          <span className="folio-rating-value folio-num" aria-hidden="true">
            {raw}/{safeMax}
          </span>
        ) : null}
      </span>
    )
  },
)
RatingScale.displayName = 'FolioRatingScale'
