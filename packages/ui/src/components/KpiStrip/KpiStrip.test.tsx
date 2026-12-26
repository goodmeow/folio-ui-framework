import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { KpiStrip } from './KpiStrip'

describe('KpiStrip', () => {
  it('renders every item with figure, label, and optional delta and note', () => {
    const { container } = render(
      <KpiStrip
        items={[
          {
            label: 'Revenue',
            value: '$1.2M',
            delta: '+12%',
            note: 'Year on year',
          },
          { label: 'Subscribers', value: 4820 },
        ]}
      />,
    )

    const cells = container.querySelectorAll('.folio-kpi-cell')
    expect(cells).toHaveLength(2)

    const first = cells[0]
    const value = first.querySelector('.folio-kpi-value')
    expect(value).not.toBeNull()
    expect(value).toHaveClass('folio-num')
    expect(value).toHaveTextContent('$1.2M')
    expect(first.querySelector('.folio-kpi-label')).toHaveTextContent('Revenue')
    expect(first.querySelector('.folio-kpi-delta')).toHaveTextContent('+12%')
    expect(first.querySelector('.folio-kpi-note')).toHaveTextContent(
      'Year on year',
    )

    const second = cells[1]
    expect(second.querySelector('.folio-kpi-value')).toHaveTextContent('4820')
    expect(second.querySelector('.folio-kpi-label')).toHaveTextContent(
      'Subscribers',
    )
    expect(second.querySelector('.folio-kpi-delta')).toBeNull()
    expect(second.querySelector('.folio-kpi-note')).toBeNull()
  })

  it('sets columns from the item count and caps the strip at four', () => {
    const { container, rerender } = render(
      <KpiStrip items={[{ label: 'One', value: '1' }]} />,
    )
    const strip = container.querySelector('.folio-kpi-strip')
    expect(strip).toHaveAttribute('data-columns', '1')

    rerender(
      <KpiStrip
        items={[
          { label: 'One', value: '1' },
          { label: 'Two', value: '2' },
          { label: 'Three', value: '3' },
        ]}
      />,
    )
    expect(strip).toHaveAttribute('data-columns', '3')

    rerender(
      <KpiStrip
        items={[
          { label: 'One', value: '1' },
          { label: 'Two', value: '2' },
          { label: 'Three', value: '3' },
          { label: 'Four', value: '4' },
          { label: 'Five', value: '5' },
        ]}
      />,
    )
    expect(strip).toHaveAttribute('data-columns', '4')
  })

  it('forwards ref, className, and native attributes, and handles zero items', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <KpiStrip
        ref={ref}
        items={[]}
        className="custom-kpis"
        data-testid="kpis"
        aria-label="Key figures"
      />,
    )

    const strip = screen.getByTestId('kpis')
    expect(strip).toHaveClass('folio-kpi-strip', 'custom-kpis')
    expect(strip).toHaveAttribute('aria-label', 'Key figures')
    expect(ref.current).toBe(strip)
    expect(container.querySelectorAll('.folio-kpi-cell')).toHaveLength(0)
    expect(KpiStrip.displayName).toBe('FolioKpiStrip')
  })
})
