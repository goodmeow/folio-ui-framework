import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DumbbellChart, type DumbbellRow } from './DumbbellChart'

const rows: readonly DumbbellRow[] = [
  { id: 'a', label: 'Alpha', baseline: 10, latest: 30 },
  { id: 'b', label: 'Beta', baseline: 30, latest: 20 },
  { id: 'c', label: 'Gamma', baseline: 5, latest: 30 },
  { id: 'd', label: 'Delta', baseline: 20, latest: 20 },
]

function rowIds(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('[data-row-id]')).map(
    (row) => row.getAttribute('data-row-id') ?? '',
  )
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

describe('DumbbellChart', () => {
  it('renders an SVG figure with sort controls and defaults to By Latest', () => {
    const { container } = render(
      <DumbbellChart rows={rows} title="Latest vs baseline" />,
    )

    const svg = screen.getByRole('img', { name: 'Latest vs baseline' })
    expect(svg).toHaveClass('folio-dumbbell')
    expect(svg).toHaveAttribute('tabindex', '0')
    expect(svg).toHaveAttribute('viewBox')

    const latest = screen.getByRole('button', { name: 'By Latest' })
    const change = screen.getByRole('button', { name: 'By Change' })
    const baseline = screen.getByRole('button', { name: 'By Baseline' })
    expect(latest).toHaveAttribute('aria-pressed', 'true')
    expect(change).toHaveAttribute('aria-pressed', 'false')
    expect(baseline).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['a', 'c', 'b', 'd'])
  })

  it('reorders rows by change and baseline with original-index tie-breaks', () => {
    const { container } = render(<DumbbellChart rows={rows} />)

    const change = screen.getByRole('button', { name: 'By Change' })
    fireEvent.click(change)
    expect(change).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'By Latest' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['c', 'a', 'd', 'b'])

    const baseline = screen.getByRole('button', { name: 'By Baseline' })
    fireEvent.click(baseline)
    expect(baseline).toHaveAttribute('aria-pressed', 'true')
    expect(rowIds(container)).toEqual(['b', 'd', 'a', 'c'])
  })

  it('renders baseline and latest circles with up/down connecting lines', () => {
    const { container } = render(
      <DumbbellChart rows={rows} format={(value) => `${value}k`} />,
    )

    const groups = Array.from(container.querySelectorAll('[data-row-id]'))
    expect(groups).toHaveLength(4)
    for (const group of groups) {
      expect(group.querySelector('.folio-dumbbell-baseline')).not.toBeNull()
      expect(group.querySelector('.folio-dumbbell-latest')).not.toBeNull()
      const line = group.querySelector('.folio-dumbbell-line')
      expect(line).not.toBeNull()
      const cx = Number(
        group.querySelector('.folio-dumbbell-latest')?.getAttribute('cx'),
      )
      const baselineCx = Number(
        group.querySelector('.folio-dumbbell-baseline')?.getAttribute('cx'),
      )
      expect(Number.isFinite(cx)).toBe(true)
      expect(Number.isFinite(baselineCx)).toBe(true)
    }

    const byId = new Map(
      groups.map((group) => [group.getAttribute('data-row-id'), group]),
    )
    expect(
      byId.get('a')?.querySelector('.folio-dumbbell-line'),
    ).toHaveClass('folio-dumbbell-line--up')
    expect(
      byId.get('b')?.querySelector('.folio-dumbbell-line'),
    ).toHaveClass('folio-dumbbell-line--down')
    expect(
      byId.get('d')?.querySelector('.folio-dumbbell-line'),
    ).toHaveClass('folio-dumbbell-line--up')
    expect(container.textContent).toContain('Alpha')
    expect(container.textContent).toContain('10k')
  })

  it('shows an empty state when there are no rows', () => {
    const { container } = render(<DumbbellChart rows={[]} title="Empty" />)
    const empty = container.querySelector('.folio-chart-empty')
    expect(empty).not.toBeNull()
    expect(empty?.textContent).toMatch(/no data/i)
    expect(container.querySelector('svg.folio-dumbbell')).toBeNull()
    expect(container.querySelectorAll('[data-row-id]')).toHaveLength(0)
  })

  it('handles zero, negative, and non-finite values without NaN output', () => {
    const { container } = render(
      <DumbbellChart
        rows={[
          { id: 'neg', label: 'Negative', baseline: 10, latest: -5 },
          { id: 'zero', label: 'Zero', baseline: 0, latest: 0 },
          {
            id: 'nan',
            label: 'Non-finite',
            baseline: Number.NaN,
            latest: Number.POSITIVE_INFINITY,
          },
          {
            id: 'huge',
            label: 'Huge',
            baseline: -Number.MAX_VALUE,
            latest: Number.MAX_VALUE,
          },
        ]}
      />,
    )

    expect(rowIds(container)).toHaveLength(4)
    expectNoNonFinite(container)
    const negLine = container.querySelector(
      '[data-row-id="neg"] .folio-dumbbell-line',
    )
    expect(negLine).toHaveClass('folio-dumbbell-line--down')
  })
})
