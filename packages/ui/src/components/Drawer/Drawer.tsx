import {
  forwardRef,
  useId,
  useImperativeHandle,
  type DialogHTMLAttributes,
  type ReactNode,
} from 'react'
import { cx } from '../../utils/cx'
import { useModalDialog } from '../Dialog/useModalDialog'

export interface DrawerProps
  extends Omit<
    DialogHTMLAttributes<HTMLDialogElement>,
    'open' | 'onClose' | 'onCancel' | 'title' | 'children'
  > {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  className?: string
}

export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(function Drawer(
  {
    open,
    onClose,
    title,
    children,
    footer,
    className,
    onClick,
    onPointerDown,
    ...rest
  },
  ref,
) {
  const titleId = useId()
  const {
    dialogRef,
    onCancel,
    onCloseEvent,
    onBackdropClick,
    onBackdropPointerDown,
  } = useModalDialog(open, onClose)
  useImperativeHandle(
    ref,
    () => dialogRef.current as HTMLDialogElement,
    [dialogRef],
  )

  return (
    <dialog
      {...rest}
      ref={dialogRef}
      className={cx('folio-drawer', className)}
      aria-labelledby={titleId}
      onCancel={onCancel}
      onClose={onCloseEvent}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        onBackdropPointerDown(event)
      }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onBackdropClick(event)
      }}
    >
      <header className="folio-drawer-header">
        <h2 id={titleId} className="folio-drawer-title">
          {title}
        </h2>
      </header>
      <div className="folio-drawer-body">{children}</div>
      {footer != null && <div className="folio-drawer-footer">{footer}</div>}
    </dialog>
  )
})
Drawer.displayName = 'FolioDrawer'
