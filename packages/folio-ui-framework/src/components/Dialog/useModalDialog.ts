import {
  useCallback,
  useEffect,
  useRef,
  type RefObject,
  type SyntheticEvent,
} from 'react'

export interface UseModalDialogResult {
  dialogRef: RefObject<HTMLDialogElement>
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
  onCloseEvent: () => void
}

export function useModalDialog(
  open: boolean,
  onClose: () => void,
): UseModalDialogResult {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openRef = useRef(open)
  const onCloseRef = useRef(onClose)
  const programmaticCloseRef = useRef(false)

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

  return { dialogRef, onCancel, onCloseEvent }
}
