import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusCell } from './StatusCell'

describe('StatusCell', () => {
  it('renders a decorative tone mark beside the visible label', () => {
    const { container } = render(
      <StatusCell tone="warning">Needs follow-up</StatusCell>,
    )
    const cell = screen.getByText('Needs follow-up').closest('.folio-status-cell')
    expect(cell).toBeInTheDocument()
    expect(cell).toHaveClass('folio-status-cell--warning')
    const mark = container.querySelector('.folio-status-mark')
    expect(mark).toHaveClass('folio-status-mark--warning')
    expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Needs follow-up')).toBeInTheDocument()
  })

  it('defaults to neutral and supports every tone', () => {
    const { rerender, container } = render(<StatusCell>Pending</StatusCell>)
    expect(container.querySelector('.folio-status-cell')).toHaveClass(
      'folio-status-cell--neutral',
    )

    for (const tone of ['positive', 'warning', 'negative', 'neutral'] as const) {
      rerender(<StatusCell tone={tone}>{tone}</StatusCell>)
      expect(container.querySelector('.folio-status-mark')).toHaveClass(
        `folio-status-mark--${tone}`,
      )
    }
  })

  it('forwards ref, className, and native attributes', () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <StatusCell ref={ref} tone="positive" className="custom" data-x="1">
        Approved
      </StatusCell>,
    )
    const cell = screen.getByText('Approved').closest('.folio-status-cell')
    expect(cell).toBe(ref.current)
    expect(cell).toHaveClass('custom')
    expect(cell).toHaveAttribute('data-x', '1')
  })
})
