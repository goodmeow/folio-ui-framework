import {
  forwardRef,
  useId,
  useImperativeHandle,
  type DialogHTMLAttributes,
  type ReactNode,
} from 'react'
import { cx } from '../../utils/cx'
import { useModalDialog } from './useModalDialog'

export interface DialogProps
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

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { open, onClose, title, children, footer, className, ...rest },
  ref,
) {
  const titleId = useId()
  const { dialogRef, onCancel, onCloseEvent } = useModalDialog(open, onClose)
  useImperativeHandle(
    ref,
    () => dialogRef.current as HTMLDialogElement,
    [dialogRef],
  )

  return (
    <dialog
      {...rest}
      ref={dialogRef}
      className={cx('folio-dialog', className)}
      aria-labelledby={titleId}
      onCancel={onCancel}
      onClose={onCloseEvent}
    >
      <header className="folio-dialog-header">
        <h2 id={titleId} className="folio-dialog-title">
          {title}
        </h2>
      </header>
      <div className="folio-dialog-body">{children}</div>
      {footer != null && <div className="folio-dialog-footer">{footer}</div>}
    </dialog>
  )
})
Dialog.displayName = 'FolioDialog'
