import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TrendCell } from './TrendCell'

describe('TrendCell', () => {
  it('renders direction, favorable tone, and an accessible label', () => {
    render(<TrendCell value={8.2} />)
    const cell = screen.getByLabelText('+8.2%, favorable')
    expect(cell).toHaveClass('folio-trend-cell--up')
    expect(cell).toHaveClass('folio-trend-cell--positive')
    expect(cell).toHaveTextContent('▲')
    expect(cell).toHaveTextContent('+8.2%')
  })

  it('inverts favorable tone for costs while keeping the arrow direction', () => {
    render(<TrendCell value={5} invert />)
    const cell = screen.getByLabelText('+5%, unfavorable')
    expect(cell).toHaveClass('folio-trend-cell--up')
    expect(cell).toHaveClass('folio-trend-cell--negative')
    expect(cell).toHaveTextContent('▲')
  })

  it('handles declines, zero, custom formatting, and non-finite values', () => {
    const { rerender } = render(<TrendCell value={-3.1} invert />)
    const up = screen.getByLabelText('-3.1%, favorable')
    expect(up).toHaveClass('folio-trend-cell--down')
    expect(up).toHaveClass('folio-trend-cell--positive')
    expect(up).toHaveTextContent('▼')

    rerender(<TrendCell value={0} format={(value) => `${value} pts`} />)
    const flat = screen.getByLabelText('0 pts, unchanged')
    expect(flat).toHaveClass('folio-trend-cell--flat')
    expect(flat).toHaveClass('folio-trend-cell--neutral')
    expect(flat).toHaveTextContent('–')

    rerender(<TrendCell value={Number.NaN} />)
    const missing = screen.getByLabelText('No data')
    expect(missing).toHaveTextContent('—')
  })

  it('forwards ref, className, and custom aria-label', () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <TrendCell
        ref={ref}
        value={1}
        className="custom"
        aria-label="Revenue up 1 percent"
      />,
    )
    const cell = screen.getByLabelText('Revenue up 1 percent')
    expect(cell).toBe(ref.current)
    expect(cell).toHaveClass('custom')
  })
})
