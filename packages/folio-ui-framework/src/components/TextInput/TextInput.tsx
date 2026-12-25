import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  invalid?: boolean
  containerClassName?: string
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    label,
    hint,
    error,
    invalid = false,
    containerClassName,
    className,
    id,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const invalidOrError = invalid || Boolean(error)
  const describedBy =
    [hint ? hintId : null, error ? errorId : null, ariaDescribedBy || null]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div
      className={cx(
        'folio-field',
        invalidOrError && 'folio-field--invalid',
        containerClassName,
      )}
    >
      <label className="folio-field-label" htmlFor={inputId}>
        {label}
      </label>
      <input
        ref={ref}
        {...rest}
        id={inputId}
        className={cx('folio-text-input', className)}
        aria-invalid={invalidOrError || undefined}
        aria-describedby={describedBy}
      />
      {hint && (
        <p id={hintId} className="folio-field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="folio-field-error">
          {error}
        </p>
      )}
    </div>
  )
})
TextInput.displayName = 'FolioTextInput'
