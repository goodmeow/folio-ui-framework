import {
  forwardRef,
  useRef,
  useState,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react'
import { cx } from '../../utils/cx'

export interface SegmentedOption<T extends string = string> {
  value: T
  label: ReactNode
  disabled?: boolean
}

export interface SegmentedProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: readonly SegmentedOption<T>[]
  value?: T
  defaultValue?: T
  onChange?: (value: T) => void
  ariaLabel?: string
}

function SegmentedComponent<T extends string = string>(
  {
    options,
    value,
    defaultValue,
    onChange,
    ariaLabel,
    'aria-label': nativeAriaLabel,
    className,
    onKeyDown,
    ...rest
  }: SegmentedProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const isControlled = value !== undefined
  const firstEnabled = options.find((option) => !option.disabled)?.value
  const [internalValue, setInternalValue] = useState<T | undefined>(
    () => defaultValue,
  )
  const activeValue = isControlled ? value : (internalValue ?? firstEnabled)
  const tabStop = options.some(
    (option) => !option.disabled && option.value === activeValue,
  )
    ? activeValue
    : firstEnabled
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  const select = (nextValue: T) => {
    if (nextValue === activeValue) return
    if (!isControlled) setInternalValue(nextValue)
    onChange?.(nextValue)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    const enabled = options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => !option.disabled)
    if (enabled.length === 0) return

    const currentIndex = enabled.findIndex(({ option }) => option.value === activeValue)
    let nextIndex: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % enabled.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = currentIndex <= 0 ? enabled.length - 1 : currentIndex - 1
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = enabled.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const { option, index } = enabled[nextIndex]
    select(option.value)
    buttonRefs.current[index]?.focus()
  }

  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={ariaLabel ?? nativeAriaLabel}
      className={cx('folio-seg-group', className)}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, index) => {
        const active = option.value === activeValue
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttonRefs.current[index] = element
            }}
            type="button"
            className="folio-seg-btn"
            aria-pressed={active}
            disabled={option.disabled}
            tabIndex={option.value === tabStop ? 0 : -1}
            onClick={() => {
              if (option.disabled) return
              select(option.value)
            }}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

const SegmentedRoot = forwardRef(SegmentedComponent)
SegmentedRoot.displayName = 'FolioSegmented'

type SegmentedComponentType = {
  <T extends string = string>(
    props: SegmentedProps<T> & RefAttributes<HTMLDivElement>,
  ): ReactElement | null
  displayName?: string
}

export const Segmented = SegmentedRoot as SegmentedComponentType
