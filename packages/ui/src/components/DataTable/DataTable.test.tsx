import { createRef } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  DataTable,
  type DataTableColumn,
} from './DataTable'

interface RegionRow {
  id: string
  name: string
  revenue: number
  status: string
}

const columns: readonly DataTableColumn<RegionRow>[] = [
  { key: 'name', header: 'Region', sortable: true },
  {
    key: 'revenue',
    header: 'Revenue',
    align: 'num',
    sortable: true,
    render: (row) => `$${row.revenue.toLocaleString('en-US')}`,
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <span data-testid={`status-${row.id}`}>{row.status}</span>,
  },
]

const rows: RegionRow[] = [
  { id: 'north', name: 'North', revenue: 300, status: 'Open' },
  { id: 'south', name: 'South', revenue: 100, status: 'Closed' },
  { id: 'east', name: 'East', revenue: 200, status: 'Open' },
]

function bodyCells(table: HTMLElement): string[][] {
  return Array.from(table.querySelectorAll('tbody tr')).map((row) =>
    Array.from(row.querySelectorAll('td')).map((cell) => cell.textContent),
  )
}

function bodyFirstCells(table: HTMLElement): string[] {
  return bodyCells(table).map((cells) => cells[0])
}

describe('DataTable', () => {
  it('renders caption, headers, rows, custom cells, numeric cells, and row keys', () => {
    const rowKey = vi.fn((row: RegionRow, index: number) => `${row.id}-${index}`)
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        caption="Regional revenue"
      />,
    )

    const table = screen.getByRole('table', { name: 'Regional revenue' })
    expect(table).toHaveClass('folio-data-table')
    expect(table.parentElement).toHaveClass('folio-data-table-wrap')

    const headers = screen.getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual([
      'Sort by Region',
      'Sort by Revenue',
      'Status',
    ])
    for (const header of headers) {
      expect(header).not.toHaveAttribute('aria-sort')
    }

    const regionButton = within(headers[0]).getByRole('button', {
      name: 'Sort by Region',
    })
    expect(regionButton).toHaveAttribute('type', 'button')
    expect(regionButton).toHaveClass('folio-table-sort-btn')
    expect(regionButton.querySelector('.folio-sr-only')).toHaveTextContent(
      'Sort by',
    )
    expect(
      regionButton.querySelector('.folio-sort-glyph'),
    ).toHaveAttribute('aria-hidden', 'true')
    expect(within(headers[2]).queryByRole('button')).not.toBeInTheDocument()

    expect(bodyCells(table)).toEqual([
      ['North', '$300', 'Open'],
      ['South', '$100', 'Closed'],
      ['East', '$200', 'Open'],
    ])
    const firstRowCells = table.querySelectorAll('tbody tr:first-child td')
    expect(firstRowCells[0]).not.toHaveClass('folio-num')
    expect(firstRowCells[1]).toHaveClass('folio-num')
    expect(firstRowCells[2]).not.toHaveClass('folio-num')
    expect(screen.getByTestId('status-south')).toHaveTextContent('Closed')

    expect(rowKey).toHaveBeenCalledTimes(rows.length)
    expect(rowKey).toHaveBeenNthCalledWith(1, rows[0], 0)
    expect(rowKey).toHaveBeenNthCalledWith(2, rows[1], 1)
    expect(rowKey).toHaveBeenNthCalledWith(3, rows[2], 2)
  })

  it('renders the default and custom empty messages', () => {
    const { rerender } = render(
      <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} />,
    )

    const emptyCell = screen.getByText('No data')
    expect(emptyCell).toHaveClass('folio-table-empty')
    expect(emptyCell).toHaveAttribute('colspan', '3')
    expect(emptyCell.closest('tr')).toHaveClass('folio-table-empty-row')
    expect(screen.getByRole('table').querySelector('caption')).toBeNull()

    rerender(
      <DataTable
        columns={columns}
        rows={[]}
        rowKey={(row) => row.id}
        emptyMessage="Nothing matches yet"
      />,
    )
    expect(screen.getByText('Nothing matches yet')).toHaveClass('folio-table-empty')
    expect(screen.queryByText('No data')).not.toBeInTheDocument()
  })

  it('sorts uncontrolled columns asc then desc and switches to a new column asc', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        onSortChange={onSortChange}
      />,
    )

    const table = screen.getByRole('table')
    expect(bodyFirstCells(table)).toEqual(['North', 'South', 'East'])

    const regionButton = screen.getByRole('button', { name: 'Sort by Region' })
    const regionHeader = regionButton.closest('th')
    const revenueHeader = screen
      .getByRole('button', { name: 'Sort by Revenue' })
      .closest('th')

    await user.click(regionButton)
    expect(bodyFirstCells(table)).toEqual(['East', 'North', 'South'])
    expect(regionHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(revenueHeader).not.toHaveAttribute('aria-sort')
    expect(onSortChange).toHaveBeenLastCalledWith({
      key: 'name',
      direction: 'asc',
    })

    await user.click(regionButton)
    expect(bodyFirstCells(table)).toEqual(['South', 'North', 'East'])
    expect(regionHeader).toHaveAttribute('aria-sort', 'descending')
    expect(revenueHeader).not.toHaveAttribute('aria-sort')
    expect(onSortChange).toHaveBeenLastCalledWith({
      key: 'name',
      direction: 'desc',
    })

    await user.click(screen.getByRole('button', { name: 'Sort by Revenue' }))
    expect(bodyFirstCells(table)).toEqual(['South', 'East', 'North'])
    expect(regionHeader).not.toHaveAttribute('aria-sort')
    expect(revenueHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(onSortChange).toHaveBeenLastCalledWith({
      key: 'revenue',
      direction: 'asc',
    })

    expect(rows.map((row) => row.name)).toEqual(['North', 'South', 'East'])
  })

  it('initializes uncontrolled sort from defaultSort', () => {
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        defaultSort={{ key: 'revenue', direction: 'desc' }}
      />,
    )

    const table = screen.getByRole('table')
    expect(bodyFirstCells(table)).toEqual(['North', 'East', 'South'])
    const regionHeader = screen
      .getByRole('button', { name: 'Sort by Region' })
      .closest('th')
    const revenueHeader = screen
      .getByRole('button', { name: 'Sort by Revenue' })
      .closest('th')
    expect(revenueHeader).toHaveAttribute('aria-sort', 'descending')
    expect(regionHeader).not.toHaveAttribute('aria-sort')
  })

  it('follows controlled sort and only calls onSortChange on click', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const rowKey = (row: RegionRow) => row.id
    const { rerender } = render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        sort={{ key: 'revenue', direction: 'desc' }}
        onSortChange={onSortChange}
      />,
    )

    const table = screen.getByRole('table')
    expect(bodyFirstCells(table)).toEqual(['North', 'East', 'South'])
    const regionHeader = screen
      .getByRole('button', { name: 'Sort by Region' })
      .closest('th')
    const revenueHeader = screen
      .getByRole('button', { name: 'Sort by Revenue' })
      .closest('th')
    expect(revenueHeader).toHaveAttribute('aria-sort', 'descending')
    expect(regionHeader).not.toHaveAttribute('aria-sort')

    await user.click(screen.getByRole('button', { name: 'Sort by Region' }))
    expect(onSortChange).toHaveBeenCalledWith({ key: 'name', direction: 'asc' })
    expect(bodyFirstCells(table)).toEqual(['North', 'East', 'South'])
    expect(revenueHeader).toHaveAttribute('aria-sort', 'descending')
    expect(regionHeader).not.toHaveAttribute('aria-sort')

    await user.click(screen.getByRole('button', { name: 'Sort by Revenue' }))
    expect(onSortChange).toHaveBeenLastCalledWith({
      key: 'revenue',
      direction: 'asc',
    })
    expect(bodyFirstCells(table)).toEqual(['North', 'East', 'South'])

    rerender(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        sort={{ key: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    )
    expect(bodyFirstCells(table)).toEqual(['East', 'North', 'South'])
    expect(regionHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(revenueHeader).not.toHaveAttribute('aria-sort')
  })

  it('uses custom sortValue and compares numbers numerically and strings by locale', async () => {
    interface RankRow {
      id: string
      label: string
      formatted: string
      rank: number
    }
    const rankRows: RankRow[] = [
      { id: 'a', label: 'Alpha', formatted: '$9', rank: 9 },
      { id: 'b', label: 'Beta', formatted: '$10', rank: 10 },
      { id: 'c', label: 'Gamma', formatted: '$2', rank: 2 },
    ]
    const rankColumns: readonly DataTableColumn<RankRow>[] = [
      { key: 'label', header: 'Label', sortable: true },
      {
        key: 'formatted',
        header: 'Amount',
        align: 'num',
        sortable: true,
        sortValue: (row) => row.rank,
        render: (row) => row.formatted,
      },
    ]
    const user = userEvent.setup()
    render(
      <DataTable
        columns={rankColumns}
        rows={rankRows}
        rowKey={(row) => row.id}
      />,
    )

    const table = screen.getByRole('table')
    await user.click(screen.getByRole('button', { name: 'Sort by Amount' }))
    expect(bodyFirstCells(table)).toEqual(['Gamma', 'Alpha', 'Beta'])

    await user.click(screen.getByRole('button', { name: 'Sort by Label' }))
    expect(bodyFirstCells(table)).toEqual(['Alpha', 'Beta', 'Gamma'])

    await user.click(screen.getByRole('button', { name: 'Sort by Label' }))
    expect(bodyFirstCells(table)).toEqual(['Gamma', 'Beta', 'Alpha'])
  })

  it('keeps null, undefined, and NaN values last in both directions with stable ties', async () => {
    interface MetricRow {
      id: string
      name: string
      score: number | null | undefined
    }
    const metricRows: MetricRow[] = [
      { id: 'r1', name: 'two', score: 2 },
      { id: 'r2', name: 'nan', score: Number.NaN },
      { id: 'r3', name: 'null', score: null },
      { id: 'r4', name: 'one', score: 1 },
      { id: 'r5', name: 'missing', score: undefined },
      { id: 'r6', name: 'also-two', score: 2 },
    ]
    const metricColumns: readonly DataTableColumn<MetricRow>[] = [
      { key: 'name', header: 'Name' },
      { key: 'score', header: 'Score', align: 'num', sortable: true },
    ]
    const user = userEvent.setup()
    render(
      <DataTable
        columns={metricColumns}
        rows={metricRows}
        rowKey={(row) => row.id}
      />,
    )

    const table = screen.getByRole('table')
    const scoreButton = screen.getByRole('button', { name: 'Sort by Score' })

    await user.click(scoreButton)
    expect(bodyFirstCells(table)).toEqual([
      'one',
      'two',
      'also-two',
      'nan',
      'null',
      'missing',
    ])

    await user.click(scoreButton)
    expect(bodyFirstCells(table)).toEqual([
      'two',
      'also-two',
      'one',
      'nan',
      'null',
      'missing',
    ])
  })

  it('keeps explicit null, undefined, and NaN sortValue results last', async () => {
    interface CallbackRow {
      id: string
      name: string
      score: number
      sortValue: number | null | undefined
    }
    const callbackRows: CallbackRow[] = [
      { id: 'null', name: 'Null', score: 1, sortValue: null },
      { id: 'three', name: 'Three', score: 30, sortValue: 30 },
      { id: 'undefined', name: 'Undefined', score: 2, sortValue: undefined },
      { id: 'one', name: 'One', score: 10, sortValue: 10 },
      { id: 'nan', name: 'NaN', score: 3, sortValue: Number.NaN },
    ]
    const callbackColumns: readonly DataTableColumn<CallbackRow>[] = [
      { key: 'name', header: 'Name' },
      {
        key: 'score',
        header: 'Score',
        align: 'num',
        sortable: true,
        sortValue: (row) => row.sortValue,
      },
    ]
    const user = userEvent.setup()
    render(
      <DataTable
        columns={callbackColumns}
        rows={callbackRows}
        rowKey={(row) => row.id}
      />,
    )

    const table = screen.getByRole('table')
    const scoreButton = screen.getByRole('button', { name: 'Sort by Score' })

    await user.click(scoreButton)
    expect(bodyFirstCells(table)).toEqual([
      'One',
      'Three',
      'Null',
      'Undefined',
      'NaN',
    ])

    await user.click(scoreButton)
    expect(bodyFirstCells(table)).toEqual([
      'Three',
      'One',
      'Null',
      'Undefined',
      'NaN',
    ])
  })

  it('keeps JSX header content in the sortable button name', () => {
    interface ScoreRow {
      id: string
      score: number
    }
    const jsxColumns: readonly DataTableColumn<ScoreRow>[] = [
      {
        key: 'score',
        header: <span>Priority score</span>,
        sortable: true,
      },
    ]
    render(
      <DataTable
        columns={jsxColumns}
        rows={[{ id: 'a', score: 1 }]}
        rowKey={(row) => row.id}
      />,
    )

    const button = screen.getByRole('button', {
      name: 'Sort by Priority score',
    })
    expect(button).toHaveTextContent('Priority score')
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('folio-table-sort-btn')
    expect(screen.getByRole('columnheader')).toBeInTheDocument()
  })

  it('forwards ref to the table and merges className onto it', () => {
    const ref = createRef<HTMLTableElement>()
    render(
      <DataTable
        ref={ref}
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        className="custom-table"
      />,
    )

    const table = screen.getByRole('table')
    expect(ref.current).toBe(table)
    expect(ref.current).toBeInstanceOf(HTMLTableElement)
    expect(table).toHaveClass('folio-data-table', 'custom-table')
    expect(table.parentElement).toHaveClass('folio-data-table-wrap')
  })

  it('spreads native table attributes and event handlers onto the table', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        id="regional-table"
        aria-label="Regional metrics"
        data-density="compact"
        onClick={onClick}
      />,
    )

    const table = screen.getByRole('table', { name: 'Regional metrics' })
    expect(table).toHaveAttribute('id', 'regional-table')
    expect(table).toHaveAttribute('data-density', 'compact')
    expect(table).not.toHaveAttribute('rowkey')
    await user.click(table)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
