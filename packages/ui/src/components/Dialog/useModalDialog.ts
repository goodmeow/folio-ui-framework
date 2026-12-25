import {
  useCallback,
  useEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  type SyntheticEvent,
} from 'react'

export interface UseModalDialogResult {
  dialogRef: RefObject<HTMLDialogElement>
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
  onCloseEvent: () => void
  onBackdropClick: (event: MouseEvent<HTMLDialogElement>) => void
  onBackdropPointerDown: (event: PointerEvent<HTMLDialogElement>) => void
}

function isOutsideDialog(
  dialog: HTMLDialogElement,
  clientX: number,
  clientY: number,
): boolean {
  const rect = dialog.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return true
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  )
}

export function useModalDialog(
  open: boolean,
  onClose: () => void,
): UseModalDialogResult {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openRef = useRef(open)
  const onCloseRef = useRef(onClose)
  const programmaticCloseRef = useRef(false)
  const pointerDownInsideRef = useRef(false)

  openRef.current = open
  onCloseRef.current = onClose

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      programmaticCloseRef.current = false
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal()
        } else {
          dialog.open = true
        }
      }
      return
    }

    if (dialog.open) {
      programmaticCloseRef.current = true
      if (typeof dialog.close === 'function') {
        dialog.close()
      } else {
        dialog.open = false
      }
    }
  }, [open])

  const onCancel = useCallback((event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    onCloseRef.current()
  }, [])

  const onCloseEvent = useCallback(() => {
    if (programmaticCloseRef.current) {
      programmaticCloseRef.current = false
      return
    }
    if (dialogRef.current?.open) return
    if (openRef.current) onCloseRef.current()
  }, [])

  const onBackdropPointerDown = useCallback(
    (event: PointerEvent<HTMLDialogElement>) => {
      const dialog = event.currentTarget
      const onBackdrop =
        event.target === dialog &&
        isOutsideDialog(dialog, event.clientX, event.clientY)
      pointerDownInsideRef.current = !onBackdrop
    },
    [],
  )

  const onBackdropClick = useCallback(
    (event: MouseEvent<HTMLDialogElement>) => {
      const startedInside = pointerDownInsideRef.current
      pointerDownInsideRef.current = false
      if (startedInside || !openRef.current) return
      if (event.target !== event.currentTarget) return
      if (
        !isOutsideDialog(
          event.currentTarget,
          event.clientX,
          event.clientY,
        )
      ) {
        return
      }
      onCloseRef.current()
    },
    [],
  )

  return {
    dialogRef,
    onCancel,
    onCloseEvent,
    onBackdropClick,
    onBackdropPointerDown,
  }
}
