import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const marker = '/* Data tables */'
const start = componentsCss.indexOf(marker)
const dataTableCss = start === -1 ? '' : componentsCss.slice(start)

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('data table styles', () => {
  it('defines the data table classes', () => {
    expect(dataTableCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-data-table-wrap',
      '.folio-data-table',
      '.folio-data-table caption',
      '.folio-data-table thead th',
      '.folio-data-table tbody td',
      '.folio-table-sort-btn',
      '.folio-sort-glyph',
      '.folio-table-empty',
      '.folio-data-table tbody td.folio-table-empty',
      '.folio-table-meter',
      '.folio-table-meter-fill',
      '.folio-data-table .folio-num',
    ]) {
      expect(dataTableCss).toContain(selector)
    }
  })

  it('pins table borders, surfaces, and hover to Folio design system values', () => {
    const table = declarationsFor(dataTableCss, '.folio-data-table')
    expect(table).toMatch(/border-collapse:\s*collapse/)
    expect(table).toMatch(/background:\s*var\(--paper\)/)
    expect(table).toMatch(/color:\s*var\(--ink\)/)

    const headCell = declarationsFor(dataTableCss, '.folio-data-table thead th')
    expect(headCell).toMatch(/background:\s*var\(--paper-raised\)/)
    expect(headCell).toMatch(/border-top:\s*1px solid var\(--ink\)/)
    expect(headCell).toMatch(/border-bottom:\s*1px solid var\(--ink\)/)
    expect(headCell).toMatch(/font-size:\s*var\(--t-micro\)/)

    const bodyCell = declarationsFor(dataTableCss, '.folio-data-table tbody td')
    expect(bodyCell).toMatch(/border-bottom:\s*1px solid var\(--rule\)/)
    expect(bodyCell).toMatch(/font-size:\s*var\(--t-label\)/)

    const hover = declarationsFor(dataTableCss, '.folio-data-table tbody tr:hover')
    expect(hover).toMatch(/background:\s*var\(--paper-raised\)/)
  })

  it('styles sortable buttons, empty states, meters, and numeric cells with tokens', () => {
    const sortButton = declarationsFor(dataTableCss, '.folio-table-sort-btn')
    expect(sortButton).toMatch(/border:\s*1px solid transparent/)
    expect(sortButton).toMatch(/background:\s*transparent/)
    expect(sortButton).toMatch(/border-radius:\s*0/)
    expect(sortButton).toMatch(/cursor:\s*pointer/)

    const sortHover = declarationsFor(dataTableCss, '.folio-table-sort-btn:hover')
    expect(sortHover).toMatch(/background:\s*var\(--paper\)/)
    expect(sortHover).not.toMatch(/var\(--paper-raised\)/)

    const sortFocus = declarationsFor(
      dataTableCss,
      '.folio-table-sort-btn:focus-visible',
    )
    expect(sortFocus).toMatch(/outline:\s*2px solid var\(--violet-ink\)/)

    const emptyCell = declarationsFor(
      dataTableCss,
      '.folio-data-table tbody td.folio-table-empty',
    )
    expect(emptyCell).toMatch(/padding:\s*var\(--s-4\) var\(--s-3\)/)
    expect(emptyCell).toMatch(/color:\s*var\(--ink-2\)/)

    const meter = declarationsFor(dataTableCss, '.folio-table-meter')
    expect(meter).toMatch(/width:\s*56px/)
    expect(meter).toMatch(/height:\s*4px/)
    expect(meter).toMatch(/background:\s*var\(--neutral-data\)/)

    const meterFill = declarationsFor(dataTableCss, '.folio-table-meter-fill')
    expect(meterFill).toMatch(/background:\s*var\(--violet\)/)
    expect(meterFill).toMatch(/height:\s*100%/)

    const numeric = declarationsFor(dataTableCss, '.folio-data-table .folio-num')
    expect(numeric).toMatch(/text-align:\s*right/)
    expect(numeric).toMatch(/font-variant-numeric:\s*lining-nums tabular-nums/)

    const globalNumeric = declarationsFor(componentsCss, '.folio-num')
    expect(globalNumeric).toMatch(/font-variant-numeric:\s*lining-nums tabular-nums/)
  })

  it('sticks the first column below 768px and excludes the empty cell', () => {
    const mobile = dataTableCss.match(
      /@media\s*\(max-width:\s*767px\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(mobile).not.toBeNull()
    const block = mobile?.[1] ?? ''
    expect(block).toContain('.folio-data-table thead th:first-child')
    expect(block).toContain(':not(.folio-table-empty)')
    expect(block).not.toMatch(/td:first-child(?!:not)/)

    const headCell = declarationsFor(
      dataTableCss,
      '.folio-data-table thead th:first-child',
    )
    expect(headCell).toMatch(/position:\s*sticky/)
    expect(headCell).toMatch(/left:\s*0/)
    expect(headCell).toMatch(/background:\s*var\(--paper-raised\)/)
    expect(headCell).toMatch(/z-index:\s*2/)

    const bodyCell = declarationsFor(
      dataTableCss,
      '.folio-data-table tbody td:first-child:not(.folio-table-empty)',
    )
    expect(bodyCell).toMatch(/position:\s*sticky/)
    expect(bodyCell).toMatch(/left:\s*0/)
    expect(bodyCell).toMatch(/background:\s*var\(--paper\)/)
    expect(bodyCell).toMatch(/z-index:\s*1/)

    const bodyHover = declarationsFor(
      dataTableCss,
      '.folio-data-table tbody tr:hover td:first-child:not(.folio-table-empty)',
    )
    expect(bodyHover).toMatch(/background:\s*var\(--paper-raised\)/)
  })

  it('uses no shadows, hex colors, or non-zero radii', () => {
    expect(dataTableCss).not.toMatch(/box-shadow/i)
    expect(dataTableCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    for (const match of dataTableCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })
})
