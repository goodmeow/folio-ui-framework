import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LikertBars, type LikertRow } from './LikertBars'

const rows: readonly LikertRow[] = [
  { id: 'alpha', label: 'Alpha', sd: 10, d: 10, n: 20, a: 30, sa: 30 },
  { id: 'beta', label: 'Beta', sd: 30, d: 10, n: 0, a: 10, sa: 10 },
  { id: 'gamma', label: 'Gamma', sd: 0, d: 5, n: 5, a: 10, sa: 20 },
]

function rowIds(container: HTMLElement): string[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('.folio-likert-row'),
  ).map((row) => row.getAttribute('data-row-id') ?? '')
}

function segmentWidths(row: HTMLElement): number[] {
  return Array.from(
    row.querySelectorAll<HTMLElement>('.folio-likert-seg'),
  ).map((segment) => Number.parseFloat(segment.style.width))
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

describe('LikertBars', () => {
  it('renders five accessible segments per row with normalized widths', () => {
    const { container } = render(
      <LikertBars rows={rows} title="Agreement" />,
    )
    expect(screen.getByRole('group', { name: 'Agreement' })).toHaveClass(
      'folio-likert-chart',
    )

    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    expect(renderedRows).toHaveLength(3)
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])

    const alpha = renderedRows[0]
    expect(alpha).toHaveAttribute('data-row-id', 'alpha')
    expect(alpha.querySelector('.folio-likert-label')?.textContent).toBe(
      'Alpha',
    )
    const segments = Array.from(
      alpha.querySelectorAll<HTMLElement>('.folio-likert-seg'),
    )
    expect(segments).toHaveLength(5)
    expect(segments[0]).toHaveClass('folio-likert-seg--sd')
    expect(segments[1]).toHaveClass('folio-likert-seg--d')
    expect(segments[2]).toHaveClass('folio-likert-seg--n')
    expect(segments[3]).toHaveClass('folio-likert-seg--a')
    expect(segments[4]).toHaveClass('folio-likert-seg--sa')
    expect(segmentWidths(alpha)).toEqual([20, 20, 20, 20, 20])
    for (const segment of segments) {
      expect(segment).toHaveAttribute('aria-label')
    }
    expect(segments[0].getAttribute('aria-label')).toMatch(/Alpha/)
    expect(segments[0].getAttribute('aria-label')).toMatch(/10/)

    const beta = renderedRows[1]
    const betaWidths = segmentWidths(beta)
    expect(betaWidths[0]).toBeCloseTo(37.5)
    expect(betaWidths[1]).toBeCloseTo(12.5)
    expect(betaWidths[2]).toBe(0)
    expect(betaWidths[3]).toBeCloseTo(25)
    expect(betaWidths[4]).toBeCloseTo(25)
  })

  it('renders a visible five-category legend and per-row counts', () => {
    const { container } = render(<LikertBars rows={rows} />)
    const legend = container.querySelector('.folio-likert-legend')
    expect(legend).not.toBeNull()
    expect(legend?.textContent).toContain('SD')
    expect(legend?.textContent).toContain('D')
    expect(legend?.textContent).toContain('N')
    expect(legend?.textContent).toContain('A')
    expect(legend?.textContent).toContain('SA')
    const swatches = Array.from(
      container.querySelectorAll('.folio-likert-legend-swatch'),
    )
    expect(swatches).toHaveLength(5)
    expect(swatches[0]).toHaveClass('folio-likert-seg--sd')
    expect(swatches[1]).toHaveClass('folio-likert-seg--d')
    expect(swatches[2]).toHaveClass('folio-likert-seg--n')
    expect(swatches[3]).toHaveClass('folio-likert-seg--a')
    expect(swatches[4]).toHaveClass('folio-likert-seg--sa')

    const counts = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-counts'),
    )
    expect(counts.map((count) => count.textContent)).toEqual([
      'SD 10 · D 10 · N 20 · A 30 · SA 30',
      'SD 30 · D 10 · N 0 · A 10 · SA 10',
      'SD 0 · D 5 · N 5 · A 10 · SA 20',
    ])
    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    expect(renderedRows[0]).toHaveAttribute('tabindex', '0')
    expect(renderedRows[0]).toHaveAttribute('role', 'group')
    expect(renderedRows[0]).toHaveAttribute(
      'aria-label',
      'Alpha: SD 10 · D 10 · N 20 · A 30 · SA 30',
    )
  })

  it('centers the neutral segment on 50% and extends sides outward', () => {
    const { container } = render(
      <LikertBars
        rows={[
          ...rows,
          { id: 'left', label: 'Left only', sd: 5, d: 5, n: 0, a: 0, sa: 0 },
          { id: 'right', label: 'Right only', sd: 0, d: 0, n: 0, a: 5, sa: 5 },
        ]}
      />,
    )
    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    for (const row of renderedRows) {
      const neutral = row.querySelector<HTMLElement>(
        '.folio-likert-seg--n',
      )
      expect(neutral).not.toBeNull()
      const left = Number.parseFloat(neutral?.style.left ?? '')
      const width = Number.parseFloat(neutral?.style.width ?? '')
      expect(left + width / 2).toBeCloseTo(50)
    }

    const alpha = renderedRows[0]
    const alphaNeutral = alpha.querySelector<HTMLElement>(
      '.folio-likert-seg--n',
    )
    expect(
      Number.parseFloat(alphaNeutral?.style.left ?? ''),
    ).toBeCloseTo(40)
    expect(
      Number.parseFloat(alphaNeutral?.style.width ?? ''),
    ).toBeCloseTo(20)
    expect(
      Number.parseFloat(
        alpha.querySelector<HTMLElement>('.folio-likert-seg--sd')?.style
          .left ?? '',
      ),
    ).toBe(0)
    const alphaSa = alpha.querySelector<HTMLElement>(
      '.folio-likert-seg--sa',
    )
    expect(
      Number.parseFloat(alphaSa?.style.left ?? '') +
        Number.parseFloat(alphaSa?.style.width ?? ''),
    ).toBeCloseTo(100)
    const alphaD = alpha.querySelector<HTMLElement>('.folio-likert-seg--d')
    expect(
      Number.parseFloat(alphaD?.style.left ?? '') +
        Number.parseFloat(alphaD?.style.width ?? ''),
    ).toBeCloseTo(40)
    const alphaA = alpha.querySelector<HTMLElement>('.folio-likert-seg--a')
    expect(Number.parseFloat(alphaA?.style.left ?? '')).toBeCloseTo(60)

    const beta = renderedRows[1]
    const betaN = beta.querySelector<HTMLElement>('.folio-likert-seg--n')
    expect(Number.parseFloat(betaN?.style.left ?? '')).toBeCloseTo(50)
    expect(Number.parseFloat(betaN?.style.width ?? '')).toBe(0)
    const betaA = beta.querySelector<HTMLElement>('.folio-likert-seg--a')
    expect(Number.parseFloat(betaA?.style.left ?? '')).toBeCloseTo(50)
    const betaSa = beta.querySelector<HTMLElement>('.folio-likert-seg--sa')
    expect(
      Number.parseFloat(betaSa?.style.left ?? '') +
        Number.parseFloat(betaSa?.style.width ?? ''),
    ).toBeCloseTo(100)

    const leftOnly = renderedRows[3]
    expect(segmentWidths(leftOnly).slice(3)).toEqual([0, 0])
    const leftOnlyD = leftOnly.querySelector<HTMLElement>(
      '.folio-likert-seg--d',
    )
    expect(
      Number.parseFloat(leftOnlyD?.style.left ?? '') +
        Number.parseFloat(leftOnlyD?.style.width ?? ''),
    ).toBeCloseTo(50)

    const rightOnly = renderedRows[4]
    expect(segmentWidths(rightOnly).slice(0, 3)).toEqual([0, 0, 0])
    const rightOnlyA = rightOnly.querySelector<HTMLElement>(
      '.folio-likert-seg--a',
    )
    expect(Number.parseFloat(rightOnlyA?.style.left ?? '')).toBeCloseTo(50)
  })

  it('handles zero totals and non-finite values without NaN', () => {
    const { container } = render(
      <LikertBars
        rows={[
          { id: 'zero', label: 'Zero', sd: 0, d: 0, n: 0, a: 0, sa: 0 },
          {
            id: 'bad',
            label: 'Bad',
            sd: Number.NaN,
            d: -5,
            n: Number.POSITIVE_INFINITY,
            a: 0,
            sa: 0,
          },
        ]}
      />,
    )
    const renderedRows = Array.from(
      container.querySelectorAll<HTMLElement>('.folio-likert-row'),
    )
    expect(renderedRows).toHaveLength(2)
    for (const row of renderedRows) {
      const widths = segmentWidths(row)
      expect(widths).toHaveLength(5)
      for (const width of widths) {
        expect(width).toBe(0)
      }
    }
    expectNoNonFinite(container)
  })

  it('toggles sort between original and by agreement order with aria-pressed', async () => {
    const user = userEvent.setup()
    const { container } = render(<LikertBars rows={rows} />)

    const original = screen.getByRole('button', { name: 'Original' })
    const byAgreement = screen.getByRole('button', { name: 'By agreement' })
    expect(original).toHaveAttribute('aria-pressed', 'true')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])

    await user.click(byAgreement)
    expect(original).toHaveAttribute('aria-pressed', 'false')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'true')
    expect(rowIds(container)).toEqual(['alpha', 'gamma', 'beta'])

    await user.click(original)
    expect(original).toHaveAttribute('aria-pressed', 'true')
    expect(byAgreement).toHaveAttribute('aria-pressed', 'false')
    expect(rowIds(container)).toEqual(['alpha', 'beta', 'gamma'])
  })

  it('keeps original order for ties in agreement', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <LikertBars
        rows={[
          { id: 'first', label: 'First', sd: 5, d: 5, n: 0, a: 5, sa: 5 },
          { id: 'second', label: 'Second', sd: 2, d: 3, n: 10, a: 2, sa: 3 },
          { id: 'third', label: 'Third', sd: 1, d: 1, n: 0, a: 4, sa: 6 },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'By agreement' }))
    expect(rowIds(container)).toEqual(['third', 'first', 'second'])
  })

  it('renders an explicit empty state when there are no rows', () => {
    const { container } = render(<LikertBars rows={[]} />)
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(container.querySelectorAll('.folio-likert-row')).toHaveLength(0)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expectNoNonFinite(container)
  })
})
