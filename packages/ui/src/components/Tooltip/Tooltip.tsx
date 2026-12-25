import {
  cloneElement,
  useCallback,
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
  ref?: ChildRef
}

type ChildRef =
  | { current: unknown }
  | ((node: Element | null) => void)
  | null
  | undefined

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

function getChildRef(child: ReactElement): ChildRef {
  const record = child as ReactElement & { ref?: ChildRef }
  if (record.ref !== undefined) return record.ref
  return (child.props as { ref?: ChildRef }).ref
}

function assignRef(ref: ChildRef, node: Element | null): void {
  if (typeof ref === 'function') ref(node)
  else if (ref && typeof ref === 'object') {
    ;(ref as { current: Element | null }).current = node
  }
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
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const tooltipId = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  const childRef = getChildRef(children)
  const setTriggerRef = useCallback(
    (node: HTMLElement | null) => {
      triggerRef.current = node
      assignRef(childRef, node)
    },
    [childRef],
  )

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
    const updatePosition = () => {
      const trigger = triggerRef.current ?? wrapperRef.current
      const tooltip = tooltipRef.current
      if (!trigger || !tooltip) return
      setPosition(
        getPosition(placement, trigger.getBoundingClientRect(), {
          width: tooltip.offsetWidth,
          height: tooltip.offsetHeight,
        }),
      )
    }
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open, placement, content])

  const childProps = children.props as TooltipChildProps
  const trigger = cloneElement(children, {
    'aria-describedby': open
      ? mergeDescribedBy(childProps['aria-describedby'], tooltipId)
      : childProps['aria-describedby'],
    ref: setTriggerRef,
  } as Partial<TooltipChildProps>)

  const portalTarget =
    open && typeof document !== 'undefined'
      ? (wrapperRef.current?.closest<HTMLElement>('dialog[open]') ??
        document.body)
      : null

  return (
    <span
      {...rest}
      ref={wrapperRef}
      className={cx('folio-tooltip-trigger', className)}
      onMouseEnter={(event) => {
        onMouseEnter?.(event)
        setOpen(true)
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event)
        setOpen(false)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        setOpen(true)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        setOpen(false)
      }}
    >
      {trigger}
      {open &&
        portalTarget &&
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
          portalTarget,
        )}
    </span>
  )
}
