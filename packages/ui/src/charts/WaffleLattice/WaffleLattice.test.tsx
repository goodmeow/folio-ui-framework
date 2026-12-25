import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WaffleLattice } from './WaffleLattice'

function cells(container: HTMLElement): SVGRectElement[] {
  return Array.from(
    container.querySelectorAll<SVGRectElement>('.folio-waffle-cell'),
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

describe('WaffleLattice', () => {
  it('renders 100 cells by default with filled, hatched, and empty classes', () => {
    const { container } = render(
      <WaffleLattice filled={55} hatched={20} label="Coverage" />,
    )

    const svg = screen.getByRole('img', { name: 'Coverage' })
    expect(svg).toHaveClass('folio-waffle')
    expect(svg).toHaveAttribute('role', 'img')
    expect(svg).toHaveAttribute('tabindex', '0')
    expect(svg).toHaveAttribute('viewBox')

    const rendered = cells(container)
    expect(rendered).toHaveLength(100)
    const filled = rendered.filter((cell) =>
      cell.classList.contains('folio-waffle-cell--filled'),
    )
    const hatched = rendered.filter((cell) =>
      cell.classList.contains('folio-waffle-cell--hatched'),
    )
    const empty = rendered.filter((cell) =>
      cell.classList.contains('folio-waffle-cell--empty'),
    )
    expect(filled).toHaveLength(55)
    expect(hatched).toHaveLength(20)
    expect(empty).toHaveLength(25)
    for (const cell of rendered) {
      expect(cell).toHaveClass('folio-waffle-cell')
    }
    rendered.forEach((cell, index) => {
      expect(cell).toHaveAttribute('data-index', String(index))
    })

    const title = container.querySelector('title')
    expect(title?.textContent).toMatch(/55 of 100/)
    expect(title?.textContent).toMatch(/20 hatched/)
    const describedBy = svg.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(title).toHaveAttribute('id', describedBy ?? '')
    expect(document.getElementById(describedBy ?? '')?.textContent).toMatch(
      /55 of 100/,
    )
  })

  it('renders hatched cells with a 45-degree pattern fill', () => {
    const { container } = render(
      <WaffleLattice filled={10} hatched={15} total={40} label="Mix" />,
    )
    const pattern = container.querySelector('pattern')
    expect(pattern).not.toBeNull()
    expect(pattern).toHaveAttribute('patternTransform', 'rotate(45)')
    const patternId = pattern?.getAttribute('id')
    expect(patternId).toBeTruthy()

    const hatched = container.querySelectorAll('.folio-waffle-cell--hatched')
    expect(hatched).toHaveLength(15)
    for (const cell of Array.from(hatched)) {
      expect(cell.getAttribute('fill')).toBe(`url(#${patternId})`)
    }
  })

  it('places cells column-major from the bottom-left deterministically', () => {
    const { container } = render(
      <WaffleLattice filled={10} total={100} />,
    )
    const rendered = cells(container)
    const x = (index: number) =>
      Number(rendered[index].getAttribute('x'))
    const y = (index: number) =>
      Number(rendered[index].getAttribute('y'))

    expect(y(0)).toBeGreaterThan(y(1))
    expect(x(0)).toBe(x(1))
    expect(x(10)).toBeGreaterThan(x(0))
    expect(y(10)).toBe(y(0))
    expect(x(0)).toBeLessThanOrEqual(x(9))
    for (const cell of rendered) {
      expect(Number.isFinite(Number(cell.getAttribute('x')))).toBe(true)
      expect(Number.isFinite(Number(cell.getAttribute('y')))).toBe(true)
    }
  })

  it('clamps counts to 0..total so cells never overlap', () => {
    const { container, rerender } = render(
      <WaffleLattice filled={150} hatched={-5} total={50} />,
    )
    let rendered = cells(container)
    expect(rendered).toHaveLength(50)
    expect(
      container.querySelectorAll('.folio-waffle-cell--filled'),
    ).toHaveLength(50)
    expect(
      container.querySelectorAll('.folio-waffle-cell--hatched'),
    ).toHaveLength(0)
    expect(
      container.querySelectorAll('.folio-waffle-cell--empty'),
    ).toHaveLength(0)
    expectNoNonFinite(container)

    rerender(<WaffleLattice filled={8} hatched={5} total={10} />)
    rendered = cells(container)
    expect(rendered).toHaveLength(10)
    expect(
      container.querySelectorAll('.folio-waffle-cell--filled'),
    ).toHaveLength(8)
    expect(
      container.querySelectorAll('.folio-waffle-cell--hatched'),
    ).toHaveLength(2)
    expect(
      container.querySelectorAll('.folio-waffle-cell--empty'),
    ).toHaveLength(0)

    rerender(
      <WaffleLattice
        filled={Number.NaN}
        hatched={200}
        total={10}
      />,
    )
    expect(
      container.querySelectorAll('.folio-waffle-cell--filled'),
    ).toHaveLength(0)
    expect(
      container.querySelectorAll('.folio-waffle-cell--hatched'),
    ).toHaveLength(10)
    expectNoNonFinite(container)
  })

  it('chooses near-square grids for totals not divisible by ten', () => {
    for (const [total, expectedColumns, expectedRows] of [
      [12, 4, 3],
      [25, 5, 5],
      [37, 7, 6],
      [100, 10, 10],
    ] as const) {
      const { container, unmount } = render(
        <WaffleLattice filled={1} total={total} />,
      )
      const rendered = cells(container)
      expect(rendered, `total ${total}`).toHaveLength(total)
      const xs = new Set(rendered.map((cell) => cell.getAttribute('x')))
      const ys = new Set(rendered.map((cell) => cell.getAttribute('y')))
      expect(xs.size, `columns for ${total}`).toBe(expectedColumns)
      expect(ys.size, `rows for ${total}`).toBe(expectedRows)

      const svg = container.querySelector('svg.folio-waffle')
      const [minX, minY, width, height] = (
        svg?.getAttribute('viewBox') ?? ''
      )
        .split(' ')
        .map(Number)
      expect(minX).toBe(0)
      expect(minY).toBe(0)
      for (const cell of rendered) {
        const x = Number(cell.getAttribute('x'))
        const y = Number(cell.getAttribute('y'))
        const w = Number(cell.getAttribute('width'))
        const h = Number(cell.getAttribute('height'))
        expect(x).toBeGreaterThanOrEqual(0)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(x + w).toBeLessThanOrEqual(width + 0.001)
        expect(y + h).toBeLessThanOrEqual(height + 0.001)
      }
      const maxRight = Math.max(
        ...rendered.map(
          (cell) =>
            Number(cell.getAttribute('x')) + Number(cell.getAttribute('width')),
        ),
      )
      expect(maxRight).toBeLessThanOrEqual(width)
      unmount()
    }
  })

  it('caps huge totals to a safe number of cells without throwing', () => {
    const { container } = render(
      <WaffleLattice
        filled={500_000}
        hatched={250_000}
        total={1_000_000}
        label="Huge"
      />,
    )
    const rendered = cells(container)
    expect(rendered).toHaveLength(1000)
    expect(container.querySelector('title')?.textContent).toMatch(/1000/)
    expectNoNonFinite(container)
  })

  it('renders an empty state without cells when total is zero or negative', () => {
    const { container, rerender } = render(
      <WaffleLattice filled={5} total={0} label="Zero" />,
    )
    expect(cells(container)).toHaveLength(0)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelector('svg.folio-waffle')).toBeNull()
    expectNoNonFinite(container)

    rerender(<WaffleLattice filled={5} total={-10} />)
    expect(cells(container)).toHaveLength(0)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expectNoNonFinite(container)

    rerender(<WaffleLattice filled={5} total={Number.NaN} />)
    expect(cells(container)).toHaveLength(0)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expectNoNonFinite(container)
  })
})
