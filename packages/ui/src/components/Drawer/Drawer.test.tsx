import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Drawer } from './Drawer'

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

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

describe('Drawer', () => {
  it('opens through showModal once and closes when open becomes false', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    expect(showModal).toHaveBeenCalledTimes(1)
    expect(close).not.toHaveBeenCalled()

    rerender(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    expect(showModal).toHaveBeenCalledTimes(1)

    rerender(
      <Drawer open={false} onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    expect(close).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('prevents default on cancel and calls onClose', () => {
    const onClose = vi.fn()
    render(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    const dialog = screen.getByRole('dialog')
    const event = new Event('cancel', { bubbles: true, cancelable: true })
    fireEvent(dialog, event)
    expect(event.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when the backdrop is clicked but not when content or the drawer panel is clicked', () => {
    const onClose = vi.fn()
    render(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    const dialog = screen.getByRole('dialog')

    fireEvent.click(screen.getByText('Body'))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(dialog)
    expect(onClose).toHaveBeenCalledTimes(1)
    onClose.mockClear()

    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(
      rect(320, 0, 400, 600),
    )
    fireEvent.click(dialog, { clientX: 400, clientY: 200 })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes when pointer coordinates fall outside the drawer bounds', () => {
    const onClose = vi.fn()
    render(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    const dialog = screen.getByRole('dialog')
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(
      rect(320, 0, 400, 600),
    )

    fireEvent.click(dialog, { clientX: 40, clientY: 200 })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ignores a drag-selection click that ends outside after pointerdown inside', () => {
    const onClose = vi.fn()
    render(
      <Drawer open onClose={onClose} title="Filters">
        Body
      </Drawer>,
    )
    const dialog = screen.getByRole('dialog')
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(
      rect(320, 0, 400, 600),
    )

    fireEvent.pointerDown(screen.getByText('Body'), {
      clientX: 400,
      clientY: 200,
    })
    fireEvent.click(dialog, { clientX: 40, clientY: 200 })
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(dialog, { clientX: 40, clientY: 200 })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders drawer class, header title, body, and footer structure', () => {
    render(
      <Drawer
        open
        onClose={vi.fn()}
        title="Filters"
        footer={<button type="button">Apply</button>}
        className="custom-drawer"
        data-testid="drawer"
      >
        <p>Filter controls</p>
      </Drawer>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Filters' })
    expect(dialog).toHaveClass('folio-drawer', 'custom-drawer')
    expect(dialog).toHaveAttribute('data-testid', 'drawer')

    const title = screen.getByRole('heading', { name: 'Filters' })
    expect(title).toHaveClass('folio-drawer-title')
    expect(title.id).toBeTruthy()
    expect(dialog).toHaveAttribute('aria-labelledby', title.id)
    expect(title.parentElement).toHaveClass('folio-drawer-header')

    const body = screen.getByText('Filter controls').parentElement
    expect(body).toHaveClass('folio-drawer-body')

    const footer = screen.getByRole('button', { name: 'Apply' }).parentElement
    expect(footer).toHaveClass('folio-drawer-footer')
  })

  it('omits the footer when none is provided', () => {
    const { container } = render(
      <Drawer open onClose={vi.fn()} title="Filters">
        Body
      </Drawer>,
    )
    expect(container.querySelector('.folio-drawer-footer')).toBeNull()
  })

  it('forwards ref to the dialog element and sets displayName', () => {
    const ref = createRef<HTMLDialogElement>()
    render(
      <Drawer ref={ref} open onClose={vi.fn()} title="Filters">
        Body
      </Drawer>,
    )
    expect(ref.current).toBe(screen.getByRole('dialog'))
    expect(ref.current).toBeInstanceOf(HTMLDialogElement)
    expect(Drawer.displayName).toBe('FolioDrawer')
  })
})
