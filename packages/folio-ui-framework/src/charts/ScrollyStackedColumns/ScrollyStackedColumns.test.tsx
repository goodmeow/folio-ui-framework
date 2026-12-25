import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ScrollyStackedColumns,
  type ScrollyStackedSeries,
  type ScrollyStackedStep,
} from './ScrollyStackedColumns'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const labels = ['2022', '2023', '2024']
const series: readonly ScrollyStackedSeries[] = [
  { key: 'core', label: 'Core', series: 'a', values: [10, 20, 30] },
  { key: 'edge', label: 'Edge', series: 'b', values: [20, 20, 10] },
  { key: 'lab', label: 'Lab', series: 'c', values: [0, 10, 30] },
]
const steps: readonly ScrollyStackedStep[] = [
  {
    id: 's1',
    title: 'Core leads',
    body: <p>Step one body</p>,
    seriesKey: 'core',
  },
  {
    id: 's2',
    title: 'Edge grows',
    body: <p>Step two body</p>,
    seriesKey: 'edge',
  },
  {
    id: 's3',
    title: 'Overview',
    body: <p>Step three body</p>,
  },
]

function stepButtons(container: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    container.querySelectorAll<HTMLButtonElement>('.folio-scrolly-step'),
  )
}

function bars(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-scrolly-bar'),
  )
}

function barIds(container: HTMLElement, selector: string): string[] {
  return bars(container).map(
    (bar) => bar.getAttribute(selector) ?? '',
  )
}

