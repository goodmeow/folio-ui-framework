import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GroupedBarChart, type GroupedBarSeries } from './GroupedBarChart'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const labels = ['2024', '2025']
const series: readonly GroupedBarSeries[] = [
  { id: 'actual', label: 'Actual', values: [80, 110] },
  { id: 'budget', label: 'Budget', values: [100, 90], tone: 'b' },
]

function bars(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-grouped-bar'),
  )
}

function expectFiniteMarkup(container: HTMLElement): void {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  expect(container.textContent ?? '').not.toMatch(/NaN|Infinity/)
}

describe('GroupedBarChart', () => {
  beforeEach(() => announceMock.mockClear())

  it('renders grouped bars with series colors, legend, and labels', () => {
    const { container } = render(
      <GroupedBarChart
        labels={labels}
        series={series}
        title="Actual vs budget"
        format={(value) => `$${value}k`}
      />,
    )
    const svg = screen.getByRole('group', { name: 'Actual vs budget' })
    expect(svg).toHaveClass('folio-grouped')
    const rendered = bars(container)
    expect(rendered).toHaveLength(4)
    expect(rendered[0]).toHaveClass('folio-series-a')
    expect(rendered[1]).toHaveClass('folio-series-b')
    expect(rendered[0]).toHaveAttribute('role', 'img')
    expect(rendered[0]).toHaveAttribute('aria-label', '2024 — Actual: $80k')
    expect(rendered[0]).toHaveAttribute('tabindex', '0')
    expect(rendered[1]).toHaveAttribute('tabindex', '-1')
    expect(rendered[0].getAttribute('x')).not.toBe(rendered[1].getAttribute('x'))
    for (const bar of rendered) {
      expect(Number(bar.getAttribute('height'))).toBeGreaterThanOrEqual(0)
      expect(Number.isFinite(Number(bar.getAttribute('y')))).toBe(true)
    }
    expect(screen.getByText('Actual')).toHaveClass('folio-legend-chip')
    expect(screen.getByText('Budget')).toHaveClass('folio-series-b')
    expect(screen.getAllByText('2024').length).toBeGreaterThan(0)
    expectFiniteMarkup(container)
  })

  it('skips null values, handles negative values, and navigates by keyboard', () => {
    const { container } = render(
      <GroupedBarChart
        labels={['Q1', 'Q2']}
        series={[
          { id: 'a', label: 'A', values: [null, -20] },
          { id: 'b', label: 'B', values: [30, 10] },
        ]}
      />,
    )
    const rendered = bars(container)
    expect(rendered).toHaveLength(3)
    rendered[0].focus()
    fireEvent.keyDown(rendered[0], { key: 'ArrowRight' })
    expect(rendered[1]).toHaveAttribute('tabindex', '0')
    expect(document.activeElement).toBe(rendered[1])
    fireEvent.keyDown(rendered[1], { key: 'Enter' })
    expect(announceMock).toHaveBeenCalledWith('Q2 — A: -20')
    expectFiniteMarkup(container)
  })

  it('shows an empty state for missing labels or values', () => {
    const { container } = render(<GroupedBarChart labels={[]} series={series} />)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()
  })
})
