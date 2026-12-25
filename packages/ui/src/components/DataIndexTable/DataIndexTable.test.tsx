import { createRef } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DataIndexTable,
  type DataIndexColumn,
  type DataIndexFilter,
} from './DataIndexTable'

interface RegionRow {
  id: string
  name: string
  revenue: number
  status: 'Open' | 'Closed'
  share?: number
  trend?: readonly number[]
}

const columns: readonly DataIndexColumn<RegionRow>[] = [
  {
    key: 'name',
    header: 'Region',
    sortValue: (row) => row.name,
    searchValue: (row) => row.name,
  },
  {
    key: 'revenue',
    header: 'Revenue',
    align: 'num',
    sortValue: (row) => row.revenue,
    searchValue: (row) => row.status,
    render: (row) => `$${row.revenue}`,
  },
  { key: 'status', header: 'Status' },
  {
    key: 'share',
    header: 'Share',
    barValue: (row) => row.share,
  },
  {
    key: 'trend',
    header: 'Trend',
    sparklineValues: (row) => row.trend,
  },
]

const rows: RegionRow[] = [
  {
    id: 'north',
    name: 'North',
    revenue: 300,
    status: 'Open',
    share: 60,
    trend: [10, 20, 30],
  },
  {
    id: 'south',
    name: 'South',
    revenue: 100,
    status: 'Closed',
    share: 150,
    trend: [5, 5, 5],
  },
  {
    id: 'east',
    name: 'East',
    revenue: 200,
    status: 'Open',
    share: -20,
    trend: [],
  },
  {
    id: 'west',
    name: 'West',
    revenue: 200,
    status: 'Closed',
    trend: [7],
  },
]

const filters: readonly DataIndexFilter<RegionRow>[] = [
  { id: 'open', label: 'Open', test: (row) => row.status === 'Open' },
  { id: 'closed', label: 'Closed', test: (row) => row.status === 'Closed' },
]

function bodyRows(table: HTMLElement): string[][] {
  return Array.from(table.querySelectorAll('tbody tr')).map((row) =>
    Array.from(row.querySelectorAll('td')).map(
      (cell) => cell.textContent ?? '',
    ),
  )
}

function bodyFirstCells(table: HTMLElement): string[] {
  return bodyRows(table).map((cells) => cells[0])
}

function stubCsvDownload() {
  const createObjectURL = vi.fn((_blob: Blob) => 'blob:folio-export')
  const revokeObjectURL = vi.fn()
  const originalCreate = Object.getOwnPropertyDescriptor(
    URL,
    'createObjectURL',
  )
  const originalRevoke = Object.getOwnPropertyDescriptor(
    URL,
    'revokeObjectURL',
  )
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: createObjectURL,
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: revokeObjectURL,
  })
  let clicked:
    | { download: string; href: string; inDocument: boolean }
    | undefined
  const clickSpy = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      clicked = {
        download: this.download,
        href: this.getAttribute('href') ?? '',
        inDocument: document.body.contains(this),
      }
    })

  const restore = () => {
    clickSpy.mockRestore()
    if (originalCreate) {
      Object.defineProperty(URL, 'createObjectURL', originalCreate)
    } else {
      Reflect.deleteProperty(URL, 'createObjectURL')
    }
    if (originalRevoke) {
      Object.defineProperty(URL, 'revokeObjectURL', originalRevoke)
    } else {
      Reflect.deleteProperty(URL, 'revokeObjectURL')
    }
  }

  return {
    createObjectURL,
    revokeObjectURL,
    restore,
    getClicked: () => clicked,
  }
}

function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
}

afterEach(() => {
  vi.useRealTimers()
})

