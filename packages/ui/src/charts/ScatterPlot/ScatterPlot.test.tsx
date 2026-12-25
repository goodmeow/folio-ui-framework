import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ScatterPlot } from './ScatterPlot'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const categories = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta']
const points = [
  { id: 'p0', x: 1, y: 2, category: 'Alpha', label: 'Point zero' },
  { id: 'p1', x: 2, y: 4, category: 'Beta', label: 'Point one' },
  { id: 'p2', x: 3, y: 6, category: 'Gamma', label: 'Point two' },
  { id: 'p3', x: 4, y: 8, category: 'Delta', label: 'Point three' },
  { id: 'p4', x: 5, y: 10, category: 'Epsilon', label: 'Point four' },
  { id: 'p5', x: 6, y: 12, category: 'Zeta', label: 'Point five' },
]

const shapes = ['circle', 'square', 'triangle', 'diamond', 'ring']

function marks(container: HTMLElement): SVGGElement[] {
  return Array.from(
    container.querySelectorAll<SVGGElement>('.folio-scatter-mark'),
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

describe('ScatterPlot', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders marks with cycling shapes and accessible names per category', () => {
    const { container } = render(
      <ScatterPlot points={points} categories={categories} title="Scores" />,
    )

    const svg = screen.getByRole('group', { name: 'Scores' })
    expect(svg).toHaveClass('folio-scatter')
    expect(svg).toHaveAttribute('viewBox')

    const rendered = marks(container)
    expect(rendered).toHaveLength(points.length)
    rendered.forEach((mark, index) => {
      const shape = shapes[index % shapes.length]
      expect(mark).toHaveClass('folio-scatter-mark')
      expect(mark).toHaveClass(`folio-scatter-mark--${shape}`)
      expect(mark).toHaveAttribute('role', 'img')
      expect(mark).toHaveAttribute('aria-label')
      expect(mark.getAttribute('aria-label')).toContain(
        points[index].label,
      )
      expect(mark).toHaveAttribute('data-point-id', points[index].id)
    })
    expect(rendered[0]).toHaveAttribute('tabindex', '0')
    for (const mark of rendered.slice(1)) {
      expect(mark).toHaveAttribute('tabindex', '-1')
    }
    expectNoNonFinite(container)
  })

  it('filters points with category chips and keeps at least one active', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScatterPlot points={points} categories={categories} />,
    )

    const chips = categories.map((category) =>
      screen.getByRole('button', { name: category }),
    )
    for (const chip of chips) {
      expect(chip).toHaveClass('folio-legend-chip')
      expect(chip).toHaveAttribute('aria-pressed', 'true')
    }

    await user.click(chips[2])
    expect(chips[2]).toHaveAttribute('aria-pressed', 'false')
    expect(marks(container)).toHaveLength(5)
    expect(
      marks(container).map((mark) => mark.getAttribute('data-point-id')),
    ).not.toContain('p2')

    for (const chip of [chips[1], chips[3], chips[4], chips[5]]) {
      await user.click(chip)
    }
    expect(marks(container)).toHaveLength(1)
    expect(marks(container)[0]).toHaveAttribute('data-point-id', 'p0')

    await user.click(chips[0])
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true')
    expect(marks(container)).toHaveLength(1)

    await user.click(chips[1])
    expect(chips[1]).toHaveAttribute('aria-pressed', 'true')
    expect(marks(container)).toHaveLength(2)

    await user.click(chips[2])
    expect(marks(container)).toHaveLength(3)
    expectNoNonFinite(container)
  })

  it('filters points with the Minimum Y slider and updates OLS readouts', () => {
    const messy = [
      { id: 'a', x: 1, y: 2, category: 'Alpha', label: 'A' },
      { id: 'b', x: 2, y: 3, category: 'Alpha', label: 'B' },
      { id: 'c', x: 3, y: 7, category: 'Alpha', label: 'C' },
      { id: 'd', x: 4, y: 6, category: 'Alpha', label: 'D' },
    ]
    const { container } = render(
      <ScatterPlot points={messy} categories={['Alpha']} />,
    )

    const slider = screen.getByLabelText('Minimum Y') as HTMLInputElement
    expect(slider).toHaveAttribute('type', 'range')
    expect(slider).toHaveAttribute('min', '2')
    expect(slider).toHaveAttribute('max', '7')
    expect(slider).toHaveValue('2')
    expect(marks(container)).toHaveLength(4)

    const stats = container.querySelector('.folio-scatter-stats')
    expect(stats?.textContent).not.toMatch(/—/)

    fireEvent.change(slider, { target: { value: '5' } })
    expect(slider).toHaveValue('5')
    expect(marks(container)).toHaveLength(2)
    expect(
      marks(container).map((mark) => mark.getAttribute('data-point-id')),
    ).toEqual(['c', 'd'])

    expect(stats?.textContent).toMatch(/Slope:\s*-1\.00/)
    expect(stats?.textContent).toMatch(/Intercept:\s*10\.00/)
    expect(stats?.textContent).toMatch(/R²:\s*1\.00/)
    expectNoNonFinite(container)
  })

  it('shows live OLS readouts and toggles the regression line', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScatterPlot points={points} categories={categories} />,
    )

    const stats = container.querySelector('.folio-scatter-stats')
    expect(stats).not.toBeNull()
    expect(stats?.textContent).toMatch(/Slope:\s*2\.00/)
    expect(stats?.textContent).toMatch(/Intercept:\s*0\.00/)
    expect(stats?.textContent).toMatch(/R²:\s*1\.00/)

    const trend = container.querySelector('.folio-scatter-trend')
    expect(trend).not.toBeNull()
    expect(Number.isFinite(Number(trend?.getAttribute('y1')))).toBe(true)
    expect(Number.isFinite(Number(trend?.getAttribute('y2')))).toBe(true)

    const toggle = screen.getByRole('button', { name: /trend/i })
    expect(toggle).toHaveClass('folio-fig-table-btn')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('.folio-scatter-trend')).toBeNull()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.folio-scatter-trend')).not.toBeNull()
    expectNoNonFinite(container)
  })

  it('starts with the trend hidden when showTrend is false and syncs prop changes', () => {
    const { container, rerender } = render(
      <ScatterPlot
        points={points}
        categories={categories}
        showTrend={false}
      />,
    )
    expect(container.querySelector('.folio-scatter-trend')).toBeNull()
    expect(
      screen.getByRole('button', { name: /trend/i }),
    ).toHaveAttribute('aria-pressed', 'false')

    rerender(
      <ScatterPlot points={points} categories={categories} showTrend />,
    )
    expect(container.querySelector('.folio-scatter-trend')).not.toBeNull()
    expect(
      screen.getByRole('button', { name: /trend/i }),
    ).toHaveAttribute('aria-pressed', 'true')

    rerender(
      <ScatterPlot
        points={points}
        categories={categories}
        showTrend={false}
      />,
    )
    expect(container.querySelector('.folio-scatter-trend')).toBeNull()
    expect(
      screen.getByRole('button', { name: /trend/i }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('exposes a stable Trend line toggle name with pressed state', async () => {
    const user = userEvent.setup()
    render(<ScatterPlot points={points} categories={categories} />)
    const toggle = screen.getByRole('button', { name: 'Trend line' })
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveTextContent('Trend line')
    expect(screen.queryByRole('button', { name: 'Show trend' })).toBeNull()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAccessibleName('Trend line')
  })

  it('shows an empty state instead of empty axes when filters hide every point', async () => {
    const user = userEvent.setup()
    const solo = [
      { id: 'only', x: 1, y: 5, category: 'Beta', label: 'Only' },
    ]
    const { container } = render(
      <ScatterPlot points={solo} categories={['Alpha', 'Beta']} />,
    )
    expect(container.querySelector('svg.folio-scatter')).not.toBeNull()

    const beta = screen.getByRole('button', { name: 'Beta' })
    await user.click(beta)
    expect(beta).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('svg.folio-scatter')).toBeNull()
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(screen.getByLabelText('Minimum Y')).toBeInTheDocument()

    await user.click(beta)
    expect(container.querySelector('.folio-chart-empty')).toBeNull()
    expect(container.querySelector('svg.folio-scatter')).not.toBeNull()
    expect(marks(container)).toHaveLength(1)
    expectNoNonFinite(container)
  })

  it('resets the minimum Y filter when the dataset changes', () => {
    const first = [
      { id: 'a', x: 1, y: 2, category: 'Alpha' },
      { id: 'b', x: 2, y: 4, category: 'Alpha' },
      { id: 'c', x: 3, y: 8, category: 'Alpha' },
    ]
    const { container, rerender } = render(
      <ScatterPlot points={first} categories={['Alpha']} />,
    )
    const slider = screen.getByLabelText('Minimum Y') as HTMLInputElement
    fireEvent.change(slider, { target: { value: '3' } })
    expect(slider).toHaveValue('3')
    expect(marks(container)).toHaveLength(2)

    const next = [
      { id: 'n1', x: 1, y: 1, category: 'Alpha' },
      { id: 'n2', x: 2, y: 2, category: 'Alpha' },
      { id: 'n3', x: 3, y: 4, category: 'Alpha' },
    ]
    rerender(<ScatterPlot points={next} categories={['Alpha']} />)
    const nextSlider = screen.getByLabelText('Minimum Y') as HTMLInputElement
    expect(nextSlider).toHaveAttribute('min', '1')
    expect(nextSlider).toHaveAttribute('max', '4')
    expect(nextSlider).toHaveValue('1')
    expect(marks(container)).toHaveLength(3)
    expect(container.querySelector('.folio-chart-empty')).toBeNull()
  })

  it('uses a single live announcement channel and stays quiet on slider changes', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScatterPlot points={points} categories={categories} />,
    )
    const stats = container.querySelector('.folio-scatter-stats')
    expect(stats).not.toHaveAttribute('aria-live')
    const slider = screen.getByLabelText('Minimum Y') as HTMLInputElement

    announceMock.mockClear()
    fireEvent.change(slider, { target: { value: '4' } })
    expect(announceMock).not.toHaveBeenCalled()

    const chip = screen.getByRole('button', { name: 'Alpha' })
    await user.click(chip)
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(announceMock).toHaveBeenLastCalledWith('Alpha: hidden')

    announceMock.mockClear()
    const toggle = screen.getByRole('button', { name: 'Trend line' })
    await user.click(toggle)
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(announceMock).toHaveBeenLastCalledWith('Trend line hidden')
  })

  it('shows em dashes and hides the trend line when OLS is null', () => {
    const flat = [
      { id: 'a', x: 1, y: 5, category: 'Alpha' },
      { id: 'b', x: 2, y: 5, category: 'Alpha' },
      { id: 'c', x: 3, y: 5, category: 'Alpha' },
    ]
    const { container } = render(
      <ScatterPlot points={flat} categories={['Alpha']} />,
    )
    const stats = container.querySelector('.folio-scatter-stats')
    expect(stats?.textContent).toMatch(/Slope:\s*—/)
    expect(stats?.textContent).toMatch(/Intercept:\s*—/)
    expect(stats?.textContent).toMatch(/R²:\s*—/)
    expect(container.querySelector('.folio-scatter-trend')).toBeNull()
    expectNoNonFinite(container)
  })

  it('supports 2D arrow-key navigation with roving tabindex and announces', () => {
    const grid = [
      { id: 'g1', x: 0, y: 0, category: 'Alpha', label: 'Origin' },
      { id: 'g2', x: 1, y: 0, category: 'Alpha', label: 'East' },
      { id: 'g3', x: 0, y: 1, category: 'Alpha', label: 'North' },
      { id: 'g4', x: 1, y: 1, category: 'Alpha', label: 'North East' },
    ]
    const { container } = render(
      <ScatterPlot points={grid} categories={['Alpha']} />,
    )
    const rendered = marks(container)
    expect(rendered).toHaveLength(4)
    expect(rendered[0]).toHaveAttribute('tabindex', '0')
    for (const mark of rendered.slice(1)) {
      expect(mark).toHaveAttribute('tabindex', '-1')
    }

    rendered[0].focus()
    expect(document.activeElement).toBe(rendered[0])
    expect(announceMock).toHaveBeenCalledWith(expect.stringContaining('Origin'))

    announceMock.mockClear()
    fireEvent.keyDown(rendered[0], { key: 'ArrowRight' })
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(rendered[1])
    expect(rendered[1]).toHaveAttribute('tabindex', '0')
    expect(rendered[0]).toHaveAttribute('tabindex', '-1')
    expect(announceMock).toHaveBeenCalledWith(expect.stringContaining('East'))

    fireEvent.keyDown(rendered[1], { key: 'ArrowUp' })
    expect(document.activeElement).toBe(rendered[3])

    fireEvent.keyDown(rendered[3], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(rendered[2])

    fireEvent.keyDown(rendered[2], { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rendered[0])

    fireEvent.keyDown(rendered[0], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(rendered[0])
    fireEvent.keyDown(rendered[0], { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rendered[0])

    announceMock.mockClear()
    fireEvent.keyDown(rendered[0], { key: 'Enter' })
    expect(announceMock).toHaveBeenCalledWith(expect.stringContaining('Origin'))
    fireEvent.keyDown(rendered[0], { key: ' ' })
    expect(announceMock).toHaveBeenCalledTimes(2)
  })

  it('renders an empty state without NaN for empty or non-finite points', () => {
    const { container, rerender } = render(
      <ScatterPlot points={[]} categories={categories} />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scatter')).toBeNull()
    expectNoNonFinite(container)

    rerender(
      <ScatterPlot
        points={[
          { id: 'nan', x: Number.NaN, y: 2, category: 'Alpha' },
          { id: 'inf', x: 1, y: Number.POSITIVE_INFINITY, category: 'Alpha' },
        ]}
        categories={['Alpha']}
      />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scatter')).toBeNull()
    expectNoNonFinite(container)
  })
})
