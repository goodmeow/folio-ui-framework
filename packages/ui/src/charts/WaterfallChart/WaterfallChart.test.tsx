import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { WaterfallChart, type WaterfallItem } from './WaterfallChart'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const items: readonly WaterfallItem[] = [
  { id: 'start', label: 'Revenue', value: 120 },
  { id: 'costs', label: 'Costs', value: -40 },
  { id: 'other', label: 'Other income', value: 20 },
  { id: 'total', label: 'Profit', value: 100, kind: 'total' },
]

function bars(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-waterfall-bar'),
  )
}

function expectFiniteMarkup(container: HTMLElement): void {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  expect(container.textContent ?? '').not.toMatch(/NaN|Infinity/)
}

describe('WaterfallChart', () => {
  beforeEach(() => announceMock.mockClear())

  it('renders delta, total, connector, labels, and accessible bars', () => {
    const { container } = render(
      <WaterfallChart
        items={items}
        title="Profit bridge"
        format={(value) => `${value}M`}
      />,
    )
    const svg = screen.getByRole('group', { name: 'Profit bridge' })
    expect(svg).toHaveClass('folio-waterfall')
    expect(container.querySelectorAll('.folio-waterfall-connector')).toHaveLength(3)

    const rendered = bars(container)
    expect(rendered).toHaveLength(4)
    expect(rendered[0]).toHaveClass('folio-waterfall-bar--positive')
    expect(rendered[1]).toHaveClass('folio-waterfall-bar--negative')
    expect(rendered[2]).toHaveClass('folio-waterfall-bar--positive')
    expect(rendered[3]).toHaveClass('folio-waterfall-bar--total')

    expect(rendered[0]).toHaveAttribute('aria-label', 'Revenue: 120M')
    expect(rendered[1]).toHaveAttribute('aria-label', 'Costs: -40M')
    expect(rendered[3]).toHaveAttribute('aria-label', 'Profit: 100M')
    expect(rendered[0]).toHaveAttribute('tabindex', '0')
    expect(rendered[1]).toHaveAttribute('tabindex', '-1')
    expect(screen.getByText('Profit')).toBeInTheDocument()
    for (const bar of rendered) {
      expect(Number(bar.getAttribute('height'))).toBeGreaterThanOrEqual(0)
      expect(Number.isFinite(Number(bar.getAttribute('y')))).toBe(true)
    }
    expectFiniteMarkup(container)
  })

  it('moves focus and announces with the keyboard', () => {
    const { container } = render(<WaterfallChart items={items} />)
    const rendered = bars(container)
    rendered[0].focus()
    expect(rendered[0]).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(rendered[0], { key: 'ArrowRight' })
    expect(rendered[1]).toHaveAttribute('tabindex', '0')
    expect(document.activeElement).toBe(rendered[1])
    fireEvent.keyDown(rendered[1], { key: 'End' })
    expect(rendered[3]).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(rendered[3], { key: 'Enter' })
    expect(announceMock).toHaveBeenCalledWith('Profit: 100')
    expectFiniteMarkup(container)
  })

  it('handles empty data and non-finite values', () => {
    const { container, rerender } = render(<WaterfallChart items={[]} />)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()

    rerender(
      <WaterfallChart
        items={[
          { id: 'a', label: 'Bad', value: Number.NaN },
          { id: 'b', label: 'Total', value: 5, kind: 'total' },
        ]}
      />,
    )
    expect(bars(container)).toHaveLength(2)
    expectFiniteMarkup(container)
  })
})
