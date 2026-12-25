import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders a solid md button with type="button" by default', () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('folio-btn', 'folio-btn--solid', 'folio-btn--md')
    expect(button).not.toHaveAttribute('aria-busy')
    expect(button).not.toBeDisabled()
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('blocks activation while loading and shows a spinner before children', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveClass('folio-btn--loading')
    expect(button.firstElementChild).toHaveClass('folio-btn-spinner')
    expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(button).toHaveTextContent('Save')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('applies variant, size, and fullWidth classes', () => {
    render(
      <>
        <Button variant="outline" size="sm">
          Small
        </Button>
        <Button variant="ghost" size="lg" fullWidth>
          Large
        </Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Small' })).toHaveClass(
      'folio-btn',
      'folio-btn--outline',
      'folio-btn--sm',
    )
    expect(screen.getByRole('button', { name: 'Large' })).toHaveClass(
      'folio-btn',
      'folio-btn--ghost',
      'folio-btn--lg',
      'folio-btn--full',
    )
  })

  it('merges custom className and forwards native props and ref', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <Button ref={ref} className="custom" type="submit" aria-label="Submit form">
        Go
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Submit form' })
    expect(button).toHaveClass('folio-btn', 'custom')
    expect(button).toHaveAttribute('type', 'submit')
    expect(ref.current).toBe(button)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})
