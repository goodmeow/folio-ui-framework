import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tooltip } from './Tooltip'

function mockTriggerRect(element: Element, rect: Partial<DOMRect>) {
  return vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    x: rect.left ?? 0,
    y: rect.top ?? 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: 0,
    height: 0,
    ...rect,
    toJSON: () => ({}),
  } as DOMRect)
}

describe('Tooltip', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders no tooltip or aria-describedby while closed', () => {
    render(
      <Tooltip content="Tip content">
        <button type="button">Info</button>
      </Tooltip>,
    )
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Info' })).not.toHaveAttribute(
      'aria-describedby',
    )
  })

  it('wraps children in the trigger element', () => {
    render(
      <Tooltip content="Tip content">
        <button type="button">Info</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })
    expect(trigger.parentElement).toHaveClass('folio-tooltip-trigger')
  })

  it('shows the tooltip in a body portal on hover and hides on unhover', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip content">
        <button type="button">Info</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })

    await user.hover(trigger)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Tip content')
    expect(tooltip.parentElement).toBe(document.body)
    expect(tooltip).toHaveClass('folio-tooltip', 'folio-tooltip--top')
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)

    await user.unhover(trigger)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('shows on focus and hides on blur', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Tooltip content="Tip content">
          <button type="button">Info</button>
        </Tooltip>
        <button type="button">Next</button>
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })

    await user.tab()
    expect(trigger).toHaveFocus()
    expect(screen.getByRole('tooltip')).toHaveTextContent('Tip content')

    await user.tab()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('preserves existing aria-describedby and merges the tooltip id when open', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p id="external-hint">External hint</p>
        <Tooltip content="Tip content">
          <button type="button" aria-describedby="external-hint">
            Info
          </button>
        </Tooltip>
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })
    expect(trigger).toHaveAttribute('aria-describedby', 'external-hint')

    await user.hover(trigger)
    const tooltip = screen.getByRole('tooltip')
    expect(trigger).toHaveAttribute(
      'aria-describedby',
      `external-hint ${tooltip.id}`,
    )

    await user.unhover(trigger)
    expect(trigger).toHaveAttribute('aria-describedby', 'external-hint')
  })

  it('dismisses an open tooltip on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="Tip content">
        <button type="button">Info</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })

    await user.hover(trigger)
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it.each(['top', 'right', 'bottom', 'left'] as const)(
    'adds the %s placement class',
    async (placement) => {
      const user = userEvent.setup()
      render(
        <Tooltip content="Tip content" placement={placement}>
          <button type="button">Info</button>
        </Tooltip>,
      )

      await user.hover(screen.getByRole('button', { name: 'Info' }))
      expect(screen.getByRole('tooltip')).toHaveClass(
        'folio-tooltip',
        `folio-tooltip--${placement}`,
      )
    },
  )

  it('removes the portal when unmounted while open', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <Tooltip content="Tip content">
        <button type="button">Info</button>
      </Tooltip>,
    )

    await user.hover(screen.getByRole('button', { name: 'Info' }))
    expect(document.body.querySelector('[role="tooltip"]')).not.toBeNull()

    unmount()
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
  })

  it.each([
    ['top', 92, 70],
    ['right', 110, 98],
    ['bottom', 128, 70],
    ['left', 110, 42],
  ] as const)(
    'anchors a %s tooltip 8px from the trigger',
    async (placement, expectedTop, expectedLeft) => {
      const user = userEvent.setup()
      render(
        <Tooltip content="Tip content" placement={placement}>
          <button type="button">Info</button>
        </Tooltip>,
      )
      const trigger = screen.getByRole('button', { name: 'Info' })
      mockTriggerRect(trigger.parentElement!, {
        top: 100,
        left: 50,
        width: 40,
        height: 20,
        right: 90,
        bottom: 120,
      })

      await user.hover(trigger)
      expect(screen.getByRole('tooltip')).toHaveStyle({
        top: `${expectedTop}px`,
        left: `${expectedLeft}px`,
      })
    },
  )

  it('clamps the tooltip inside the viewport near the bottom-right edge', async () => {
    const user = userEvent.setup()
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(120)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40)
    render(
      <Tooltip content="Tip content" placement="bottom">
        <button type="button">Info</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })
    mockTriggerRect(trigger.parentElement!, {
      top: 740,
      left: 1000,
      width: 40,
      height: 20,
      right: 1040,
      bottom: 760,
    })

    await user.hover(trigger)
    expect(screen.getByRole('tooltip')).toHaveStyle({
      top: '728px',
      left: '904px',
    })
  })

  it('clamps the tooltip to the top-left viewport edge', async () => {
    const user = userEvent.setup()
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(120)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40)
    render(
      <Tooltip content="Tip content" placement="left">
        <button type="button">Info</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Info' })
    mockTriggerRect(trigger.parentElement!, {
      top: 5,
      left: 5,
      width: 20,
      height: 10,
      right: 25,
      bottom: 15,
    })

    await user.hover(trigger)
    expect(screen.getByRole('tooltip')).toHaveStyle({
      top: '0px',
      left: '0px',
    })
  })

  it('merges wrapper className and forwards native wrapper attributes', () => {
    render(
      <Tooltip
        content="Tip content"
        className="custom-trigger"
        data-testid="tooltip-trigger"
        aria-label="More info"
      >
        <button type="button">Info</button>
      </Tooltip>,
    )
    const wrapper = screen.getByTestId('tooltip-trigger')
    expect(wrapper.tagName).toBe('SPAN')
    expect(wrapper).toHaveClass('folio-tooltip-trigger', 'custom-trigger')
    expect(wrapper).toHaveAttribute('aria-label', 'More info')
  })
})
