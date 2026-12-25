import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const chartsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/charts.css'),
  'utf-8',
)
const componentsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/components.css'),
  'utf-8',
)

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('chart figure styles', () => {
  it('defines figure and caption classes in charts.css', () => {
    expect(chartsCss.length).toBeGreaterThan(0)
    for (const selector of [
      '.folio-figure',
      '.folio-fig-caption',
      '.folio-fig-number',
      '.folio-fig-caption-text',
      '.folio-fig-source',
      '.folio-fig-table-wrap',
    ]) {
      expect(chartsCss).toContain(selector)
    }
  })

  it('separates the caption with a rule and uses mono for source metadata', () => {
    const caption = declarationsFor(chartsCss, '.folio-fig-caption')
    expect(caption).toMatch(/border-top:\s*1px solid var\(--rule\)/)

    const source = declarationsFor(chartsCss, '.folio-fig-source')
    expect(source).toMatch(/font-family:\s*var\(--font-mono\)/)
  })

  it('styles the data table toggle as a sharp 32px ink-bordered button', () => {
    const button = declarationsFor(
      `${chartsCss}\n${componentsCss}`,
      '.folio-fig-table-btn',
    )
    expect(button).toMatch(/height:\s*32px/)
    expect(button).toMatch(/border:\s*1px solid var\(--ink\)/)
    expect(button).toMatch(/border-radius:\s*0/)
  })

  it('uses no shadows, hex colors, or non-zero radii', () => {
    expect(chartsCss).not.toMatch(/box-shadow/i)
    expect(chartsCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    for (const match of chartsCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })
})
