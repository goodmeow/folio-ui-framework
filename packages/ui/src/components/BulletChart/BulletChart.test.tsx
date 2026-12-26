import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BulletChart, type BulletItem } from './BulletChart'

const items: readonly BulletItem[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    value: 120,
    target: 100,
    max: 200,
    ranges: [
      { to: 80, tone: 'low' },
      { to: 160, tone: 'mid' },
      { to: 200, tone: 'high' },
    ],
  },
  {
    id: 'margin',
    label: 'Margin',
    value: 0.32,
    target: 0.4,
    ranges: [{ to: 0.5 }],
  },
]

describe('BulletChart', () => {
  it('renders item labels, values, targets, bands, and accessible names', () => {
    const { container } = render(
      <BulletChart
        title="KPI performance"
        items={items}
        format={(value) =>
          value <= 1 ? `${Math.round(value * 100)}%` : String(value)
        }
      />,
    )

    const chart = screen.getByRole('group', { name: 'KPI performance' })
    expect(chart).toHaveClass('folio-bullet-chart')
    const row = screen.getByRole('img', {
      name: 'Revenue: 120, target 100',
    })
    expect(row).toHaveClass('folio-bullet-row')
    expect(container.querySelectorAll('.folio-bullet-row')).toHaveLength(2)

    const fill = row.querySelector<HTMLElement>('.folio-bullet-fill')
    expect(fill?.style.width).toBe('60%')
    const target = row.querySelector<HTMLElement>('.folio-bullet-target')
    expect(target?.style.left).toBe('50%')
    expect(row).toHaveTextContent('Revenue')
    expect(row).toHaveTextContent('120')
    expect(row).toHaveTextContent('target 100')

    const ranges = row.querySelectorAll<HTMLElement>('.folio-bullet-range')
    expect(ranges).toHaveLength(3)
    expect(ranges[0]).toHaveClass('folio-bullet-range--low')
    expect(ranges[0].style.left).toBe('0%')
    expect(ranges[0].style.width).toBe('40%')
    expect(ranges[1].style.left).toBe('40%')
    expect(ranges[1].style.width).toBe('40%')
    expect(ranges[2]).toHaveClass('folio-bullet-range--high')

    const margin = screen.getByRole('img', {
      name: 'Margin: 32%, target 40%',
    })
    expect(margin.querySelector<HTMLElement>('.folio-bullet-fill')?.style.width).toBe(
      '64%',
    )
    expect(
      margin.querySelector<HTMLElement>('.folio-bullet-target')?.style.left,
    ).toBe('80%')
    expect(margin.querySelector('.folio-bullet-range--mid')).not.toBeNull()
  })

  it('clamps values and targets without targets cleanly', () => {
    const { container } = render(
      <BulletChart
        items={[
          { id: 'a', label: 'Over', value: 150, target: 200, max: 100 },
          { id: 'b', label: 'Under', value: -5 },
        ]}
      />,
    )
    const over = screen.getByRole('img', { name: 'Over: 150, target 200' })
    expect(over.querySelector<HTMLElement>('.folio-bullet-fill')?.style.width).toBe(
      '100%',
    )
    expect(over.querySelector<HTMLElement>('.folio-bullet-target')?.style.left).toBe(
      '100%',
    )
    const under = screen.getByRole('img', { name: 'Under: -5' })
    expect(under.querySelector<HTMLElement>('.folio-bullet-fill')?.style.width).toBe(
      '0%',
    )
    expect(under.querySelector('.folio-bullet-target')).toBeNull()
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })

  it('renders an empty state and forwards ref and attributes', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <BulletChart ref={ref} items={[]} className="custom" data-x="1" />,
    )
    const chart = ref.current
    expect(chart).toBeInTheDocument()
    expect(chart).toHaveClass('folio-bullet-chart', 'custom')
    expect(chart).toHaveAttribute('data-x', '1')
    expect(screen.getByText('No data')).toBeInTheDocument()
  })
})
