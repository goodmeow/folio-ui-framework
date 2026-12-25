import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Dialog } from './Dialog'

let showModal: ReturnType<typeof vi.fn>
let close: ReturnType<typeof vi.fn>

beforeEach(() => {
  showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true
  })
  close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false
  })
  HTMLDialogElement.prototype.showModal =
    showModal as unknown as HTMLDialogElement['showModal']
  HTMLDialogElement.prototype.close =
    close as unknown as HTMLDialogElement['close']
})

afterEach(() => {
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal
  delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close
  vi.restoreAllMocks()
})

describe('Dialog', () => {
  it('opens through showModal once while open and closes when open becomes false', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Publish issue">
        Body
      </Dialog>,
    )
    expect(showModal).toHaveBeenCalledTimes(1)
    expect(close).not.toHaveBeenCalled()

    rerender(
      <Dialog open onClose={onClose} title="Publish issue">
        Body
      </Dialog>,
    )
    expect(showModal).toHaveBeenCalledTimes(1)

    rerender(
      <Dialog open={false} onClose={onClose} title="Publish issue">
        Body
      </Dialog>,
    )
    expect(close).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('opens when the open prop switches from false to true', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Dialog open={false} onClose={onClose} title="Draft">
        Body
      </Dialog>,
    )
    expect(showModal).not.toHaveBeenCalled()
    rerender(
      <Dialog open onClose={onClose} title="Draft">
        Body
      </Dialog>,
    )
    expect(showModal).toHaveBeenCalledTimes(1)
  })

  it('prevents default on cancel and calls onClose', () => {
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Draft">
        Body
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    const event = new Event('cancel', { bubbles: true, cancelable: true })
    fireEvent(dialog, event)
    expect(event.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose for a native close event after the dialog closes', () => {
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Draft">
        Body
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog') as HTMLDialogElement
    dialog.open = false
    fireEvent(dialog, new Event('close', { bubbles: true }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ignores a close event while the dialog is still open', () => {
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Draft">
        Body
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
    fireEvent(dialog, new Event('close', { bubbles: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('renders the header title, labelled dialog, children, and optional footer', () => {
    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Publish issue"
        footer={<button type="button">Publish</button>}
        className="custom-dialog"
        data-testid="dialog"
      >
        <p>Ready to publish.</p>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Publish issue' })
    expect(dialog).toHaveClass('folio-dialog', 'custom-dialog')
    expect(dialog).toHaveAttribute('data-testid', 'dialog')

    const title = screen.getByRole('heading', { name: 'Publish issue' })
    expect(title).toHaveClass('folio-dialog-title')
    expect(title.id).toBeTruthy()
    expect(dialog).toHaveAttribute('aria-labelledby', title.id)
    expect(title.parentElement).toHaveClass('folio-dialog-header')

    const body = screen.getByText('Ready to publish.').parentElement
    expect(body).toHaveClass('folio-dialog-body')

    const footer = screen.getByRole('button', { name: 'Publish' }).parentElement
    expect(footer).toHaveClass('folio-dialog-footer')
  })

  it('omits the footer when none is provided', () => {
    const { container } = render(
      <Dialog open onClose={vi.fn()} title="Draft">
        Body
      </Dialog>,
    )
    expect(container.querySelector('.folio-dialog-footer')).toBeNull()
  })

  it('forwards ref to the dialog element and sets displayName', () => {
    const ref = createRef<HTMLDialogElement>()
    render(
      <Dialog ref={ref} open onClose={vi.fn()} title="Draft">
        Body
      </Dialog>,
    )
    expect(ref.current).toBe(screen.getByRole('dialog'))
    expect(ref.current).toBeInstanceOf(HTMLDialogElement)
    expect(Dialog.displayName).toBe('FolioDialog')
  })
})
