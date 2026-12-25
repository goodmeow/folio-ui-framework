import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../utils/cx'

export type TooltipPlacement = 'top' | 'right' | 'bottom' | 'left'

export interface TooltipProps {
  content: ReactNode
  placement?: TooltipPlacement
  children: ReactElement
}

interface TooltipChildProps {
  'aria-describedby'?: string
}

function mergeDescribedBy(existing: string | undefined, id: string): string {
  const ids = existing?.trim().split(/\s+/).filter(Boolean) ?? []
  if (!ids.includes(id)) ids.push(id)
  return ids.join(' ')
}

export function Tooltip({
  content,
  placement = 'top',
  children,
}: TooltipProps) {
  const [open, setOpen] = useState(false)
  const tooltipId = useId()

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  const childProps = children.props as TooltipChildProps
  const trigger = cloneElement(children, {
    'aria-describedby': open
      ? mergeDescribedBy(childProps['aria-describedby'], tooltipId)
      : childProps['aria-describedby'],
  } as Partial<TooltipChildProps>)

  return (
    <span
      className="folio-tooltip-trigger"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {trigger}
      {open &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className={cx('folio-tooltip', `folio-tooltip--${placement}`)}
          >
            {content}
          </div>,
          document.body,
        )}
    </span>
  )
}
