import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Heatmap } from './Heatmap'

vi.mock('../../utils/announce', () => ({ announce: vi.fn() }))
import { announce } from '../../utils/announce'

const announceMock = vi.mocked(announce)

const rows = ['Alpha', 'Beta', 'Gamma']
const columns = ['Math', 'Science']
const values = [
  [10, 50],
  [30, 90],
  [20, 70],
]

function gridCells(container: HTMLElement): HTMLTableCellElement[] {
  return Array.from(
    container.querySelectorAll<HTMLTableCellElement>('.folio-heat-cell'),
  )
}

function rowHeaders(container: HTMLElement): string[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('tbody th[scope="row"]'),
  ).map((header) => header.textContent ?? '')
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

describe('Heatmap', () => {
  beforeEach(() => {
    announceMock.mockClear()
  })

  it('renders a grid table with row/column dimensions, bins, and dark bin', () => {
    const { container } = render(
      <Heatmap
        rows={rows}
        columns={columns}
        values={values}
        title="Regional scores"
      />,
    )

    const table = screen.getByRole('grid', { name: 'Regional scores' })
    expect(table).toHaveClass('folio-heatmap')
    expect(table).toHaveAttribute('role', 'grid')

    const cells = gridCells(container)
    expect(cells).toHaveLength(rows.length * columns.length)
    expect(rowHeaders(container)).toEqual(rows)

    const alphaMath = screen.getByRole('gridcell', {
      name: /Alpha.*Math.*10/,
    })
    expect(alphaMath).toHaveClass('folio-heat-bin-0')
    expect(alphaMath).toHaveAttribute('role', 'gridcell')
    expect(alphaMath).toHaveTextContent('10')

    const betaScience = screen.getByRole('gridcell', {
      name: /Beta.*Science.*90/,
    })
    expect(betaScience).toHaveClass('folio-heat-bin-5')
    expect(betaScience).toHaveClass('folio-heat-bin-dark')

    const gammaScience = screen.getByRole('gridcell', {
      name: /Gamma.*Science.*70/,
    })
    expect(gammaScience).toHaveClass('folio-heat-bin-4')
    expect(gammaScience).not.toHaveClass('folio-heat-bin-dark')
  })

  it('uses explicit min and max for binning and the threshold range', () => {
    const { container } = render(
      <Heatmap
        rows={['Low', 'High']}
        columns={['Score']}
        values={[[5], [15]]}
        min={0}
        max={20}
      />,
    )
    expect(
      screen.getByRole('gridcell', { name: /Low.*Score.*5/ }),
    ).toHaveClass('folio-heat-bin-1')
    expect(
      screen.getByRole('gridcell', { name: /High.*Score.*15/ }),
    ).toHaveClass('folio-heat-bin-4')
    const range = screen.getByLabelText('Threshold') as HTMLInputElement
    expect(range).toHaveAttribute('min', '0')
    expect(range).toHaveAttribute('max', '20')
    expectNoNonFinite(container)
  })

  it('renders a deterministic bin for a flat matrix without NaN', () => {
    const { container } = render(
      <Heatmap
        rows={['Only']}
        columns={['Col']}
        values={[[5]]}
      />,
    )
    const [cell] = gridCells(container)
    expect(cell).toHaveClass('folio-heat-bin-0')
    expectNoNonFinite(container)
  })

  it('mutes cells below the internal threshold and announces changes', () => {
    const { container } = render(
      <Heatmap rows={rows} columns={columns} values={values} />,
    )

    const range = screen.getByLabelText('Threshold') as HTMLInputElement
    expect(range).toHaveAttribute('type', 'range')
    expect(range).toHaveAttribute('min', '10')
    expect(range).toHaveAttribute('max', '90')
    expect(range).toHaveValue('10')

    for (const cell of gridCells(container)) {
      expect(cell).not.toHaveClass('folio-heat-muted')
    }

    fireEvent.change(range, { target: { value: '30' } })
    expect(range).toHaveValue('30')

    expect(
      screen.getByRole('gridcell', { name: /Alpha.*Math.*10/ }),
    ).toHaveClass('folio-heat-muted')
    expect(
      screen.getByRole('gridcell', { name: /Gamma.*Math.*20/ }),
    ).toHaveClass('folio-heat-muted')
    expect(
      screen.getByRole('gridcell', { name: /Beta.*Math.*30/ }),
    ).not.toHaveClass('folio-heat-muted')
    expect(
      screen.getByRole('gridcell', { name: /Alpha.*Science.*50/ }),
    ).not.toHaveClass('folio-heat-muted')
    expect(announceMock).toHaveBeenCalledWith('Threshold: 30')
  })

  it('supports a controlled threshold with onThresholdChange', () => {
    const onThresholdChange = vi.fn()
    const { container, rerender } = render(
      <Heatmap
        rows={rows}
        columns={columns}
        values={values}
        threshold={20}
        onThresholdChange={onThresholdChange}
      />,
    )

    const range = screen.getByLabelText('Threshold') as HTMLInputElement
    expect(range).toHaveValue('20')
    expect(
      screen.getByRole('gridcell', { name: /Alpha.*Math.*10/ }),
    ).toHaveClass('folio-heat-muted')
    expect(
      screen.getByRole('gridcell', { name: /Gamma.*Math.*20/ }),
    ).not.toHaveClass('folio-heat-muted')

    fireEvent.change(range, { target: { value: '60' } })
    expect(onThresholdChange).toHaveBeenCalledWith(60)
    expect(range).toHaveValue('20')

    rerender(
      <Heatmap
        rows={rows}
        columns={columns}
        values={values}
        threshold={60}
        onThresholdChange={onThresholdChange}
      />,
    )
    expect(range).toHaveValue('60')
    expect(
      screen.getByRole('gridcell', { name: /Alpha.*Science.*50/ }),
    ).toHaveClass('folio-heat-muted')
    expect(
      screen.getByRole('gridcell', { name: /Gamma.*Science.*70/ }),
    ).not.toHaveClass('folio-heat-muted')
  })

  it('sorts rows by a column descending then ascending with aria-sort', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Heatmap rows={rows} columns={columns} values={values} />,
    )

    const mathButton = screen.getByRole('button', { name: 'Math' })
    const mathHeader = mathButton.closest('th')
    expect(mathHeader).not.toBeNull()
    expect(mathHeader).not.toHaveAttribute('aria-sort')

    await user.click(mathButton)
    expect(rowHeaders(container)).toEqual(['Beta', 'Gamma', 'Alpha'])
    expect(mathHeader).toHaveAttribute('aria-sort', 'descending')

    await user.click(mathButton)
    expect(rowHeaders(container)).toEqual(['Alpha', 'Gamma', 'Beta'])
    expect(mathHeader).toHaveAttribute('aria-sort', 'ascending')

    const scienceButton = screen.getByRole('button', { name: 'Science' })
    await user.click(scienceButton)
    expect(rowHeaders(container)).toEqual(['Beta', 'Gamma', 'Alpha'])
    expect(scienceButton.closest('th')).toHaveAttribute(
      'aria-sort',
      'descending',
    )
    expect(mathHeader).not.toHaveAttribute('aria-sort')
  })

  it('sorts missing cell values last for both ascending and descending order', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Heatmap
        rows={['Alpha', 'Beta', 'Gamma', 'Delta']}
        columns={['Math', 'Science']}
        values={[[10, 50], [Number.NaN, 90], [30, 70], []]}
      />,
    )

    const mathButton = screen.getByRole('button', { name: 'Math' })
    await user.click(mathButton)
    expect(rowHeaders(container)).toEqual([
      'Gamma',
      'Alpha',
      'Beta',
      'Delta',
    ])

    await user.click(mathButton)
    expect(rowHeaders(container)).toEqual([
      'Alpha',
      'Gamma',
      'Beta',
      'Delta',
    ])
  })

  it('supports 2D arrow, Home, and End navigation with roving tabindex', () => {
    const { container } = render(
      <Heatmap rows={rows} columns={columns} values={values} />,
    )
    const cells = gridCells(container)
    expect(cells).toHaveLength(6)
    expect(cells[0]).toHaveAttribute('tabindex', '0')
    for (const cell of cells.slice(1)) {
      expect(cell).toHaveAttribute('tabindex', '-1')
    }

    cells[0].focus()
    expect(announceMock).toHaveBeenCalledWith('Alpha, Math: 10')

    fireEvent.keyDown(cells[0], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(cells[1])
    expect(cells[1]).toHaveAttribute('tabindex', '0')
    expect(cells[0]).toHaveAttribute('tabindex', '-1')

    fireEvent.keyDown(cells[1], { key: 'ArrowDown' })
    expect(document.activeElement).toBe(cells[3])

    fireEvent.keyDown(cells[3], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(cells[2])

    fireEvent.keyDown(cells[2], { key: 'End' })
    expect(document.activeElement).toBe(cells[3])

    fireEvent.keyDown(cells[3], { key: 'Home' })
    expect(document.activeElement).toBe(cells[2])

    fireEvent.keyDown(cells[2], { key: 'ArrowUp' })
    expect(document.activeElement).toBe(cells[0])

    fireEvent.keyDown(cells[0], { key: 'ArrowUp' })
    expect(document.activeElement).toBe(cells[0])
    fireEvent.keyDown(cells[0], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(cells[0])

    fireEvent.keyDown(cells[0], { key: 'ArrowDown' })
    fireEvent.keyDown(cells[2], { key: 'ArrowDown' })
    fireEvent.keyDown(cells[4], { key: 'ArrowDown' })
    expect(document.activeElement).toBe(cells[4])

    fireEvent.keyDown(cells[4], { key: 'End' })
    expect(document.activeElement).toBe(cells[5])
  })

  it('renders missing matrix cells safely without NaN', () => {
    const { container } = render(
      <Heatmap
        rows={['Alpha', 'Beta']}
        columns={['Math', 'Science']}
        values={[
          [10, Number.NaN],
          [],
        ]}
      />,
    )
    const cells = gridCells(container)
    expect(cells).toHaveLength(4)
    expectNoNonFinite(container)
    const emptyCells = container.querySelectorAll('.folio-heat-cell--empty')
    expect(emptyCells.length).toBeGreaterThanOrEqual(3)
    expect(
      screen.getByRole('gridcell', { name: /Alpha.*Math/ }),
    ).toHaveTextContent('10')
  })

  it('handles completely empty values and empty dimensions safely', () => {
    const { container, rerender } = render(
      <Heatmap
        rows={['Alpha']}
        columns={['Math', 'Science']}
        values={[]}
      />,
    )
    expect(gridCells(container)).toHaveLength(2)
    expect(container.querySelectorAll('.folio-heat-cell--empty')).toHaveLength(
      2,
    )
    expectNoNonFinite(container)

    rerender(
      <Heatmap rows={[]} columns={['Math']} values={[]} title="Empty" />,
    )
    expect(container.querySelector('table')).toBeNull()
    expect(container.querySelector('.folio-chart-empty')).not.toBeNull()
    expect(screen.queryByRole('grid')).toBeNull()
    expectNoNonFinite(container)
  })

  it('keeps the grid accessible inside a table region', () => {
    const { container } = render(
      <Heatmap rows={rows} columns={columns} values={values} />,
    )
    const table = screen.getByRole('grid')
    expect(within(table).getAllByRole('gridcell')).toHaveLength(6)
    expect(container.querySelectorAll('th[scope="col"]')).toHaveLength(2)
  })
})
