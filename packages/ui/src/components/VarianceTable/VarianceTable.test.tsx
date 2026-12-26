import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VarianceTable, type VarianceTableRow } from './VarianceTable'

const rows: readonly VarianceTableRow[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    actual: 1200,
    comparison: 1000,
    note: 'Higher volume',
  },
  {
    id: 'costs',
    label: 'Operating costs',
    actual: 420,
    comparison: 400,
    level: 1,
    higherIsBetter: false,
  },
  {
    id: 'profit',
    label: 'Gross profit',
    actual: 780,
    comparison: 600,
    total: true,
  },
]

describe('VarianceTable', () => {
  it('computes variance and percent with favorable tones and totals', () => {
    const { container } = render(
      <VarianceTable
        caption="Budget vs actual"
        rows={rows}
        actualLabel="Actual"
        comparisonLabel="Budget"
        format={(value) =>
          value === null ? '—' : `$${value.toLocaleString('en-US')}`
        }
      />,
    )

    const table = screen.getByRole('table', { name: 'Budget vs actual' })
    expect(table).toHaveClass('folio-variance-table')
    expect(
      screen.getAllByRole('columnheader').map((header) => header.textContent),
    ).toEqual(['Item', 'Actual', 'Budget', 'Variance', 'Variance %', 'Note'])
    expect(screen.getAllByRole('rowheader')).toHaveLength(3)

    const revenueRow = screen.getByRole('rowheader', { name: 'Revenue' }).closest('tr')
    expect(revenueRow).toHaveTextContent('$1,200')
    expect(revenueRow).toHaveTextContent('$1,000')
    expect(revenueRow).toHaveTextContent('+$200')
    expect(revenueRow).toHaveTextContent('+20.0%')
    expect(revenueRow?.querySelector('.folio-variance-delta--favorable')).not.toBeNull()
    expect(revenueRow).toHaveTextContent('favorable')
    expect(revenueRow).toHaveTextContent('Higher volume')

    const costsRow = screen.getByRole('rowheader', { name: 'Operating costs' }).closest('tr')
    expect(costsRow).toHaveTextContent('+$20')
    expect(costsRow).toHaveTextContent('+5.0%')
    expect(costsRow?.querySelector('.folio-variance-delta--unfavorable')).not.toBeNull()
    expect(costsRow).toHaveTextContent('unfavorable')
    expect(costsRow).toHaveClass('folio-variance-row--level-1')

    const totalRow = screen.getByRole('rowheader', { name: 'Gross profit' }).closest('tr')
    expect(totalRow).toHaveClass('folio-variance-row--total')
    expect(totalRow).toHaveTextContent('+$180')
    expect(totalRow).toHaveTextContent('+30.0%')
  })

  it('handles nulls, zero comparisons, and missing notes', () => {
    const { container } = render(
      <VarianceTable
        rows={[
          { id: 'a', label: 'Missing', actual: null, comparison: 100 },
          { id: 'b', label: 'Zero', actual: 50, comparison: 0 },
          { id: 'c', label: 'Flat', actual: 50, comparison: 50 },
        ]}
      />,
    )

    const headers = screen.getAllByRole('columnheader').map((h) => h.textContent)
    expect(headers).not.toContain('Note')
    const missing = screen.getByRole('rowheader', { name: 'Missing' }).closest('tr')
    expect(missing).toHaveTextContent('—')
    expect(missing?.querySelector('.folio-variance-delta--neutral')).not.toBeNull()
    const zero = screen.getByRole('rowheader', { name: 'Zero' }).closest('tr')
    expect(zero).toHaveTextContent('—')
    const flat = screen.getByRole('rowheader', { name: 'Flat' }).closest('tr')
    expect(flat).toHaveTextContent('0')
    expect(flat).not.toHaveTextContent('+0')
    expect(flat?.querySelector('.folio-variance-delta--neutral')).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })

  it('renders an empty state and forwards ref and attributes', () => {
    const ref = createRef<HTMLTableElement>()
    render(
      <VarianceTable
        ref={ref}
        rows={[]}
        emptyMessage="No line items"
        className="custom"
        data-testid="variance"
      />,
    )
    const table = screen.getByTestId('variance')
    expect(table).toBe(ref.current)
    expect(table).toHaveClass('custom')
    expect(screen.getByText('No line items')).toHaveAttribute(
      'colspan',
      '5',
    )
  })
})
