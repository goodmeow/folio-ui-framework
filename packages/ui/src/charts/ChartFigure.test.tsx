import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ChartFigure, type ChartFigureColumn } from './ChartFigure'

const columns: readonly ChartFigureColumn[] = [
  { key: 'region', header: 'Region' },
  { key: 'revenue', header: 'Revenue', align: 'num' },
  { key: 'note', header: 'Note' },
]

const table = {
  columns,
  rows: [
    { region: 'North', revenue: '300', note: 'Open' },
    { region: 'South', revenue: '100', note: <span>Closed</span> },
  ],
}

function cellTexts(tableElement: HTMLElement): string[][] {
  return Array.from(tableElement.querySelectorAll('tbody tr')).map((row) =>
    Array.from(row.querySelectorAll('td')).map((cell) => cell.textContent),
  )
}

describe('ChartFigure', () => {
  it('renders children with figure number, caption, and source metadata', () => {
    render(
      <ChartFigure
        fig="Fig. 01"
        caption="Regional revenue"
        source="Source: Acme"
        table={table}
      >
        <svg data-testid="chart" />
      </ChartFigure>,
    )

    const chart = screen.getByTestId('chart')
    const figure = chart.closest('figure')
    expect(figure).not.toBeNull()
    expect(figure).toHaveClass('folio-figure')
    expect(figure).toContainElement(chart)

    const figcaption = figure?.querySelector('figcaption')
    expect(figcaption).toHaveClass('folio-fig-caption')
    expect(figure?.lastElementChild).toBe(figcaption)
    expect(screen.getByText('Fig. 01')).toHaveClass('folio-fig-number')
    expect(screen.getByText('Regional revenue')).toHaveClass(
      'folio-fig-caption-text',
    )
    expect(screen.getByText('Source: Acme')).toHaveClass('folio-fig-source')
  })

  it('omits the source element when source is not provided', () => {
    const { container } = render(
      <ChartFigure fig="Fig. 02" caption="No source" table={table}>
        <div>chart</div>
      </ChartFigure>,
    )

    expect(container.querySelector('.folio-fig-source')).toBeNull()
  })

  it('merges a custom className onto the figure', () => {
    const { container } = render(
      <ChartFigure
        fig="Fig. 03"
        caption="Custom class"
        table={table}
        className="report-figure"
      >
        <div>chart</div>
      </ChartFigure>,
    )

    expect(container.querySelector('figure')).toHaveClass(
      'folio-figure',
      'report-figure',
    )
  })

  it('toggles a single captioned data table wired to aria-controls only while open', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ChartFigure fig="Fig. 01" caption="Regional revenue" table={table}>
        <div data-testid="chart">chart</div>
      </ChartFigure>,
    )
    const figure = container.querySelector('figure') as HTMLElement
    const figcaption = figure.querySelector('figcaption') as HTMLElement

    const button = screen.getByRole('button', { name: 'Show data table' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('folio-fig-table-btn')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).not.toHaveAttribute('aria-controls')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(figure.lastElementChild).toBe(figcaption)
    expect(Array.from(figure.children)).toEqual([
      screen.getByTestId('chart'),
      figcaption,
    ])

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveTextContent('Hide data table')
    expect(
      screen.getByRole('button', { name: 'Hide data table' }),
    ).toBe(button)
    const tableId = button.getAttribute('aria-controls')
    expect(tableId).toBeTruthy()
    const wrap = document.getElementById(tableId ?? '')
    expect(wrap).not.toBeNull()
    expect(wrap).toHaveClass('folio-fig-table-wrap')
    expect(wrap?.nextElementSibling).toBe(figcaption)
    expect(figure.lastElementChild).toBe(figcaption)
    expect(screen.getAllByRole('table')).toHaveLength(1)
    const tableElement = within(wrap as HTMLElement).getByRole('table', {
      name: 'Data table for Fig. 01: Regional revenue',
    })
    expect(tableElement).toHaveClass('folio-data-table')
    const captionElement = tableElement.querySelector('caption')
    expect(captionElement).toHaveClass('folio-sr-only')
    expect(captionElement).toHaveTextContent(
      'Data table for Fig. 01: Regional revenue',
    )

    const headers = within(tableElement).getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual([
      'Region',
      'Revenue',
      'Note',
    ])
    expect(cellTexts(tableElement)).toEqual([
      ['North', '300', 'Open'],
      ['South', '100', 'Closed'],
    ])
    expect(within(tableElement).getByText('Closed')).toBeInTheDocument()

    const bodyRows = tableElement.querySelectorAll('tbody tr')
    expect(bodyRows[0].querySelectorAll('td')[1]).toHaveClass('folio-num')
    expect(bodyRows[1].querySelectorAll('td')[1]).toHaveClass('folio-num')
    expect(bodyRows[0].querySelectorAll('td')[0]).not.toHaveClass('folio-num')
    expect(bodyRows[0].querySelectorAll('td')[2]).not.toHaveClass('folio-num')

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveTextContent('Show data table')
    expect(
      screen.getByRole('button', { name: 'Show data table' }),
    ).toBe(button)
    expect(button).not.toHaveAttribute('aria-controls')
    expect(document.getElementById(tableId ?? '')).toBeNull()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(figure.lastElementChild).toBe(figcaption)

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveTextContent('Hide data table')
    expect(button).toHaveAttribute('aria-controls', tableId)
    expect(screen.getAllByRole('table')).toHaveLength(1)
  })
})
