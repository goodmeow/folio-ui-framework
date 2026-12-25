import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ScrollLineChart } from './ScrollLineChart'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const points = [
  { label: '2018', value: 10 },
  { label: '2019', value: 30 },
  { label: '2020', value: 20 },
  { label: '2021', value: 60 },
]

const milestones = [
  {
    id: 'm1',
    label: 'Launch',
    value: 10,
    detail: <span>Launch detail</span>,
  },
  {
    id: 'm2',
    label: 'Scale',
    value: 30,
    detail: <span>Scale detail</span>,
  },
  {
    id: 'm3',
    label: 'Mature',
    value: 60,
    detail: <span>Mature detail</span>,
  },
]

function milestoneButtons(container: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    container.querySelectorAll<HTMLButtonElement>('.folio-milestone-btn'),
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

describe('ScrollLineChart', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders an accessible svg with finite polyline points', () => {
    const { container } = render(
      <ScrollLineChart
        points={points}
        milestones={milestones}
        title="Adoption curve"
      />,
    )

    const svg = screen.getByRole('img', { name: 'Adoption curve' })
    expect(svg).toHaveClass('folio-scroll-line')
    expect(svg).toHaveAttribute('viewBox')

    const path = container.querySelector<SVGPolylineElement>(
      'polyline.folio-scroll-line-path',
    )
    expect(path).not.toBeNull()
    expect(path).toHaveAttribute('pathLength', '1')
    const coordinates = (path?.getAttribute('points') ?? '')
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(',').map(Number))
    expect(coordinates).toHaveLength(points.length)
    for (const [x, y] of coordinates) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
    }

    expect(
      container.querySelector('.folio-scroll-line-accent'),
    ).not.toBeNull()
    expectNoNonFinite(container)
  })

  it('aligns milestone buttons by value ratio and updates the detail panel on click', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScrollLineChart points={points} milestones={milestones} />,
    )

    const buttons = milestoneButtons(container)
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'false')

    const ratios = buttons.map((button) =>
      Number.parseFloat(button.style.left),
    )
    expect(ratios[0]).toBeCloseTo(8)
    expect(ratios[1]).toBeCloseTo(41.6)
    expect(ratios[2]).toBeCloseTo(92)
    for (const ratio of ratios) {
      expect(ratio).toBeGreaterThanOrEqual(8)
      expect(ratio).toBeLessThanOrEqual(92)
    }

    const detail = container.querySelector('.folio-milestone-detail')
    expect(detail).toHaveTextContent('Launch detail')
    expect(detail).not.toHaveAttribute('aria-live')

    announceMock.mockClear()
    await user.click(buttons[1])
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.folio-milestone-detail')).toHaveTextContent(
      'Scale detail',
    )
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(announceMock).toHaveBeenCalledWith(expect.stringContaining('Scale'))
    expectNoNonFinite(container)
  })

  it('supports ArrowLeft, ArrowRight, Home, and End on the milestone list', () => {
    const { container } = render(
      <ScrollLineChart points={points} milestones={milestones} />,
    )
    const buttons = milestoneButtons(container)
    buttons[0].focus()

    announceMock.mockClear()
    fireEvent.keyDown(buttons[0], { key: 'ArrowRight' })
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(buttons[1])
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('.folio-milestone-detail')).toHaveTextContent(
      'Scale detail',
    )

    fireEvent.keyDown(buttons[1], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[2])
    expect(container.querySelector('.folio-milestone-detail')).toHaveTextContent(
      'Mature detail',
    )

    fireEvent.keyDown(buttons[2], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[2])

    fireEvent.keyDown(buttons[2], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(buttons[1])

    fireEvent.keyDown(buttons[1], { key: 'Home' })
    expect(document.activeElement).toBe(buttons[0])
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.folio-milestone-detail')).toHaveTextContent(
      'Launch detail',
    )

    fireEvent.keyDown(buttons[0], { key: 'End' })
    expect(document.activeElement).toBe(buttons[2])
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.folio-milestone-detail')).toHaveTextContent(
      'Mature detail',
    )
  })

  it('renders an empty state without NaN for empty or non-finite points', () => {
    const { container, rerender } = render(<ScrollLineChart points={[]} />)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scroll-line')).toBeNull()
    expectNoNonFinite(container)

    rerender(
      <ScrollLineChart
        points={[
          { label: 'bad', value: Number.NaN },
          { label: 'infinite', value: Number.POSITIVE_INFINITY },
        ]}
      />,
    )
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-scroll-line')).toBeNull()
    expectNoNonFinite(container)

    rerender(
      <ScrollLineChart
        points={points}
        milestones={[{ id: 'odd', label: 'Odd', value: Number.NaN }]}
      />,
    )
    const [button] = milestoneButtons(container)
    expect(Number.isFinite(Number.parseFloat(button.style.left))).toBe(true)
    expect(Number.parseFloat(button.style.left)).toBeCloseTo(50)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expectNoNonFinite(container)
  })

  it('renders a point marker for a single finite point without NaN', () => {
    const { container } = render(
      <ScrollLineChart points={[{ label: 'Only', value: 42 }]} />,
    )
    const marker = container.querySelector('.folio-scroll-line-point')
    expect(marker).not.toBeNull()
    expect(Number.isFinite(Number(marker?.getAttribute('cx')))).toBe(true)
    expect(Number.isFinite(Number(marker?.getAttribute('cy')))).toBe(true)
    expect(container.querySelector('svg.folio-scroll-line')).not.toBeNull()
    expectNoNonFinite(container)
  })
})
