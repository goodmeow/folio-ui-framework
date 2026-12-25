import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../utils/cx'

export type TooltipPlacement = 'top' | 'right' | 'bottom' | 'left'

export interface TooltipProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'content'> {
  content: ReactNode
  placement?: TooltipPlacement
  children: ReactElement
}

interface TooltipChildProps {
  'aria-describedby'?: string
}

interface TooltipPosition {
  top: number
  left: number
}

const GAP = 8
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

function mergeDescribedBy(existing: string | undefined, id: string): string {
  const ids = existing?.trim().split(/\s+/).filter(Boolean) ?? []
  if (!ids.includes(id)) ids.push(id)
  return ids.join(' ')
}

function getPosition(
  placement: TooltipPlacement,
  trigger: DOMRect,
  tooltip: { width: number; height: number },
): TooltipPosition {
  let top: number
  let left: number
  switch (placement) {
    case 'bottom':
      top = trigger.bottom + GAP
      left = trigger.left + trigger.width / 2 - tooltip.width / 2
      break
    case 'left':
      top = trigger.top + trigger.height / 2 - tooltip.height / 2
      left = trigger.left - tooltip.width - GAP
      break
    case 'right':
      top = trigger.top + trigger.height / 2 - tooltip.height / 2
      left = trigger.right + GAP
      break
    case 'top':
    default:
      top = trigger.top - tooltip.height - GAP
      left = trigger.left + trigger.width / 2 - tooltip.width / 2
      break
  }

  const maxLeft = Math.max(0, window.innerWidth - tooltip.width)
  const maxTop = Math.max(0, window.innerHeight - tooltip.height)
  return {
    top: Math.min(Math.max(top, 0), maxTop),
    left: Math.min(Math.max(left, 0), maxLeft),
  }
}

export function Tooltip({
  content,
  placement = 'top',
  children,
  className,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const tooltipId = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  useIsomorphicLayoutEffect(() => {
    if (!open) return
    const wrapper = wrapperRef.current
    const tooltip = tooltipRef.current
    if (!wrapper || !tooltip) return
    setPosition(
      getPosition(placement, wrapper.getBoundingClientRect(), {
        width: tooltip.offsetWidth,
        height: tooltip.offsetHeight,
      }),
    )
  }, [open, placement])

  const childProps = children.props as TooltipChildProps
  const trigger = cloneElement(children, {
    'aria-describedby': open
      ? mergeDescribedBy(childProps['aria-describedby'], tooltipId)
      : childProps['aria-describedby'],
  } as Partial<TooltipChildProps>)

  return (
    <span
      {...rest}
      ref={wrapperRef}
      className={cx('folio-tooltip-trigger', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {trigger}
      {open &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className={cx('folio-tooltip', `folio-tooltip--${placement}`)}
            style={position ?? undefined}
          >
            {content}
          </div>,
          document.body,
        )}
    </span>
  )
}
