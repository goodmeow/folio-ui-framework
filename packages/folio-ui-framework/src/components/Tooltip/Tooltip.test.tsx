import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tooltip } from './Tooltip'

describe('Tooltip', () => {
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
})