function columnSums(container: HTMLElement): Map<string, number> {
  const sums = new Map<string, number>()
  for (const bar of bars(container)) {
    const label = bar.getAttribute('data-label') ?? ''
    const height = Number(bar.getAttribute('height'))
    sums.set(label, (sums.get(label) ?? 0) + height)
  }
  return sums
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

describe('ScrollyStackedColumns', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders steps, series controls, and stacked columns with finite geometry', () => {
    const { container } = render(
      <ScrollyStackedColumns
        labels={labels}
        series={series}
        steps={steps}
        title="Revenue mix"
      />,
    )

    expect(container.querySelector('.folio-scrolly')).not.toBeNull()
    const svg = screen.getByRole('img', { name: 'Revenue mix' })
    expect(svg).toHaveClass('folio-scrolly-chart')
    expect(svg).toHaveAttribute('viewBox')

    const buttons = stepButtons(container)
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'false')
    expect(container).toHaveTextContent('Step one body')

    const renderedBars = bars(container)
    expect(renderedBars).toHaveLength(labels.length * series.length)
    for (const bar of renderedBars) {
      for (const attribute of ['x', 'y', 'width', 'height']) {
        expect(Number.isFinite(Number(bar.getAttribute(attribute)))).toBe(true)
      }
    }

    for (const bar of renderedBars) {
      if (bar.getAttribute('data-series-key') === 'core') {
        expect(bar).toHaveClass('is-highlighted')
        expect(bar).not.toHaveClass('is-muted')
      } else {
        expect(bar).toHaveClass('is-muted')
        expect(bar).not.toHaveClass('is-highlighted')
      }
    }

    const chips = Array.from(
      container.querySelectorAll<HTMLButtonElement>('.folio-legend-chip'),
    )
    expect(chips).toHaveLength(3)
    for (const chip of chips) {
      expect(chip).toHaveAttribute('aria-pressed', 'true')
    }
    expectNoNonFinite(container)
  })

  it('activates narrative steps on click and updates highlight and mute classes', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScrollyStackedColumns labels={labels} series={series} steps={steps} />,
    )
    const buttons = stepButtons(container)

    await user.click(buttons[1])
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
    expect(container).toHaveTextContent('Step two body')
    for (const bar of bars(container)) {
      if (bar.getAttribute('data-series-key') === 'edge') {
        expect(bar).toHaveClass('is-highlighted')
        expect(bar).not.toHaveClass('is-muted')
      } else {
        expect(bar).toHaveClass('is-muted')
      }
    }

    await user.click(buttons[2])
    expect(container).toHaveTextContent('Step three body')
    for (const bar of bars(container)) {
      expect(bar).not.toHaveClass('is-muted')
      expect(bar).not.toHaveClass('is-highlighted')
    }
    expect(announceMock).toHaveBeenCalled()
  })

  it('toggles series chips and keeps at least one series active', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScrollyStackedColumns labels={labels} series={series} steps={steps} />,
    )

    const core = screen.getByRole('button', { name: 'Core' })
    const edge = screen.getByRole('button', { name: 'Edge' })
    const lab = screen.getByRole('button', { name: 'Lab' })
    expect(bars(container)).toHaveLength(9)

    await user.click(core)
    expect(core).toHaveAttribute('aria-pressed', 'false')
    expect(bars(container)).toHaveLength(6)
    expect(barIds(container, 'data-series-key')).not.toContain('core')

    await user.click(edge)
    expect(edge).toHaveAttribute('aria-pressed', 'false')
    expect(bars(container)).toHaveLength(3)
    expect(barIds(container, 'data-series-key')).toEqual(['lab', 'lab', 'lab'])

    await user.click(lab)
    expect(lab).toHaveAttribute('aria-pressed', 'true')
    expect(bars(container)).toHaveLength(3)

    await user.click(core)
    expect(core).toHaveAttribute('aria-pressed', 'true')
    expect(bars(container)).toHaveLength(6)
    expectNoNonFinite(container)
  })

  it('switches between Absolute and Share of total bar geometry', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScrollyStackedColumns labels={labels} series={series} steps={steps} />,
    )
    const absolute = screen.getByRole('button', { name: 'Absolute' })
    const share = screen.getByRole('button', { name: 'Share of total' })
    expect(absolute).toHaveAttribute('aria-pressed', 'true')
    expect(share).toHaveAttribute('aria-pressed', 'false')

    const absoluteHeights = bars(container).map((bar) =>
      Number(bar.getAttribute('height')),
    )

    await user.click(share)
    expect(share).toHaveAttribute('aria-pressed', 'true')
    expect(absolute).toHaveAttribute('aria-pressed', 'false')

    const shareHeights = bars(container).map((bar) =>
      Number(bar.getAttribute('height')),
    )
    expect(shareHeights).not.toEqual(absoluteHeights)
    for (const height of shareHeights) {
      expect(Number.isFinite(height)).toBe(true)
      expect(height).toBeGreaterThanOrEqual(0)
    }

    const sums = Array.from(columnSums(container).values())
    expect(sums).toHaveLength(labels.length)
    for (const sum of sums) {
      expect(sum).toBeCloseTo(sums[0])
    }
    expect(sums[0]).toBeGreaterThan(Math.max(...absoluteHeights))

    await user.click(absolute)
    expect(absolute).toHaveAttribute('aria-pressed', 'true')
    expectNoNonFinite(container)
  })

  it('handles zero, non-finite, and empty data without NaN', () => {
    const { container, rerender } = render(
      <ScrollyStackedColumns
        labels={['2024', '2025']}
        series={[
          { key: 'zero', label: 'Zero', values: [0, Number.NaN] },
          { key: 'bad', label: 'Bad', values: [Number.POSITIVE_INFINITY, -5] },
        ]}
        steps={[]}
      />,
    )
    const zeroBars = bars(container)
    expect(zeroBars).toHaveLength(4)
    for (const bar of zeroBars) {
      expect(Number(bar.getAttribute('height'))).toBe(0)
      expect(Number.isFinite(Number(bar.getAttribute('y')))).toBe(true)
    }
    expectNoNonFinite(container)

    rerender(
      <ScrollyStackedColumns labels={[]} series={series} steps={steps} />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scrolly-chart')).toBeNull()
    expectNoNonFinite(container)

    rerender(
      <ScrollyStackedColumns labels={labels} series={[]} steps={steps} />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scrolly-chart')).toBeNull()
    expectNoNonFinite(container)
  })

  it('does not mute bars for an unknown or hidden step seriesKey', async () => {
    const user = userEvent.setup()
    const specialSteps: readonly ScrollyStackedStep[] = [
      {
        id: 'unknown',
        title: 'Unknown',
        body: <p>Unknown body</p>,
        seriesKey: 'does-not-exist',
      },
      {
        id: 'hidden',
        title: 'Hidden',
        body: <p>Hidden body</p>,
        seriesKey: 'core',
      },
    ]
    const { container } = render(
      <ScrollyStackedColumns
        labels={labels}
        series={series}
        steps={specialSteps}
      />,
    )

    for (const bar of bars(container)) {
      expect(bar).not.toHaveClass('is-muted')
      expect(bar).not.toHaveClass('is-highlighted')
    }

    await user.click(screen.getByRole('button', { name: 'Core' }))
    await user.click(screen.getByRole('button', { name: 'Hidden' }))
    expect(bars(container)).toHaveLength(6)
    for (const bar of bars(container)) {
      expect(bar).not.toHaveClass('is-muted')
      expect(bar).not.toHaveClass('is-highlighted')
    }
  })

  it('prunes hidden series keys when the series prop changes', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(
      <ScrollyStackedColumns labels={labels} series={series} steps={steps} />,
    )
    const coreChip = screen.getByRole('button', { name: 'Core' })
    await user.click(coreChip)
    expect(coreChip).toHaveAttribute('aria-pressed', 'false')

    rerender(
      <ScrollyStackedColumns
        labels={labels}
        series={series.filter((entry) => entry.key !== 'core')}
        steps={steps}
      />,
    )
    rerender(
      <ScrollyStackedColumns labels={labels} series={[...series]} steps={steps} />,
    )
    expect(screen.getByRole('button', { name: 'Core' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(barIds(container, 'data-series-key')).toContain('core')
    expect(bars(container)).toHaveLength(9)
  })

  it('keeps controls responsive to fireEvent clicks', () => {
    const { container } = render(
      <ScrollyStackedColumns labels={labels} series={series} steps={steps} />,
    )
    fireEvent.click(stepButtons(container)[1])
    expect(stepButtons(container)[1]).toHaveAttribute('aria-pressed', 'true')
    expect(container).toHaveTextContent('Step two body')
  })
})
