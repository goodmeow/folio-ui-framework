import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const chartsCss = readFileSync(
  resolve(process.cwd(), 'src/styles/charts.css'),
  'utf-8',
)

function allSelectors(css: string): Set<string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const selectors = new Set<string>()
  for (const match of withoutComments.matchAll(/([^{}]+)\{/g)) {
    for (const part of match[1].split(',')) {
      const selector = part.trim()
      if (selector && !selector.startsWith('@')) selectors.add(selector)
    }
  }
  return selectors
}

function declarationsFor(css: string, selector: string): string {
  const blocks: string[] = []
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const match of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((part) => part.trim())
    if (selectors.includes(selector)) blocks.push(match[2])
  }
  return blocks.join('\n')
}

describe('core chart styles', () => {
  it('defines every core chart selector', () => {
    const selectors = allSelectors(chartsCss)
    for (const selector of [
      '.folio-unit-matrix',
      '.folio-unit-rect',
      '.folio-stacked-bar',
      '.folio-stacked-seg',
      '.folio-legend-chip',
      '.folio-dumbbell',
      '.folio-dumbbell-baseline',
      '.folio-dumbbell-latest',
      '.folio-dumbbell-line--up',
      '.folio-dumbbell-line--down',
      '.folio-rot-bars',
      '.folio-rot-bar',
      '.folio-rot-numeral',
      '.folio-rot-clip',
      '.folio-series-a',
      '.folio-series-b',
      '.folio-series-c',
      '.folio-chart-empty',
    ]) {
      expect(selectors.has(selector), `missing selector: ${selector}`).toBe(
        true,
      )
    }
  })

  it('uses the documented series, ink, and paper tokens', () => {
    expect(declarationsFor(chartsCss, '.folio-series-a')).toMatch(
      /var\(--violet\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-series-b')).toMatch(
      /var\(--vermilion\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-series-c')).toMatch(
      /var\(--magenta\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-dumbbell-baseline')).toMatch(
      /fill:\s*var\(--paper\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-dumbbell-baseline')).toMatch(
      /stroke:\s*var\(--ink\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-dumbbell-latest')).toMatch(
      /fill:\s*var\(--violet\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-dumbbell-line--up')).toMatch(
      /stroke:\s*var\(--violet\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-dumbbell-line--down')).toMatch(
      /stroke:\s*var\(--vermilion\)/,
    )
  })

  it('rotates numerals and clips the overlay layer', () => {
    expect(declarationsFor(chartsCss, '.folio-rot-numeral')).toMatch(
      /rotate\(-90deg\)/,
    )
    expect(declarationsFor(chartsCss, '.folio-rot-clip')).toMatch(/clip-path:/)
  })

  it('uses token colors only with no shadows or non-zero radii', () => {
    expect(chartsCss).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    expect(chartsCss).not.toMatch(/box-shadow/i)
    expect(chartsCss).not.toMatch(/\brgba?\(/)
    expect(chartsCss).not.toMatch(/\bhsla?\(/)
    for (const match of chartsCss.matchAll(/border-radius\s*:\s*([^;]+);/gi)) {
      expect(match[1].trim()).toMatch(/^(0|0px)$/)
    }
  })

  it('disables chart transitions under reduced motion', () => {
    expect(chartsCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/)
  })
})