describe('DataIndexTable', () => {
  it('renders toolbar, caption, headers, rows, custom cells, and numeric classes', () => {
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        caption="Regional index"
        searchPlaceholder="Search regions"
      />,
    )

    const table = screen.getByRole('table', { name: 'Regional index' })
    expect(table).toHaveClass('folio-index-table')
    expect(table.querySelector('caption')).toHaveTextContent('Regional index')

    const toolbar = document.querySelector('.folio-index-toolbar')
    expect(toolbar).not.toBeNull()
    const search = screen.getByRole('searchbox', { name: 'Search regions' })
    expect(search).toHaveAttribute('type', 'search')
    expect(search).toHaveClass('folio-text-input')
    expect(search).toHaveAttribute('placeholder', 'Search regions')
    const exportButton = screen.getByRole('button', { name: 'Export CSV' })
    expect(exportButton).toHaveAttribute('type', 'button')
    expect(exportButton).toHaveClass('folio-fig-table-btn')
    expect(toolbar?.querySelector('.folio-seg-group')).toBeNull()

    const headers = screen.getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual([
      'Sort by Region',
      'Sort by Revenue',
      'Status',
      'Share',
      'Trend',
    ])
    for (const header of headers) {
      expect(header).not.toHaveAttribute('aria-sort')
    }
    expect(
      within(headers[0]).getByRole('button', { name: 'Sort by Region' }),
    ).toHaveClass('folio-table-sort-btn')
    expect(within(headers[2]).queryByRole('button')).not.toBeInTheDocument()
    expect(within(headers[3]).queryByRole('button')).not.toBeInTheDocument()
    expect(within(headers[4]).queryByRole('button')).not.toBeInTheDocument()

    expect(bodyRows(table)).toEqual([
      ['North', '$300', 'Open', '', ''],
      ['South', '$100', 'Closed', '', ''],
      ['East', '$200', 'Open', '', ''],
      ['West', '$200', 'Closed', '', ''],
    ])
    const firstRowCells = table.querySelectorAll('tbody tr:first-child td')
    expect(firstRowCells[0]).not.toHaveClass('folio-num')
    expect(firstRowCells[1]).toHaveClass('folio-num')
    expect(firstRowCells[2]).not.toHaveClass('folio-num')
  })

  it('defaults the search placeholder and accessible label to Search', () => {
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const search = screen.getByRole('searchbox', { name: 'Search' })
    expect(search).toHaveAttribute('placeholder', 'Search')
  })

  it('debounces search by 120ms, matches case-insensitively, and debounces clearing', () => {
    vi.useFakeTimers()
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const search = screen.getByRole('searchbox', { name: 'Search' })

    fireEvent.change(search, { target: { value: 'OPEN' } })
    expect(search).toHaveValue('OPEN')
    expect(bodyFirstCells(table)).toEqual(['North', 'South', 'East', 'West'])

    act(() => {
      vi.advanceTimersByTime(119)
    })
    expect(bodyFirstCells(table)).toEqual(['North', 'South', 'East', 'West'])

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(bodyFirstCells(table)).toEqual(['North', 'East'])

    fireEvent.change(search, { target: { value: 'nOR' } })
    expect(bodyFirstCells(table)).toEqual(['North', 'East'])
    act(() => {
      vi.advanceTimersByTime(120)
    })
    expect(bodyFirstCells(table)).toEqual(['North'])

    fireEvent.change(search, { target: { value: '' } })
    expect(bodyFirstCells(table)).toEqual(['North'])
    act(() => {
      vi.advanceTimersByTime(119)
    })
    expect(bodyFirstCells(table)).toEqual(['North'])
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(bodyFirstCells(table)).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])
  })

  it('clears the pending debounce timer on unmount', () => {
    vi.useFakeTimers()
    const { unmount } = render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
      target: { value: 'north' },
    })
    expect(vi.getTimerCount()).toBe(1)

    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders filter chips with aria-pressed and clears on re-click or All', async () => {
    const user = userEvent.setup()
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={filters}
      />,
    )
    const table = screen.getByRole('table')
    const all = screen.getByRole('button', { name: 'All' })
    const open = screen.getByRole('button', { name: 'Open' })
    const closed = screen.getByRole('button', { name: 'Closed' })

    for (const button of [all, open, closed]) {
      expect(button).toHaveClass('folio-seg-btn')
    }
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(open).toHaveAttribute('aria-pressed', 'false')
    expect(closed).toHaveAttribute('aria-pressed', 'false')

    await user.click(open)
    expect(open).toHaveAttribute('aria-pressed', 'true')
    expect(all).toHaveAttribute('aria-pressed', 'false')
    expect(bodyFirstCells(table)).toEqual(['North', 'East'])

    await user.click(open)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(open).toHaveAttribute('aria-pressed', 'false')
    expect(bodyFirstCells(table)).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])

    await user.click(closed)
    expect(closed).toHaveAttribute('aria-pressed', 'true')
    expect(bodyFirstCells(table)).toEqual(['South', 'West'])

    await user.click(all)
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(closed).toHaveAttribute('aria-pressed', 'false')
    expect(bodyFirstCells(table)).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])
  })

  it('combines filters and search and resets query, timer, filter, and sort from the empty state', () => {
    vi.useFakeTimers()
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={filters}
      />,
    )
    const table = screen.getByRole('table')
    const search = screen.getByRole('searchbox', { name: 'Search' })

    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(bodyFirstCells(table)).toEqual(['North', 'East'])

    fireEvent.click(screen.getByRole('button', { name: 'Sort by Region' }))
    expect(bodyFirstCells(table)).toEqual(['East', 'North'])

    fireEvent.change(search, { target: { value: 'SOUTH' } })
    expect(bodyFirstCells(table)).toEqual(['East', 'North'])
    act(() => {
      vi.advanceTimersByTime(120)
    })

    const emptyCell = table.querySelector('td.folio-table-empty')
    expect(emptyCell).not.toBeNull()
    expect(emptyCell).toHaveTextContent('No data')
    expect(emptyCell?.closest('tr')).toHaveClass('folio-table-empty-row')
    expect(emptyCell).toHaveAttribute('colspan', '5')

    fireEvent.change(search, { target: { value: 'pending' } })
    expect(vi.getTimerCount()).toBe(1)

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(search).toHaveValue('')
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(bodyFirstCells(table)).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])
    expect(screen.queryByText('No data')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Reset filters' }),
    ).not.toBeInTheDocument()
    for (const header of screen.getAllByRole('columnheader')) {
      expect(header).not.toHaveAttribute('aria-sort')
    }
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders the base empty message without a reset action', () => {
    const { rerender } = render(
      <DataIndexTable
        columns={columns}
        rows={[]}
        rowKey={(row: RegionRow) => row.id}
      />,
    )
    const emptyCell = screen.getByText('No data')
    expect(emptyCell).toHaveClass('folio-table-empty')
    expect(emptyCell).toHaveAttribute('colspan', '5')
    expect(emptyCell.closest('tr')).toHaveClass('folio-table-empty-row')
    expect(
      screen.queryByRole('button', { name: 'Reset filters' }),
    ).not.toBeInTheDocument()

    rerender(
      <DataIndexTable
        columns={columns}
        rows={[]}
        rowKey={(row: RegionRow) => row.id}
        emptyMessage="Nothing here"
      />,
    )
    expect(screen.getByText('Nothing here')).toHaveClass('folio-table-empty')
    expect(screen.queryByText('No data')).not.toBeInTheDocument()
  })

  it('sorts via header buttons, toggles direction, and exposes aria-sort', () => {
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const regionButton = screen.getByRole('button', {
      name: 'Sort by Region',
    })
    const regionHeader = regionButton.closest('th')
    const revenueButton = screen.getByRole('button', {
      name: 'Sort by Revenue',
    })
    const revenueHeader = revenueButton.closest('th')

    expect(bodyFirstCells(table)).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])

    fireEvent.click(regionButton)
    expect(bodyFirstCells(table)).toEqual(['East', 'North', 'South', 'West'])
    expect(regionHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(revenueHeader).not.toHaveAttribute('aria-sort')

    fireEvent.click(regionButton)
    expect(bodyFirstCells(table)).toEqual(['West', 'South', 'North', 'East'])
    expect(regionHeader).toHaveAttribute('aria-sort', 'descending')

    fireEvent.click(revenueButton)
    expect(bodyFirstCells(table)).toEqual(['South', 'East', 'West', 'North'])
    expect(revenueHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(regionHeader).not.toHaveAttribute('aria-sort')
  })

  it('keeps null and undefined sort values last in both directions with stable ties', () => {
    interface ScoreRow {
      id: string
      name: string
      score: number | null | undefined
    }
    const scoreRows: ScoreRow[] = [
      { id: 'null', name: 'Null', score: null },
      { id: 'two', name: 'Two', score: 2 },
      { id: 'missing', name: 'Missing', score: undefined },
      { id: 'one', name: 'One', score: 1 },
      { id: 'two-b', name: 'Two B', score: 2 },
    ]
    const scoreColumns: readonly DataIndexColumn<ScoreRow>[] = [
      { key: 'name', header: 'Name' },
      {
        key: 'score',
        header: 'Score',
        align: 'num',
        sortValue: (row) => row.score,
      },
    ]
    render(
      <DataIndexTable
        columns={scoreColumns}
        rows={scoreRows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const button = screen.getByRole('button', { name: 'Sort by Score' })
    const header = button.closest('th')

    fireEvent.click(button)
    expect(bodyFirstCells(table)).toEqual([
      'One',
      'Two',
      'Two B',
      'Null',
      'Missing',
    ])
    expect(header).toHaveAttribute('aria-sort', 'ascending')

    fireEvent.click(button)
    expect(bodyFirstCells(table)).toEqual([
      'Two',
      'Two B',
      'One',
      'Null',
      'Missing',
    ])
    expect(header).toHaveAttribute('aria-sort', 'descending')
  })

  it('renders bar meters with clamped widths and accessible labels', () => {
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const tableRows = Array.from(
      table.querySelectorAll<HTMLTableRowElement>('tbody tr'),
    )

    const northMeter = within(tableRows[0]).getByRole('img', {
      name: '60%',
    })
    expect(northMeter).toHaveClass('folio-table-meter')
    expect(
      northMeter.querySelector('.folio-table-meter-fill'),
    ).toHaveStyle({ width: '60%' })

    const southMeter = within(tableRows[1]).getByRole('img', {
      name: '150%',
    })
    expect(
      southMeter.querySelector('.folio-table-meter-fill'),
    ).toHaveStyle({ width: '100%' })

    const eastMeter = within(tableRows[2]).getByRole('img', {
      name: '-20%',
    })
    expect(
      eastMeter.querySelector('.folio-table-meter-fill'),
    ).toHaveStyle({ width: '0%' })

    expect(within(tableRows[3]).queryByRole('img')).not.toBeInTheDocument()
  })

  it('renders sparkline SVGs for regular, flat, empty, and single-value series', () => {
    render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const tableRows = Array.from(table.querySelectorAll('tbody tr'))
    const sparklines = table.querySelectorAll('svg.folio-sparkline')
    expect(sparklines).toHaveLength(4)

    const svg = sparklines[0]
    expect(svg).toHaveAttribute('width', '96')
    expect(svg).toHaveAttribute('height', '24')
    expect(svg).toHaveAttribute('viewBox', '0 0 96 24')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')

    const polyline = (row: Element) => row.querySelector('polyline')
    const regular = polyline(tableRows[0])
    expect(regular).toHaveAttribute('points', '0,22 48,12 96,2')
    expect(regular).toHaveAttribute('fill', 'none')
    expect(regular).toHaveAttribute('stroke', 'var(--violet)')
    expect(regular).toHaveAttribute('stroke-width', '1.5')

    expect(polyline(tableRows[1])).toHaveAttribute(
      'points',
      '0,12 48,12 96,12',
    )
    expect(polyline(tableRows[2])).toHaveAttribute('points', '')
    expect(polyline(tableRows[3])).toHaveAttribute('points', '')
  })

  it('exports only visible filtered and sorted rows as UTF-8 CSV', async () => {
    interface ExportRow {
      id: string
      name: string
      revenue: number
      status: string
      note: string | null
    }
    const exportRows: ExportRow[] = [
      {
        id: 'north',
        name: 'North',
        revenue: 300,
        status: 'Open',
        note: 'north, note',
      },
      {
        id: 'south',
        name: 'South',
        revenue: 100,
        status: 'Closed',
        note: null,
      },
      {
        id: 'east',
        name: 'East',
        revenue: 200,
        status: 'Open',
        note: '=formula',
      },
      {
        id: 'west',
        name: 'West',
        revenue: 250,
        status: 'Closed',
        note: 'west',
      },
    ]
    const exportColumns: readonly DataIndexColumn<ExportRow>[] = [
      {
        key: 'name',
        header: 'Region',
        sortValue: (row) => row.name,
        searchValue: (row) => row.name,
      },
      {
        key: 'revenue',
        header: 'Revenue',
        align: 'num',
        sortValue: (row) => row.revenue,
        render: (row) => `$${row.revenue}`,
      },
      { key: 'status', header: 'Status' },
      {
        key: 'note',
        header: 'Note',
        sortValue: (row) => row.note,
      },
    ]
    const exportFilters: readonly DataIndexFilter<ExportRow>[] = [
      { id: 'open', label: 'Open', test: (row) => row.status === 'Open' },
    ]

    const stub = stubCsvDownload()
    try {
      const { rerender } = render(
        <DataIndexTable
          columns={exportColumns}
          rows={exportRows}
          rowKey={(row) => row.id}
          filters={exportFilters}
          csvFilename="regions.csv"
        />,
      )

      fireEvent.click(screen.getByRole('button', { name: 'Open' }))
      fireEvent.click(screen.getByRole('button', { name: 'Sort by Revenue' }))
      const table = screen.getByRole('table')
      expect(bodyFirstCells(table)).toEqual(['East', 'North'])

      fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

      expect(stub.createObjectURL).toHaveBeenCalledTimes(1)
      const filteredBlob = stub.createObjectURL.mock.calls[0][0]
      expect(filteredBlob.type).toBe('text/csv;charset=utf-8;')
      const filteredBytes = await readBlobBytes(filteredBlob)
      expect(Array.from(filteredBytes.slice(0, 3))).toEqual([
        0xef, 0xbb, 0xbf,
      ])
      const filteredText = new TextDecoder('utf-8', {
        ignoreBOM: true,
      }).decode(filteredBytes)
      expect(filteredText).toBe(
        '\uFEFF' +
          'Region,Revenue,Status,Note\r\n' +
          "East,200,Open,'=formula\r\n" +
          'North,300,Open,"north, note"',
      )
      expect(stub.getClicked()).toEqual({
        download: 'regions.csv',
        href: 'blob:folio-export',
        inDocument: true,
      })
      expect(document.querySelector('a[download]')).toBeNull()
      expect(stub.revokeObjectURL).toHaveBeenLastCalledWith(
        'blob:folio-export',
      )

      rerender(
        <DataIndexTable
          columns={exportColumns}
          rows={exportRows}
          rowKey={(row) => row.id}
          filters={exportFilters}
        />,
      )
      fireEvent.click(screen.getByRole('button', { name: 'All' }))
      fireEvent.click(screen.getByRole('button', { name: 'Sort by Revenue' }))
      expect(bodyFirstCells(table)).toEqual([
        'North',
        'West',
        'East',
        'South',
      ])
      fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

      expect(stub.createObjectURL).toHaveBeenCalledTimes(2)
      const allBlob = stub.createObjectURL.mock.calls[1][0]
      const allBytes = await readBlobBytes(allBlob)
      const allText = new TextDecoder('utf-8', {
        ignoreBOM: true,
      }).decode(allBytes)
      expect(allText).toBe(
        '\uFEFF' +
          'Region,Revenue,Status,Note\r\n' +
          'North,300,Open,"north, note"\r\n' +
          'West,250,Closed,west\r\n' +
          "East,200,Open,'=formula\r\n" +
          'South,100,Closed,',
      )
      expect(stub.getClicked()?.download).toBe('folio-data.csv')
      expect(stub.revokeObjectURL).toHaveBeenCalledTimes(2)
    } finally {
      stub.restore()
    }
  })

  it('spreads native table attributes, merges className, and forwards ref', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLTableElement>()
    const onClick = vi.fn()
    render(
      <DataIndexTable
        ref={ref}
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        id="regional-index"
        aria-label="Regional index table"
        data-density="compact"
        className="custom-index"
        onClick={onClick}
      />,
    )

    const table = screen.getByRole('table', { name: 'Regional index table' })
    expect(ref.current).toBe(table)
    expect(ref.current).toBeInstanceOf(HTMLTableElement)
    expect(table).toHaveClass('folio-index-table', 'custom-index')
    expect(table).toHaveAttribute('id', 'regional-index')
    expect(table).toHaveAttribute('data-density', 'compact')
    await user.click(table)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('resets a stale active filter when filters change and treats empty ids as All', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={filters}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(bodyFirstCells(screen.getByRole('table'))).toEqual([
      'North',
      'East',
    ])

    rerender(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={[filters[1]]}
      />,
    )
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Closed' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(bodyFirstCells(screen.getByRole('table'))).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])

    rerender(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={filters}
      />,
    )
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(bodyFirstCells(screen.getByRole('table'))).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])

    rerender(
      <DataIndexTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        filters={[
          { id: '', label: 'Any', test: () => false },
          filters[0],
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Any' }))
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Any' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(bodyFirstCells(screen.getByRole('table'))).toEqual([
      'North',
      'South',
      'East',
      'West',
    ])
  })

  it('keeps non-finite meter and sparkline values safe', () => {
    interface EdgeRow {
      id: string
      share?: number
      trend?: readonly number[]
    }
    const hugeNonFinite = Array.from({ length: 150_000 }, () => Number.NaN)
    const edgeRows: EdgeRow[] = [
      { id: 'nan', share: Number.NaN, trend: [1, Number.NaN, 3] },
      {
        id: 'inf',
        share: Number.POSITIVE_INFINITY,
        trend: [1, Number.POSITIVE_INFINITY, 3],
      },
      {
        id: 'ninf',
        share: Number.NEGATIVE_INFINITY,
        trend: [Number.NEGATIVE_INFINITY, 1],
      },
      { id: 'huge', share: 50, trend: hugeNonFinite },
    ]
    const edgeColumns: readonly DataIndexColumn<EdgeRow>[] = [
      { key: 'share', header: 'Share', barValue: (row) => row.share },
      { key: 'trend', header: 'Trend', sparklineValues: (row) => row.trend },
    ]

    render(
      <DataIndexTable
        columns={edgeColumns}
        rows={edgeRows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table')
    const tableRows = Array.from(
      table.querySelectorAll<HTMLTableRowElement>('tbody tr'),
    )

    for (const row of tableRows.slice(0, 3)) {
      const meter = within(row).getByRole('img')
      expect(meter).toHaveAttribute('aria-label', '0%')
      expect(
        meter.querySelector('.folio-table-meter-fill'),
      ).toHaveStyle({ width: '0%' })
    }
    const finiteMeter = within(tableRows[3]).getByRole('img')
    expect(finiteMeter).toHaveAttribute('aria-label', '50%')
    expect(
      finiteMeter.querySelector('.folio-table-meter-fill'),
    ).toHaveStyle({ width: '50%' })

    for (const polyline of table.querySelectorAll('polyline')) {
      expect(polyline).toHaveAttribute('points', '')
    }
  })
})
