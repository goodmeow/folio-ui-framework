import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UnitMatrix, type UnitMatrixItem } from './UnitMatrix'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const items: readonly UnitMatrixItem[] = [
  { id: 'north', label: 'North', value: 42, group: 'Region' },
  { id: 'south', label: 'South', value: 18, group: 'Region' },
  { id: 'east', label: 'East', value: 30, group: 'Channel' },
]

function rects(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-unit-rect'),
  )
}

function expectNoNonFinite(container: HTMLElement): void {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  expect(container.textContent ?? '').not.toMatch(/NaN|Infinity/)
}

describe('UnitMatrix', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders an SVG figure with one accessible button rect per item', () => {
    const { container } = render(
      <UnitMatrix
        items={items}
        title="Regional coverage"
        valueFormat={(value) => `${value}%`}
      />,
    )

    const svg = screen.getByRole('group', { name: 'Regional coverage' })
    expect(svg).toHaveClass('folio-unit-matrix')
    expect(svg).toHaveAttribute('role', 'group')
    expect(svg).toHaveAttribute('viewBox')

    const rendered = rects(container)
    expect(rendered).toHaveLength(3)
    for (const rect of rendered) {
      expect(rect).toHaveAttribute('role', 'button')
      expect(rect).toHaveAttribute('tabindex', '0')
      expect(rect).toHaveAttribute('aria-label')
    }
    expect(rendered[0]).toHaveAttribute('aria-label', 'North: 42%')
    expect(screen.getByRole('button', { name: 'North: 42%' })).toBe(
      rendered[0],
    )
    expect(rendered[0].querySelector('title')?.textContent).toBe('42%')
    expect(rendered[1].querySelector('title')?.textContent).toBe('18%')
    expect(rendered[2].querySelector('title')?.textContent).toBe('30%')
  })

  it('uses String as the default value format', () => {
    const { container } = render(<UnitMatrix items={items} />)
    const rendered = rects(container)
    expect(rendered[0].querySelector('title')?.textContent).toBe('42')
    expect(rendered[0]).toHaveAttribute('aria-label', 'North: 42')
  })

  it('announces item label and value on focus', () => {
    const { container } = render(
      <UnitMatrix items={items} valueFormat={(value) => `${value}%`} />,
    )
    fireEvent.focus(rects(container)[0])
    expect(announceMock).toHaveBeenCalledTimes(1)
    expect(announceMock).toHaveBeenCalledWith('North: 42%')
  })

  it('omits the filter row when no items are grouped', () => {
    const { container } = render(
      <UnitMatrix items={[{ id: 'solo', label: 'Solo', value: 7 }]} />,
    )
    expect(container.querySelector('.folio-seg-group')).toBeNull()
    expect(screen.queryByRole('button', { name: 'All' })).toBeNull()
    expect(rects(container)).toHaveLength(1)
  })

  it('filters visible items through All and group buttons', () => {
    const { container } = render(
      <UnitMatrix items={items} title="Coverage" />,
    )

    const all = screen.getByRole('button', { name: 'All' })
    const region = screen.getByRole('button', { name: 'Region' })
    const channel = screen.getByRole('button', { name: 'Channel' })
    expect(all).toHaveClass('folio-seg-btn')
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(region).toHaveAttribute('aria-pressed', 'false')
    expect(channel).toHaveAttribute('aria-pressed', 'false')
    expect(rects(container)).toHaveLength(3)

    fireEvent.click(region)
    expect(all).toHaveAttribute('aria-pressed', 'false')
    expect(region).toHaveAttribute('aria-pressed', 'true')
    expect(rects(container)).toHaveLength(2)
    expect(
      rects(container).map((rect) => rect.getAttribute('aria-label')),
    ).toEqual(['North: 42', 'South: 18'])

    fireEvent.click(channel)
    expect(rects(container)).toHaveLength(1)
    expect(rects(container)[0]).toHaveAttribute('aria-label', 'East: 30')

    fireEvent.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(rects(container)).toHaveLength(3)
  })

  it('renders explicit groups and shows the empty state for an empty filter', () => {
    const { container } = render(
      <UnitMatrix
        items={items}
        groups={['Region', 'Channel', 'Other']}
        title="Coverage"
      />,
    )

    const other = screen.getByRole('button', { name: 'Other' })
    fireEvent.click(other)
    expect(other).toHaveAttribute('aria-pressed', 'true')
    expect(rects(container)).toHaveLength(0)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-unit-matrix')).toBeNull()
  })

  it('calls onSelect and announces on click', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <UnitMatrix
        items={items}
        valueFormat={(value) => `${value} pts`}
        onSelect={onSelect}
      />,
    )

    fireEvent.click(rects(container)[1])
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith(items[1])
    expect(announceMock).toHaveBeenCalledWith('South: 18 pts')
  })

  it('activates items with Enter and Space and announces', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <UnitMatrix items={items} valueFormat={(v) => `${v}%`} onSelect={onSelect} />,
    )

    const first = rects(container)[0]
    fireEvent.keyDown(first, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenLastCalledWith(items[0])
    expect(announceMock).toHaveBeenLastCalledWith('North: 42%')

    fireEvent.keyDown(first, { key: ' ' })
    expect(onSelect).toHaveBeenCalledTimes(2)
    expect(announceMock).toHaveBeenLastCalledWith('North: 42%')

    fireEvent.keyDown(first, { key: 'Tab' })
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('activates once per user-event Enter and Space keypress', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { container } = render(
      <UnitMatrix items={items} onSelect={onSelect} />,
    )
    const first = rects(container)[0]
    first.focus()

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state when there are no items', () => {
    const { container } = render(<UnitMatrix items={[]} title="Empty" />)
    const empty = container.querySelector('.folio-chart-empty')
    expect(empty).not.toBeNull()
    expect(empty?.textContent).toMatch(/no data/i)
    expect(container.querySelector('svg.folio-unit-matrix')).toBeNull()
    expect(rects(container)).toHaveLength(0)
  })

  it('never renders non-finite text or attributes for zero, negative, or NaN values', () => {
    const { container } = render(
      <UnitMatrix
        items={[
          { id: 'zero', label: 'Zero', value: 0 },
          { id: 'neg', label: 'Negative', value: -12, group: 'Odd' },
          { id: 'nan', label: 'Not a number', value: Number.NaN },
          { id: 'inf', label: 'Infinite', value: Number.POSITIVE_INFINITY },
        ]}
        title="Edge cases"
      />,
    )

    expect(rects(container)).toHaveLength(4)
    expectNoNonFinite(container)
    expect(rects(container)[3].querySelector('title')?.textContent).toBe('0')
    expect(rects(container)[1]).toHaveAttribute('aria-label', 'Negative: -12')
  })
})
