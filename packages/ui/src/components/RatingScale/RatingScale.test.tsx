import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RatingScale } from './RatingScale'

function marks(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>('.folio-rating-mark'))
}

describe('RatingScale', () => {
  it('renders whole, fractional, and empty marks with an accessible label', () => {
    const { container } = render(<RatingScale value={2.5} label="Maturity" />)
    const scale = screen.getByRole('img', { name: 'Maturity: 2.5 of 4' })

    expect(scale).toHaveClass('folio-rating')
    expect(scale).toHaveAttribute('aria-label', 'Maturity: 2.5 of 4')
    const rendered = marks(container)
    expect(rendered).toHaveLength(4)
    expect(rendered[0]).toHaveClass('folio-rating-mark--full')
    expect(rendered[1]).toHaveClass('folio-rating-mark--full')
    expect(rendered[2]).toHaveClass('folio-rating-mark--half')
    expect(rendered[3]).toHaveClass('folio-rating-mark--empty')
    for (const mark of rendered) {
      expect(mark).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('rounds values to quarters, clamps, and supports custom max and label', () => {
    const { container, rerender } = render(
      <RatingScale value={7} max={5} label="Control" showValue />,
    )
    const scale = screen.getByRole('img', { name: 'Control: 5 of 5' })
    expect(scale).toHaveAttribute('aria-label', 'Control: 5 of 5')
    expect(marks(container)).toHaveLength(5)
    expect(scale).toHaveTextContent('5/5')

    rerender(<RatingScale value={-2} max={3} />)
    const clamped = screen.getByRole('img', { name: '0 of 3' })
    expect(clamped).toHaveAttribute('aria-label', '0 of 3')
    expect(marks(document.body)).toHaveLength(3)

    rerender(<RatingScale value={1.6} max={3} />)
    const rounded = screen.getByRole('img', { name: '1.6 of 3' })
    expect(rounded).toBeInTheDocument()
    expect(
      document.querySelectorAll('.folio-rating-mark--three-quarter'),
    ).toHaveLength(0)
    expect(document.querySelectorAll('.folio-rating-mark--half')).toHaveLength(1)

    rerender(<RatingScale value={1.3} max={3} />)
    expect(document.querySelectorAll('.folio-rating-mark--quarter')).toHaveLength(1)
  })

  it('forwards ref, className, and native attributes', () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <RatingScale
        ref={ref}
        value={1}
        className="custom"
        data-testid="scale"
      />,
    )
    const scale = screen.getByTestId('scale')
    expect(scale).toBe(ref.current)
    expect(scale).toHaveClass('folio-rating', 'custom')
    expect(scale).toHaveAttribute('aria-label', '1 of 4')
  })
})
