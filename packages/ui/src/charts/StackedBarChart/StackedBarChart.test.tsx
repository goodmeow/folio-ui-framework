import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  StackedBarChart,
  type StackedBarSegment,
} from './StackedBarChart'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const segments: readonly StackedBarSegment[] = [
  { key: 'alpha', label: 'Alpha', value: 50 },
  { key: 'beta', label: 'Beta', value: 30, series: 'b' },
  { key: 'gamma', label: 'Gamma', value: 20, series: 'c' },
]

function segRects(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-stacked-seg'),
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

describe('StackedBarChart', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders a horizontal 100% stacked bar with accessible segments', () => {
    const { container } = render(
      <StackedBarChart
        segments={segments}
        title="Share of total"
        format={(value) => `${value}%`}
      />,
    )

    const svg = screen.getByRole('group', { name: 'Share of total' })
    expect(svg).toHaveClass('folio-stacked-bar')
    expect(svg).toHaveAttribute('role', 'group')
    expect(svg).toHaveAttribute('viewBox')

    const rects = segRects(container)
    expect(rects).toHaveLength(3)
    expect(rects[0]).toHaveClass('folio-series-a')
    expect(rects[1]).toHaveClass('folio-series-b')
    expect(rects[2]).toHaveClass('folio-series-c')
    expect(rects[0]).toHaveAttribute('tabindex', '0')
    expect(rects[1]).toHaveAttribute('tabindex', '-1')
    expect(rects[2]).toHaveAttribute('tabindex', '-1')
    for (const rect of rects) {
      expect(rect).toHaveAttribute('aria-label')
    }
    expect(rects[0]).toHaveAttribute('aria-label', 'Alpha: 50%')
    expect(rects[0]).toHaveAttribute('x', '0')
    expect(rects[0]).toHaveAttribute('width', '50')
    expect(rects[1]).toHaveAttribute('x', '50')
    expect(rects[1]).toHaveAttribute('width', '30')
    expect(rects[2]).toHaveAttribute('x', '80')
    expect(rects[2]).toHaveAttribute('width', '20')
    for (const rect of rects) {
      expect(Number.isFinite(Number(rect.getAttribute('width')))).toBe(true)
    }
  })

  it('renders legend chips with labels, formatted values, and series markers', () => {
    const { container } = render(
      <StackedBarChart
        segments={segments}
        format={(value) => `${value}%`}
      />,
    )
    const chips = Array.from(container.querySelectorAll('.folio-legend-chip'))
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'Alpha: 50%',
      'Beta: 30%',
      'Gamma: 20%',
    ])
    expect(chips[0]).toHaveClass('folio-series-a')
    expect(chips[1]).toHaveClass('folio-series-b')
    expect(chips[2]).toHaveClass('folio-series-c')
  })

  it('defaults a missing series to series A', () => {
    const { container } = render(
      <StackedBarChart
        segments={[{ key: 'only', label: 'Only', value: 10 }]}
      />,
    )
    const [rect] = segRects(container)
    expect(rect).toHaveClass('folio-series-a')
    expect(rect).toHaveAttribute('aria-label', 'Only: 10')
  })

  it('announces segment values on focus and keyboard Enter', () => {
    const { container } = render(
      <StackedBarChart
        segments={segments}
        format={(value) => `${value} pts`}
      />,
    )
    const rect = segRects(container)[1]

    fireEvent.focus(rect)
    expect(announceMock).toHaveBeenLastCalledWith('Beta: 30 pts')

    announceMock.mockClear()
    fireEvent.keyDown(rect, { key: 'Enter' })
    expect(announceMock).toHaveBeenCalledWith('Beta: 30 pts')
  })

  it('announces once for a pointer click', async () => {
    const user = userEvent.setup()
    const { container } = render(<StackedBarChart segments={segments} />)
    announceMock.mockClear()
    await user.click(segRects(container)[0])
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(announceMock).toHaveBeenCalledWith('Alpha: 50')
  })

  it('roves tabindex across positive segments and skips zero-width ones', () => {
    const { container } = render(
      <StackedBarChart
        segments={[
          { key: 'zero-a', label: 'Zero A', value: 0 },
          { key: 'alpha', label: 'Alpha', value: 50 },
          { key: 'zero-b', label: 'Zero B', value: 0 },
          { key: 'beta', label: 'Beta', value: 50, series: 'b' },
        ]}
        format={(value) => `${value}%`}
      />,
    )
    const rects = segRects(container)
    expect(rects[0]).not.toHaveAttribute('tabindex')
    expect(rects[1]).toHaveAttribute('tabindex', '0')
    expect(rects[2]).not.toHaveAttribute('tabindex')
    expect(rects[3]).toHaveAttribute('tabindex', '-1')

    rects[1].focus()
    expect(announceMock).toHaveBeenLastCalledWith('Alpha: 50%')
    announceMock.mockClear()

    fireEvent.keyDown(rects[1], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(rects[3])
    expect(rects[3]).toHaveAttribute('tabindex', '0')
    expect(rects[1]).toHaveAttribute('tabindex', '-1')
    expect(announceMock).toHaveBeenLastCalledWith('Beta: 50%')

    fireEvent.keyDown(rects[3], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(rects[3])

    fireEvent.keyDown(rects[3], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(rects[1])

    announceMock.mockClear()
    fireEvent.keyDown(rects[1], { key: 'Enter' })
    expect(announceMock).toHaveBeenCalledWith('Alpha: 50%')
    fireEvent.keyDown(rects[1], { key: ' ' })
    expect(announceMock).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state when segments are missing or total is not positive', () => {
    const { container, rerender } = render(<StackedBarChart segments={[]} />)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-stacked-bar')).toBeNull()

    rerender(
      <StackedBarChart
        segments={[
          { key: 'a', label: 'A', value: 0 },
          { key: 'b', label: 'B', value: -5 },
        ]}
      />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(segRects(container)).toHaveLength(0)
  })

  it('clamps negative segments to zero width and never renders non-finite output', () => {
    const { container } = render(
      <StackedBarChart
        segments={[
          { key: 'neg', label: 'Negative', value: -10, series: 'b' },
          { key: 'pos', label: 'Positive', value: 5, series: 'a' },
          { key: 'nan', label: 'Non-finite', value: Number.NaN, series: 'c' },
        ]}
        format={(value) => `${value}%`}
      />,
    )

    const rects = segRects(container)
    expect(rects).toHaveLength(3)
    expectNoNonFinite(container)
    expect(rects[0]).toHaveAttribute('width', '0')
    expect(rects[0]).not.toHaveAttribute('tabindex')
    expect(rects[0]).toHaveAttribute('aria-label', 'Negative: 0%')
    expect(rects[1]).toHaveAttribute('tabindex', '0')
    expect(rects[1]).toHaveAttribute('width', '100')
    expect(rects[1]).toHaveAttribute('x', '0')
    expect(rects[2]).toHaveAttribute('width', '0')
    expect(rects[2]).not.toHaveAttribute('tabindex')
  })
})
