import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LikertBars, type LikertRow } from './LikertBars'

const rows: readonly LikertRow[] = [
  { id: 'alpha', label: 'Alpha', sd: 10, d: 10, n: 20, a: 30, sa: 30 },
  { id: 'beta', label: 'Beta', sd: 30, d: 10, n: 0, a: 10, sa: 10 },
  { id: 'gamma', label: 'Gamma', sd: 0, d: 5, n: 5, a: 10, sa: 20 },
]

function rowIds(container: HTMLElement): string[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('.folio-likert-row'),
  ).map((row) => row.getAttribute('data-row-id') ?? '')
}

function segmentWidths(row: HTMLElement): number[] {
  return Array.from(
    row.querySelectorAll<HTMLElement>('.folio-likert-seg'),
  ).map((segment) => Number.parseFloat(segment.style.width))
}

function expectNoNonFinite(container: HTMLElement): void {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  expect(container.textContent ?? '').not.toMatch(/NaN|Infinity/)
  for (const element of Array.from(container.querySelectorAll('*'))) {
    for (const attribute of Array.from(element.attributes)) {
      expect(attribute.value).not.toMatch(/NaN|Infinity/)
    }
  }
}

describe('LikertBars', () => {
  it('renders five accessible segments per row with normalized widths', () => {
    const { container } = render(
      <LikertBars rows={rows} title="Agreement" />,
    )
    expect(screen.getByRole('group', { name: 'Agreement' })).toHaveClass(
      'folio-likert-chart',
    )

    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    expect(renderedRows).toHaveLength(3)
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])

    const alpha = renderedRows[0]
    expect(alpha).toHaveAttribute('data-row-id', 'alpha')
    expect(alpha.querySelector('.folio-likert-label')?.textContent).toBe(
      'Alpha',
    )
    const segments = Array.from(
      alpha.querySelectorAll<HTMLElement>('.folio-likert-seg'),
    )
    expect(segments).toHaveLength(5)
    expect(segments[0]).toHaveClass('folio-likert-seg--sd')
    expect(segments[1]).toHaveClass('folio-likert-seg--d')
    expect(segments[2]).toHaveClass('folio-likert-seg--n')
    expect(segments[3]).toHaveClass('folio-likert-seg--a')
    expect(segments[4]).toHaveClass('folio-likert-seg--sa')
    expect(segmentWidths(alpha)).toEqual([10, 10, 20, 30, 30])
    for (const segment of segments) {
      expect(segment).toHaveAttribute('aria-label')
    }
    expect(segments[0].getAttribute('aria-label')).toMatch(/Alpha/)
    expect(segments[0].getAttribute('aria-label')).toMatch(/10/)

    const beta = renderedRows[1]
    const betaWidths = segmentWidths(beta)
    expect(betaWidths[0]).toBeCloseTo((30 / 60) * 100)
    expect(betaWidths[1]).toBeCloseTo((10 / 60) * 100)
    expect(betaWidths[2]).toBe(0)
    expect(betaWidths[3]).toBeCloseTo((10 / 60) * 100)
    expect(betaWidths[4]).toBeCloseTo((10 / 60) * 100)
  })

  it('handles zero totals and non-finite values without NaN', () => {
    const { container } = render(
      <LikertBars
        rows={[
          { id: 'zero', label: 'Zero', sd: 0, d: 0, n: 0, a: 0, sa: 0 },
          {
            id: 'bad',
            label: 'Bad',
            sd: Number.NaN,
            d: -5,
            n: Number.POSITIVE_INFINITY,
            a: 0,
            sa: 0,
          },
        ]}
      />,
    )
    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    expect(renderedRows).toHaveLength(2)
    for (const row of renderedRows) {
      const widths = segmentWidths(row)
      expect(widths).toHaveLength(5)
      for (const width of widths) {
        expect(width).toBe(0)
      }
    }
    expectNoNonFinite(container)
  })

  it('toggles sort between original and by agreement order with aria-pressed', async () => {
    const user = userEvent.setup()
    const { container } = render(<LikertBars rows={rows} />)

    const original = screen.getByRole('button', { name: 'Original' })
    const byAgreement = screen.getByRole('button', { name: 'By agreement' })
    expect(original).toHaveAttribute('aria-pressed', 'true')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])

    await user.click(byAgreement)
    expect(original).toHaveAttribute('aria-pressed', 'false')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'true')
    expect(rowIds(container)).toEqual(['alpha', 'gamma', 'beta'])

    await user.click(original)
    expect(original).toHaveAttribute('aria-pressed', 'true')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])
  })

  it('keeps original order for ties in agreement', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <LikertBars
        rows={[
          { id: 'first', label: 'First', sd: 5, d: 5, n: 0, a: 5, sa: 5 },
          { id: 'second', label: 'Second', sd: 2, d: 3, n: 10, a: 2, sa: 3 },
          { id: 'third', label: 'Third', sd: 1, d: 1, n: 0, a: 4, sa: 6 },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'By agreement' }))
    expect(rowIds(container)).toEqual(['third', 'first', 'second'])
  })

  it('renders an explicit empty state when there are no rows', () => {
    const { container } = render(<LikertBars rows={[]} />)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelectorAll('.folio-likert-row')).toHaveLength(0)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expectNoNonFinite(container)
  })
})
