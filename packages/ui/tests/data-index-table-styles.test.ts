import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)
const marker = '/* Data index tables */'
const start = componentsCss.indexOf(marker)
const indexCss = start === -1 ? '' : componentsCss.slice(start)

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('data index table styles', () => {
  it('defines index table, toolbar, sparkline, meter, and figure button classes', () => {
    expect(indexCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-index-toolbar',
      '.folio-index-table',
      '.folio-index-table thead th',
      '.folio-index-table tbody td',
      '.folio-index-table .folio-num',
      '.folio-sparkline',
      '.folio-fig-table-btn',
    ]) {
      expect(indexCss).toContain(selector)
    }
    expect(componentsCss).toContain('.folio-table-meter')
    expect(componentsCss).toContain('.folio-table-meter-fill')
  })

  it('pins sticky headers to the bounded scroll wrapper and wraps toolbar, sparklines, and meters', () => {
    const head = declarationsFor(indexCss, '.folio-index-table thead th')
    expect(head).toMatch(/position:\s*sticky/)
    expect(head).toMatch(/top:\s*0(?:px)?\s*;/)
    expect(head).toMatch(/background:\s*var\(--paper-raised\)/)
    expect(head).toMatch(/z-index:\s*1/)

    const wrap = declarationsFor(indexCss, '.folio-index-table-wrap')
    expect(wrap).toMatch(/overflow:\s*auto/)
    expect(wrap).toMatch(
      /max-height:\s*var\(--folio-index-table-max-height,\s*70vh\)/,
    )
    expect(wrap).not.toMatch(/overflow-x/)

    const toolbar = declarationsFor(indexCss, '.folio-index-toolbar')
    expect(toolbar).toMatch(/display:\s*flex/)
    expect(toolbar).toMatch(/flex-wrap:\s*wrap/)
    expect(toolbar).toMatch(/align-items:\s*center/)

    const table = declarationsFor(indexCss, '.folio-index-table')
    expect(table).toMatch(/border-collapse:\s*collapse/)
    expect(table).toMatch(/background:\s*var\(--paper\)/)
    expect(table).toMatch(/font-variant-numeric:\s*lining-nums tabular-nums/)

    const sparkline = declarationsFor(indexCss, '.folio-sparkline')
    expect(sparkline).toMatch(/display:\s*block/)

    const meter = declarationsFor(componentsCss, '.folio-table-meter')
    expect(meter).toMatch(/width:\s*56px/)
    expect(meter).toMatch(/height:\s*4px/)
    expect(meter).toMatch(/background:\s*var\(--neutral-data\)/)

    const fill = declarationsFor(componentsCss, '.folio-table-meter-fill')
    expect(fill).toMatch(/background:\s*var\(--violet\)/)
    expect(fill).toMatch(/height:\s*100%/)

    const figButton = declarationsFor(indexCss, '.folio-fig-table-btn')
    expect(figButton).toMatch(/height:\s*32px/)
    expect(figButton).toMatch(/border-radius:\s*0/)
    expect(figButton).toMatch(/cursor:\s*pointer/)
  })

  it('sticks the first column below 768px and excludes the empty cell', () => {
    const mobile = indexCss.match(
      /@media\s*\(max-width:\s*767px\)\s*\{([\s\S]*?)\n\}/,
    )
    expect(mobile).not.toBeNull()
    const block = mobile?.[1] ?? ''
    expect(block).not.toContain('.folio-index-table-wrap')
    expect(block).toContain(
      '.folio-index-table tbody td:first-child:not(.folio-table-empty)',
    )
    const bodyCell = declarationsFor(
      indexCss,
      '.folio-index-table tbody td:first-child:not(.folio-table-empty)',
    )
    expect(bodyCell).toMatch(/position:\s*sticky/)
    expect(bodyCell).toMatch(/left:\s*0/)
    expect(bodyCell).toMatch(/background:\s*var\(--paper\)/)
  })

  it('uses no shadows, hex colors, or non-zero radii', () => {
    expect(indexCss).not.toMatch(/box-shadow/i)
    expect(indexCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    for (const match of indexCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })
})
